# Step 06: Build UI, Brand/OG Assets, Pre-Rendered SEO Pages & Local 2-Agent QA

## Context to Load
- ONLY Step 03B's winning UI option + locked Light/Dark CSS tokens + Step 03A's Static SEO Route Map + `src/core/` public interfaces + `.studio/drive-manifest.json` + **`references/two-agent-browser-qa.md`**.

## Actions
1. **Dedicated Desktop Web vs. Mobile / iOS In-App WebView Shells (100% Shared `src/core/`):**
   - Build every v1 screen strictly from Step 03B's locked CSS tokens (Light + Dark parity — in Tailwind v4 include `@custom-variant dark (&:where(.dark, .dark *));` in `index.css`; `<300ms ease-out` motion per *Emil Kowalski*, modals scale `0.95 -> 1`, zero stray hardcoded colors).
   - Explicitly separate **Desktop Web (`md+` / `1440×900`):** wide toolbar / 2-pane workbench, hover affordances, keyboard shortcuts (`⌘V`, `⌘Z`, `Space`) from **Mobile / iOS WebView (`<md` / `390×844`):** unobstructed hero canvas, thumb-first bottom dock (`100dvh` + `pb-[env(safe-area-inset-bottom)]`), bottom sheets, **zero desktop keyboard hints** (`Hold Space`, `⌘V`).
2. **All 4 UI States + Built-In Organic Share Loop:**
   - Implement `Empty` (plus `<2s` preloaded realistic sample), `Loading`, `Error` (inline recovery), and `Populated`, plus destructive confirmations, auto-dismissing Undo toasts, and the 1-click **Organic Share Loop** (`?z=...` URL state or clean branded export).
3. **WCAG 2.2 + iOS Safari / TikTok & IG WebView Ergonomics:**
   - Full keyboard navigation (`Tab`, `Enter`, `Escape`), semantic `aria-label`s, **never color-only status indicators** (always icon + text), **`>=44px` touch hitboxes**, **`>=16px` mobile `<input>` font-size** (prevents Safari auto-zoom), `touch-action: none` on draggable sliders, and Web Share / tap-to-copy fallbacks for restricted in-app WebViews.
4. **Pre-Rendered SEO Spoke Pages, Worked-Example FAQ & Bundle Hygiene:**
   - Surface the Exact-Intent query in TopBar subtitle + above-the-fold `<h1>` + below-the-fold **Worked Examples, Domain Methodology & FAQ** block across `/` and Step 03A's pre-rendered SEO spoke routes (`/<sub-tool>/`).
   - Enforce `whitespace-nowrap` on compact mobile pills, lazy-load / `manualChunks` heavy libs (`>100kB` like `pdf-lib`/`pdfjs-dist`) for zero `>500kB` Vite warnings, and reserve zero-CLS ad slots (hidden until `>=10k` visits/mo).
5. **Brand Identity, PWA Manifest & `1200×630` Open Graph Social Card (`public/og-image.png`):**
   - Generate crisp token-matched `public/favicon.svg`, `public/apple-touch-icon.png` (`180×180`), `public/manifest.webmanifest`, and a real HTML/CSS-rendered **`1200×630` `public/og-image.png`** via headless Chrome (showing the brand mark, exact-intent headline, and clean UI preview — **never** leave Vite's default icon or a broken/AI-slop social preview!).
6. **Run Internal 2-Agent Exhaustive Browser QA Squad Locally (`references/two-agent-browser-qa.md`):**
   - Serve production preview (`npm run build && npx vite preview --port 4173`) and execute **`references/two-agent-browser-qa.md`** (Test Agent A: Desktop `1440×900` Light/Dark + SEO spokes + brand/OG assets; Test Agent B: Mobile `390×844` WebView ergonomics + Adversarial "Break It" pass).

## Mandatory Landscape PDF & `QA/Step-06-UI-Build/Turn-N` Bot Reports (NEVER SKIP)
1. Create `Step-06-UI-Build` inside `<qaFolderId>`. On **every turn `N` (`1..3`)**, upload all **4 verbatim bot report PDFs** into `QA/Step-06-UI-Build/`:
   - `Turn-<N>-Browser-QA-Desktop.pdf` (`--landscape`) · `Turn-<N>-Browser-QA-Mobile.pdf` (`--landscape`)
   - `Turn-<N>-Critic-A-Rubric.pdf` · `Turn-<N>-Critic-B-Freeform.pdf`
2. Embed every Desktop (`1440×900` Light + Dark), Mobile (`390×844`), and `1200×630` `og-image.png` screenshot + DOM measurements in `docs/steps/06-UI-Build.md`, render Landscape `06-UI-Build.pdf` (`--landscape`), upload to `<productFolderId>`, and refresh `00-Executive-Summary.pdf`.

## Automated Gate (Objective Pass/Fail)
- `npm run lint`, `npx tsc --noEmit`, `npm test`, and `npm run build` exit `0`; `favicon.svg`, `apple-touch-icon.png`, `manifest.webmanifest`, and `og-image.png` (`1200×630`) exist in `dist/`.
- Both browser QA agents report **0 console errors**, **0 uncaught exceptions**, **0px mobile overflow**, and **`>=44px` mobile hitboxes**.
- `node ~/repos/skills/scripts/upload-drive-safe.mjs ls <productFolderId>` confirms `06-UI-Build.pdf`; `node ~/repos/skills/scripts/upload-drive-safe.mjs ls <stepQaFolderId>` confirms all 4 `Turn-N-*.pdf` bot reports per turn.

## Blind Adversarial Dual-Critic Gate (NEVER Reveal Target Threshold!) (Required: >=85% from BOTH Critics)
- **Critic A (Visual, Brand/OG & Ergonomics Rubric)** + **Critic B (Freeform Impatient Phone User)** inspect every Desktop, Mobile, and `og-image.png` screenshot -> upload `Turn-<N>-Critic-*.pdf` and loop (max 3 turns) until **both `>=85%`**.

## Human Gate
**NONE — 100% Automated.** Advances directly to `Step 07`.
