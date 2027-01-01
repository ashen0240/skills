#!/usr/bin/env node
/**
 * launch-submit.mjs — Autonomous Tier-0 & Brand-Only GitHub Launch Submission Runner (Step 12)
 *
 * Automates all zero-login / API-driven external launch & indexing submissions for a studio web app
 * while strictly enforcing Zero Public Personal Identity (hard-blocks personal handle `ashen0240`
 * and personal email `ashen0246@gmail.com`).
 *
 * Usage:
 *   node ~/repos/skills/scripts/launch-submit.mjs <appDir> [--dry-run] [--skip-search] [--skip-wayback] [--skip-github] [--force]
 *
 * Environment Variables (optional, auto-detected):
 *   BING_WEBMASTER_API_KEY   — Bing Webmaster SubmitUrlBatch API
 *   CRISPWEBTOOLS_GH_TOKEN   — Brand-only GitHub PAT (MUST NOT belong to `ashen0240`)
 *   CRISPWEBTOOLS_GH_OWNER   — Brand GitHub account/org login (default: inferred from token user)
 *   CRISPWEBTOOLS_GH_REPO    — Brand directory repo name (default: `local-first-web-tools`)
 */

import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const FORBIDDEN_IDENTITIES = ['ashen0240', 'ashen0246@gmail.com'];

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const skipSearch = args.includes('--skip-search');
const skipWayback = args.includes('--skip-wayback');
const skipGithub = args.includes('--skip-github');
const force = args.includes('--force');
const appArg = args.find((a) => !a.startsWith('--'));

if (!appArg) {
  console.error('Usage: node scripts/launch-submit.mjs <appDir> [--dry-run] [--skip-search] [--skip-wayback] [--skip-github] [--force]');
  process.exit(1);
}

const appDir = resolve(process.cwd(), appArg);
const seoRoutesPath = join(appDir, 'seo-routes.json');
if (!existsSync(seoRoutesPath)) {
  console.error(`[launch-submit] Missing seo-routes.json in ${appDir}`);
  process.exit(1);
}

const seoCfg = JSON.parse(readFileSync(seoRoutesPath, 'utf8'));
const siteUrl = String(seoCfg.siteUrl || '').replace(/\/+$/, '');
if (!siteUrl || siteUrl.includes('pages.dev') || siteUrl.includes('example.com')) {
  console.error(`[launch-submit] Refusing to submit non-production siteUrl: "${siteUrl}"`);
  process.exit(1);
}

const domain = new URL(siteUrl).host.replace(/^www\./i, '').toLowerCase();
const brandName = seoCfg.brandName || basename(appDir);
const contactEmail = `hello@${domain}`;
const defaultLang = seoCfg.defaultLang || 'en';
const homeRoute = (seoCfg.routes || []).find((r) => r.path === '/') || {};
const tagline = seoCfg.tagline || homeRoute.description || '';
const moneySpokes = (seoCfg.routes || [])
  .filter((r) => {
    if (r.noindex === true) return false;
    const p = r.path === '/' ? '/' : `/${String(r.path || '').replace(/^\/+|\/+$/g, '')}/`;
    if (p === '/' || /^\/(?:privacy|terms|contact|about|sitemap)\/$/i.test(p)) return false;
    return (r.lang || defaultLang) === defaultLang;
  })
  .slice(0, 5)
  .map((r) => ({
    path: `/${String(r.path || '').replace(/^\/+|\/+$/g, '')}/`,
    url: `${siteUrl}/${String(r.path || '').replace(/^\/+|\/+$/g, '')}/`,
    title: r.h1 || r.title || r.path,
  }));

const ledgerPath = join(appDir, 'submissions.json');
const ledger = existsSync(ledgerPath)
  ? JSON.parse(readFileSync(ledgerPath, 'utf8'))
  : { schemaVersion: 1, brandName, domain, siteUrl, entries: {} };

function saveLedger() {
  if (dryRun) return;
  ledger.updatedAt = new Date().toISOString();
  writeFileSync(ledgerPath, `${JSON.stringify(ledger, null, 2)}\n`);
}

function recordEntry(id, status, detail, url = '') {
  ledger.entries[id] = {
    status,
    url,
    detail,
    updatedAt: new Date().toISOString(),
  };
  saveLedger();
}

function alreadyDone(id) {
  return !force && ledger.entries[id]?.status === 'submitted';
}

function assertBrandOnly(text, label) {
  const low = String(text || '').toLowerCase();
  for (const bad of FORBIDDEN_IDENTITIES) {
    if (low.includes(bad)) {
      throw new Error(`PRIVACY GUARDRAIL BLOCKED: ${label} contains forbidden personal identity "${bad}". Use a brand-only account/token.`);
    }
  }
}

