# Step 07B (Conditional): Performance, Low-End Device & Flaky Network Optimization

> **Conditional Placement (CWV Rescue Only):** Standard perf hygiene (code-splitting heavy engines, `font-display: swap`, WebP visuals, Web Workers for heavy loops) is built directly during `Steps 06–07`. Run this dedicated optimization pass **ONLY** if `Step 08` flags `LCP > 2.5s`, `INP > 200ms`, or main-thread jank on low-end mobile/CPU — skip it on already-fast static apps.

## Context to Load
- ONLY the target app directory (`apps/<slug>/`), `package.json`, `vite.config.ts`, `index.html`, `public/_headers`, `src/index.css`, and `.studio/drive-manifest.json`.

## Non-Negotiable Law — 100% Visual Parity
- The site MUST look and feel **visually identical** before and after: exact same layout, typography, colors, spacing, icons, imagery quality, animations, and functionality.
- **NEVER** remove visual polish, downgrade perceived image quality, strip animations/effects, or simplify the design. Only apply under-the-hood optimizations that preserve exact visual parity.
- If an optimization would cause even a subtle visual difference, **DO NOT apply it** — log it separately in the Optimization Report under *"Optional Trade-Offs Requiring User Approval"*.

## Baseline Capture (Mandatory BEFORE Any Edit)
Before touching a single file, build the pre-optimization baseline (`npm run build`) and record:
1. **Asset Weight Baseline:** Total `dist/` transfer size (raw + gzip/brotli) broken down by **JS, CSS, Images, Fonts, and Total**.
2. **Baseline Screenshots:** Capture Desktop (`1440×900`) and Mobile (`390×844`) screenshots (Light + Dark modes if supported) from local `vite preview` and save to `/tmp/<slug>-opt-before/`.
3. **Baseline Throttled Metrics:** Record `LCP`, `INP`, `CLS`, and `TBT` under **4x–6x CPU throttling + Slow 4G** (via headless Chromium CDP `Emulation.setCPUThrottlingRate` + `Network.emulateNetworkConditions`).

## Optimization Checklist (5 Pillars — Strictly Zero Visual Change)

### 1. Images & Media
- Serve **AVIF with WebP fallback** (lossless or visually indistinguishable quality, e.g. AVIF q65–75 / WebP q82–88) via `<picture>` + responsive `srcset`/`sizes` so mobile devices never download oversized desktop images.
- Optimize SVGs (strip editor metadata, comments, and redundant precision/paths without altering rendered shapes).
- Ensure every `<img>` has explicit `width`/`height` (or CSS `aspect-ratio`) to eliminate CLS.
- Add `fetchpriority="high"` on LCP hero images (never lazy-load LCP); add `loading="lazy"` + `decoding="async"` on all below-the-fold images.
- **Exception Guard:** Never strip intentional EXIF/IPTC/XMP metadata from demo sample files whose purpose is demonstrating metadata inspection (e.g., `mediametascrub/public/sample-photo.jpg`).

### 2. Web Fonts
- Self-host WOFF2 only (`font-src 'self'`), subset to used character ranges/weights when oversized, and remove unused font weights/styles.
- Preload **only** the primary above-the-fold font (`<link rel="preload" as="font" type="font/woff2" crossorigin>`).
- Use `font-display: swap` paired with a metric-matched fallback `@font-face` (`size-adjust`, `ascent-override`, `descent-override`, `line-gap-override`) so fallback-to-webfont swap causes **zero CLS** while preserving exact typography.

### 3. JavaScript, Bundles & Main-Thread Performance (Low-End CPU/RAM)
- Audit chunk sizes (`dist/assets/*.js`) and remove unused dependencies or dead code.
- **Code-split routes, secondary tabs/studios, modals, and heavy client-side engines/WASM** (`pdfjs-dist`, `pdf-lib`, `@cantoo/pdf-lib`, `fflate`, `three`, `exifr`, etc.) via `React.lazy` / dynamic `import()` so initial landing loads stay lean and engines download only when needed.
- **Offload heavy CPU/canvas/pixel/file-processing loops to Web Workers** (with clean main-thread fallback if unsupported) so the main thread stays responsive on low-end CPUs (`INP <= 200ms`, zero `>50ms` long tasks during interaction).
- Eliminate layout thrashing (forced synchronous layouts), unnecessary React re-renders during drag/scrub/slider interactions, bloated DOM trees, and memory leaks (always revoke `URL.createObjectURL`, release offscreen canvases, clean up `ResizeObserver`/`IntersectionObserver`/event listeners and large typed-array buffers).

### 4. CSS & Rendering Efficiency
- Verify unused CSS is purged and critical above-the-fold styles render without extra blocking round-trips.
- Ensure all `@keyframes` and CSS transitions animate **only GPU-composited properties** (`transform`, `opacity`) without changing how animations look.
- Apply `content-visibility: auto` (with an accurate `contain-intrinsic-size`) to long below-the-fold sections (such as `#seo-editorial`) wherever it causes zero visual or scroll-jump issues.

