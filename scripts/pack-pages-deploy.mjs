#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, extname, join, posix, relative, resolve } from 'node:path';
import { verifyQaReceipt } from './record-qa-receipt.mjs';

/**
 * Zero-Token-Bloat Cloudflare Pages Direct Upload Packer & Asset Uploader (`v7.3`).
 *
 * Mechanical Git-Sync & Build-Freshness Gates (B1 Cross-Chat Guardrails):
 *   1. Clean working tree (`git status --porcelain` empty).
 *   2. Exact live remote parity (`HEAD === live origin/main` via lock-free `git ls-remote`,
 *      checked both before upload and immediately before creating the Pages deployment).
 *   3. Fresh `dist/` build (every tracked file in the app directory must be older than `dist/`,
 *      blocking stale builds after an edit or `git pull --rebase`).
 *   Override only for emergency debugging via `--allow-unpushed`.
 *
 * Workflow:
 * 1. Fetch short-lived upload JWT (200 bytes) via `cloudflare_cloudflare` MCP `execute` or `$CLOUDFLARE_API_TOKEN`:
 *      GET /accounts/${accountId}/pages/projects/<project>/upload-token
 * 2. Upload all heavy asset blobs directly from local Node (0 LLM context tokens, <2s!):
 *      node ~/repos/skills/scripts/pack-pages-deploy.mjs dist /tmp/<project>-manifest.json --upload-with-jwt "<JWT>"
 * 3. Create final Pages deployment passing only the tiny 2 KB `manifest` (+ `_headers` / `_redirects`).
 */

function runGit(repoCwd, gitArgs) {
  return execFileSync('git', gitArgs, {
    cwd: repoCwd,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  }).trim();
}

function assertLiveOriginMainParity(repoCwd, originUrl, phaseLabel = 'pre-upload') {
  const localHead = runGit(repoCwd, ['rev-parse', 'HEAD']);
  let remoteLine = '';
  try {
    remoteLine = runGit(repoCwd, ['ls-remote', 'origin', 'refs/heads/main']);
  } catch (err) {
    console.error(
      `❌ GIT SYNC GATE FAILED (${phaseLabel}): Could not query live origin/main from ${originUrl}.\n` +
        `   ${err?.message || err}\n` +
        `   Ensure network/GitHub auth is active before deploying to Cloudflare Pages.`,
    );
    process.exit(1);
  }

  const remoteMainSha = remoteLine.split(/\s+/)[0] || '';
  if (!remoteMainSha) {
    console.error(
      `❌ GIT SYNC GATE FAILED (${phaseLabel}): Remote branch 'refs/heads/main' not found on ${originUrl}.\n` +
        `   Run 'git push -u origin main' BEFORE deploying to Cloudflare Pages.`,
    );
    process.exit(1);
  }

  if (localHead !== remoteMainSha) {
    let localAhead = '?';
    try {
      localAhead = runGit(repoCwd, ['rev-list', '--count', 'origin/main..HEAD']);
    } catch {
      // ignore if local tracking ref is missing
    }
    console.error(
      `❌ GIT SYNC GATE FAILED (${phaseLabel}): Local HEAD (${localHead.slice(0, 7)}) != live origin/main (${remoteMainSha.slice(0, 7)}) on ${originUrl} (local ahead of cached origin/main: ${localAhead}).\n` +
        `   Another chat/agent pushed newer commits to main, or your local commits are not pushed yet.\n` +
        `   Required recovery before deploying:\n` +
        `     1. git pull --rebase origin main\n` +
        `     2. Rebuild (npm run build) + re-run tests & Pre-Deploy QA on the merged tree\n` +
        `     3. git push origin main\n` +
        `     4. Re-run pack-pages-deploy.mjs`,
    );
    process.exit(1);
  }
}

