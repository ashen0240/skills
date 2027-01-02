#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { verifyQaReceipt } from './record-qa-receipt.mjs';

const __scriptsDir = dirname(fileURLToPath(import.meta.url));

/**
 * Deterministic <1s Pre-Critic Verification, Anti-AI-Slop & Agent-Readiness Gate (`studio-pipeline` v7.24).
 * Enforces mechanically BEFORE LLM Critics run:
 *   1. Lauren Tan Grok Build boundaries: zero TODO/FIXME, zero raw `useEffect` in UI views, zero meta-label leaks.
 *   2. Impeccable Anti-AI-Slop UI & Non-AI Typography:
 *      - Zero Unicode button faux-icons ("✓ ", ✦, ⏳, ★, ↺, ⌖) or numbered ALL-CAPS kickers ("1 · SECTION")
 *      - Zero dark-navy `#0b0e14`/`#0b0f19` default background tell
 *      - Zero overused AI-slop UI fonts (`Plus Jakarta Sans`, `Space Grotesk`, or `JetBrains Mono` on UI buttons)
 *      - Intentional human-studio sans-serif loaded (`Geist`, `Switzer`, `Satoshi`, `General Sans`, `Manrope`, `Figtree`, etc.)
 *   3. Agent-First Web (`AEO` + `/llms.txt` + `/.well-known/agent.json` + `WebMCP` / `__AGENT_TOOLS__` + `#agent-live-status`).
 *   4. Brand/OG exact dimensions (`180x180`, `1200x630`), OWASP CSP/HSTS (`100%` GA4-only), and pre-rendered SEO routes.
 *   5. v7.22 Core Principle #1 & Hard Mechanical Gates:
 *      - Safari-hostile WebGL `preserveDrawingBuffer: true` ban
 *      - WebMCP full `WorkspaceMode` coverage
 *      - Full `i18n` view coverage when `src/core/i18n.ts` exists
 *      - `--require-qa` mechanical Dual-Critic & Browser QA receipt verification
 *
 * Usage:
 *   node ~/repos/skills/scripts/verify-repo-gates.mjs <repoDir> [--stage=core|ui|prod] [--require-qa]
 */

const cliArgs = process.argv.slice(2);
const repoArg = cliArgs.find((a) => !a.startsWith('--')) || '.';
const stageArg = cliArgs.find((a) => a.startsWith('--stage=')) || '--stage=prod';
const requireQa = cliArgs.includes('--require-qa');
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

// 0. v7.24 Skills Freshness Gate: ensure ashen0240/skills is synced with origin/main (unless --offline)
if (!cliArgs.includes('--offline')) {
  const skillsRoot = resolve(__scriptsDir, '..');
  try {
    const localHead = execFileSync('git', ['rev-parse', 'HEAD'], {
      cwd: skillsRoot,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
      timeout: 2000,
    }).trim();
    const remoteOut = execFileSync('git', ['ls-remote', 'origin', 'refs/heads/main'], {
      cwd: skillsRoot,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
      timeout: 4000,
    }).trim();
    const remoteHead = remoteOut.split(/\s+/)[0] || '';
    if (remoteHead && localHead && remoteHead !== localHead) {
      let behind = false;
      try {
        execFileSync('git', ['merge-base', '--is-ancestor', remoteHead, localHead], {
          cwd: skillsRoot,
          stdio: 'ignore',
          timeout: 2000,
        });
      } catch {
        behind = true;
      }
      if (behind) {
        fail(
          `v7.24 Skills Freshness Gate: ashen0240/skills is behind origin/main (local ${localHead.slice(0, 7)} vs origin ${remoteHead.slice(0, 7)}). Run ~/repos/skills/scripts/sync-from-github.sh before running QA or gates!`,
        );
      } else {
        pass(`v7.24 Skills Freshness Gate: ashen0240/skills is up-to-date/ahead of origin/main (${localHead.slice(0, 7)})`);
      }
    } else if (localHead) {
      pass(`v7.24 Skills Freshness Gate: ashen0240/skills synced with origin/main (${localHead.slice(0, 7)})`);
    }
  } catch {
    // Non-git or offline environment — skip remote parity check gracefully
  }
}

// 1. Codebase-as-a-Garden, Lauren Tan View-Effect Ban & Agent Interface Presence
const srcFiles = walkFiles(join(repoDir, 'src'), ['.ts', '.tsx']);
let rawViewUseEffects = 0;
let todoMarkers = 0;
let uiUnicodeIconLeaks = 0;
let uiNumberedEyebrowLeaks = 0;
let hasWebMcpRegistration = false;
let hasAgentLiveStatusDom = false;
let hasSelfClosingAgentLiveStatus = false;

const FAUX_ICON_GLYPH_RE = /[✦⏳★↺⌖]|['"`]✓\s+|[>}][\s]*✓\s+[A-Za-z0-9]/;
const NUMBERED_EYEBROW_RE = /[>}][\s]*[1-9]\s*·\s*[A-Z]{3,}/;
const UNBUILT_PLACEHOLDER_RE =
  /\b(coming soon|under construction|not yet implemented|stay tuned|roadmap suites|planned capabilities|expanding suite|launching soon|available soon|beta soon|in v1)\b/i;

// Hard Rule: Zero third-party outbound links — load owned studio domains dynamically.
const ownedStudioDomains = new Set([
  'cleanpagepdf.com',
  'timezonebar.com',
  'safezonecrop.com',
  'splithue.com',
  'crispwebtools.com',
]);
try {
  const studioProjectsPath = join(__scriptsDir, '..', 'STUDIO_PROJECTS.json');
  if (existsSync(studioProjectsPath)) {
    const sp = JSON.parse(readFileSync(studioProjectsPath, 'utf8'));
    for (const proj of sp.projects || []) {
      if (proj?.domain) ownedStudioDomains.add(String(proj.domain).replace(/^www\./i, '').toLowerCase());
    }
  }
} catch {
  // fallback to static core studio domains
}
try {
  const localSeoPath = join(repoDir, 'seo-routes.json');
  if (existsSync(localSeoPath)) {
    const localSeo = JSON.parse(readFileSync(localSeoPath, 'utf8'));
    if (localSeo?.siteUrl) {
      ownedStudioDomains.add(new URL(localSeo.siteUrl).hostname.replace(/^www\./i, '').toLowerCase());
    }
  }
} catch {
  // ignore
}
let uiThirdPartyLinks = 0;
let unbuiltPlaceholderLeaks = 0;

