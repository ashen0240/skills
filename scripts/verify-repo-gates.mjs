#!/usr/bin/env node
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';

/**
 * Deterministic <1s Pre-Critic Verification & Anti-AI-Slop Gate (`studio-pipeline` v7.2).
 * Combines:
 *   - Lauren Tan ("All Code Is Slop (Except Mine)" / Grok Build): Linters & deterministic scripts over prose.
 *   - Paul Bakaus (`Impeccable`) + Anthropic (`frontend-design`) + Subframe (`<design_taste>`):
 *     Mechanical detection of AI-UI slop tells before LLM Critics ever run!
 *
 * Usage:
 *   node ~/repos/skills/scripts/verify-repo-gates.mjs <repoDir> [--stage=core|ui|prod]
 */

const [, , repoArg = '.', stageArg = '--stage=prod'] = process.argv;
const repoDir = resolve(process.cwd(), repoArg);
const stage = (stageArg.split('=')[1] || 'prod').toLowerCase();

const failures = [];
const checks = [];

function pass(msg) {
  checks.push(`✓ ${msg}`);
}
function fail(msg) {
  failures.push(`✕ ${msg}`);
}

function walkFiles(dir, exts) {
  if (!existsSync(dir)) return [];
  const out = [];
  for (const entry of readdirSync(dir)) {
    if (entry === 'node_modules' || entry === 'dist' || entry === '.git') continue;
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) out.push(...walkFiles(full, exts));
    else if (!exts || exts.some((e) => full.endsWith(e))) out.push(full);
  }
  return out;
}

