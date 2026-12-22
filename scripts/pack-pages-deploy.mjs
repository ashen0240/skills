#!/usr/bin/env node
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { extname, join, posix, relative, resolve } from 'node:path';

/**
 * Zero-Token-Bloat Cloudflare Pages Direct Upload Packer & Asset Uploader (`v7.1`).
 *
 * Workflow:
 * 1. Fetch short-lived upload JWT (200 bytes) via `cloudflare_cloudflare` MCP `execute`:
 *      GET /accounts/${accountId}/pages/projects/<project>/upload-token
 * 2. Upload all heavy asset blobs directly from local Node (0 LLM context tokens, <2s!):
 *      node ~/repos/skills/scripts/pack-pages-deploy.mjs dist /tmp/<project>-manifest.json --upload-with-jwt "<JWT>"
 * 3. Create final Pages deployment via `cloudflare_cloudflare` MCP `execute` passing only the tiny 2 KB
 *    `manifest` (+ `_headers` / `_redirects`) from `/tmp/<project>-manifest.json`!
 */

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
  const jwtIdx = args.indexOf('--upload-with-jwt');
  const jwt = jwtIdx !== -1 ? args[jwtIdx + 1] : null;
  const positional = args.filter((_, i) => i !== jwtIdx && (jwtIdx === -1 || i !== jwtIdx + 1));

  const [distArg = 'dist', outArg = '/tmp/pages-manifest.json'] = positional;
  const distDir = resolve(process.cwd(), distArg);
  if (!existsSync(distDir)) {
    console.error(`Missing dist directory: ${distDir}`);
    process.exit(1);
  }

  const manifest = {};
  const assetMap = new Map();

  for (const file of walk(distDir)) {
    const relPosix = '/' + relative(distDir, file).split('\\').join(posix.sep);
    if (relPosix === '/_headers' || relPosix === '/_redirects' || relPosix === '/_routes.json') continue;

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

  // When --upload-with-jwt is used, write ONLY the lightweight manifest + headers (saves ~400k tokens!)
  const outPayload = jwt
    ? {
        manifest,
        headersText: existsSync(headersPath) ? readFileSync(headersPath, 'utf8') : null,
        redirectsText: existsSync(redirectsPath) ? readFileSync(redirectsPath, 'utf8') : null,
      }
    : {
        manifest,
        assets,
        hashes,
        headersText: existsSync(headersPath) ? readFileSync(headersPath, 'utf8') : null,
        redirectsText: existsSync(redirectsPath) ? readFileSync(redirectsPath, 'utf8') : null,
      };

  writeFileSync(resolve(outArg), JSON.stringify(outPayload, null, 2));
  console.log(`[pack-pages-deploy] Wrote ${Object.keys(manifest).length}-route deployment manifest -> ${resolve(outArg)}`);
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