for (const file of srcFiles) {
  const text = readFileSync(file, 'utf8');
  if (text.includes('__AGENT_TOOLS__') && text.includes('modelContext')) {
    hasWebMcpRegistration = true;
  }
  if (text.includes('agent-live-status')) {
    hasAgentLiveStatusDom = true;
    if (/<output\b[^>]*id=["']agent-live-status["'][^>]*\/>/s.test(text)) {
      hasSelfClosingAgentLiveStatus = true;
      fail(
        `Self-closing <output id="agent-live-status" ... /> in ${file} leaves textContent empty! Render JSON inside children (<output id="agent-live-status" ...>{stateJson}</output>) so sandboxed browser agents can read textContent.`,
      );
    }
    if (/<pre\b(?=[^>]*id=["']agent-live-status["'])(?=[^>]*aria-live=)[^>]*>/i.test(text)) {
      fail(
        `Raw JSON <pre id="agent-live-status" aria-live="..."> in ${file} causes screen readers to read raw JSON punctuation aloud on every keystroke. Remove aria-live from raw JSON <pre> and keep aria-live="polite" on a concise human-readable status label.`,
      );
    }
  }
  if (!file.endsWith('.test.ts') && /\b(TODO|FIXME|HACK)\b/.test(text)) {
    todoMarkers++;
    fail(`Leftover TODO/FIXME/HACK marker in ${file} (Codebase-as-a-Garden rule).`);
  }
  if (!file.endsWith('.test.ts') && !file.endsWith('.test.tsx') && UNBUILT_PLACEHOLDER_RE.test(text)) {
    const m = text.match(UNBUILT_PLACEHOLDER_RE);
    unbuiltPlaceholderLeaks++;
    fail(
      `Forbidden coming-soon / unbuilt placeholder ("${m?.[0]}") found in ${file}. Every visible feature must be 100% built and working end-to-end, or removed completely.`,
    );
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
    if (/\brel=["'][^"']*\bsponsored\b/i.test(text)) {
      uiThirdPartyLinks++;
      fail(
        `Forbidden rel="sponsored" / affiliate link found in ${file}. Studio apps must NEVER include affiliate or third-party promotional links.`,
      );
    }
    const externalAnchors = text.match(/<a\b[^>]*\bhref=["'](https?:\/\/[^"']+)["'][^>]*>/gi) || [];
    for (const anchor of externalAnchors) {
      const hrefMatch = anchor.match(/\bhref=["'](https?:\/\/[^"']+)["']/i);
      if (hrefMatch) {
        try {
          const host = new URL(hrefMatch[1]).hostname.replace(/^www\./i, '').toLowerCase();
          if (!ownedStudioDomains.has(host)) {
            uiThirdPartyLinks++;
            fail(
              `Forbidden third-party outbound link (${hrefMatch[1]}) in ${file}. Studio app UI must NEVER link to external sites we do not own (allowed: ${[...ownedStudioDomains].join(', ')}).`,
            );
          }
        } catch {
          // ignore non-URL expressions
        }
      }
    }
  }
}
const seoRoutesPathForStubScan = join(repoDir, 'seo-routes.json');
if (existsSync(seoRoutesPathForStubScan)) {
  const seoRaw = readFileSync(seoRoutesPathForStubScan, 'utf8');
  if (UNBUILT_PLACEHOLDER_RE.test(seoRaw)) {
    const m = seoRaw.match(UNBUILT_PLACEHOLDER_RE);
    unbuiltPlaceholderLeaks++;
    fail(
      `Forbidden coming-soon / unbuilt placeholder ("${m?.[0]}") found in ${seoRoutesPathForStubScan}. Remove all "in v1" / "coming soon" / roadmap placeholder copy.`,
    );
  }
}
if (todoMarkers === 0) pass('Zero TODO/FIXME/HACK debt markers in src/');
if (unbuiltPlaceholderLeaks === 0) {
  pass('Zero "Coming Soon" / "Roadmap" / "in v1" unbuilt feature placeholders in src/ and seo-routes.json');
}
if (rawViewUseEffects === 0) pass('Zero raw useEffect() calls in UI views (src/components/** & App.tsx)');
if (uiThirdPartyLinks === 0) {
  pass('Zero third-party outbound / affiliate links in UI views (owned studio domains only)');
}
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

// 1b. Impeccable CSS & Non-AI Typography Checks (`Step 06+`)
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
  if (/Plus\s*Jakarta\s*Sans|Space\s*Grotesk/i.test(css)) {
    fail(
      'src/index.css uses over-saturated AI-template font ("Plus Jakarta Sans" or "Space Grotesk"). Use a crisp Swiss/human-studio UI family (Geist, Switzer, Satoshi, General Sans, Manrope, Figtree) with tabular-nums.',
    );
  } else {
    pass('Typography free of over-saturated AI-template fonts (Plus Jakarta Sans / Space Grotesk)');
  }
  if (/JetBrains\s*Mono/i.test(css)) {
    fail(
      'src/index.css loads slashed-zero JetBrains Mono (commonly overused as an AI developer costume on buttons/tables). Use native sans-serif tabular-nums for UI controls and Geist Mono / IBM Plex Mono strictly for literal code/hex.',
    );
  } else {
    pass('Zero slashed-zero JetBrains Mono UI-button costume');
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
    pass('Intentional human-studio webfont loaded (@font-face present)');
  }
}

const publicFontsDir = join(repoDir, 'public', 'fonts');
if (existsSync(publicFontsDir)) {
  const fontFiles = readdirSync(publicFontsDir).filter((f) => f.endsWith('.woff2'));
  if (fontFiles.length > 0) {
    const refSources = [
      existsSync(indexHtmlPath) ? readFileSync(indexHtmlPath, 'utf8') : '',
      existsSync(indexCssPath) ? readFileSync(indexCssPath, 'utf8') : '',
      ...srcFiles.map((f) => readFileSync(f, 'utf8')),
    ].join('\n');
    const unusedWoff2 = fontFiles.filter((f) => !refSources.includes(f));
    if (unusedWoff2.length > 0) {
      fail(
        `Unused self-hosted font bloat in public/fonts/: ${unusedWoff2.join(', ')} (remove unused .woff2 files or reference them in src/index.css).`,
      );
    } else {
      pass(`Zero unused .woff2 font bloat in public/fonts/ (${fontFiles.length} referenced)`);
    }
  }
}

// 1c. In-Browser Agent-Ready Interface Checks (`WebMCP` + `window.__AGENT_TOOLS__` + `#agent-live-status`)
if (!hasWebMcpRegistration) {
  fail(
    'Missing WebMCP (`document.modelContext` / `navigator.modelContext`) + `window.__AGENT_TOOLS__` registration in src/ — required so AI browser agents can operate the website deterministically.',
  );
} else {
  pass('WebMCP (`modelContext`) + `window.__AGENT_TOOLS__` tool interface wired in src/');
}

if (!hasAgentLiveStatusDom) {
  fail(
    'Missing `#agent-live-status` semantic state mirror in src/ — required so DOM-reading AI agents can read live state without pixel OCR.',
  );
} else if (!hasSelfClosingAgentLiveStatus) {
  pass('Semantic `#agent-live-status` (`textContent` + `data-agent-state`) live state mirror wired in src/');
}

// 1d. Cross-Browser & All-Device Native Compatibility Gate (Chrome, Safari/iOS WebKit, Firefox, Edge, WebViews)
if (existsSync(indexHtmlPath)) {
  const htmlRaw = readFileSync(indexHtmlPath, 'utf8');
  if (!/<meta[^>]+name=["']viewport["'][^>]+width=device-width/i.test(htmlRaw)) {
    fail('Cross-Browser Gate: index.html missing responsive <meta name="viewport" content="width=device-width, initial-scale=1.0">.');
  } else {
    pass('Cross-Browser Gate: responsive mobile viewport meta tag verified');
  }
}

const allSrcText = srcFiles.map((f) => ({ file: relative(repoDir, f), text: readFileSync(f, 'utf8') }));
const unguardedFsPicker = allSrcText.filter(
  ({ text }) =>
    /\bshow(?:Open|Save|Directory)FilePicker\s*\(/.test(text) &&
    !/['"]show(?:Open|Save|Directory)FilePicker['"]\s+in\s+window|typeof\s+(?:window\.)?show(?:Open|Save|Directory)FilePicker/.test(text),
);
if (unguardedFsPicker.length > 0) {
  fail(
    `Cross-Browser Gate: Chromium-only File System Access API used without feature-detection fallback in ${unguardedFsPicker.map((x) => x.file).join(', ')} (breaks Safari & Firefox).`,
  );
}

const unguardedOffscreen = allSrcText.filter(
  ({ text }) =>
    /\bnew\s+OffscreenCanvas\s*\(/.test(text) &&
    !/typeof\s+OffscreenCanvas\s*!==\s*['"]undefined['"]/.test(text),
);
if (unguardedOffscreen.length > 0) {
  fail(
    `Cross-Browser Gate: OffscreenCanvas used without typeof feature-detection fallback in ${unguardedOffscreen.map((x) => x.file).join(', ')} (breaks older Safari / restricted WebViews).`,
  );
}

const webglFiles = allSrcText.filter(({ text }) =>
  /\bnew\s+THREE\.WebGLRenderer\s*\(|\.getContext\(\s*['"]webgl2?['"]/.test(text),
);
if (webglFiles.length > 0) {
  const brittlePreserve = webglFiles.filter(({ text }) =>
    /WebGLRenderer\s*\(\s*\{[^}]*preserveDrawingBuffer\s*:\s*true/s.test(text),
  );
  if (brittlePreserve.length > 0) {
    fail(
      `Cross-Browser Gate: WebGLRenderer uses preserveDrawingBuffer: true in ${brittlePreserve.map((x) => x.file).join(', ')} — causes context-creation failures on Safari/iOS WebViews.`,
    );
  }
  const combinedAllSrc = allSrcText.map((x) => x.text).join('\n');
  const hasLowReqRetry = /failIfMajorPerformanceCaveat\s*:\s*false/.test(combinedAllSrc);
  const hasSoftware2dFallback =
    /mountSoftware|Fallback|2d/i.test(webglFiles.map((x) => x.text).join('\n')) &&
    /\.getContext\(\s*['"]2d['"]\s*\)/.test(combinedAllSrc);
  if (!hasLowReqRetry || !hasSoftware2dFallback) {
    fail(
      'Cross-Browser Gate: WebGL/Three.js detected without BOTH a low-requirement WebGL retry (`failIfMajorPerformanceCaveat: false`) AND a working pure-2D-Canvas software fallback (never ship a dead "WebGL unavailable" error screen for Safari Lockdown Mode / disabled-GPU browsers).',
    );
  } else {
    pass('Cross-Browser Gate: WebGL progressive retry + zero-WebGL 2D Canvas software fallback verified');
  }

  // iOS Safari WebKit WebGL Texture Stride & AVIF IOSurface Guard
  const texUploadFiles = allSrcText.filter(({ text }) => /\.texImage2D\s*\(/.test(text));
  for (const { file, text } of texUploadFiles) {
    const hasUnpackAlign1 = /pixelStorei\s*\(\s*[^,]+UNPACK_ALIGNMENT\s*,\s*1\s*\)/.test(text);
    if (!hasUnpackAlign1) {
      fail(
        `Cross-Browser Gate (iOS Safari WebGL): ${file} calls texImage2D() without gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1) — causes horizontal scanline shearing on odd-width images (e.g. 1023x574) in iOS WebKit.`,
      );
    }
    const takesHtmlImage = /\bHTMLImageElement\b/.test(text);
    const normalizesVia2dCanvas =
      /\.getContext\(\s*['"]2d['"]\s*\)/.test(text) && /\.drawImage\s*\(/.test(text);
    const uploadsRawImageVar =
      /\.texImage2D\s*\([^)]*,\s*(?:image|img|imageElement|imgEl)\s*\)/.test(text);
    if (takesHtmlImage && (!normalizesVia2dCanvas || uploadsRawImageVar)) {
      fail(
        `Cross-Browser Gate (iOS Safari WebGL): ${file} uploads raw HTMLImageElement directly to texImage2D() — rasterize through an offscreen 2D <canvas> first so iOS WebKit hands WebGL tightly-packed RGBA pixels instead of hardware IOSurface/AVIF buffers.`,
      );
    }
  }
  if (texUploadFiles.length > 0) {
    const indexHtmlSrc = existsSync(join(repoDir, 'index.html'))
      ? readFileSync(join(repoDir, 'index.html'), 'utf8')
      : '';
    const builtInAvifRefs = [
      ...allSrcText
        .filter(({ file, text }) => !/\.test\.[jt]sx?$/.test(file) && /['"`][^'"`]*\.avif(?:[?#][^'"`]*)?['"`]/i.test(text))
        .map((x) => x.file),
      ...(/['"`][^'"`]*\.avif(?:[?#][^'"`]*)?['"`]/i.test(indexHtmlSrc) ? ['index.html'] : []),
    ];
    if (builtInAvifRefs.length > 0) {
      fail(
        `Cross-Browser Gate (iOS Safari WebGL): WebGL app references built-in .avif asset(s) in ${builtInAvifRefs.join(', ')} — serve built-in samples as .webp/.png to avoid iOS Safari AVIF ImageIO subsampling & IOSurface texture corruption.`,
      );
    } else {
      pass('Cross-Browser Gate (iOS Safari WebGL): UNPACK_ALIGNMENT=1, 2D-canvas texture normalization, and non-AVIF built-in samples verified');
    }
  }
} else {
  pass('Cross-Browser Gate: zero unguarded Chromium-only APIs or brittle WebGL dependencies');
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

// 3. Prod Security Headers, GA4-Only Rule, Pre-Rendered Multi-Route SEO & Agent Discovery Files (`Step 07+`)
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
  const locksSelfFontsOnly = /font-src\s+[^;\n]*'self'/i.test(h) && !/font-src\s+[^;\n]*fonts\.gstatic\.com/i.test(h);
  if (locksSelfFontsOnly && existsSync(indexHtmlPath)) {
    const rawHtml = readFileSync(indexHtmlPath, 'utf8');
    const rawCss = existsSync(indexCssPath) ? readFileSync(indexCssPath, 'utf8') : '';
    if (/fonts\.googleapis\.com|fonts\.gstatic\.com/i.test(`${rawHtml}\n${rawCss}`)) {
      fail(
        "CSP Clash: dist/_headers locks `font-src 'self'` while index.html or src/index.css still loads Google Fonts CDN (`fonts.googleapis.com` / `fonts.gstatic.com`). Self-host `.woff2` files in `public/fonts/` and remove external Google Fonts links!",
      );
    } else {
      pass("Self-hosted webfonts compatible with `font-src 'self'` CSP (zero external Google Fonts CDN leaks)");
    }
  }
}

// Agent Discovery Files (`/llms.txt`, `/llms-full.txt` & `/.well-known/agent.json`)
const llmsTxtPath = join(distDir, 'llms.txt');
const llmsFullTxtPath = join(distDir, 'llms-full.txt');
const agentJsonPath = join(distDir, '.well-known', 'agent.json');
const findUnescapedHtmlPlaceholders = (md) => {
  const stripped = md.replace(/```[\s\S]*?```/g, '').replace(/`[^`\n]*`/g, '');
  const matches = stripped.match(/<\/?[A-Za-z][A-Za-z0-9_-]*(?:\s[^>\n]*)?\/?>/g) || [];
  return matches.filter((m) => !/^<(?:https?:\/\/|mailto:)/i.test(m));
};
if (!existsSync(llmsTxtPath)) {
  fail('Missing dist/llms.txt (Agent Discovery Markdown manifest — emitted by prerender-routes.mjs v7.7)');
} else {
  const llms = readFileSync(llmsTxtPath, 'utf8');
  const rawTags = findUnescapedHtmlPlaceholders(llms);
  if (!llms.includes('__AGENT_TOOLS__') || !llms.includes('modelContext')) {
    fail('dist/llms.txt must document WebMCP (`modelContext`) and `window.__AGENT_TOOLS__` for visiting agents');
  } else if (rawTags.length > 0) {
    fail(`dist/llms.txt contains unescaped HTML-like tags/placeholders outside backticks (${rawTags.slice(0, 5).join(', ')}). Wrap templates/placeholders in backticks.`);
  } else {
    pass('dist/llms.txt verified with WebMCP, URL deep-link agent documentation, and zero raw HTML-like tags');
  }
}
if (!existsSync(llmsFullTxtPath)) {
  fail('Missing dist/llms-full.txt (Full "Why" + Specs + FAQ citation knowledge base — upgrade scripts/prerender-routes.mjs to v7.17)');
} else {
  const llmsFull = readFileSync(llmsFullTxtPath, 'utf8');
  const rawFullTags = findUnescapedHtmlPlaceholders(llmsFull);
  const seoCfgForLlms = existsSync(join(repoDir, 'seo-routes.json'))
    ? JSON.parse(readFileSync(join(repoDir, 'seo-routes.json'), 'utf8'))
    : null;
  const hasAnySpecTable = Boolean(
    seoCfgForLlms?.routes?.some(
      (r) => r.noindex !== true && r.includeAppSchema !== false && r.specTable && Array.isArray(r.specTable.rows) && r.specTable.rows.length > 0,
    ),
  );
  if (hasAnySpecTable && !llmsFull.includes('| --- |')) {
    fail('v7.17 AI SEO Gate: dist/llms-full.txt is missing GFM specTable Markdown tables (upgrade scripts/prerender-routes.mjs to v7.17)');
  } else if (rawFullTags.length > 0) {
    fail(`dist/llms-full.txt contains unescaped HTML-like tags/placeholders outside backticks (${rawFullTags.slice(0, 5).join(', ')}). Wrap templates/placeholders in backticks.`);
  } else {
    pass('dist/llms-full.txt verified with full AEO "Why", GFM spec tables, FAQ knowledge base, and zero raw HTML-like tags');
  }
}

const rootMdPath = join(distDir, 'index.md');
if (!existsSync(rootMdPath)) {
  fail('v7.17 AI SEO Gate: Missing per-route Markdown twin dist/index.md (upgrade scripts/prerender-routes.mjs to v7.17)');
} else {
  pass('v7.17 AI SEO Gate: per-route Markdown twins (dist/index.md) verified');
}

if (!existsSync(agentJsonPath)) {
  fail('Missing dist/.well-known/agent.json (Machine-readable Agent Card & WebMCP tool schema)');
} else {
  try {
    const aj = JSON.parse(readFileSync(agentJsonPath, 'utf8'));
    if (!Array.isArray(aj.tools) || aj.tools.length === 0) {
      fail('dist/.well-known/agent.json has empty `tools` array — populate `agentConfig.tools` in seo-routes.json');
    } else {
      pass(`dist/.well-known/agent.json verified with ${aj.tools.length} structured agent tool schema(s)`);
    }
  } catch (err) {
    fail(`dist/.well-known/agent.json invalid JSON: ${err.message}`);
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
    if (!html.includes('href="/llms.txt"')) {
      fail(`Route "${r.path}" missing <link rel="alternate" type="text/markdown" href="/llms.txt">`);
    }
    if (/aggregateRating/i.test(html)) {
      fail(`Route "${r.path}" contains prohibited fabricated aggregateRating JSON-LD!`);
    }
    if (r.injectEditorial !== false && !html.includes('id="seo-editorial"')) {
      fail(`Route "${r.path}" missing visible #seo-editorial landmark outside <noscript>`);
    }
    const isLegalPage = /^\/(privacy|terms|about|contact)\/?$/i.test(r.path || '') || r.includeAppSchema === false;
    if (!isLegalPage) {
      const faqCount = Array.isArray(r.faqs) ? r.faqs.length : 0;
      const isPrimaryRoute = !r.path || r.path === '/' || r.isToolRoot === true;
      const minFaqs = isPrimaryRoute ? 6 : 4;
      if (faqCount < minFaqs) {
        fail(
          `AEO/SEO FAQ Depth Gate: Route "${r.path}" only has ${faqCount} FAQ(s) in seo-routes.json (require >=${minFaqs} concrete "Why / How / Format / Edge-Case" Q&As so Google, Bing, and ChatGPT/Perplexity cite the page!).`,
        );
      }
    }
    if (r.noindex !== true && !/<h1\b[^>]*>[\s\S]*?<\/h1>/i.test(html)) {
      fail(`Route "${r.path}" is missing a static HTML <h1> tag for non-JS/AI crawlers (upgrade scripts/prerender-routes.mjs to v7.11)`);
    }
    const liveStatusCount = (html.match(/id=["']agent-live-status["']/g) || []).length;
    if (liveStatusCount > 1) {
      fail(`Route "${r.path}" contains ${liveStatusCount} duplicate #agent-live-status elements (strict-mode violation for Playwright/browser agents)`);
    }
  }
  pass(`Verified ${routes.length} pre-rendered static HTML routes (static <h1> + AEO FAQ depth + /llms.txt & /llms-full.txt + JSON-LD hygiene)`);

  // Verify www -> apex 301 redirect (+ pages.dev noindex when using Cloudflare Pages _worker.js Advanced Mode)
  const rawSiteUrl = (seo.siteUrl || '').replace(/\/+$/, '');
  if (rawSiteUrl) {
    try {
      const host = new URL(rawSiteUrl).host.toLowerCase();
      const isApexCustom =
        host && !host.startsWith('www.') && !host.endsWith('.pages.dev') && host !== 'example.com' && host !== 'localhost';
      if (isApexCustom) {
        const workerPath = join(distDir, '_worker.js');
        const redirectsPath = join(distDir, '_redirects');
        if (existsSync(workerPath)) {
          const workerCode = readFileSync(workerPath, 'utf8');
          if (!workerCode.includes(`www.${host}`)) {
            fail(`dist/_worker.js (Cloudflare Pages Advanced Mode ignores _redirects) must handle https://www.${host} -> https://${host} 301 redirect`);
          } else if (!workerCode.includes('X-Robots-Tag') || !workerCode.includes('pages.dev')) {
            fail('dist/_worker.js must set X-Robots-Tag: noindex, nofollow on *.pages.dev hostnames to prevent duplicate indexing');
          } else {
            pass(`dist/_worker.js enforces www.${host} -> ${host} 301 redirect + *.pages.dev X-Robots-Tag noindex`);
          }
        } else if (!existsSync(redirectsPath) || !readFileSync(redirectsPath, 'utf8').includes(`https://www.${host}/* https://${host}/:splat 301`)) {
          fail(`dist/_redirects missing "https://www.${host}/* https://${host}/:splat 301" (upgrade scripts/prerender-routes.mjs to v7.11)`);
        } else {
          pass(`dist/_redirects enforces www.${host} -> ${host} 301 redirect`);
        }
      }
    } catch {
      // Ignore invalid siteUrl (caught elsewhere)
    }
  }
}

if (!existsSync(join(distDir, 'sitemap.xml'))) fail('Missing dist/sitemap.xml');
const robotsPath = join(distDir, 'robots.txt');
if (!existsSync(robotsPath)) {
  fail('Missing dist/robots.txt');
} else {
  const rb = readFileSync(robotsPath, 'utf8');
  const requiredBots = [
    'Googlebot',
    'OAI-SearchBot',
    'ChatGPT-User',
    'GPTBot',
    'ClaudeBot',
    'Claude-SearchBot',
    'Claude-User',
    'PerplexityBot',
    'Perplexity-User',
    'DuckAssistBot',
    'MistralAI-User',
    'Amazonbot',
    'BraveBot',
    'YandexBot',
    'Meta-ExternalAgent',
    'LLMs-Txt:',
  ];
  const missingBots = requiredBots.filter((b) => !rb.includes(b));
  if (missingBots.length > 0) {
    fail(`dist/robots.txt missing AI/search discovery directives: ${missingBots.join(', ')}`);
  } else if (!rb.includes('Disallow: /cdn-cgi/')) {
    fail('dist/robots.txt missing "Disallow: /cdn-cgi/" (prevents Googlebot 404 crawl noise on Cloudflare /cdn-cgi/* paths)');
  } else {
    pass('dist/robots.txt welcomes AI/search crawlers, points to /llms.txt, and disallows /cdn-cgi/');
  }
}

// 3b. Standardized Studio GA4 Observability Gate (`studio-pipeline` v7.10)
const studioTelemetryPath = join(repoDir, 'src', 'lib', 'studioTelemetry.ts');
if (!existsSync(studioTelemetryPath)) {
  fail(
    'Missing src/lib/studioTelemetry.ts — copy ~/repos/skills/scripts/templates/studioTelemetry.ts so every site emits canonical funnel, feature_error, ui_friction, web_vital, exception, and sibling_link_clicked telemetry!',
  );
} else {
  const st = readFileSync(studioTelemetryPath, 'utf8');
  const requiredTokens = [
    'app_open',
    'input_loaded',
    'feature_used',
    'output_exported',
    'feature_error',
    'ui_friction',
    'web_vital',
    'sibling_link_clicked',
    'exception',
  ];
  const missingTokens = requiredTokens.filter((tok) => !st.includes(`'${tok}'`));
  if (missingTokens.length > 0) {
    fail(`src/lib/studioTelemetry.ts missing canonical studio event(s): ${missingTokens.join(', ')}`);
  } else if (!/dataLayer\??\.push\(arguments\)/.test(st)) {
    fail('src/lib/studioTelemetry.ts must push `arguments` (not a plain Array) to window.dataLayer for gtag.js compatibility!');
  } else if (
    !st.includes('getAttributionSafePageLocation') ||
    !st.includes('detectIsAutomatedBot') ||
    !st.includes('hardwareConcurrency === 0') ||
    !st.includes('outerWidth === 0')
  ) {
    fail(
      'src/lib/studioTelemetry.ts is older than v7.17 (missing getAttributionSafePageLocation or upgraded zero-WebGL stealth-headless detectIsAutomatedBot) — refresh from ~/repos/skills/scripts/templates/studioTelemetry.ts!',
    );
  } else {
    pass('src/lib/studioTelemetry.ts verified (v7.17: 9 canonical observability signals + stealth-headless is_bot tag + attribution-safe page_location + gtag arguments hygiene)');
  }
}

const RESERVED_GA4_SOURCE_PARAM_RE =
  /\b(?:trackEvent|sendStudioEvent)\s*\(\s*['"`][^'"`]+['"`]\s*,\s*\{[^{}]*\bsource\s*:|\bgtag\s*\(\s*['"`]event['"`]\s*,\s*['"`][^'"`]+['"`]\s*,\s*\{[^{}]*\bsource\s*:/s;
let reservedGa4SourceLeaks = 0;
for (const file of srcFiles) {
  if (file.endsWith('.test.ts') || file.endsWith('.test.tsx')) continue;
  const text = readFileSync(file, 'utf8');
  if (RESERVED_GA4_SOURCE_PARAM_RE.test(text)) {
    reservedGa4SourceLeaks++;
    fail(
      `Reserved GA4 parameter \`source\` passed in event payload in ${relative(repoDir, file)} — rename to \`input_source\` or \`error_source\` so GA4 campaign attribution is not corrupted into "Unassigned"!`,
    );
  }
}
if (reservedGa4SourceLeaks === 0) {
  pass('Zero reserved GA4 `source` parameter collisions in telemetry event payloads');
}

// 3c. Security-by-Default Mechanical Gate (Zero Committed Secrets + Mandatory Security Headers)
const SECRET_PATTERNS = [
  { name: 'Private Key Block', re: /-----BEGIN [A-Z ]*PRIVATE KEY-----/ },
  { name: 'Google API Key', re: /\bAIzaSy[0-9A-Za-z_-]{30,}\b/ },
  { name: 'GitHub PAT', re: /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{30,}\b/ },
  { name: 'Stripe/ElevenLabs Secret Key', re: /\bsk_(?:live|test)_[0-9A-Za-z]{20,}\b/ },
];
const scanRoots = ['src', 'functions', 'public', 'scripts']
  .map((d) => join(repoDir, d))
  .filter((d) => existsSync(d));
const secretHits = [];
for (const root of scanRoots) {
  for (const file of walkFiles(root)) {
    if (/\.(png|jpe?g|webp|ico|woff2?|ttf|pdf|mp4|zip)$/i.test(file)) continue;
    const txt = readFileSync(file, 'utf8');
    for (const pat of SECRET_PATTERNS) {
      if (pat.re.test(txt)) {
        secretHits.push(`${relative(repoDir, file)} (${pat.name})`);
      }
    }
  }
}
if (secretHits.length > 0) {
  fail(`Hardcoded secret(s) detected: ${secretHits.join(', ')}`);
} else {
  pass('Security secret scanner passed (0 private keys / API tokens in src, functions, public, scripts)');
}

const secHeadersPath = join(repoDir, 'public', '_headers');
if (!existsSync(secHeadersPath)) {
  fail('Missing public/_headers — every Cloudflare Pages app must ship strict CSP, X-Frame-Options, X-Content-Type-Options, and Referrer-Policy headers.');
} else {
  const hdrs = readFileSync(secHeadersPath, 'utf8');
  const reqHeaders = [
    'Content-Security-Policy:',
    'X-Frame-Options:',
    'X-Content-Type-Options:',
    'Referrer-Policy:',
  ];
  const missingHdrs = reqHeaders.filter((h) => !hdrs.includes(h));
  if (missingHdrs.length > 0) {
    fail(`public/_headers missing required security header(s): ${missingHdrs.join(', ')}`);
  } else {
    pass('public/_headers verified with CSP, X-Frame-Options, X-Content-Type-Options, and Referrer-Policy');
  }
}

// 3b. v7.12 On-Site SEO Depth Gate (Comparison/Alternative spoke, /about/ E-E-A-T, Organization JSON-LD, Overview/FAQ tabs, Sibling Mesh)
if (stage === 'prod' || stage === 'release') {
  const seoRoutesFile = join(repoDir, 'seo-routes.json');
  const distIndexFile = join(repoDir, 'dist', 'index.html');
  if (existsSync(seoRoutesFile) && existsSync(distIndexFile)) {
    const seoCfg = JSON.parse(readFileSync(seoRoutesFile, 'utf8'));
    const routes = seoCfg.routes || [];
    const hasComparisonSpoke = routes.some((r) => /(-alternative|-vs-)/i.test(String(r.path || '')));
    if (!hasComparisonSpoke) {
      fail('v7.12 SEO Depth Gate: seo-routes.json must include at least 1 competitor-alternative or comparison spoke (e.g. /-alternative/ or /-vs-/).');
    } else {
      pass('v7.12 SEO Depth Gate: Competitor-alternative / comparison spoke present in seo-routes.json');
    }

    const hasAboutRoute = routes.some((r) => /^\/about\/?$/i.test(String(r.path || '')));
    if (!hasAboutRoute) {
      fail('v7.12 SEO Depth Gate: seo-routes.json must include an /about/ E-E-A-T & methodology route.');
    } else {
      pass('v7.12 SEO Depth Gate: /about/ E-E-A-T & methodology route present');
    }

    const indexHtml = readFileSync(distIndexFile, 'utf8');
    if (!indexHtml.includes('"@type":"Organization"') && !indexHtml.includes('"@type": "Organization"')) {
      fail('v7.12 SEO Depth Gate: dist/index.html missing Organization JSON-LD with studio entity graph.');
    } else {
      pass('v7.12 SEO Depth Gate: Organization JSON-LD verified on dist/index.html');
    }

    const hasSectionTabs = indexHtml.includes('id="seo-section-tabs"') || (indexHtml.includes('id="seo-overview"') && indexHtml.includes('id="frequently-asked-questions"'));
    if (!hasSectionTabs) {
      fail('v7.12 SEO Depth Gate: dist/index.html missing Overview & FAQ section navigation tabs (upgrade scripts/prerender-routes.mjs to v7.12).');
    } else {
      pass('v7.12 SEO Depth Gate: Overview & FAQ section navigation tabs verified on dist/index.html');
    }

    const currentHost = (() => {
      try { return new URL(seoCfg.siteUrl).host.replace(/^www\./, '').toLowerCase(); } catch { return ''; }
    })();
    const hubDomain = 'crispwebtools.com';
    const smallerDomains = [...ownedStudioDomains].filter((d) => d !== hubDomain && d !== currentHost);
    if (currentHost === hubDomain) {
      const linkedSpokes = smallerDomains.filter((d) => indexHtml.includes(`https://${d}`));
      if (linkedSpokes.length < 2) {
        fail(`v7.15 Hub-and-Spoke Gate: Hub (${hubDomain}) only links to ${linkedSpokes.length} studio tool(s) on dist/index.html (require >=2).`);
      } else {
        pass(`v7.15 Hub-and-Spoke Gate: Hub (${hubDomain}) links to ${linkedSpokes.length} studio tools on /`);
      }
    } else if (currentHost && !currentHost.endsWith('.pages.dev') && currentHost !== 'example.com' && currentHost !== 'localhost') {
      const linksHub = indexHtml.includes(`https://${hubDomain}`);
      const forbiddenCrossLinks = smallerDomains.filter((d) => indexHtml.includes(`https://${d}`));
      if (!linksHub) {
        fail(`v7.15 Hub-and-Spoke Gate: ${currentHost} dist/index.html missing link to main studio hub (${hubDomain}).`);
      } else if (forbiddenCrossLinks.length > 0) {
        fail(`v7.15 Hub-and-Spoke Gate: ${currentHost} must NOT cross-link to smaller sibling tool(s): ${forbiddenCrossLinks.join(', ')} (only link to ${hubDomain}).`);
      } else {
        pass(`v7.15 Hub-and-Spoke Gate: ${currentHost} links only to studio hub (${hubDomain}) with zero smaller-to-smaller cross-linking`);
      }
    }

    // #5 Dedicated Reference / Cheat-Sheet Linkable Asset spoke
    const hasRefAsset = routes.some((r) => /(-cheat-sheet|-guide|-calendar|-reference)/i.test(String(r.path || '')));
    if (!hasRefAsset) {
      fail('v7.13 SEO Depth Gate (#5): seo-routes.json must include at least 1 reference/cheat-sheet linkable asset spoke (e.g. /-cheat-sheet/, /-guide/, /-calendar/).');
    } else {
      pass('v7.13 SEO Depth Gate (#5): Reference / cheat-sheet linkable asset spoke present');
    }

    // #7 Richer Structured Data (ItemList + HowTo on homepage)
    const hasItemList = indexHtml.includes('"@type":"ItemList"') || indexHtml.includes('"@type": "ItemList"');
    const hasHowTo = indexHtml.includes('"@type":"HowTo"') || indexHtml.includes('"@type": "HowTo"');
    if (!hasItemList || !hasHowTo) {
      fail(`v7.13 SEO Depth Gate (#7): dist/index.html missing structured data (${[!hasItemList && 'ItemList', !hasHowTo && 'HowTo'].filter(Boolean).join(', ')}).`);
    } else {
      pass('v7.13 SEO Depth Gate (#7): Organization + ItemList + HowTo JSON-LD verified on dist/index.html');
    }

    // #8 Keyword Cannibalization Check + Branded 404.html
    const seenTitles = new Map();
    const dupTitles = [];
    for (const r of routes) {
      if (r.noindex === true || !r.title) continue;
      const key = String(r.title).trim().toLowerCase();
      if (seenTitles.has(key)) dupTitles.push(`${r.path} == ${seenTitles.get(key)}`);
      else seenTitles.set(key, r.path);
    }
    if (dupTitles.length > 0) {
      fail(`v7.13 SEO Depth Gate (#8): Duplicate <title> cannibalization detected: ${dupTitles.join(', ')}`);
    } else {
      pass('v7.13 SEO Depth Gate (#8): Zero duplicate <title> keyword cannibalization across routes');
    }

    const notFoundFile = join(repoDir, 'dist', '404.html');
    if (!existsSync(notFoundFile)) {
      fail('v7.13 SEO Depth Gate (#8): Missing branded dist/404.html (upgrade scripts/prerender-routes.mjs to v7.14).');
    } else {
      const nfHtml = readFileSync(notFoundFile, 'utf8');
      if (!/noindex,\s*follow/i.test(nfHtml) || !/<ul\b[\s\S]*?<a href="\//i.test(nfHtml)) {
        fail('v7.14 SEO Gate (#3): dist/404.html must include <meta name="robots" content="noindex, follow"> and links to top spokes (remove stale public/404.html).');
      } else {
        pass('v7.14 SEO Gate (#3): Branded dist/404.html verified (noindex, follow + spoke links)');
      }
    }

    const requiredLegalPaths = ['/about/', '/privacy/', '/terms/', '/contact/'];
    const presentPaths = new Set(routes.map((r) => (r.path === '/' ? '/' : `/${String(r.path || '').replace(/^\/+|\/+$/g, '')}/`).toLowerCase()));
    const missingLegal = requiredLegalPaths.filter((p) => !presentPaths.has(p));
    if (missingLegal.length > 0) {
      fail(`v7.14 E-E-A-T Legal Gate: seo-routes.json missing required trust route(s): ${missingLegal.join(', ')}`);
    } else {
      pass('v7.14 E-E-A-T Legal Gate: All 4 trust routes (/about/, /privacy/, /terms/, /contact/) present');
    }

    // #9 International SEO (hreflang + >=2 localized routes + interactive UI i18n coverage)
    const hasHreflang = indexHtml.includes('hreflang="x-default"') || indexHtml.includes("hreflang='x-default'");
    const localizedRoutes = routes.filter((r) => /^\/(es|de|pt|fr|ja)\//i.test(String(r.path || '')));
    const i18nPath = join(repoDir, 'src', 'core', 'i18n.ts');
    if (!hasHreflang || localizedRoutes.length < 2) {
      fail(`v7.13 SEO Depth Gate (#9): Missing hreflang="x-default" or >=2 localized routes (found ${localizedRoutes.length}).`);
    } else if (!existsSync(i18nPath)) {
      fail('v7.21 International UI Gate (#9): Localized routes exist in seo-routes.json, but src/core/i18n.ts is missing (must localize interactive UI strings on localized routes).');
    } else {
      const i18nFiles = srcFiles.filter((f) => /\/src\/core\/(?:.*\/)?i18n\.ts$/.test(f));
      const i18nText = i18nFiles.map((f) => readFileSync(f, 'utf8')).join('\n');
      const localeCodes = [...new Set(localizedRoutes.map((r) => String(r.path || '').match(/^\/([a-z]{2})\//i)?.[1]?.toLowerCase()).filter(Boolean))];
      const missingLocaleKeys = localeCodes.filter((code) => !new RegExp(`\\b${code}\\s*:`).test(i18nText));
      const uiViews = srcFiles.filter((f) => (f.includes('/src/components/') || f.endsWith('/src/App.tsx')) && !f.endsWith('.test.tsx'));
      const i18nImporters = uiViews.filter((f) => /from\s+['"][^'"]*i18n(?:\.ts)?['"]/.test(readFileSync(f, 'utf8')));
      const minImporters = uiViews.length >= 3 ? 2 : 1;
      if (missingLocaleKeys.length > 0) {
        fail(`v7.21 International UI Gate (#9): src/core/i18n.ts is missing locale block(s) for route(s): ${missingLocaleKeys.join(', ')}`);
      } else if (i18nImporters.length < minImporters) {
        fail(`v7.21 International UI Gate (#9): src/core/i18n.ts is imported by only ${i18nImporters.length} UI view file(s) (expected >= ${minImporters} so panels + header are localized, not just a stub).`);
      } else {
        pass(`v7.21 International SEO & UI Gate (#9): hreflang + ${localizedRoutes.length} localized routes + i18n.ts (${localeCodes.join('/')}, imported in ${i18nImporters.length} UI views) verified`);
      }
    }

    // #10 v7.14 Zero-Drift Prerenderer Gate (prevents per-app script drift from skills/scripts/prerender-routes.mjs)
    const canonicalPrerenderPath = join(__scriptsDir, 'prerender-routes.mjs');
    const appPrerenderPath = join(repoDir, 'scripts', 'prerender-routes.mjs');
    if (existsSync(canonicalPrerenderPath) && existsSync(appPrerenderPath)) {
      if (readFileSync(canonicalPrerenderPath, 'utf8') !== readFileSync(appPrerenderPath, 'utf8')) {
        fail('v7.14 Zero-Drift Gate: scripts/prerender-routes.mjs has drifted from skills/scripts/prerender-routes.mjs — copy canonical version and rebuild.');
      } else {
        pass('v7.14 Zero-Drift Gate: scripts/prerender-routes.mjs is 100% synced with skills/scripts/prerender-routes.mjs');
      }
    }

    // #11 v7.14 Mandatory _worker.js (www->apex 301 + *.pages.dev X-Robots-Tag noindex) & ads.txt
    if (currentHost && !currentHost.endsWith('.pages.dev') && currentHost !== 'example.com' && currentHost !== 'localhost') {
      const distWorkerPath = join(repoDir, 'dist', '_worker.js');
      if (!existsSync(distWorkerPath)) {
        fail(`v7.14 SEO Gate: Missing dist/_worker.js for ${currentHost} (must enforce www->apex 301 and *.pages.dev X-Robots-Tag: noindex, nofollow).`);
      } else {
        pass('v7.14 SEO Gate: dist/_worker.js present for www->apex 301 + *.pages.dev noindex');
      }
    }
    if (!existsSync(join(repoDir, 'public', 'ads.txt')) && !existsSync(join(repoDir, 'dist', 'ads.txt'))) {
      fail('v7.14 SEO/Monetization Gate: Missing public/ads.txt.');
    } else {
      pass('v7.14 SEO/Monetization Gate: ads.txt present');
    }

    // #12 v7.14 Asset Caching & AEO CORS in public/_headers
    if (existsSync(secHeadersPath)) {
      const hdrText = readFileSync(secHeadersPath, 'utf8');
      const missingCacheRules = [];
      if (!/\/fonts\/\*[\s\S]*?immutable/i.test(hdrText)) missingCacheRules.push('/fonts/* immutable');
      if (!/\/assets\/\*[\s\S]*?immutable/i.test(hdrText)) missingCacheRules.push('/assets/* immutable');
      if (!/\/llms\.txt[\s\S]*?Access-Control-Allow-Origin:\s*\*/i.test(hdrText)) missingCacheRules.push('/llms.txt CORS');
      if (!/\/\.well-known\/agent\.json[\s\S]*?Access-Control-Allow-Origin:\s*\*/i.test(hdrText)) missingCacheRules.push('/.well-known/agent.json CORS');
      if (missingCacheRules.length > 0) {
        fail(`v7.14 Caching/AEO Header Gate: public/_headers missing ${missingCacheRules.join(', ')}`);
      } else {
        pass('v7.14 Caching/AEO Header Gate: /fonts/* & /assets/* immutable caching + /llms.txt & agent.json CORS verified');
      }
    }

    // #13 v7.14 SERP Title (<=62), Title Quality & Meta Description (<=160) Gate
    const longTitles = routes
      .filter((r) => r.noindex !== true && String(r.title || '').length > 62)
      .map((r) => `${r.path}(${String(r.title).length})`);
    const brandEsc = String(seoCfg.brandName || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const badTitles = routes
      .filter((r) => {
        if (r.noindex === true) return false;
        const t = String(r.title || '').trim();
        const brandCount = brandEsc ? (t.match(new RegExp(brandEsc, 'gi')) || []).length : 0;
        const dangling = /\b(?:from|with|for|and|&|of|to|in|on)\s*[—–|-]\s*[^—–|-]+$/i.test(t);
        return brandCount > 1 || dangling;
      })
      .map((r) => `${r.path}("${r.title}")`);
    const longDescs = routes
      .filter((r) => r.noindex !== true && String(r.description || '').length > 160)
      .map((r) => `${r.path}(${String(r.description).length})`);
    if (longTitles.length > 0) {
      fail(`v7.14 SERP Length Gate: ${longTitles.length} route title(s) exceed 62 chars: ${longTitles.slice(0, 6).join(', ')}`);
    } else {
      pass('v7.14 SERP Length Gate: All indexable route <title> tags <= 62 chars');
    }
    if (badTitles.length > 0) {
      fail(`v7.14 SERP Title Quality Gate: Double-brand or dangling-word title(s) detected: ${badTitles.slice(0, 6).join(', ')}`);
    } else {
      pass('v7.14 SERP Title Quality Gate: Zero double-brand or dangling-word titles');
    }
    if (longDescs.length > 0) {
      fail(`v7.14 SERP Length Gate: ${longDescs.length} route description(s) exceed 160 chars: ${longDescs.slice(0, 6).join(', ')}`);
    } else {
      pass('v7.14 SERP Length Gate: All indexable route meta descriptions <= 160 chars');
    }

    // #14 v7.14 Head, Schema, Visual & IA Quality Checks
    const v714Missing = [];
    if (!indexHtml.includes('max-image-preview:large')) v714Missing.push('meta robots max-image-preview:large');
    if (!indexHtml.includes('property="og:image:width"')) v714Missing.push('og:image:width');
    if (!indexHtml.includes('property="og:image:alt"')) v714Missing.push('og:image:alt');
    if (!indexHtml.includes('name="twitter:image:alt"')) v714Missing.push('twitter:image:alt');
    if (!indexHtml.includes('rel="preconnect" href="https://www.googletagmanager.com"')) v714Missing.push('GTM preconnect');
    if (!indexHtml.includes('"logo":{"@type":"ImageObject"')) v714Missing.push('Organization.logo');
    if (!indexHtml.includes('"screenshot":"')) v714Missing.push('SoftwareApplication.screenshot');
    if (!indexHtml.includes('content-visibility:auto')) v714Missing.push('#seo-editorial content-visibility:auto');
    if (!indexHtml.includes('id="seo-editorial-visual"')) v714Missing.push('#seo-editorial-visual lazy image');
    if (v714Missing.length > 0) {
      fail(`v7.14 On-Site SEO Quality Gate: dist/index.html missing ${v714Missing.join(', ')}`);
    } else {
      pass('v7.14 On-Site SEO Quality Gate: robots max-image-preview, OG dims/alt, GTM preconnect, Org.logo, App.screenshot, content-visibility & lazy visual verified');
    }

    const relatedMatch = indexHtml.match(/<nav id="seo-related-tools"[\s\S]*?<\/nav>/i);
    if (relatedMatch && /href="\/(?:privacy|terms|contact|es|de|pt|fr|ja)\//i.test(relatedMatch[0])) {
      fail('v7.14 IA Gate: #seo-related-tools leaks legal or cross-locale links (must stay in #seo-legal-links and #seo-locale-switcher).');
    } else {
      pass('v7.14 IA Gate: #seo-related-tools cleanly scoped to same-language tool spokes');
    }

    const aboutHtmlPath = join(repoDir, 'dist', 'about', 'index.html');
    if (existsSync(aboutHtmlPath)) {
      const aboutHtml = readFileSync(aboutHtmlPath, 'utf8');
      if (!aboutHtml.includes('"@type":"AboutPage"') || aboutHtml.includes('"@type":"SoftwareApplication"')) {
        fail('v7.14 Schema Gate: dist/about/index.html must emit AboutPage JSON-LD and omit SoftwareApplication.');
      } else {
        pass('v7.14 Schema Gate: /about/ emits AboutPage JSON-LD with zero SoftwareApplication leakage');
      }
    }

    // #15 v7.15 Pre-Launch SEO Hardening Gates (Topical Link Cap, HTML Sitemap, Copy Uniqueness, Favicon/WebP, Worker Case-301, Editorial Meta)
    if (relatedMatch) {
      const relLinks = (relatedMatch[0].match(/<a\s+href="([^"]+)"/gi) || []).filter((m) => !/href="\/sitemap\/"/i.test(m));
      if (relLinks.length > 6) {
        fail(`v7.15 Internal Link Cap Gate: #seo-related-tools has ${relLinks.length} links (max 6 topically related spokes to prevent template-ized link dilution).`);
      } else {
        pass(`v7.15 Internal Link Cap Gate: #seo-related-tools cleanly capped at ${relLinks.length} topical spoke(s)`);
      }
    }

    const htmlSitemapPath = join(repoDir, 'dist', 'sitemap', 'index.html');
    if (!existsSync(htmlSitemapPath) || !indexHtml.includes('href="/sitemap/"')) {
      fail('v7.15 HTML Sitemap Gate: Missing dist/sitemap/index.html or /sitemap/ link on dist/index.html (sync prerender-routes.mjs v7.15).');
    } else {
      pass('v7.15 HTML Sitemap Gate: User-facing /sitemap/ HTML directory present & linked');
    }

    if (!indexHtml.includes('id="seo-editorial-meta"')) {
      fail('v7.15 E-E-A-T Attribution Gate: dist/index.html missing visible #seo-editorial-meta (Last updated + engineering verification).');
    } else {
      pass('v7.15 E-E-A-T Attribution Gate: Visible #seo-editorial-meta (Last updated + attribution) verified');
    }

    const hasFaviconIco = existsSync(join(repoDir, 'public', 'favicon.ico')) || existsSync(join(repoDir, 'dist', 'favicon.ico'));
    const hasOgWebp = existsSync(join(repoDir, 'public', 'og-image.webp')) || existsSync(join(repoDir, 'dist', 'og-image.webp'));
    if (!hasFaviconIco || !hasOgWebp) {
      fail(`v7.15 Visual & Favicon Gate: Missing ${[!hasFaviconIco && 'public/favicon.ico', !hasOgWebp && 'public/og-image.webp'].filter(Boolean).join(', ')}.`);
    } else {
      pass('v7.15 Visual & Favicon Gate: favicon.ico + og-image.webp verified');
    }

    if (currentHost && !currentHost.endsWith('.pages.dev') && currentHost !== 'example.com' && currentHost !== 'localhost') {
      const distWorkerPath = join(repoDir, 'dist', '_worker.js');
      if (existsSync(distWorkerPath)) {
        const wSrc = readFileSync(distWorkerPath, 'utf8');
        const hasLower410 = wSrc.includes('toLowerCase()') && wSrc.includes('410');
        const hasLinkCanon = wSrc.includes('rel="canonical"') && wSrc.includes('Link');
        const hasMachineNoindex = wSrc.includes('/llms.txt') && wSrc.includes('noindex, follow');
        const hasMarkdownNeg = wSrc.includes('text/markdown') && wSrc.includes('Vary') && /\.endsWith\(["']\.md["']\)/.test(wSrc);
        if (!hasLower410) {
          fail('v7.15 Worker Hygiene Gate: dist/_worker.js must enforce uppercase-to-lowercase 301 normalization and 410 Gone handling.');
        } else if (!hasLinkCanon) {
          fail('v7.16 GSC Canonical Gate: dist/_worker.js must emit HTTP Link: <https://<host><path>>; rel="canonical" on 200 text/html responses.');
        } else if (!hasMachineNoindex) {
          fail('v7.16 GSC Duplicate Gate: dist/_worker.js must emit X-Robots-Tag: noindex, follow on /llms.txt, /llms-full.txt, /.well-known/agent.json, /ads.txt, and /manifest.webmanifest.');
        } else if (!hasMarkdownNeg) {
          fail('v7.17 AI SEO Gate: dist/_worker.js must support Accept: text/markdown negotiation, Vary: Accept, and X-Robots-Tag: noindex, follow on *.md twins.');
        } else {
          pass('v7.17 Worker Hygiene, GSC & AI SEO Gate: dist/_worker.js enforces lowercase 301, 410 Gone, www->apex 301, pages.dev noindex, machine-file & .md noindex, HTTP Link canonical, and Accept: text/markdown');
        }
      }

      const distIndexPath = join(repoDir, 'dist', 'index.html');
      if (existsSync(distIndexPath)) {
        const distIndexHtml = readFileSync(distIndexPath, 'utf8');
        const missingV717 = [];
        if (!distIndexHtml.includes('id="seo-tldr"')) missingV717.push('#seo-tldr citation capsule');
        if (!distIndexHtml.includes('SpeakableSpecification')) missingV717.push('SpeakableSpecification JSON-LD');
        if (!distIndexHtml.includes('href="/index.md"')) missingV717.push('<link rel="alternate" type="text/markdown" href="/index.md">');
        if (missingV717.length > 0) {
          fail(`v7.17 AI SEO Gate: dist/index.html missing: ${missingV717.join(', ')} (upgrade scripts/prerender-routes.mjs to v7.17)`);
        } else {
          pass('v7.17 AI SEO Gate: #seo-tldr citation capsule, SpeakableSpecification JSON-LD, and per-route Markdown alternate link verified');
        }
      }

      // Source index.html canonical check (prevents uncanonicalized template drift)
      const srcIndexHtml = join(repoDir, 'index.html');
      if (existsSync(srcIndexHtml) && !/<link\s+[^>]*rel=["']canonical["']/i.test(readFileSync(srcIndexHtml, 'utf8'))) {
        fail('v7.16 GSC Canonical Gate: source index.html is missing <link rel="canonical" href="https://<domain>/" />.');
      }

      // Zero stale static SEO/legal files in public/ that shadow prerender-routes.mjs output
      const stalePublic = ['robots.txt', 'sitemap.xml', 'privacy/index.html', 'terms/index.html']
        .filter((rel) => existsSync(join(repoDir, 'public', rel)));
      if (stalePublic.length > 0) {
        fail(`v7.16 GSC Canonical Gate: remove stale public/ file(s) shadowed by prerender-routes.mjs: ${stalePublic.join(', ')}`);
      }

      // Zero studio-domain links missing a trailing slash in src/ (prevents unnecessary 301/308 hops)
      const studioDomains = [...ownedStudioDomains];
      const noSlashRe = new RegExp(`href=["']https://(?:${studioDomains.map((d) => d.replace(/\./g, '\\.')).join('|')})["']`, 'i');
      const noSlashHits = [];
      const walkSrc = (dir) => {
        if (!existsSync(dir)) return;
        for (const ent of readdirSync(dir, { withFileTypes: true })) {
          const full = join(dir, ent.name);
          if (ent.isDirectory()) walkSrc(full);
          else if (/\.(tsx?|jsx?|html)$/i.test(ent.name)) {
            const txt = readFileSync(full, 'utf8');
            if (noSlashRe.test(txt)) noSlashHits.push(full.replace(`${repoDir}/`, ''));
          }
        }
      };
      walkSrc(join(repoDir, 'src'));
      if (noSlashHits.length > 0) {
        fail(`v7.16 GSC Redirect Gate: studio sibling href missing trailing "/" in: ${noSlashHits.join(', ')}`);
      } else {
        pass('v7.16 GSC Anti-Regression Gate: source canonical, zero stale public/ SEO files, and trailing-slash studio links verified');
      }
    }

    // Cross-page editorial copy duplication gate (<= 30% 4-gram Jaccard overlap across same-language spokes)
    const defaultLangCode = seoCfg.defaultLang || 'en';
    const primarySpokes = routes.filter((r) => {
      if (r.noindex === true) return false;
      const p = r.path === '/' ? '/' : `/${String(r.path || '').replace(/^\/+|\/+$/g, '')}/`;
      if (/^\/(?:privacy|terms|contact|about)\/$/i.test(p)) return false;
      return (r.lang || defaultLangCode) === defaultLangCode;
    });
    const toShingles = (txt) => {
      const words = String(txt || '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(Boolean);
      const out = new Set();
      for (let i = 0; i <= words.length - 4; i++) out.add(words.slice(i, i + 4).join(' '));
      return out;
    };
    const shingleSets = primarySpokes.map((r) => ({
      path: r.path,
      s: toShingles([r.h1, r.description, ...(r.whyBullets || []), ...(r.faqs || []).flatMap((f) => [f.q, f.a])].join(' ')),
    }));
    let maxOverlap = 0;
    let maxPair = '';
    for (let i = 0; i < shingleSets.length; i++) {
      for (let j = i + 1; j < shingleSets.length; j++) {
        const a = shingleSets[i].s;
        const b = shingleSets[j].s;
        if (!a.size || !b.size) continue;
        let inter = 0;
        for (const x of a) if (b.has(x)) inter++;
        const sim = inter / (a.size + b.size - inter);
        if (sim > maxOverlap) {
          maxOverlap = sim;
          maxPair = `${shingleSets[i].path} <-> ${shingleSets[j].path}`;
        }
      }
    }
    if (maxOverlap > 0.3) {
      fail(`v7.15 Editorial Uniqueness Gate: Cross-page 4-gram overlap ${(maxOverlap * 100).toFixed(1)}% exceeds 30% (${maxPair}).`);
    } else {
      pass(`v7.15 Editorial Uniqueness Gate: Max cross-page 4-gram overlap ${(maxOverlap * 100).toFixed(1)}% (<= 30% threshold)`);
    }

    // #16 v7.18 SEO Indexation & Rich-Schema Gates (Zero Orphan Spokes, Visible HowTo Parity, >=120-char Meta Floor, Zero Raw Markdown Leaks)
    const primaryToolSpokes = primarySpokes.filter((r) => {
      const p = r.path === '/' ? '/' : `/${String(r.path || '').replace(/^\/+|\/+$/g, '')}/`;
      return p !== '/';
    });
    const inboundContextual = new Map(
      primaryToolSpokes.map((r) => [r.path === '/' ? '/' : `/${String(r.path || '').replace(/^\/+|\/+$/g, '')}/`, 0]),
    );
    for (const r of primarySpokes) {
      const srcPath = r.path === '/' ? '/' : `/${String(r.path || '').replace(/^\/+|\/+$/g, '')}/`;
      const blob = JSON.stringify({
        lead: r.lead,
        whyBullets: r.whyBullets,
        howToSteps: r.howToSteps,
        sections: r.sections,
        faqs: r.faqs,
        specTable: r.specTable,
      });
      const found = new Set();
      for (const m of blob.matchAll(/\]\((\/[a-z0-9-]+\/)\)/gi)) found.add(m[1].toLowerCase());
      for (const m of blob.matchAll(/href=\\?"(\/[a-z0-9-]+\/)\\?"/gi)) found.add(m[1].toLowerCase());
      for (const target of found) {
        if (target !== srcPath && inboundContextual.has(target)) {
          inboundContextual.set(target, (inboundContextual.get(target) || 0) + 1);
        }
      }
    }
    const orphanSpokes = [...inboundContextual.entries()].filter(([, cnt]) => cnt === 0).map(([p]) => p);
    if (orphanSpokes.length > 0) {
      fail(`v7.18 Zero-Orphan Spoke Gate: ${orphanSpokes.length} tool spoke(s) have 0 contextual inline links from "/" or sister pages (${orphanSpokes.slice(0, 6).join(', ')}) — causes GSC "URL is unknown to Google".`);
    } else {
      pass(`v7.18 Zero-Orphan Spoke Gate: All ${primaryToolSpokes.length} default-language tool spokes have >= 1 contextual inline link`);
    }

    const homeRoute = routes.find((r) => r.path === '/');
    if (homeRoute && Array.isArray(homeRoute.howToSteps) && homeRoute.howToSteps.length > 0 && !indexHtml.includes('id="how-to-use"')) {
      fail('v7.18 Visible HowTo Gate: "/" defines howToSteps in JSON-LD but dist/index.html is missing visible #how-to-use <ol> (sync prerender-routes.mjs v7.18).');
    } else {
      pass('v7.18 Visible HowTo Gate: HowTo JSON-LD matches visible #how-to-use steps');
    }

    const shortToolDescs = primarySpokes
      .filter((r) => String(r.description || '').trim().length < 120)
      .map((r) => `${r.path} (${String(r.description || '').trim().length}c)`);
    if (shortToolDescs.length > 0) {
      fail(`v7.18 SERP CTR Floor Gate: Default-language tool route meta description < 120 chars: ${shortToolDescs.slice(0, 5).join(', ')}`);
    } else {
      pass('v7.18 SERP CTR Floor Gate: All default-language tool routes have meta descriptions >= 120 chars');
    }

    const mdLeakFiles = [];
    const walkDistHtml = (dir) => {
      if (!existsSync(dir)) return;
      for (const ent of readdirSync(dir, { withFileTypes: true })) {
        const full = join(dir, ent.name);
        if (ent.isDirectory()) walkDistHtml(full);
        else if (ent.name.endsWith('.html')) {
          const h = readFileSync(full, 'utf8');
          if (/\]\((?:\/[^)\s]*|https?:\/\/[^)\s]+)\)/i.test(h)) {
            mdLeakFiles.push(full.replace(`${repoDir}/`, ''));
          }
        }
      }
    };
    walkDistHtml(join(repoDir, 'dist'));
    if (mdLeakFiles.length > 0) {
      fail(`v7.18 Markdown Render Gate: Raw unrendered Markdown link syntax found in ${mdLeakFiles.length} dist HTML file(s): ${mdLeakFiles.slice(0, 5).join(', ')}`);
    } else {
      pass('v7.18 Markdown Render Gate: Zero raw unrendered Markdown links across all dist/**/*.html files');
    }

    const expectedFeedback = `mailto:hello@${currentHost}`;
    const uiSourceFiles = srcFiles.filter(
      (f) => (f.includes('/src/components/') || f.endsWith('/src/App.tsx')) && !f.endsWith('.test.tsx'),
    );
    let hasFeedbackInHeader = false;
    let feedbackHiddenOnMobile = false;
    for (const f of uiSourceFiles) {
      const text = readFileSync(f, 'utf8');
      const headerMatches = text.match(/<header[\s\S]*?<\/header>/gi) || [];
      for (const hdr of headerMatches) {
        if (!hdr.includes(expectedFeedback) && !hdr.includes('mailto:${')) continue;
        // Extract the <a ...> opening tag(s) containing mailto:
        const anchors = hdr.match(/<a\b[^>]*href=(?:"[^"]*mailto:[^"]*"|'[^']*mailto:[^']*'|\{`mailto:[^`]*`\})[^>]*>/gi) || [];
        for (const tag of anchors) {
          hasFeedbackInHeader = true;
          if (/\b(?:hidden|sr-only|hide-mobile)\b/i.test(tag) || /display\s*:\s*['"]?none/i.test(tag)) {
            feedbackHiddenOnMobile = true;
          }
        }
      }
    }
    if (currentHost && !indexHtml.includes(expectedFeedback)) {
      fail(`v7.19 Trust & Feedback Gate: dist/index.html missing feedback email link (${expectedFeedback}).`);
    } else if (currentHost && !hasFeedbackInHeader) {
      fail(`v7.19 Trust & Feedback Gate: React <header> missing always-visible above-the-fold feedback link (${expectedFeedback}). Never bury feedback email only in a footer or non-header component.`);
    } else if (currentHost && feedbackHiddenOnMobile) {
      fail(`v7.19 Trust & Feedback Gate: Header feedback link (${expectedFeedback}) uses 'hidden' or 'sr-only' class (hiding it on mobile). It MUST remain visible and clickable at ALL viewports (desktop & mobile).`);
    } else if (currentHost) {
      pass(`v7.19 Trust & Feedback Gate: Always-visible header feedback email (${expectedFeedback}) verified on desktop & mobile (zero hidden/sr-only)`);
    }

    // v7.20 Gate A: Hard Rule — Zero Personal Identity / Handle Exposure in Public App Files
    const personalIdPattern = /\b(?:ashen0240|ashen0246@gmail\.com)\b/i;
    const identityLeakFiles = [];
    for (const rel of ['index.html', 'seo-routes.json', 'public/ads.txt', 'public/consent-init.js', 'public/manifest.webmanifest']) {
      const fp = join(repoDir, rel);
      if (existsSync(fp) && personalIdPattern.test(readFileSync(fp, 'utf8'))) identityLeakFiles.push(rel);
    }
    for (const f of srcFiles) {
      if (personalIdPattern.test(readFileSync(f, 'utf8'))) identityLeakFiles.push(f.slice(repoDir.length + 1));
    }
    if (identityLeakFiles.length > 0) {
      fail(`v7.20 Identity Gate: Personal handle/email leaked in public app file(s): ${identityLeakFiles.join(', ')}`);
    } else {
      pass('v7.20 Identity Gate: Zero personal handle/email exposure in src/, public/, index.html, or seo-routes.json');
    }

    // v7.20 Gate B: Zero Cross-App Brand Leakage in Static Public Assets
    const knownBrands = [
      ['cleanpagepdf', 'cleanpagepdf.com'],
      ['timezonebar', 'timezonebar.com'],
      ['safezonecrop', 'safezonecrop.com'],
      ['splithue', 'splithue.com'],
      ['mediametascrub', 'mediametascrub.com'],
      ['cleanfilekit', 'cleanfilekit.com'],
      ['ugcwear', 'ugcwear.com'],
      ['outfitrig', 'outfitrig.com'],
    ];
    const staticAssetLeaks = [];
    for (const rel of ['index.html', 'public/ads.txt', 'public/consent-init.js', 'public/manifest.webmanifest']) {
      const fp = join(repoDir, rel);
      if (!existsSync(fp)) continue;
      const content = readFileSync(fp, 'utf8').toLowerCase();
      for (const [slug, dom] of knownBrands) {
        if (currentHost === dom || currentHost.startsWith(`${slug}.`)) continue;
        if (content.includes(slug) || content.includes(dom)) {
          staticAssetLeaks.push(`${rel}(${slug})`);
        }
      }
    }
    if (staticAssetLeaks.length > 0) {
      fail(`v7.20 Brand Hygiene Gate: Stale sibling-brand reference leaked into static asset(s): ${staticAssetLeaks.join(', ')}`);
    } else {
      pass('v7.20 Brand Hygiene Gate: Zero cross-app brand leakage in public/ static assets & index.html');
    }

    // v7.20 Gate C: Zero-Flash Theme localStorage Key Parity (consent-init.js <-> src/)
    const consentInitPath = join(repoDir, 'public', 'consent-init.js');
    if (existsSync(consentInitPath)) {
      const ciText = readFileSync(consentInitPath, 'utf8');
      const keyMatch = ciText.match(/(?:THEME_KEY|PREF_KEY)\s*=\s*['"]([^'"]+)['"]/);
      if (keyMatch) {
        const consentKey = keyMatch[1];
        const srcUsesKey = srcFiles.some((f) => readFileSync(f, 'utf8').includes(consentKey));
        if (!srcUsesKey) {
          fail(`v7.20 Theme Parity Gate: public/consent-init.js reads localStorage key "${consentKey}", but src/ never writes that key (causes dark-mode flash on reload).`);
        } else {
          pass(`v7.20 Theme Parity Gate: public/consent-init.js localStorage key "${consentKey}" synced with src/`);
        }
      }
    }

    // v7.20 Gate D: Dropzone Copy vs. Actual onDrop Handler Wiring
    const promisesDropUi = uiSourceFiles.some((f) => {
      const t = readFileSync(f, 'utf8');
      return /["'>]\s*(?:Drop\s+(?:or\s+browse|a\s+|your\s+|PNG|PDF|image|file)|Drag\s*(?:&|and)\s*drop)/i.test(t);
    });
    const hasOnDropHandler = srcFiles.some((f) => /\bonDrop\s*=|addEventListener\(\s*['"]drop['"]/i.test(readFileSync(f, 'utf8')));
    if (promisesDropUi && !hasOnDropHandler) {
      fail('v7.20 Dropzone Gate: UI copy invites users to "Drop" / "Drag and drop" a file, but no onDrop handler is wired in src/.');
    } else if (promisesDropUi) {
      pass('v7.20 Dropzone Gate: Drag-and-drop UI copy backed by live onDrop handler in src/');
    }

    // v7.20 Gate E: Above-the-Fold <h1> Visibility (Never hidden/sr-only in React UI)
    let hiddenH1File = '';
    for (const f of uiSourceFiles) {
      const text = readFileSync(f, 'utf8');
      const h1Tags = text.match(/<h1\b[^>]*>/gi) || [];
      for (const tag of h1Tags) {
        const sanitizedTag = tag.replace(/overflow(?:-[xy]|[XY])?\s*:\s*['"]?hidden['"]?/gi, '');
        if (/\b(?:hidden|sr-only|hide-mobile)\b/i.test(sanitizedTag)) {
          hiddenH1File = f.slice(repoDir.length + 1);
        }
      }
    }
    if (hiddenH1File) {
      fail(`v7.20 Clarity Gate: React <h1> in ${hiddenH1File} uses 'hidden'/'sr-only'/'hide-mobile' — primary heading must be visibly rendered above the fold at all viewports.`);
    } else {
      pass('v7.20 Clarity Gate: React <h1> has zero hidden/sr-only/hide-mobile classes');
    }

    // v7.21 Gate F: Touch-Friendly Interactive Canvas (touch-action: none)
    const hasInteractiveCanvas = srcFiles.some((f) => {
      if (f.endsWith('.test.ts') || f.endsWith('.test.tsx')) return false;
      const t = readFileSync(f, 'utf8');
      return /\bWebGLRenderer\b|getContext\(\s*['"]webgl/i.test(t) || (/<canvas\b/i.test(t) && /\bonPointerDown\b|\bonTouchStart\b/.test(t));
    });
    if (hasInteractiveCanvas) {
      const hasTouchAction = srcFiles.some((f) => /\btouchAction\b|touch-action\s*:\s*none|touch-none/i.test(readFileSync(f, 'utf8')));
      if (!hasTouchAction) {
        fail('v7.21 Touch-Canvas Gate: Interactive WebGL/pointer canvas detected in src/ without touch-action: none / touchAction / touch-none (causes mobile scroll hijack).');
      } else {
        pass('v7.21 Touch-Canvas Gate: Interactive canvas enforces touch-action: none for mobile touch');
      }
    }

    // v7.21 Gate G: Zero Third-Party Trademarks in Brand Name, Domain, or PWA short_name
    const bannedTmRe = /\b(?:roblox|robux|blox|tiktok|instagram|facebook|youtube|adobe|photoshop|figma|canva|discord|minecraft|fortnite)\b|roblox|robux|blox|tiktok|photoshop/i;
    const tmViolations = [];
    if (currentHost && bannedTmRe.test(currentHost.replace(/\.[^.]+$/, ''))) {
      tmViolations.push(`domain(${currentHost})`);
    }
    if (seoCfg.brandName && bannedTmRe.test(String(seoCfg.brandName))) {
      tmViolations.push(`brandName(${seoCfg.brandName})`);
    }
    const manifestPath = join(repoDir, 'public', 'manifest.webmanifest');
    if (existsSync(manifestPath)) {
      try {
        const mf = JSON.parse(readFileSync(manifestPath, 'utf8'));
        if (mf.short_name && bannedTmRe.test(String(mf.short_name))) {
          tmViolations.push(`manifest.short_name(${mf.short_name})`);
        }
      } catch {
        // Ignore malformed manifest here (handled elsewhere)
      }
    }
    if (tmViolations.length > 0) {
      fail(`v7.21 Trademark Gate: Banned third-party trademark detected in brand identity: ${tmViolations.join(', ')}`);
    } else {
      pass('v7.21 Trademark Gate: Brand name, domain, and manifest short_name free of third-party trademarks');
    }

    // v7.21 Gate H: Workers Free Tier 50-Subrequest Fan-Out Lint (functions/**)
    const functionsDir = join(repoDir, 'functions');
    if (existsSync(functionsDir)) {
      const fnFiles = walkFiles(functionsDir, ['.ts', '.js']);
      const riskyWorkers = [];
      for (const f of fnFiles) {
        const t = readFileSync(f, 'utf8');
        if (t.includes('subrequest-budget-checked')) continue;
        if (/Promise\.all\s*\([\s\S]{0,160}\.map\s*\([\s\S]{0,180}\bfetch\s*\(/.test(t)) {
          riskyWorkers.push(f.slice(repoDir.length + 1));
        }
      }
      if (riskyWorkers.length > 0) {
        fail(`v7.21 Workers Subrequest Gate: Unbounded Promise.all(.map(...fetch())) fan-out in ${riskyWorkers.join(', ')} risks Cloudflare Workers 50-subrequest cap (fan out client-side or add // subrequest-budget-checked after bounding <= 45).`);
      } else if (fnFiles.length > 0) {
        pass(`v7.21 Workers Subrequest Gate: ${fnFiles.length} Pages Function file(s) free of unbounded fetch fan-out`);
      }
    }

    // v7.21 Gate I: Pure-Math src/core/ Unit Test Coverage Gate
    const coreDir = join(repoDir, 'src', 'core');
    if (existsSync(coreDir)) {
      const coreAll = walkFiles(coreDir, ['.ts', '.tsx']);
      const coreTests = coreAll.filter((f) => /\.test\.tsx?$/.test(f));
      const coreTestCorpus = coreTests.map((f) => readFileSync(f, 'utf8')).join('\n');
      const skipCoreModules = new Set(['index.ts', 'types.ts', 'constants.ts', 'i18n.ts', 'routePresets.ts']);
      const coreLogicModules = coreAll.filter((f) => {
        if (/\.test\.tsx?$/.test(f)) return false;
        const base = f.split('/').pop() || '';
        if (skipCoreModules.has(base)) return false;
        const lines = readFileSync(f, 'utf8').split('\n').length;
        return lines >= 40;
      });
      if (coreLogicModules.length > 0 && coreTests.length === 0) {
        fail(`v7.21 Core Math Test Gate: src/core/ has ${coreLogicModules.length} logic module(s) but 0 *.test.ts unit test files.`);
      } else if (coreLogicModules.length > 0) {
        const untested = coreLogicModules
          .map((f) => (f.split('/').pop() || '').replace(/\.tsx?$/, ''))
          .filter((stem) => !new RegExp(`['"][^'"]*/${stem}(?:\\.tsx?)?['"]`).test(coreTestCorpus));
        if (untested.length > 0) {
          fail(`v7.21 Core Math Test Gate: Pure-logic module(s) in src/core/ have zero unit test imports: ${untested.join(', ')}`);
        } else {
          pass(`v7.21 Core Math Test Gate: All ${coreLogicModules.length} pure-logic src/core/ module(s) covered by ${coreTests.length} unit test file(s)`);
        }
      }
    }

    // Hard Rule: Zero third-party outbound / affiliate links in seo-routes.json
    const legalAllowedHosts = new Set(['policies.google.com', 'geonames.org']);
    const badSeoLinks = [];
    for (const r of routes) {
      const routePath = String(r.path || '');
      const isLegalRoute = routePath === '/privacy/' || routePath === '/about/';
      const htmlBlob = [r.editorialHtml, ...(r.faqs || []).map((f) => f.a)].filter(Boolean).join('\n');
      if (/\brel=["'][^"']*\bsponsored\b/i.test(htmlBlob)) {
        badSeoLinks.push(`${routePath}(rel="sponsored")`);
      }
      const hrefs = htmlBlob.match(/\bhref=["'](https?:\/\/[^"']+)["']/gi) || [];
      for (const m of hrefs) {
        const urlMatch = m.match(/href=["'](https?:\/\/[^"']+)["']/i);
        if (!urlMatch) continue;
        try {
          const host = new URL(urlMatch[1]).hostname.replace(/^www\./i, '').toLowerCase();
          if (ownedStudioDomains.has(host)) continue;
          if (isLegalRoute && legalAllowedHosts.has(host)) continue;
          badSeoLinks.push(`${routePath}(${urlMatch[1]})`);
        } catch {
          // ignore
        }
      }
    }
    if (badSeoLinks.length > 0) {
      fail(`Hard Rule (Zero Third-Party Links): Forbidden outbound/affiliate link(s) in seo-routes.json: ${badSeoLinks.join(', ')}`);
    } else {
      pass('Hard Rule (Zero Third-Party Links): Zero third-party/affiliate links in seo-routes.json');
    }

    // v7.22 Gate A: Tailwind v4 `hidden` vs. Unlayered CSS `display:` Collision Guard
    const cssFiles = walkFiles(join(repoDir, 'src'), ['.css']);
    const unlayeredDisplayClasses = new Set();
    for (const cf of cssFiles) {
      const rawCss = readFileSync(cf, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
      // Track brace depth to only inspect top-level (unlayered, non-@media) class rules
      let depth = 0;
      let i = 0;
      while (i < rawCss.length) {
        const openIdx = rawCss.indexOf('{', i);
        if (openIdx === -1) break;
        const header = rawCss.slice(i, openIdx).trim();
        // Find matching closing brace
        let j = openIdx + 1;
        let localDepth = 1;
        while (j < rawCss.length && localDepth > 0) {
          if (rawCss[j] === '{') localDepth++;
          else if (rawCss[j] === '}') localDepth--;
          j++;
        }
        const body = rawCss.slice(openIdx + 1, j - 1);
        if (depth === 0 && !header.startsWith('@')) {
          if (/\bdisplay\s*:\s*(?:flex|inline-flex|grid|inline-grid|block|inline-block|table)\b/i.test(body)) {
            for (const sel of header.split(',')) {
              const simpleClass = /^\.([a-zA-Z_-][a-zA-Z0-9_-]*)$/.exec(sel.trim());
              if (simpleClass) unlayeredDisplayClasses.add(simpleClass[1]);
            }
          }
        }
        i = j;
      }
    }
    if (unlayeredDisplayClasses.size > 0) {
      const hiddenCollisions = [];
      for (const sf of srcFiles.filter((f) => f.endsWith('.tsx'))) {
        const text = readFileSync(sf, 'utf8');
        const classMatches = text.match(/className\s*=\s*(?:"[^"]*"|'[^']*'|`[^`]*`)/g) || [];
        for (const cm of classMatches) {
          if (!/\bhidden\b/.test(cm)) continue;
          for (const cls of unlayeredDisplayClasses) {
            const clsRe = new RegExp(`(?:^|["'\`\\s])${cls}(?:["'\`\\s]|$)`);
            if (clsRe.test(cm)) {
              hiddenCollisions.push(`${sf.slice(repoDir.length + 1)} (.${cls} + hidden)`);
            }
          }
        }
      }
      if (hiddenCollisions.length > 0) {
        fail(`v7.22 Tailwind v4 Cascade Gate: Unlayered CSS display class combined with Tailwind 'hidden' (unlayered CSS beats @layer utilities in Tailwind v4): ${[...new Set(hiddenCollisions)].join(', ')}`);
      } else {
        pass('v7.22 Tailwind v4 Cascade Gate: Zero unlayered CSS display: vs Tailwind hidden collisions');
      }
    }

    // v7.22 Gate B: Local PDF.js standard_fonts Asset Guard (prevents silent live 404 console errors)
    const srcCorpusAll = srcFiles.map((f) => readFileSync(f, 'utf8')).join('\n');
    const stdFontRef = /\/pdfjs\/([^'"`\s]+standard_fonts\/?)/i.exec(srcCorpusAll);
    if (stdFontRef) {
      const relFontDir = `pdfjs/${stdFontRef[1].replace(/\/+$/, '')}`;
      const distFontDir = join(distDir, relFontDir);
      const fontFiles = existsSync(distFontDir)
        ? readdirSync(distFontDir).filter((f) => /\.(?:ttf|otf|pfb|woff2?)$/i.test(f))
        : [];
      if (fontFiles.length === 0) {
        fail(`v7.22 PDF.js Fonts Gate: src/ references /${relFontDir}/ but dist/${relFontDir}/ has 0 bundled font files (.ttf/.pfb). Copy node_modules/pdfjs-dist/standard_fonts/*.ttf into public/${relFontDir}/ and add /pdfjs/* to public/_routes.json.`);
      } else {
        pass(`v7.22 PDF.js Fonts Gate: dist/${relFontDir}/ bundles ${fontFiles.length} local standard font file(s)`);
      }
    }
  }
}

// 3B. v7.22 Release Stage Gate (`--stage=release`): Mechanically verifies `.studio/gate-receipts.json`
if (stage === 'release') {
  const receiptPath = join(repoDir, '.studio', 'gate-receipts.json');
  if (!existsSync(receiptPath)) {
    fail('v7.22 Release Gate: Missing .studio/gate-receipts.json — run Step 08 Browser QA + Blind Visual Judge on live staging and record verified verdicts before release.');
  } else {
    try {
      const receipt = JSON.parse(readFileSync(receiptPath, 'utf8'));
      const vj = receipt.visualJudge || {};
      const bq = receipt.browserQa || {};
      const pd = receipt.preDeployQa || {};

      if (vj.obviouslyAiUi !== 'NO') {
        fail(`v7.22 Release Gate: visualJudge.obviouslyAiUi must be "NO" (got ${JSON.stringify(vj.obviouslyAiUi)})`);
      }
      if (vj.matchesBenchmarkQuality !== 'YES') {
        fail(`v7.22 Release Gate: visualJudge.matchesBenchmarkQuality must be "YES" (got ${JSON.stringify(vj.matchesBenchmarkQuality)})`);
      }
      if (typeof vj.score !== 'number' || vj.score < 85) {
        fail(`v7.22 Release Gate: visualJudge.score must be >= 85 (got ${JSON.stringify(vj.score)})`);
      }
      if (bq.agentUsabilityPass !== 'YES') {
        fail(`v7.22 Release Gate: browserQa.agentUsabilityPass must be "YES" (got ${JSON.stringify(bq.agentUsabilityPass)})`);
      }
      if (bq.consoleErrors !== 0 || bq.pageErrors !== 0 || bq.cspViolations !== 0) {
        fail(`v7.22 Release Gate: browserQa must have 0 console/page/CSP errors (got console=${bq.consoleErrors}, page=${bq.pageErrors}, csp=${bq.cspViolations})`);
      }
      if (pd.verdict !== 'PASS') {
        fail(`v7.22 Release Gate: preDeployQa.verdict must be "PASS" (got ${JSON.stringify(pd.verdict)})`);
      }
      if (typeof receipt.openCorroboratedMediumPlusBugs !== 'number' || receipt.openCorroboratedMediumPlusBugs !== 0) {
        fail(`v7.22 Release Gate: openCorroboratedMediumPlusBugs must be 0 (got ${JSON.stringify(receipt.openCorroboratedMediumPlusBugs)})`);
      }

      // Verify receipt commit SHA covers all app source/public changes (no unverified code drift!)
      const qaSha = String(receipt.qaCommitSha || '').trim();
      if (!qaSha || !/^[0-9a-f]{7,40}$/i.test(qaSha)) {
        fail(`v7.22 Release Gate: qaCommitSha missing or invalid (${JSON.stringify(qaSha)})`);
      } else {
        try {
          const drift = execFileSync(
            'git',
            ['diff', '--name-only', `${qaSha}..HEAD`, '--', 'src', 'public', 'index.html', 'seo-routes.json', 'package.json'],
            { cwd: repoDir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] },
          ).trim();
          if (drift) {
            fail(`v7.22 Release Gate: Unverified code changes since qaCommitSha ${qaSha}: ${drift.split('\n').join(', ')}. Re-run QA & Visual Judge and update .studio/gate-receipts.json.`);
          } else {
            pass(`v7.22 Release Gate: .studio/gate-receipts.json verified (Visual Judge ${vj.score}/100 YES/NO, Browser QA 0 errors, Pre-Deploy PASS, 0 open Medium+ bugs, SHA ${qaSha.slice(0, 7)})`);
          }
        } catch {
          fail(`v7.22 Release Gate: Could not verify git diff against qaCommitSha ${qaSha}`);
        }
      }
    } catch (err) {
      fail(`v7.22 Release Gate: Invalid JSON in .studio/gate-receipts.json (${err.message})`);
    }
  }

  // v7.23 Defect Disposition Gate: verify .studio/qa-receipt.json source fingerprint + 0 open Medium+ + all Low accounted for
  const qaCheck = verifyQaReceipt(repoDir);
  if (!qaCheck.ok) {
    fail(`v7.23 Defect Disposition Gate: ${qaCheck.reason}`);
  } else {
    const dList = qaCheck.receipt.defects || [];
    const fixedCnt = dList.filter((d) => d.status === 'fixed').length;
    const wfCnt = dList.filter((d) => d.status === 'wont_fix').length;
    pass(`v7.23 Defect Disposition Gate: .studio/qa-receipt.json verified (0 open Critical/High/Medium, ${fixedCnt} fixed, ${wfCnt} allowlisted wont_fix, fingerprint ${qaCheck.receipt.sourceFingerprint.slice(0, 10)})`);
  }
}

// 4. Git Remote Hygiene Check (ensures code is never stranded local-only without a GitHub remote)
try {
  const originUrl = execFileSync('git', ['remote', 'get-url', 'origin'], {
    cwd: repoDir,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  }).trim();
  if (!originUrl) {
    fail('Git repo has empty `origin` remote — all products must live inside ashen0240/web-apps and push to origin/main.');
  } else {
    pass(`Git origin remote configured (${originUrl})`);
  }
} catch {
  fail('App directory is not inside a git repo with an `origin` remote — move into ~/repos/web-apps/apps/<slug>/ and push to origin/main.');
}

// 5. v7.22 Hard Craft, Anti-Half-Bake & Dual-Critic Receipt Gates
{
  // 5a. Safari-Hostile WebGL Ban (`preserveDrawingBuffer: true`)
  const badWebglFiles = [];
  for (const file of srcFiles) {
    const text = readFileSync(file, 'utf8');
    if (/preserveDrawingBuffer\s*:\s*true\b/.test(text)) {
      badWebglFiles.push(relative(repoDir, file));
    }
  }
  if (badWebglFiles.length > 0) {
    fail(`v7.22 Cross-Browser WebGL Gate: Safari-hostile 'preserveDrawingBuffer: true' found in ${badWebglFiles.join(', ')}`);
  } else {
    pass('v7.22 Cross-Browser WebGL Gate: Zero Safari-hostile preserveDrawingBuffer: true calls in src/');
  }

  // 5b. WebMCP Full WorkspaceMode Coverage Gate
  const schemaPath = join(repoDir, 'src', 'core', 'state', 'schema.ts');
  const agentToolsPath = join(repoDir, 'src', 'lib', 'agentTools.ts');
  if (existsSync(schemaPath) && existsSync(agentToolsPath)) {
    const schemaText = readFileSync(schemaPath, 'utf8');
    const agentText = readFileSync(agentToolsPath, 'utf8');
    const modeMatch = schemaText.match(/export\s+type\s+WorkspaceMode\s*=\s*([^;]+);/);
    if (modeMatch) {
      const modes = [...modeMatch[1].matchAll(/'([a-z0-9-]+)'/gi)].map((m) => m[1]);
      const missingModes = modes.filter((m) => !agentText.includes(`'${m}'`));
      if (missingModes.length > 0) {
        fail(`v7.22 WebMCP Coverage Gate: WorkspaceMode(s) missing from src/lib/agentTools.ts: ${missingModes.join(', ')}`);
      } else if (modes.length > 0) {
        pass(`v7.22 WebMCP Coverage Gate: All ${modes.length} WorkspaceMode(s) exposed in src/lib/agentTools.ts`);
      }
    }
  }

  // 5c. Core Principle #1: Full i18n View Coverage Gate (no half-localized English views on /es/ & /de/)
  const i18nPath = join(repoDir, 'src', 'core', 'i18n.ts');
  const appPath = join(repoDir, 'src', 'App.tsx');
  if (existsSync(i18nPath) && existsSync(appPath)) {
    const appText = readFileSync(appPath, 'utf8');
    const importedComponents = [
      ...appText.matchAll(/(?:from\s+|import\s*\(\s*)['"]\.\/components\/([A-Za-z0-9_/-]+)['"]/g),
    ]
      .map((m) => m[1])
      .filter((name) => name !== 'ErrorBoundary' && !name.endsWith('/ErrorBoundary'));
    const unlocalized = [];
    for (const comp of new Set(importedComponents)) {
      const compPath = join(repoDir, 'src', 'components', `${comp}.tsx`);
      if (!existsSync(compPath)) continue;
      const compText = readFileSync(compPath, 'utf8');
      if (!/\b(strings|locale|getUiStrings|getSuiteChromeStrings|resolveLocale)\b/.test(compText)) {
        unlocalized.push(`src/components/${comp}.tsx`);
      }
    }
    if (unlocalized.length > 0) {
      fail(
        `v7.22 Core Principle #1 i18n Completeness Gate: App.tsx renders component(s) without i18n (strings/locale) wiring: ${unlocalized.join(', ')}. Localize ALL primary views before finishing!`,
      );
    } else if (importedComponents.length > 0) {
      pass(`v7.22 Core Principle #1 i18n Completeness Gate: All ${new Set(importedComponents).size} primary UI view(s) wired to i18n`);
    }

    // 5c-bis. v7.26 Deterministic Locale Pack Integrity & Switcher Anti-Snapback Gate
    const localesDir = join(repoDir, 'src', 'locales');
    if (existsSync(localesDir)) {
      const jsonFiles = readdirSync(localesDir).filter((f) => f.endsWith('.json'));
      const badPacks = [];
      const hasEmptyLeaf = (node) => {
        if (typeof node === 'string') return node.trim().length === 0;
        if (Array.isArray(node)) return node.some(hasEmptyLeaf);
        if (node && typeof node === 'object') return Object.values(node).some(hasEmptyLeaf);
        return false;
      };
      for (const jf of jsonFiles) {
        try {
          const parsed = JSON.parse(readFileSync(join(localesDir, jf), 'utf8'));
          if (!parsed || typeof parsed !== 'object' || Object.keys(parsed).length === 0 || hasEmptyLeaf(parsed)) {
            badPacks.push(`${jf} (empty/malformed leaf)`);
          }
        } catch (err) {
          badPacks.push(`${jf} (JSON parse error: ${err.message})`);
        }
      }
      if (badPacks.length > 0) {
        fail(`v7.26 Locale Pack Integrity Gate: Invalid or empty src/locales/*.json pack(s): ${badPacks.join(', ')}`);
      } else if (jsonFiles.length > 0) {
        pass(`v7.26 Locale Pack Integrity Gate: All ${jsonFiles.length} lazy-loaded src/locales/*.json pack(s) valid with zero empty leaves`);
      }
    }
    const hooksDir = join(repoDir, 'src', 'lib', 'hooks');
    if (existsSync(hooksDir)) {
      const hookCorpus = walkFiles(hooksDir, ['.ts', '.tsx'])
        .map((f) => readFileSync(f, 'utf8'))
        .join('\n');
      if (/resolveRouteFromUrl\([^)]*,\s*state\.locale\s*\)/.test(hookCorpus)) {
        fail(
          'v7.26 Locale Switcher Anti-Snapback Gate: Found resolveRouteFromUrl(..., state.locale) inside src/lib/hooks/ — passing state.locale as fallback masks URL locale mismatches on spokes. Pass explicit "en" instead.',
        );
      } else if (/resolveRouteFromUrl\(/.test(hookCorpus)) {
        pass('v7.26 Locale Switcher Anti-Snapback Gate: Route-sync hooks inspect explicit URL locale without state.locale masking');
      }
    }
  }

  // 5d. v7.23 GSC Indexing Hard Gates (Eliminates Duplicate w/o Canonical, 404, Page w/ Redirect & Crawled-Not-Indexed)
  if (stage === 'prod') {
    const distDir = join(repoDir, 'dist');
    const seoRoutesPath = join(repoDir, 'seo-routes.json');
    if (existsSync(distDir) && existsSync(seoRoutesPath)) {
      const seoCfg = JSON.parse(readFileSync(seoRoutesPath, 'utf8'));
      const siteOrigin = String(seoCfg.siteUrl || '').replace(/\/+$/, '');
      if (siteOrigin && /^https?:\/\//i.test(siteOrigin)) {
        const distHtmlFiles = [];
        const walkDistHtml = (dir) => {
          for (const entry of readdirSync(dir)) {
            const full = join(dir, entry);
            const st = statSync(full);
            if (st.isDirectory()) walkDistHtml(full);
            else if (entry.endsWith('.html')) distHtmlFiles.push(full);
          }
        };
        walkDistHtml(distDir);

        const distRedirectsPath = join(distDir, '_redirects');
        const redirectSources = new Set();
        if (existsSync(distRedirectsPath)) {
          for (const line of readFileSync(distRedirectsPath, 'utf8').split('\n')) {
            const trimmed = line.trim();
            if (!trimmed || trimmed.startsWith('#')) continue;
            const src = trimmed.split(/\s+/)[0];
            if (src && src.startsWith('/')) {
              redirectSources.add(src);
              redirectSources.add(src.replace(/\/+$/, '') || '/');
            }
          }
        }

        const sitemapPath = join(distDir, 'sitemap.xml');
        const sitemapText = existsSync(sitemapPath) ? readFileSync(sitemapPath, 'utf8') : '';
        const sitemapLocs = [...sitemapText.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
        const sitemapSet = new Set(sitemapLocs);

        const missingCanon = [];
        const mismatchCanon = [];
        const ogUrlMismatch = [];
        const brokenInternalLinks = [];
        const redirectInternalLinks = [];
        const nonSlashInternalLinks = [];
        const missingFromSitemap = [];
        const noindexInSitemap = [];
        const redirectInSitemap = [];
        const thinPages = [];
        const inboundCounts = new Map();
        const indexablePaths = new Set();

        for (const htmlFile of distHtmlFiles) {
          const rel = relative(distDir, htmlFile).replace(/\\/g, '/');
          if (rel === '404.html') continue;
          const routePath = rel === 'index.html' ? '/' : `/${rel.replace(/\/index\.html$/, '/')}`;
          const expectedUrl = `${siteOrigin}${routePath}`;
          const html = readFileSync(htmlFile, 'utf8');
          const isNoindex = /<meta[^>]+name=["']robots["'][^>]+noindex/i.test(html);

          const canonM = html.match(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["']/i);
          if (!canonM) {
            missingCanon.push(routePath);
          } else if (canonM[1] !== expectedUrl) {
            mismatchCanon.push(`${routePath} (got ${canonM[1]})`);
          }

          if (!isNoindex) {
            indexablePaths.add(routePath);
            const ogUrlM = html.match(/<meta[^>]+property=["']og:url["'][^>]+content=["']([^"']+)["']/i);
            if (ogUrlM && ogUrlM[1] !== expectedUrl) {
              ogUrlMismatch.push(`${routePath} (og:url=${ogUrlM[1]})`);
            }
            if (!sitemapSet.has(expectedUrl)) {
              missingFromSitemap.push(routePath);
            }
            const edM = html.match(/<section[^>]+id=["']seo-editorial["'][^>]*>([\s\S]*?)<\/section>/i);
            const textOnly = (edM ? edM[1] : html)
              .replace(/<script[\s\S]*?<\/script>/gi, ' ')
              .replace(/<style[\s\S]*?<\/style>/gi, ' ')
              .replace(/<[^>]+>/g, ' ')
              .replace(/\s+/g, ' ')
              .trim();
            const cjkChars = (textOnly.match(/[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uac00-\ud7af]/g) || []).length;
            const nonCjkText = textOnly.replace(/[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uac00-\ud7af]+/g, ' ').trim();
            const nonCjkWords = nonCjkText ? nonCjkText.split(/\s+/).length : 0;
            const wordCount = Math.round(nonCjkWords + cjkChars / 2);
            const isUtilityOrLegal =
              routePath === '/sitemap/' || /^\/(?:privacy|terms|contact)\/$/.test(routePath);
            if (!isUtilityOrLegal && wordCount < 250) {
              thinPages.push(`${routePath} (${wordCount}w < 250w)`);
            }
          } else if (sitemapSet.has(expectedUrl)) {
            noindexInSitemap.push(routePath);
          }

          // Parse all internal href="/..." links across rendered HTML
          const hrefMatches = [...html.matchAll(/<a\b[^>]*\bhref=["'](\/[^"'#?]*)["']/gi)].map((m) => m[1]);
          for (const rawHref of hrefMatches) {
            if (
              rawHref === '/' ||
              rawHref.startsWith('/assets/') ||
              rawHref.startsWith('/fonts/') ||
              rawHref.startsWith('/samples/') ||
              /\.(?:txt|xml|json|md|png|jpg|jpeg|webp|svg|ico|pdf|webmanifest)$/i.test(rawHref)
            ) {
              continue;
            }
            if (!rawHref.endsWith('/')) {
              nonSlashInternalLinks.push(`${routePath} -> ${rawHref}`);
            }
            const normHref = rawHref.endsWith('/') ? rawHref : `${rawHref}/`;
            if (redirectSources.has(rawHref) || redirectSources.has(normHref)) {
              redirectInternalLinks.push(`${routePath} -> ${rawHref}`);
            }
            const targetIndex = join(distDir, normHref.replace(/^\/+/, ''), 'index.html');
            const targetDirect = join(distDir, rawHref.replace(/^\/+/, ''));
            if (!existsSync(targetIndex) && !existsSync(targetDirect)) {
              brokenInternalLinks.push(`${routePath} -> ${rawHref}`);
            }
            if (normHref !== routePath) {
              inboundCounts.set(normHref, (inboundCounts.get(normHref) || 0) + 1);
            }
          }
        }

        for (const loc of sitemapLocs) {
          try {
            const u = new URL(loc);
            if (!u.pathname.endsWith('/')) {
              nonSlashInternalLinks.push(`sitemap.xml -> ${u.pathname}`);
            }
            if (redirectSources.has(u.pathname)) {
              redirectInSitemap.push(u.pathname);
            }
            const targetIndex =
              u.pathname === '/'
                ? join(distDir, 'index.html')
                : join(distDir, u.pathname.replace(/^\/+/, ''), 'index.html');
            if (!existsSync(targetIndex)) {
              brokenInternalLinks.push(`sitemap.xml -> ${u.pathname}`);
            }
          } catch {
            brokenInternalLinks.push(`sitemap.xml -> invalid(${loc})`);
          }
        }

        // Gate 1: Exact Self-Referencing Canonical & og:url Parity
        if (missingCanon.length > 0 || mismatchCanon.length > 0 || ogUrlMismatch.length > 0) {
          fail(
            `v7.23 GSC Canonical Gate: Duplicate-without-canonical risk — missing=[${missingCanon.join(', ')}] mismatch=[${mismatchCanon.join(', ')}] og:url=[${ogUrlMismatch.join(', ')}]`,
          );
        } else {
          pass(
            `v7.23 GSC Canonical Gate: All ${distHtmlFiles.length - 1} static HTML routes have exact self-referencing canonical + og:url parity`,
          );
        }

        // Gate 2: Zero Broken Internal Links (404) & Zero Internal Redirect Hops
        if (
          brokenInternalLinks.length > 0 ||
          redirectInternalLinks.length > 0 ||
          nonSlashInternalLinks.length > 0
        ) {
          fail(
            `v7.23 GSC Link & Redirect Gate: broken404=[${brokenInternalLinks.slice(0, 6).join(', ')}] redirectLinks=[${redirectInternalLinks.slice(0, 6).join(', ')}] missingSlash=[${nonSlashInternalLinks.slice(0, 6).join(', ')}]`,
          );
        } else {
          pass(
            'v7.23 GSC Link & Redirect Gate: Zero broken 404 links, zero links to _redirects sources, and 100% trailing-slash internal URLs',
          );
        }

        // Gate 3: Exact sitemap.xml <-> Indexable HTML Parity
        if (missingFromSitemap.length > 0 || noindexInSitemap.length > 0 || redirectInSitemap.length > 0) {
          fail(
            `v7.23 GSC Sitemap Parity Gate: missingFromSitemap=[${missingFromSitemap.join(', ')}] noindexInSitemap=[${noindexInSitemap.join(', ')}] redirectInSitemap=[${redirectInSitemap.join(', ')}]`,
          );
        } else {
          pass(
            `v7.23 GSC Sitemap Parity Gate: 100% 1:1 parity across ${sitemapLocs.length} indexable sitemap URLs (zero noindex/404/redirect entries)`,
          );
        }

        // Gate 4: Anti-Thin-Page & Internal Link Equity Gate (Crawled-Not-Indexed Prevention)
        const lowInbound = [];
        for (const p of indexablePaths) {
          if (p === '/' || p === '/es/' || p === '/de/' || p === '/sitemap/') continue;
          const cnt = inboundCounts.get(p) || 0;
          if (cnt < 2) lowInbound.push(`${p} (${cnt} inbound)`);
        }
        if (thinPages.length > 0 || lowInbound.length > 0) {
          fail(
            `v7.23 GSC Anti-Thin-Page Gate: thinPages=[${thinPages.join(', ')}] lowInbound(<2)=[${lowInbound.join(', ')}]`,
          );
        } else {
          pass(
            `v7.23 GSC Anti-Thin-Page Gate: All indexable pages >= 250 editorial words and >= 2 inbound internal links`,
          );
        }

        // Gate 5: Health / Vision Screening Legal Disclaimer Gate
        const screeningRouteRe = /\/(?:color-blind-test|ishihara|farnsworth-d15|vision-test|hearing-test|medical-test|health-screening)/i;
        const screeningRoutes = (seoCfg.routes || []).filter((r) => screeningRouteRe.test(String(r.path || '')));
        if (screeningRoutes.length > 0) {
          const disclaimerRe =
            /(?:not\s+(?:a\s+)?(?:clinical\s+)?medical\s+(?:diagnos|test|device|advice)|not\s+a\s+substitute\s+for\s+(?:an?\s+)?(?:in-person|clinical|medical)|no\s+(?:constituye|es)\s+(?:un\s+)?diagn[oó]stico\s+m[eé]dico|keine\s+medizinische\s+diagnose|kein\s+medizinprodukt)/i;
          const prohibitedClaimRe = /\b(?:fda\s+(?:approved|cleared)|certified\s+medical\s+diagnosis|clinical\s+diagnosis\s+guaranteed)\b/i;
          const srcCorpus = srcFiles.map((f) => readFileSync(f, 'utf8')).join('\n');
          const legalIssues = [];
          if (!disclaimerRe.test(srcCorpus)) {
            legalIssues.push('src/ missing explicit "not a medical diagnosis" disclaimer');
          }
          if (prohibitedClaimRe.test(srcCorpus)) {
            legalIssues.push('src/ contains prohibited clinical/FDA claim');
          }
          const termsRoute = (seoCfg.routes || []).find((r) => String(r.path || '') === '/terms/');
          const termsText = JSON.stringify(termsRoute || {});
          if (!disclaimerRe.test(termsText)) {
            legalIssues.push('/terms/ missing explicit medical non-diagnosis disclaimer');
          }
          for (const sr of screeningRoutes) {
            const blob = JSON.stringify(sr);
            if (!disclaimerRe.test(blob)) {
              legalIssues.push(`${sr.path} missing explicit "not a medical diagnosis" disclaimer in seo-routes.json`);
            }
            if (prohibitedClaimRe.test(blob)) {
              legalIssues.push(`${sr.path} contains prohibited clinical/FDA claim`);
            }
          }
          if (legalIssues.length > 0) {
            fail(`v7.23 Legal Screening Disclaimer Gate: ${legalIssues.join('; ')}`);
          } else {
            pass(
              `v7.23 Legal Screening Disclaimer Gate: Explicit "not a medical diagnosis" disclaimer verified across src/, /terms/, and all ${screeningRoutes.length} screening route(s)`,
            );
          }
        }

        // Gate 6: v7.26 SPA Editorial & Canonical Sync Gate
        const allSrcText = srcFiles.map((f) => readFileSync(f, 'utf8')).join('\n');
        const usesSpaPushState = /\bhistory\.pushState\s*\(/.test(allSrcText);
        if (usesSpaPushState && indexablePaths.length >= 2) {
          const hasDomEditorialSync =
            /['"`]#?seo-editorial['"`]/.test(allSrcText) &&
            /link\[rel=["']canonical["']\]|rel\s*===\s*['"]canonical['"]/i.test(allSrcText) &&
            /meta\[name=["']description["']\]|name\s*===\s*['"]description['"]/i.test(allSrcText);
          const hasReactHydratedEditorial =
            srcFiles.some(
              (f) => f.endsWith('.tsx') && /id=["']seo-editorial["']/.test(readFileSync(f, 'utf8')),
            ) &&
            existsSync(join(repoDir, 'src/index.css')) &&
            /body\s*>\s*#seo-editorial/.test(readFileSync(join(repoDir, 'src/index.css'), 'utf8'));

          if (!hasDomEditorialSync && !hasReactHydratedEditorial) {
            fail(
              `v7.26 SPA Editorial & Canonical Sync Gate: App uses history.pushState across ${indexablePaths.length} routes but does not sync #seo-editorial, link[rel="canonical"], and meta[name="description"] on SPA route changes (or hydrate #seo-editorial in React). Add a same-origin DOMParser sync helper in src/lib/hooks/ so every tab shows its own keyword-targeted copy & canonical metadata.`,
            );
          } else {
            pass(
              `v7.26 SPA Editorial & Canonical Sync Gate: Verified live #seo-editorial + canonical/description sync across ${indexablePaths.length} SPA routes`,
            );
          }
        }

        // Gate 7: v7.26 Tab-to-Route 1:1 Keyword Parity Gate
        if (usesSpaPushState) {
          const routeSet = new Set(
            (seoCfg.routes || []).map((r) => {
              const p = String(r.path || '/');
              return p === '/' ? '/' : p.endsWith('/') ? p : `${p}/`;
            }),
          );
          const pushPathRe = /\bpushPath\(\s*['"`](\/[^'"`?#]*)['"`]/g;
          const missingTabRoutes = [];
          const checkedTabRoutes = new Set();
          let pm;
          while ((pm = pushPathRe.exec(allSrcText)) !== null) {
            const raw = pm[1] || '/';
            const norm = raw === '/' ? '/' : raw.endsWith('/') ? raw : `${raw}/`;
            checkedTabRoutes.add(norm);
            if (!routeSet.has(norm)) {
              missingTabRoutes.push(norm);
            }
          }
          if (missingTabRoutes.length > 0) {
            fail(
              `v7.26 Tab-to-Route 1:1 Keyword Parity Gate: SPA tab/navigation pushPath() targets missing from seo-routes.json: [${[...new Set(missingTabRoutes)].join(', ')}]. Every tab must have its own unique SEO route.`,
            );
          } else if (checkedTabRoutes.size > 0) {
            pass(
              `v7.26 Tab-to-Route 1:1 Keyword Parity Gate: All ${checkedTabRoutes.size} SPA tab/route pushPath() target(s) map 1:1 to unique routes in seo-routes.json`,
            );
          }
        }
      }
    }
  }

  // 5e. Mechanical Dual-Critic + Legal + Security QA Receipt Gate (--require-qa)
  if (requireQa) {
    const qaRes = verifyQaReceipt(repoDir);
    if (!qaRes.ok) {
      fail(`v7.23 Pre-Deploy QA Receipt Gate: ${qaRes.reason}`);
    } else {
      const { criticA, criticB } = qaRes.receipt;
      pass(
        `v7.23 Pre-Deploy QA Receipt Gate: Verified fresh receipt (Critic A ${criticA.score}/100, Critic B ${criticB.score}/100, Legal=PASS, Security=PASS, Benchmark=YES, Agent=YES)`,
      );
    }
  }
}

finish();

function finish() {
  console.log(`\n=== verify-repo-gates v7.24 (${stage.toUpperCase()}) ===`);
  for (const c of checks) console.log(c);
  if (failures.length > 0) {
    console.error(`\nFAILED ${failures.length} deterministic gate check(s):`);
    for (const f of failures) console.error(' ', f);
    process.exit(1);
  }
  console.log('ALL DETERMINISTIC, NON-AI-SLOP & AGENT-READY GATES PASSED!\n');
  process.exit(0);
}