function readPngDimensions(pngPath) {
  const buf = readFileSync(pngPath);
  if (buf.length < 24 || buf.toString('ascii', 1, 4) !== 'PNG') return null;
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

// 1. Codebase-as-a-Garden, Lauren Tan View-Effect Ban & Meta-Leakage Check
const srcFiles = walkFiles(join(repoDir, 'src'), ['.ts', '.tsx']);
let rawViewUseEffects = 0;
let todoMarkers = 0;
let uiUnicodeIconLeaks = 0;
let uiNumberedEyebrowLeaks = 0;

// Unicode glyphs commonly abused by LLMs instead of real consistent-stroke <svg> icons
const FAUX_ICON_GLYPH_RE = /[✦⏳★↺⌖]|['"`]✓\s+|[>}][\s]*✓\s+[A-Za-z0-9]/;
const NUMBERED_EYEBROW_RE = /[>}][\s]*[1-9]\s*·\s*[A-Z]{3,}/;

for (const file of srcFiles) {
  const text = readFileSync(file, 'utf8');
  if (!file.endsWith('.test.ts') && /\b(TODO|FIXME|HACK)\b/.test(text)) {
    todoMarkers++;
    fail(`Leftover TODO/FIXME/HACK marker in ${file} (Codebase-as-a-Garden rule).`);
  }
  const isUiView =
    (file.includes('/src/components/') || file.endsWith('/src/App.tsx')) && !file.endsWith('.test.tsx');
  if (isUiView) {
    if (/\buseEffect\s*\(/.test(text)) {
      rawViewUseEffects++;
      fail(
        `Raw useEffect() found in UI view ${file}. Extract audited browser subscriptions into src/lib/hooks/use*.ts.`,
      );
    }
    if (stage !== 'core' && FAUX_ICON_GLYPH_RE.test(text)) {
      uiUnicodeIconLeaks++;
      fail(
        `AI-Slop Unicode glyph faux-icon ("✓ ", ✦, ⏳, ★, ↺, ⌖) found in ${file}. Use clean consistent-stroke inline <svg> icons or recessed active track styling instead.`,
      );
    }
    if (stage !== 'core' && NUMBERED_EYEBROW_RE.test(text)) {
      uiNumberedEyebrowLeaks++;
      fail(
        `AI-Slop numbered ALL-CAPS kicker ("1 · SECTION") found in ${file}. Use calm sentence-case section labels.`,
      );
    }
  }
}
if (todoMarkers === 0) pass('Zero TODO/FIXME/HACK debt markers in src/');
if (rawViewUseEffects === 0) pass('Zero raw useEffect() calls in UI views (src/components/** & App.tsx)');
if (stage !== 'core' && uiUnicodeIconLeaks === 0) {
  pass('Zero Unicode faux-icon glyphs ("✓ ", ✦, ⏳, ★, ↺, ⌖) in UI views');
}
if (stage !== 'core' && uiNumberedEyebrowLeaks === 0) {
  pass('Zero numbered ALL-CAPS middle-dot kickers ("1 · SECTION") in UI views');
}

const stepDocs = walkFiles(join(repoDir, 'docs', 'steps'), ['.md']);
for (const doc of stepDocs) {
  const text = readFileSync(doc, 'utf8');
  if (/\(Turn\s+\d+\s+Revision/i.test(text)) {
    fail(`Internal pipeline meta-label "(Turn N Revision...)" leaked into ${doc}.`);
  }
}

if (stage === 'core') {
  finish();
}

// 1b. Impeccable CSS & Typography Anti-Slop Checks (`Step 06+`)
const indexCssPath = join(repoDir, 'src', 'index.css');
const indexHtmlPath = join(repoDir, 'index.html');
if (existsSync(indexCssPath)) {
  const css = readFileSync(indexCssPath, 'utf8');
  if (/--bg:\s*#(0b0e14|0b0f19|0f172a|111827)\b/i.test(css)) {
    fail(
      'src/index.css uses generic blue-tinted Tailwind dark-navy (--bg: #0b0e14 / #0b0f19 / #0f172a / #111827). Use Daylight paper/stone or True Achromatic Obsidian/Zinc (#0c0c0e / #111113 / #141416).',
    );
  } else {
    pass('Palette tokens free of generic blue-tinted dark-navy (#0B0F19 / #0B0E14) AI tell');
  }
  if (/\.([a-z0-9_-]*kicker|[a-z0-9_-]*eyebrow)\s*\{[^}]*text-transform:\s*uppercase/i.test(css)) {
    fail('src/index.css defines an uppercase .kicker/.eyebrow class (banned by Impeccable & frontend-design).');
  } else {
    pass('Zero ALL-CAPS .kicker/.eyebrow CSS classes in src/index.css');
  }
}

if (existsSync(indexHtmlPath) && existsSync(indexCssPath)) {
  const html = readFileSync(indexHtmlPath, 'utf8');
  const css = readFileSync(indexCssPath, 'utf8');
  const hasIntentionalFont =
    /fonts\.googleapis\.com|@font-face/i.test(html) || /@font-face|fonts\.googleapis\.com/i.test(css);
  if (!hasIntentionalFont) {
    fail(
      'No intentional webfont (@font-face or Google Fonts) loaded in index.html or src/index.css — bare system/Inter fallback reads as generic AI output.',
    );
  } else {
    pass('Intentional typography loaded (@font-face / Google Fonts present)');
  }
}

// 2. Brand, PWA & Open Graph Exact Dimension Checks (`Step 06+`)
const distDir = join(repoDir, 'dist');
if (!existsSync(distDir)) {
  fail(`Missing dist/ directory at ${distDir} — run npm run build before verify-repo-gates.`);
  finish();
}

for (const reqAsset of ['favicon.svg', 'manifest.webmanifest', 'apple-touch-icon.png', 'og-image.png']) {
  const p = join(distDir, reqAsset);
  if (!existsSync(p)) fail(`Missing required brand/social asset: dist/${reqAsset}`);
}

const touchPng = join(distDir, 'apple-touch-icon.png');
if (existsSync(touchPng)) {
  const d = readPngDimensions(touchPng);
  if (!d || d.width !== 180 || d.height !== 180) {
    fail(`dist/apple-touch-icon.png must be 180x180 PNG (got ${d ? `${d.width}x${d.height}` : 'invalid PNG'})`);
  } else {
    pass('dist/apple-touch-icon.png verified exact 180x180 PNG');
  }
}

const ogPng = join(distDir, 'og-image.png');
if (existsSync(ogPng)) {
  const d = readPngDimensions(ogPng);
  if (!d || d.width !== 1200 || d.height !== 630) {
    fail(`dist/og-image.png must be 1200x630 PNG (got ${d ? `${d.width}x${d.height}` : 'invalid PNG'})`);
  } else {
    pass('dist/og-image.png verified exact 1200x630 PNG');
  }
}

if (stage === 'ui') {
  finish();
}

// 3. Prod Security Headers, GA4-Only Rule & Pre-Rendered Multi-Route SEO (`Step 07+`)
const headersFile = join(distDir, '_headers');
if (!existsSync(headersFile)) {
  fail('Missing dist/_headers (OWASP ASVS L1 CSP + HSTS required)');
} else {
  const h = readFileSync(headersFile, 'utf8');
  if (!/Content-Security-Policy/i.test(h)) fail('dist/_headers missing Content-Security-Policy');
  if (!/Strict-Transport-Security/i.test(h)) fail('dist/_headers missing Strict-Transport-Security');
  if (/cloudflareinsights\.com/i.test(h)) {
    fail('dist/_headers references cloudflareinsights.com — studio rule is 100% GA4-only!');
  } else {
    pass('dist/_headers enforces CSP + HSTS with 100% GA4-only hygiene');
  }
}

const seoConfigPath = join(repoDir, 'seo-routes.json');
if (!existsSync(seoConfigPath)) {
  fail('Missing seo-routes.json in project root');
} else {
  const seo = JSON.parse(readFileSync(seoConfigPath, 'utf8'));
  const routes = seo.routes || [];
  if (routes.length < 6) {
    fail(`seo-routes.json only defines ${routes.length} routes (expected / + spoke routes + 4 legal routes)`);
  }
  const seenTitles = new Set();
  for (const r of routes) {
    const norm = !r.path || r.path === '/' ? '' : r.path.replace(/^\/+|\/+$/g, '');
    const htmlFile = norm ? join(distDir, norm, 'index.html') : join(distDir, 'index.html');
    if (!existsSync(htmlFile)) {
      fail(`Missing pre-rendered HTML for route "${r.path}" at ${htmlFile}`);
      continue;
    }
    const html = readFileSync(htmlFile, 'utf8');
    const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
    if (!titleMatch) fail(`Route "${r.path}" missing <title>`);
    else if (seenTitles.has(titleMatch[1])) fail(`Duplicate <title> "${titleMatch[1]}" on route "${r.path}"`);
    else seenTitles.add(titleMatch[1]);

    if (!/<link\s+rel=["']canonical["']/i.test(html)) fail(`Route "${r.path}" missing canonical tag`);
    if (/aggregateRating/i.test(html)) {
      fail(`Route "${r.path}" contains prohibited fabricated aggregateRating JSON-LD!`);
    }
    if (r.injectEditorial !== false && !html.includes('id="seo-editorial"')) {
      fail(`Route "${r.path}" missing visible #seo-editorial landmark outside <noscript>`);
    }
  }
  pass(`Verified ${routes.length} pre-rendered static HTML routes + unique titles + JSON-LD hygiene`);
}

if (!existsSync(join(distDir, 'sitemap.xml'))) fail('Missing dist/sitemap.xml');
if (!existsSync(join(distDir, 'robots.txt'))) fail('Missing dist/robots.txt');

finish();

function finish() {
  console.log(`\n=== verify-repo-gates (${stage.toUpperCase()}) ===`);
  for (const c of checks) console.log(c);
  if (failures.length > 0) {
    console.error(`\nFAILED ${failures.length} deterministic gate check(s):`);
    for (const f of failures) console.error(' ', f);
    process.exit(1);
  }
  console.log('ALL DETERMINISTIC GATES PASSED (0 mechanical or AI-slop defects)!\n');
  process.exit(0);
}
