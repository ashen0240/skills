#!/usr/bin/env node
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

/**
 * Instant Bing / DuckDuckGo / Yahoo / Ecosia / Copilot / Yandex / Seznam IndexNow Pusher (`studio-pipeline` v7.7).
 *
 * Usage:
 *   node ~/repos/skills/scripts/ping-indexnow.mjs [projectDir] [--dry-run]
 *
 * Reads `seo-routes.json` (`siteUrl`, `indexNowKey`, and all public `routes`) and POSTs the batch
 * to `https://api.indexnow.org/indexnow` so non-Google search engines & Copilot/ChatGPT Search discover
 * new Hub tools and localized/spoke URLs within minutes of deployment.
 */

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const dirArg = args.find((a) => !a.startsWith('--')) || '.';
const repoDir = resolve(process.cwd(), dirArg);
const configPath = resolve(repoDir, 'seo-routes.json');

if (!existsSync(configPath)) {
  console.error(`[ping-indexnow] Missing ${configPath}`);
  process.exit(1);
}

const config = JSON.parse(readFileSync(configPath, 'utf8'));
const siteUrl = (process.env.VITE_SITE_URL || config.siteUrl || '').replace(/\/+$/, '');
const key = process.env.INDEXNOW_KEY || config.indexNowKey || '';

if (!siteUrl || siteUrl.includes('example.com') || siteUrl.includes('pages.dev')) {
  console.error(`[ping-indexnow] Refusing to ping non-production siteUrl "${siteUrl}". Set VITE_SITE_URL to live https://<hub>.com.`);
  process.exit(1);
}
if (!key || !/^[A-Za-z0-9-]{8,128}$/.test(key)) {
  console.error('[ping-indexnow] Missing valid `indexNowKey` (8-128 alphanumeric/hyphen chars) in seo-routes.json or INDEXNOW_KEY env var.');
  process.exit(1);
}

const host = new URL(siteUrl).host;
const urlList = (config.routes || [])
  .filter((r) => r.noindex !== true)
  .map((r) => {
    const p = !r.path || r.path === '/' ? '/' : `/${r.path.replace(/^\/+|\/+$/g, '')}/`;
    return `${siteUrl}${p}`;
  });

const payload = {
  host,
  key,
  keyLocation: `${siteUrl}/${key}.txt`,
  urlList,
};

const ENDPOINTS = [
  'https://api.indexnow.org/indexnow',
  'https://www.bing.com/indexnow',
  'https://yandex.com/indexnow',
];

async function main() {
  if (dryRun) {
    console.log(JSON.stringify({ status: 'DRY_RUN', endpoints: ENDPOINTS, urlCount: urlList.length, payload }, null, 2));
    return;
  }
  const results = await Promise.all(
    ENDPOINTS.map(async (endpoint) => {
      try {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json; charset=utf-8' },
          body: JSON.stringify(payload),
        });
        if (!res.ok) {
          const body = await res.text();
          return { ok: false, msg: `${endpoint} -> HTTP ${res.status}: ${body}` };
        }
        console.log(`[ping-indexnow] Submitted ${urlList.length} URL(s) for ${host} to ${new URL(endpoint).host} (HTTP ${res.status}).`);
        return { ok: true };
      } catch (err) {
        return { ok: false, msg: `${endpoint} -> ${err.message}` };
      }
    }),
  );
  const failures = results.filter((r) => !r.ok).map((r) => r.msg);
  if (failures.length > 0) {
    throw new Error(`IndexNow submission errors:\n  - ${failures.join('\n  - ')}`);
  }
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