function assertDistFresh(appDir, distDir) {
  const distFiles = walk(distDir);
  if (distFiles.length === 0) {
    console.error(`❌ STALE BUILD GATE FAILED: ${distDir} contains no files. Run 'npm run build' first.`);
    process.exit(1);
  }

  let distNewestMs = 0;
  for (const f of distFiles) {
    const m = statSync(f).mtimeMs;
    if (m > distNewestMs) distNewestMs = m;
  }

  const trackedRaw = execFileSync('git', ['ls-files', '-z'], {
    cwd: appDir,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  const trackedFiles = trackedRaw.split('\0').filter(Boolean);

  const staleSources = [];
  for (const rel of trackedFiles) {
    if (rel === 'dist' || rel.startsWith('dist/') || rel === '.studio' || rel.startsWith('.studio/')) continue;
    const full = join(appDir, rel);
    if (!existsSync(full)) continue;
    const m = statSync(full).mtimeMs;
    if (m > distNewestMs + 1000) {
      staleSources.push(rel);
    }
  }

  if (staleSources.length > 0) {
    const preview = staleSources.slice(0, 5).join(', ') + (staleSources.length > 5 ? ` (+${staleSources.length - 5} more)` : '');
    console.error(
      `❌ STALE BUILD GATE FAILED: Tracked source file(s) in ${appDir} were modified AFTER dist/ was built:\n` +
        `   ${preview}\n` +
        `   This typically happens after editing files or running 'git pull --rebase origin main' without rebuilding.\n` +
        `   Rebuild ('npm run build'), re-run Pre-Deploy QA on the merged tree, and re-deploy.`,
    );
    process.exit(1);
  }
}

function assertGitSynced(distDir, isPreviewBranch = false) {
  const repoCwd = dirname(distDir);

  let topLevel;
  try {
    topLevel = runGit(repoCwd, ['rev-parse', '--show-toplevel']);
  } catch {
    console.error(
      `❌ GIT SYNC GATE FAILED: ${repoCwd} is not inside a git repository.\n` +
        `   All products MUST live inside ~/repos/web-apps/apps/<slug>/ and be pushed to origin/main before deploying.`,
    );
    process.exit(1);
  }

  let originUrl = '';
  try {
    originUrl = runGit(repoCwd, ['remote', 'get-url', 'origin']);
  } catch {
    console.error(
      `❌ GIT SYNC GATE FAILED: Repo ${topLevel} has no 'origin' remote configured.\n` +
        `   Configure origin (ashen0240/web-apps) and push main before deploying to Cloudflare Pages.`,
    );
    process.exit(1);
  }

  const dirty = runGit(repoCwd, ['status', '--porcelain']);
  if (dirty) {
    console.error(
      `❌ GIT SYNC GATE FAILED: Uncommitted changes detected in ${topLevel}:\n${dirty}\n` +
        `   Commit and push to origin/main BEFORE deploying to Cloudflare Pages.`,
    );
    process.exit(1);
  }

  if (!isPreviewBranch) {
    assertLiveOriginMainParity(repoCwd, originUrl, 'pre-upload');
  }
  assertDistFresh(repoCwd, distDir);

  if (!process.argv.includes('--skip-qa-receipt')) {
    const qaCheck = verifyQaReceipt(repoCwd);
    if (!qaCheck.ok) {
      console.error(`❌ DUAL-CRITIC QA RECEIPT GATE FAILED: ${qaCheck.reason}`);
      process.exit(1);
    }
  }

  return { repoCwd, originUrl, isPreviewBranch };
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
  const branchIdx = args.indexOf('--branch');
  const deployBranch = branchIdx !== -1 ? args[branchIdx + 1] : null;
  const isPreviewBranch = Boolean(deployBranch && deployBranch !== 'main' && deployBranch !== 'master');
  const accountIdx = args.indexOf('--account-id');
  const accountId =
    (accountIdx !== -1 ? args[accountIdx + 1] : null) ||
    process.env.CLOUDFLARE_ACCOUNT_ID ||
    'da317bf0f09554a6e1d17b319533608f';

  const skipIndices = new Set();
  for (const idx of [jwtIdx, deployIdx, branchIdx, accountIdx]) {
    if (idx !== -1) {
      skipIndices.add(idx);
      skipIndices.add(idx + 1);
    }
  }
  const positional = args.filter((a, i) => a !== '--allow-unpushed' && a !== '--skip-qa-receipt' && !skipIndices.has(i));

  const [distArg = 'dist', outArg = `/tmp/${deployProject || 'pages'}-manifest.json`] = positional;
  const distDir = resolve(process.cwd(), distArg);
  if (!existsSync(distDir)) {
    console.error(`Missing dist directory: ${distDir}`);
    process.exit(1);
  }

  let gitMeta = null;
  if (!allowUnpushed) {
    gitMeta = assertGitSynced(distDir, isPreviewBranch);
  }

  // HARD UNBYPASSABLE GATE: Every deploy MUST have a fresh, valid .studio/qa-receipt.json
  // (on initial launch: Browser QA + Dual-Critics + Legal Bot + Security Bot are ALL mandatory;
  //  on edit: Browser QA + Dual-Critics mandatory, Legal/Security mechanically risk-gated).
  const appDirForQa = dirname(distDir);
  const qaCheck = verifyQaReceipt(appDirForQa);
  if (!qaCheck.ok) {
    console.error(`❌ QA RECEIPT GATE FAILED (UNBYPASSABLE): ${qaCheck.reason}`);
    process.exit(1);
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
    if (gitMeta && !gitMeta.isPreviewBranch) {
      assertLiveOriginMainParity(gitMeta.repoCwd, gitMeta.originUrl, 'pre-deploy-flip');
    }
    const buildDeployForm = async (useWorkerBundle) => {
      const form = new FormData();
      form.append('manifest', JSON.stringify(manifest));
      if (deployBranch) {
        form.append('branch', deployBranch);
      }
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
