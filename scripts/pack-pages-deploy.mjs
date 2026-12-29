#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, extname, join, posix, relative, resolve } from 'node:path';

/**
 * Zero-Token-Bloat Cloudflare Pages Direct Upload Packer & Asset Uploader (`v7.2`).
 *
 * Mechanical Git-Sync Gate:
 *   Refuses to pack/deploy `dist/` unless the enclosing git repo has a clean working tree
 *   and `HEAD` is already pushed to `origin/main` (override only for emergency debugging via `--allow-unpushed`).
 *
 * Workflow:
 * 1. Fetch short-lived upload JWT (200 bytes) via `cloudflare_cloudflare` MCP `execute` or `$CLOUDFLARE_API_TOKEN`:
 *      GET /accounts/${accountId}/pages/projects/<project>/upload-token
 * 2. Upload all heavy asset blobs directly from local Node (0 LLM context tokens, <2s!):
 *      node ~/repos/skills/scripts/pack-pages-deploy.mjs dist /tmp/<project>-manifest.json --upload-with-jwt "<JWT>"
 * 3. Create final Pages deployment passing only the tiny 2 KB `manifest` (+ `_headers` / `_redirects`).
 */

function assertGitSynced(distDir) {
  const repoCwd = dirname(distDir);
  const runGit = (gitArgs) =>
    execFileSync('git', gitArgs, { cwd: repoCwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();

  let topLevel;
  try {
    topLevel = runGit(['rev-parse', '--show-toplevel']);
  } catch {
    console.error(
      `❌ GIT SYNC GATE FAILED: ${repoCwd} is not inside a git repository.\n` +
        `   All products MUST live inside ~/repos/web-apps/apps/<slug>/ and be pushed to origin/main before deploying.`,
    );
    process.exit(1);
  }

  let originUrl = '';
  try {
    originUrl = runGit(['remote', 'get-url', 'origin']);
  } catch {
    console.error(
      `❌ GIT SYNC GATE FAILED: Repo ${topLevel} has no 'origin' remote configured.\n` +
        `   Configure origin (ashen0240/web-apps) and push main before deploying to Cloudflare Pages.`,
    );
    process.exit(1);
  }

  const dirty = runGit(['status', '--porcelain']);
  if (dirty) {
    console.error(
      `❌ GIT SYNC GATE FAILED: Uncommitted changes detected in ${topLevel}:\n${dirty}\n` +
        `   Commit and push to origin/main BEFORE deploying to Cloudflare Pages.`,
    );
    process.exit(1);
  }

  let unpushed = '';
  try {
    unpushed = runGit(['rev-list', '--count', 'origin/main..HEAD']);
  } catch {
    console.error(
      `❌ GIT SYNC GATE FAILED: Remote tracking branch 'origin/main' not found for ${originUrl}.\n` +
        `   Run 'git push -u origin main' BEFORE deploying to Cloudflare Pages.`,
    );
    process.exit(1);
  }

  if (Number(unpushed) > 0) {
    console.error(
      `❌ GIT SYNC GATE FAILED: ${unpushed} local commit(s) in ${topLevel} have NOT been pushed to origin/main (${originUrl}).\n` +
        `   Run 'git pull --rebase origin main && git push origin main' BEFORE deploying to Cloudflare Pages.`,
    );
    process.exit(1);
  }
}

const MIME_BY_EXT = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.wasm': 'application/wasm',
  '.woff2': 'font/woff2',
  '.mp4': 'video/mp4',
};

function walk(dir) {
  const out = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) out.push(...walk(full));
    else out.push(full);
  }
  return out;
}