async function runSearchEngines() {
  console.log('\n--- [1/3] Search Engines (IndexNow + GSC + Bing URL Batch) ---');
  if (dryRun) {
    console.log(`  [dry-run] Would run ping-indexnow.mjs, sync-seo-google.mjs --no-inspect, and Bing SubmitUrlBatch for ${siteUrl}/ (+ ${moneySpokes.length} spokes)`);
    return;
  }

  // IndexNow
  try {
    execFileSync(process.execPath, [join(__dirname, 'ping-indexnow.mjs'), appDir], { stdio: 'pipe' });
    recordEntry('indexnow', 'submitted', 'IndexNow pinged', `${siteUrl}/sitemap.xml`);
    console.log('  [PASS] IndexNow pinged');
  } catch (e) {
    console.log(`  [WARN] IndexNow: ${e.message.split('\n')[0]}`);
  }

  // Bing SubmitUrlBatch (respecting daily quota)
  const bingKey = (process.env.BING_WEBMASTER_API_KEY || '').trim();
  if (bingKey) {
    try {
      const qRes = await fetch(
        `https://ssl.bing.com/webmaster/api.svc/json/GetUrlSubmissionQuota?apikey=${encodeURIComponent(bingKey)}&siteUrl=${encodeURIComponent(`${siteUrl}/`)}`,
      );
      const qData = await qRes.json();
      const quota = Number(qData?.d?.DailyQuota ?? 0);
      const candidates = [`${siteUrl}/`, ...moneySpokes.map((s) => s.url)].slice(0, Math.max(0, quota));
      if (candidates.length > 0) {
        const subRes = await fetch(
          `https://ssl.bing.com/webmaster/api.svc/json/SubmitUrlBatch?apikey=${encodeURIComponent(bingKey)}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json; charset=utf-8' },
            body: JSON.stringify({ siteUrl: `${siteUrl}/`, urlList: candidates }),
          },
        );
        if (subRes.ok) {
          recordEntry('bing-url-batch', 'submitted', `Submitted ${candidates.length} URL(s) (quota=${quota})`, `${siteUrl}/`);
          console.log(`  [PASS] Bing SubmitUrlBatch: ${candidates.length} URL(s) submitted (HTTP ${subRes.status})`);
        } else {
          console.log(`  [WARN] Bing SubmitUrlBatch HTTP ${subRes.status}`);
        }
      } else {
        console.log(`  [SKIP] Bing DailyQuota is 0 for ${siteUrl}/`);
      }
    } catch (e) {
      console.log(`  [WARN] Bing URL Batch failed: ${e.message}`);
    }
  } else {
    console.log('  [SKIP] $BING_WEBMASTER_API_KEY not set');
  }
}

async function runWayback() {
  console.log('\n--- [2/3] Internet Archive (Wayback Machine) ---');
  if (alreadyDone('wayback')) {
    console.log(`  [SKIP] Already archived (${ledger.entries.wayback.url})`);
    return;
  }
  if (dryRun) {
    console.log(`  [dry-run] Would request https://web.archive.org/save/${siteUrl}/`);
    return;
  }
  try {
    const r = await fetch(`https://web.archive.org/save/${siteUrl}/`, {
      method: 'GET',
      redirect: 'manual',
      signal: AbortSignal.timeout(20000),
    });
    const loc = r.headers.get('content-location') || r.headers.get('location') || '';
    if (r.status === 200 || r.status === 302) {
      const snapUrl = loc.startsWith('http') ? loc : loc ? `https://web.archive.org${loc}` : `https://web.archive.org/web/*/${siteUrl}/`;
      recordEntry('wayback', 'submitted', `HTTP ${r.status}`, snapUrl);
      console.log(`  [PASS] Wayback Machine saved -> ${snapUrl}`);
    } else {
      console.log(`  [WARN] Wayback Machine returned HTTP ${r.status}`);
    }
  } catch (e) {
    console.log(`  [WARN] Wayback Machine error: ${e.message}`);
  }
}

async function runBrandGithubHub() {
  console.log('\n--- [3/3] Brand-Only GitHub Directory Hub ---');
  const ghToken = (process.env.CRISPWEBTOOLS_GH_TOKEN || '').trim();
  if (!ghToken) {
    console.log('  [SKIP] $CRISPWEBTOOLS_GH_TOKEN not set.');
    console.log('         One-time unlock: create a brand-only GitHub account (e.g. crispwebtools using hello@crispwebtools.com),');
    console.log('         generate a PAT with public_repo scope, and export CRISPWEBTOOLS_GH_TOKEN.');
    return;
  }

  const ghHeaders = {
    Authorization: `Bearer ${ghToken}`,
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'crispwebtools-launch-submit',
  };

  // HARD PRIVACY GUARDRAIL: Verify token identity is NEVER personal account `ashen0240`
  const meRes = await fetch('https://api.github.com/user', { headers: ghHeaders });
  if (!meRes.ok) {
    throw new Error(`Brand GitHub token check failed (HTTP ${meRes.status})`);
  }
  const me = await meRes.json();
  assertBrandOnly(me.login, 'GitHub token login');
  assertBrandOnly(me.email || '', 'GitHub token email');
  assertBrandOnly(me.name || '', 'GitHub token name');

  const owner = (process.env.CRISPWEBTOOLS_GH_OWNER || me.login).trim();
  const repo = (process.env.CRISPWEBTOOLS_GH_REPO || 'local-first-web-tools').trim();
  assertBrandOnly(owner, 'CRISPWEBTOOLS_GH_OWNER');

  console.log(`  [OK] Brand-only GitHub identity verified: ${me.login} -> ${owner}/${repo}`);
  if (dryRun) {
    console.log(`  [dry-run] Would ensure ${owner}/${repo} + GitHub Pages and upsert ${brandName} (${siteUrl}/) into README.md & index.html`);
    return;
  }

  // Ensure repo exists
  const repoRes = await fetch(`https://api.github.com/repos/${owner}/${repo}`, { headers: ghHeaders });
  if (repoRes.status === 404) {
    const createUrl = owner.toLowerCase() === me.login.toLowerCase()
      ? 'https://api.github.com/user/repos'
      : `https://api.github.com/orgs/${owner}/repos`;
    const cRes = await fetch(createUrl, {
      method: 'POST',
      headers: { ...ghHeaders, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: repo,
        description: 'Open directory and WebMCP/llms.txt index of CrispWebTools local-first browser utilities',
        private: false,
        auto_init: true,
      }),
    });
    if (!cRes.ok) throw new Error(`Failed creating ${owner}/${repo}: HTTP ${cRes.status}`);
    console.log(`  [PASS] Created brand-only repo ${owner}/${repo}`);
  }

  // Upsert entry into README.md via GitHub Contents API
  const readmeUrl = `https://api.github.com/repos/${owner}/${repo}/contents/README.md`;
  const rGet = await fetch(readmeUrl, { headers: ghHeaders });
  let curReadme = '# Local-First Web Tools (CrispWebTools)\n\nFree, zero-upload browser utilities with `llms.txt` and WebMCP support.\n\n';
  let sha;
  if (rGet.ok) {
    const j = await rGet.json();
    sha = j.sha;
    curReadme = Buffer.from(j.content, 'base64').toString('utf8');
  }
  const spokeLinks = moneySpokes.map((s) => `[${s.title}](${s.url})`).join(' · ');
  const entryLine = `- **[${brandName}](${siteUrl}/)** — ${tagline} ([llms.txt](${siteUrl}/llms.txt))${spokeLinks ? `\n  - Guides: ${spokeLinks}` : ''}`;

  if (!curReadme.includes(`${siteUrl}/`)) {
    const nextReadme = `${curReadme.trimEnd()}\n${entryLine}\n`;
    const putRes = await fetch(readmeUrl, {
      method: 'PUT',
      headers: { ...ghHeaders, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: `docs: add ${brandName} (${domain}) to local-first web tools directory`,
        content: Buffer.from(nextReadme, 'utf8').toString('base64'),
        ...(sha ? { sha } : {}),
      }),
    });
    if (!putRes.ok) throw new Error(`Failed updating README.md: HTTP ${putRes.status}`);
    console.log(`  [PASS] Added ${brandName} to ${owner}/${repo}/README.md`);
  } else {
    console.log(`  [SKIP] ${brandName} already listed in ${owner}/${repo}/README.md`);
  }

  // Ensure GitHub Pages is enabled
  await fetch(`https://api.github.com/repos/${owner}/${repo}/pages`, {
    method: 'POST',
    headers: { ...ghHeaders, 'Content-Type': 'application/json' },
    body: JSON.stringify({ source: { branch: 'main', path: '/' } }),
  }).catch(() => {});

  const pagesUrl = `https://${owner.toLowerCase()}.github.io/${repo}/`;
  recordEntry('brand-github-hub', 'submitted', `Listed in ${owner}/${repo}`, pagesUrl);
}

async function main() {
  console.log(`\n=== launch-submit.mjs :: ${brandName} (${siteUrl}/) ===`);
  console.log(`  Contact: ${contactEmail} | Money spokes: ${moneySpokes.length} | Ledger: ${ledgerPath}`);
  assertBrandOnly(brandName, 'brandName');
  assertBrandOnly(contactEmail, 'contactEmail');

  if (!skipSearch) await runSearchEngines();
  if (!skipWayback) await runWayback();
  if (!skipGithub) await runBrandGithubHub();

  console.log('\nDone. For login/CAPTCHA Tier 1–4 directories, run:');
  console.log(`  node ~/repos/skills/scripts/launch-submit-local.mjs ${appArg} --tier=1`);
}

main().catch((err) => {
  console.error(`[launch-submit] ERROR: ${err.message}`);
  process.exit(1);
});
