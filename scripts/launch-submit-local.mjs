#!/usr/bin/env node
/**
 * launch-submit-local.mjs — Semi-Automated Local Autofill Runner for Tier 1–4 Directories
 *
 * Run on your local machine (with a visible Chromium window + persistent brand-only profile)
 * to turn 30+ login/CAPTCHA directory submissions into a ~5–10 minute click-through.
 *
 * NEVER solves or bypasses CAPTCHAs/Turnstile — opens each directory, auto-fills brand-only
 * fields (name, URL, tagline, description, hello@<domain>, logo/OG upload), and pauses so
 * you can click Sign-in / CAPTCHA / Submit, then logs status into `<appDir>/submissions.json`.
 *
 * Usage:
 *   node ~/repos/skills/scripts/launch-submit-local.mjs <appDir> [--tier=1|2|3|4|all] [--only=alternativeto,saashub] [--profile=~/.crispwebtools-browser] [--dry-run]
 */

import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { homedir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { createInterface } from 'node:readline/promises';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const REGISTRY_PATH = join(__dirname, 'data', 'launch-directories.json');
const FORBIDDEN_IDENTITIES = ['ashen0240', 'ashen0246@gmail.com'];

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const force = args.includes('--force');
const includeInactive = args.includes('--include-inactive');
const tierArg = (args.find((a) => a.startsWith('--tier=')) || '--tier=all').slice('--tier='.length);
const priorityArg = (args.find((a) => a.startsWith('--priority=')) || '').slice('--priority='.length).trim().toLowerCase();
const onlyArg = args.find((a) => a.startsWith('--only='));
const onlySet = onlyArg ? new Set(onlyArg.slice('--only='.length).split(',').map((s) => s.trim().toLowerCase()).filter(Boolean)) : null;
const profileArg = (args.find((a) => a.startsWith('--profile=')) || '').slice('--profile='.length);
const profileDir = resolve(profileArg ? profileArg.replace(/^~/, homedir()) : join(homedir(), '.crispwebtools-browser'));
const appArg = args.find((a) => !a.startsWith('--'));
const PRIORITY_RANK = { low: 1, medium: 2, high: 3 };

if (!appArg) {
  console.error('Usage: node scripts/launch-submit-local.mjs <appDir> [--tier=1|2|3|4|all] [--only=id1,id2] [--profile=~/.crispwebtools-browser] [--dry-run]');
  process.exit(1);
}

const appDir = resolve(process.cwd(), appArg);
const seoRoutesPath = join(appDir, 'seo-routes.json');
if (!existsSync(seoRoutesPath)) {
  console.error(`[launch-submit-local] Missing seo-routes.json in ${appDir}`);
  process.exit(1);
}

const seoCfg = JSON.parse(readFileSync(seoRoutesPath, 'utf8'));
const registry = JSON.parse(readFileSync(REGISTRY_PATH, 'utf8'));
const siteUrl = String(seoCfg.siteUrl || '').replace(/\/+$/, '');
const domain = new URL(siteUrl).host.replace(/^www\./i, '').toLowerCase();
const brandName = seoCfg.brandName || basename(appDir);
const contactEmail = `hello@${domain}`;
function trimToWordBoundary(text, maxLen = 120) {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  const sliced = clean.slice(0, maxLen + 1);
  const lastSpace = sliced.lastIndexOf(' ');
  const base = lastSpace > 40 ? sliced.slice(0, lastSpace) : clean.slice(0, maxLen);
  return base.replace(/[,;:\-–—]+$/, '').trim();
}

const homeRoute = (seoCfg.routes || []).find((r) => r.path === '/') || {};
const tagline = trimToWordBoundary(seoCfg.tagline || homeRoute.description || '', 120);
const longDesc = [homeRoute.description, homeRoute.lead].filter(Boolean).join(' ').trim() || tagline;
const iconPath = [join(appDir, 'public', 'icon-512.png'), join(appDir, 'public', 'apple-touch-icon.png')].find((p) => existsSync(p)) || '';
const ogPath = [join(appDir, 'public', 'og-image.png'), join(appDir, 'dist', 'og-image.png')].find((p) => existsSync(p)) || '';

for (const bad of FORBIDDEN_IDENTITIES) {
  if (`${brandName} ${contactEmail} ${longDesc}`.toLowerCase().includes(bad)) {
    console.error(`[launch-submit-local] PRIVACY GUARDRAIL BLOCKED: payload contains forbidden personal identity "${bad}"`);
    process.exit(1);
  }
}

const ledgerPath = join(appDir, 'submissions.json');
const ledger = existsSync(ledgerPath)
  ? JSON.parse(readFileSync(ledgerPath, 'utf8'))
  : { schemaVersion: 1, brandName, domain, siteUrl, entries: {} };

function saveLedger() {
  if (dryRun) return;
  ledger.updatedAt = new Date().toISOString();
  writeFileSync(ledgerPath, `${JSON.stringify(ledger, null, 2)}\n`);
}

const appPriority = PRIORITY_RANK[priorityArg]
  ? priorityArg
  : PRIORITY_RANK[(ledger.priority || seoCfg.priority || '').toLowerCase()]
    ? (ledger.priority || seoCfg.priority).toLowerCase()
    : 'medium';
const appRank = PRIORITY_RANK[appPriority];
const isStudioHub = Boolean(ledger.isStudioHub || basename(appDir) === 'crispwebtools');

const targets = registry.directories.filter((d) => {
  if (onlySet) return onlySet.has(d.id.toLowerCase());
  if (!includeInactive && d.status && d.status !== 'active') return false;
  if (d.studioOnly && !isStudioHub) return false;
  if (appRank < (PRIORITY_RANK[d.minAppPriority] || 2)) return false;
  if (tierArg === 'all') return d.tier >= 0 && d.tier <= 4;
  return String(d.tier) === String(tierArg);
}).filter((d) => force || ledger.entries[d.id]?.status !== 'submitted');

console.log(`\n=== launch-submit-local.mjs :: ${brandName} (${siteUrl}/) [priority=${appPriority.toUpperCase()}] ===`);
console.log(`  Brand Email: ${contactEmail}`);
console.log(`  Tagline:     ${tagline}`);
console.log(`  Icon:        ${iconPath || '(none)'}`);
console.log(`  OG Image:    ${ogPath || '(none)'}`);
console.log(`  Profile:     ${profileDir}`);
console.log(`  Queue:       ${targets.length} active directory(ies) [tier=${tierArg}, priority=${appPriority}]`);

if (targets.length === 0) {
  console.log('\nAll matching directories are already marked submitted in submissions.json (pass --force to revisit).');
  process.exit(0);
}

if (dryRun) {
  for (const d of targets) {
    console.log(`  [T${d.tier} · DR ${String(d.dr).padStart(2)} · ${d.follow.padEnd(8)}] ${d.id.padEnd(20)} -> ${d.submitUrl}`);
  }
  process.exit(0);
}

async function autofillPage(page) {
  const filled = await page.evaluate(({ brandName, siteUrl, contactEmail, tagline, longDesc }) => {
    const hits = [];
    const setVal = (el, val) => {
      if (!el || el.value) return false;
      const proto = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      const setter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;
      if (setter) setter.call(el, val);
      else el.value = val;
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
      return true;
    };
    const fields = Array.from(document.querySelectorAll('input:not([type=hidden]):not([type=submit]):not([type=button]):not([type=checkbox]):not([type=radio]):not([type=file]), textarea'));
    for (const el of fields) {
      if (el.disabled || el.readOnly || el.offsetParent === null) continue;
      const meta = `${el.name || ''} ${el.id || ''} ${el.placeholder || ''} ${el.getAttribute('aria-label') || ''}`.toLowerCase();
      if (el.type === 'email' || meta.includes('email')) {
        if (setVal(el, contactEmail)) hits.push('email');
      } else if (el.type === 'url' || /\b(url|website|link|homepage|domain)\b/.test(meta)) {
        if (setVal(el, `${siteUrl}/`)) hits.push('url');
      } else if (/\b(tagline|slogan|short|summary|one.?liner)\b/.test(meta)) {
        if (setVal(el, tagline)) hits.push('tagline');
      } else if (el.tagName === 'TEXTAREA' || /\b(desc|about|pitch|details)\b/.test(meta)) {
        if (setVal(el, longDesc)) hits.push('description');
      } else if (/\b(name|title|product|startup|tool|app)\b/.test(meta) && !meta.includes('your name') && !meta.includes('first')) {
        if (setVal(el, brandName)) hits.push('name');
      }
    }
    return hits;
  }, { brandName, siteUrl, contactEmail, tagline, longDesc });

  // Attach logo / screenshot to visible file inputs if present
  const fileInputs = await page.locator('input[type="file"]').all();
  for (const fi of fileInputs) {
    try {
      const hint = ((await fi.getAttribute('name')) || '' + ' ' + ((await fi.getAttribute('id')) || '')).toLowerCase();
      const asset = hint.includes('logo') || hint.includes('icon') ? (iconPath || ogPath) : (ogPath || iconPath);
      if (asset) {
        await fi.setInputFiles(asset);
        filled.push(`file(${basename(asset)})`);
      }
    } catch {
      // Ignore hidden/restricted file inputs
    }
  }
  return filled;
}

async function loadPlaywright() {
  try {
    return await import('playwright');
  } catch {
    const candidates = [
      join(homedir(), '.local', 'playwright', 'node_modules', 'playwright', 'package.json'),
    ];
    try {
      const globalRoot = execFileSync('npm', ['root', '-g'], { encoding: 'utf8' }).trim();
      candidates.unshift(join(globalRoot, 'playwright', 'package.json'));
    } catch {
      // Ignore npm root lookup failure
    }
    for (const pkgPath of candidates) {
      if (existsSync(pkgPath)) {
        return createRequire(pkgPath)('playwright');
      }
    }
    throw new Error('Playwright not found in local, global, or ~/.local/playwright');
  }
}

async function main() {
  let chromium;
  try {
    ({ chromium } = await loadPlaywright());
  } catch {
    console.error('\n[launch-submit-local] Playwright is not installed in this Node path.');
    console.error('Install once locally with: npm i -g playwright && npx playwright install chromium');
    process.exit(1);
  }

  const context = await chromium.launchPersistentContext(profileDir, {
    headless: false,
    viewport: { width: 1280, height: 860 },
  });
  const page = context.pages()[0] || (await context.newPage());
  const rl = createInterface({ input: process.stdin, output: process.stdout });

  try {
    for (let i = 0; i < targets.length; i++) {
      const d = targets[i];
      console.log(`\n[${i + 1}/${targets.length}] ${d.name} (Tier ${d.tier} · DR ${d.dr} · ${d.follow})`);
      console.log(`  URL:   ${d.submitUrl}`);
      console.log(`  Notes: ${d.notes}`);
      console.log(`  Paste: Name="${brandName}" | URL="${siteUrl}/" | Email="${contactEmail}"`);
      try {
        await page.goto(d.submitUrl, { waitUntil: 'domcontentloaded', timeout: 20000 });
        const filled = await autofillPage(page);
        console.log(`  Autofilled: ${filled.length > 0 ? filled.join(', ') : '(none — login first, then type "f" to re-autofill)'}`);
      } catch (e) {
        console.log(`  [WARN] Page load issue: ${e.message.split('\n')[0]}`);
      }

      while (true) {
        const ans = (await rl.question('  Action [Enter=submitted, f=re-autofill, s=skip, b=blocked, q=quit]: ')).trim().toLowerCase();
        if (ans === 'f') {
          const filled = await autofillPage(page);
          console.log(`  Re-autofilled: ${filled.length > 0 ? filled.join(', ') : '(none)'}`);
          continue;
        }
        if (ans === 'q') return;
        if (ans === 's') {
          console.log('  -> Skipped (will appear again next run)');
          break;
        }
        if (ans === 'b') {
          ledger.entries[d.id] = { status: 'blocked', url: d.submitUrl, detail: 'Marked blocked by user', updatedAt: new Date().toISOString() };
          saveLedger();
          console.log('  -> Recorded as blocked');
          break;
        }
        ledger.entries[d.id] = { status: 'submitted', url: page.url(), detail: 'Submitted via launch-submit-local', updatedAt: new Date().toISOString() };
        saveLedger();
        console.log('  -> Recorded as SUBMITTED in submissions.json');
        break;
      }
    }
  } finally {
    rl.close();
    await context.close();
  }
}

main().catch((err) => {
  console.error(`[launch-submit-local] ERROR: ${err.message}`);
  process.exit(1);
});