async function main() {
  const args = process.argv.slice(2);
  const allowUnpushed = args.includes('--allow-unpushed');
  const jwtIdx = args.indexOf('--upload-with-jwt');
  let jwt = jwtIdx !== -1 ? args[jwtIdx + 1] : null;
  const deployIdx = args.indexOf('--deploy');
  const deployProject = deployIdx !== -1 ? args[deployIdx + 1] : null;
  const accountIdx = args.indexOf('--account-id');
  const accountId =
    (accountIdx !== -1 ? args[accountIdx + 1] : null) ||
    process.env.CLOUDFLARE_ACCOUNT_ID ||
    'da317bf0f09554a6e1d17b319533608f';

  const skipIndices = new Set();
  for (const idx of [jwtIdx, deployIdx, accountIdx]) {
    if (idx !== -1) {
      skipIndices.add(idx);
      skipIndices.add(idx + 1);
    }
  }
  const positional = args.filter((a, i) => a !== '--allow-unpushed' && !skipIndices.has(i));

  const [distArg = 'dist', outArg = `/tmp/${deployProject || 'pages'}-manifest.json`] = positional;
  const distDir = resolve(process.cwd(), distArg);
  if (!existsSync(distDir)) {
    console.error(`Missing dist directory: ${distDir}`);
    process.exit(1);
  }

  if (!allowUnpushed) {
    assertGitSynced(distDir);
  }

  const cfToken = process.env.CLOUDFLARE_API_TOKEN || '';
  if (deployProject && !jwt) {
    if (!cfToken) {
      throw new Error('Missing CLOUDFLARE_API_TOKEN environment variable required for --deploy');
    }
    const tokRes = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${accountId}/pages/projects/${deployProject}/upload-token`,
      { headers: { Authorization: `Bearer ${cfToken}` } },
    );
    const tokJson = await tokRes.json();
    if (!tokRes.ok || !tokJson.success || !tokJson.result?.jwt) {
      throw new Error(`Failed to fetch upload-token for ${deployProject} (${tokRes.status}): ${JSON.stringify(tokJson)}`);
    }
    jwt = tokJson.result.jwt;
  }

  const manifest = {};
  const assetMap = new Map();

  for (const file of walk(distDir)) {
    const relPosix = '/' + relative(distDir, file).split('\\').join(posix.sep);
    if (
      relPosix === '/_headers' ||
      relPosix === '/_redirects' ||
      relPosix === '/_routes.json' ||
      relPosix === '/_worker.js'
    ) {
      continue;
    }

    const buf = readFileSync(file);
    const b64 = buf.toString('base64');
    const ext = extname(file).toLowerCase();
    const contentType = MIME_BY_EXT[ext] || 'application/octet-stream';
    const key = createHash('sha256').update(b64 + ext).digest('hex').slice(0, 32);

    manifest[relPosix] = key;
    if (!assetMap.has(key)) {
      assetMap.set(key, {
        key,
        value: b64,
        metadata: { contentType },
        base64: true,
      });
    }
  }

  const assets = [...assetMap.values()];
  const hashes = [...assetMap.keys()];

  if (jwt) {
    // Check missing hashes first
    const checkRes = await fetch('https://api.cloudflare.com/client/v4/pages/assets/check-missing', {
      method: 'POST',
      headers: { Authorization: `Bearer ${jwt}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ hashes }),
    });
    const checkJson = await checkRes.json();
    if (!checkRes.ok || !checkJson.success) {
      throw new Error(`check-missing failed (${checkRes.status}): ${JSON.stringify(checkJson)}`);
    }
    const missingSet = new Set(checkJson.result || []);
    const toUpload = assets.filter((a) => missingSet.has(a.key));

    // Upload in batches of <=25 MB / 30 files
    let batch = [];
    let batchBytes = 0;
    const flushBatch = async () => {
      if (batch.length === 0) return;
      const upRes = await fetch('https://api.cloudflare.com/client/v4/pages/assets/upload', {
        method: 'POST',
        headers: { Authorization: `Bearer ${jwt}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(batch),
      });
      const upTxt = await upRes.text();
      if (!upRes.ok) throw new Error(`assets/upload failed (${upRes.status}): ${upTxt}`);
      batch = [];
      batchBytes = 0;
    };

    for (const item of toUpload) {
      if (batch.length >= 30 || batchBytes + item.value.length > 25_000_000) {
        await flushBatch();
      }
      batch.push(item);
      batchBytes += item.value.length;
    }
    await flushBatch();

    const upsertRes = await fetch('https://api.cloudflare.com/client/v4/pages/assets/upsert-hashes', {
      method: 'POST',
      headers: { Authorization: `Bearer ${jwt}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ hashes }),
    });
    if (!upsertRes.ok) {
      throw new Error(`upsert-hashes failed (${upsertRes.status}): ${await upsertRes.text()}`);
    }
    console.log(
      `[pack-pages-deploy] Uploaded ${toUpload.length}/${assets.length} new assets + upserted ${hashes.length} hashes directly via JWT!`,
    );
  }

  const headersPath = join(distDir, '_headers');
  const redirectsPath = join(distDir, '_redirects');
  const routesJsonPath = join(distDir, '_routes.json');
  const workerJsPath = join(distDir, '_worker.js');

  const headersText = existsSync(headersPath) ? readFileSync(headersPath, 'utf8') : null;
  const redirectsText = existsSync(redirectsPath) ? readFileSync(redirectsPath, 'utf8') : null;
  const routesJsonText = existsSync(routesJsonPath) ? readFileSync(routesJsonPath, 'utf8') : null;
  const workerJsText = existsSync(workerJsPath) ? readFileSync(workerJsPath, 'utf8') : null;

  // When --upload-with-jwt or --deploy is used, write ONLY the lightweight manifest + headers (saves ~400k tokens!)
  const outPayload = jwt
    ? {
        manifest,
        headersText,
        redirectsText,
      }
    : {
        manifest,
        assets,
        hashes,
        headersText,
        redirectsText,
      };

  writeFileSync(resolve(outArg), JSON.stringify(outPayload, null, 2));
  console.log(`[pack-pages-deploy] Wrote ${Object.keys(manifest).length}-route deployment manifest -> ${resolve(outArg)}`);

  if (deployProject) {
    const buildDeployForm = async (useWorkerBundle) => {
      const form = new FormData();
      form.append('manifest', JSON.stringify(manifest));
      if (headersText) {
        form.append('_headers', new Blob([headersText], { type: 'text/plain' }), '_headers');
      }
      if (redirectsText) {
        form.append('_redirects', new Blob([redirectsText], { type: 'text/plain' }), '_redirects');
      }
      if (routesJsonText) {
        form.append('_routes.json', new Blob([routesJsonText], { type: 'application/json' }), '_routes.json');
      }
      if (workerJsText) {
        if (useWorkerBundle) {
          const workerForm = new FormData();
          workerForm.append(
            'metadata',
            new Blob([JSON.stringify({ main_module: '_worker.js' })], { type: 'application/json' }),
            'metadata.json',
          );
          workerForm.append(
            '_worker.js',
            new Blob([workerJsText], { type: 'application/javascript+module' }),
            '_worker.js',
          );
          const bundleResp = new Response(workerForm);
          const bundleContentType = bundleResp.headers.get('Content-Type') || 'multipart/form-data';
          const bundleBuf = await bundleResp.arrayBuffer();
          form.append('_worker.bundle', new Blob([bundleBuf], { type: bundleContentType }), '_worker.bundle');
        } else {
          form.append('_worker.js', new Blob([workerJsText], { type: 'application/javascript+module' }), '_worker.js');
        }
      }
      return form;
    };

    let depRes = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${accountId}/pages/projects/${deployProject}/deployments`,
      {
        method: 'POST',
        headers: { Authorization: `Bearer ${cfToken}` },
        body: await buildDeployForm(true),
      },
    );
    let depJson = await depRes.json();

    if ((!depRes.ok || !depJson.success) && workerJsText) {
      depRes = await fetch(
        `https://api.cloudflare.com/client/v4/accounts/${accountId}/pages/projects/${deployProject}/deployments`,
        {
          method: 'POST',
          headers: { Authorization: `Bearer ${cfToken}` },
          body: await buildDeployForm(false),
        },
      );
      depJson = await depRes.json();
    }

    if (!depRes.ok || !depJson.success) {
      throw new Error(`Deployment to ${deployProject} failed (${depRes.status}): ${JSON.stringify(depJson)}`);
    }

    const dep = depJson.result;
    console.log(
      `[pack-pages-deploy] Deployed ${deployProject} (${dep.id}) -> ${dep.url} (environment: ${dep.environment})`,
    );
  }
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