### 5. Network, Caching & Cloudflare Pages Delivery
- Audit `public/_headers`:
  - `Cache-Control: public, max-age=31536000, immutable` on hashed `/assets/*`, versioned `/fonts/*`, and static engine assets (`/pdfjs/*`).
  - `Cache-Control: public, max-age=86400, stale-while-revalidate=604800` on static samples, unhashed media (`/*.webp`, `/*.avif`, `/samples/*`), and `/consent-init.js`.
  - Appropriate `stale-while-revalidate` caching on HTML routes where safe for Cloudflare Pages.
- **Defer non-critical third-party scripts:** Keep zero-flash theme init and `window.dataLayer` + Consent Mode v2 queuing synchronous, but defer injecting third-party `gtag/js` until `window` `load` / `requestIdleCallback` so analytics never competes with LCP/FCP on 3G / Slow 4G.
- Remove unnecessary network requests or render-blocking resources; verify graceful handling of flaky/offline connections (clean error states, safe retries, zero unhandled promise rejections).

---

## Mandatory 2-Bot Optimization QA Gate (Fresh, Isolated Parallel Subagents)

After completing optimizations and rebuilding (`npm run build`), spawn **two fresh, isolated QA subagents in parallel** (`invoke_subagent`) against the local production preview (`vite preview`):

### QA Bot 1 — Visual Parity & Layout Auditor
- **Blind Adversarial Mandate:** *"You are an independent visual parity auditor comparing BEFORE (`/tmp/<slug>-opt-before/`) and AFTER (`/tmp/<slug>-opt-after/`) renders of this app. Assume at least 2 subtle visual regressions exist (layout shift, font weight/spacing drift, image compression artifact, broken icon, missing animation, or dark-mode flash). Inspect Desktop (`1440×900`) and Mobile (`390×844`) in Light and Dark modes."*
- **Checks:**
  1. Side-by-side comparison of Desktop (`1440×900`) & Mobile (`390×844`) Light + Dark screenshots (above the fold + scrolled below the fold).
  2. Typography parity (exact font family, weights, `tabular-nums`, line-heights, zero fallback metric jump / `CLS <= 0.01`).
  3. Imagery & SVG parity (zero visible AVIF/WebP compression artifacts, exact SVG shapes, zero broken images).
  4. Animation & interactive state visual parity (modals, drawers, hover/focus rings, canvas overlays).
- **Required Verdict Line:** `VISUAL_PARITY_PASS: YES | NO` (+ itemized defects if `NO`). **Any `NO` is a hard veto.**

### QA Bot 2 — Functional, Edge-Case & Throttled Performance Auditor
- **Blind Adversarial Mandate:** *"You are an independent functional & performance regression auditor. Assume at least 3 regressions exist from code-splitting, Web Workers, lazy-loading, or script deferral (broken lazy chunk, worker serialization bug, missing export, stale ObjectURL, broken WebMCP tool, or throttled jank)."*
- **Checks:**
  1. **Deterministic Gates:** `npm run lint` (`--max-warnings 0`), `npx tsc --noEmit`, `npm test`, and `node ~/repos/skills/scripts/verify-repo-gates.mjs . --stage=prod` all exit `0`.
  2. **100% Feature Verification (Live Browser):** Exercise every core & secondary workflow (sample load, real file upload/input, lazy-loaded tabs/engines, Web Worker processing, export/download, theme toggle, locale routes, `#agent-file-input` + `window.__AGENT_TOOLS__`, and offline/flaky network error handling) with **zero console errors and zero page errors**.
  3. **Before/After Asset Weight & Throttled Perf Proof:** Output exact Before vs. After transfer size table (Total, JS, CSS, Images, Fonts in KB) AND throttled Chromium metrics under **4x–6x CPU throttling + Slow 4G** (`LCP`, `INP`, `CLS`, `TBT`).
- **Required Verdict Lines:** `FUNCTIONAL_PARITY_PASS: YES | NO` and `PERF_VERIFIED: YES | NO`. **Any `NO` is a hard veto.**

## Progression Gate & Drive Artifacts
- **Progression requires ALL FOUR:**
  1. `VISUAL_PARITY_PASS: YES` (QA Bot 1)
  2. `FUNCTIONAL_PARITY_PASS: YES` (QA Bot 2)
  3. `PERF_VERIFIED: YES` (QA Bot 2)
  4. `verify-repo-gates.mjs --stage=prod` exits `0`
- Upload verbatim bot reports (`Turn-<N>-Bot-1-Visual-Parity.pdf`, `Turn-<N>-Bot-2-Functional-Perf.pdf`) to `QA/Step-07B-Optimize/` and `07B-Optimization-Report.pdf` to `<productFolderId>`.

## Human Gate
**NONE for zero-visual-change optimizations (100% Automated).** Pause only if proposing optional trade-offs that would alter visuals. Advances directly to **`Step 08` (Staging QA)**!
