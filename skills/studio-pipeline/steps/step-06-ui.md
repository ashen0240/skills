# Step 6: Build UI, Onboarding, All 4 States & Local 2-Agent QA

## Context to Load
- ONLY Step 3B's winning UI option + locked Light/Dark CSS tokens + `src/core/` public interfaces + `.studio/drive-manifest.json` + **`skills/post-deploy-qa/SKILL.md`**.

## Actions
1. **Dedicated Desktop Web vs. Mobile / iOS In-App WebView Shells (100% Shared `src/core/`):**
   - Build every v1 screen strictly from Step 3B's locked CSS tokens (Light + Dark mode parity — in Tailwind v4 include `@custom-variant dark (&:where(.dark, .dark *));` in `index.css`; `<300ms ease-out` motion per *Emil Kowalski*, modals scale `0.95 -> 1`, zero stray hardcoded colors).
   - Explicitly separate **Desktop Web (`md+` / `1440×900`):** wide toolbar or 2-pane workbench, hover affordances, keyboard shortcuts (`⌘V`, `⌘Z`, `Space`) from **Mobile / iOS WebView (`<md` / `390×844`):** unobstructed hero canvas, thumb-first bottom dock (`100dvh` + `pb-[env(safe-area-inset-bottom)]`), bottom sheets, **zero desktop keyboard hints** (`Hold Space`, `⌘V`).
2. **All 4 UI States + Built-In Organic Share Loop:**
   - Implement `Empty` (plus instant preloaded realistic sample so Time-to-First-Value is `<2s`), `Loading`, `Error` (inline recovery), and `Populated`, plus destructive confirmations and auto-dismissing Undo toasts.
   - Wire the product's **Organic Share Loop** directly into the primary workflow (1-click shareable state URL with `?ref=share` or clean branded export).
3. **WCAG 2.2 + iOS Safari / TikTok & IG WebView Ergonomics:**
   - Full keyboard navigation (`Tab`, `Enter`, `Escape`), semantic `aria-label`s, and **never color-only status indicators** (always icon + text, e.g. `⚠ 2` / `✓ Pass`).
   - **`>=44px` touch hitboxes** on mobile controls/sliders, **`>=16px` mobile `<input>` font-size** (prevents iOS Safari auto-zoom), `touch-action: none` on draggable sliders (locks accidental vertical page scroll), and Web Share API / tap-to-copy fallbacks when `<a download>` or `navigator.clipboard` is restricted inside in-app WebViews.
4. **2-Second Clarity, Exact-Intent SEO Copy & Bundle Hygiene:**
   - Even when the brand name is abstract (`SplitHue`), visibly display the exact plain-English search query in the TopBar subtitle, above-the-fold `<h1>`, and below-the-fold worked-example FAQ block.
   - Enforce `whitespace-nowrap` on compact mobile pills/CTAs, lazy-load / `manualChunks` heavy client libs (`>100kB` like `pdf-lib`/`pdfjs-dist`) so Vite emits zero `>500kB` chunk warnings, and reserve zero-CLS ad slots (hidden until `>=10k` visits/mo).
5. **Run `post-deploy-qa` 2-Agent Exhaustive Test Squad Locally:**
   - Serve the production bundle (`npm run build && npx vite preview --port 4173`) and execute **`skills/post-deploy-qa/SKILL.md`** in full (Agent A: Desktop `1440×900` Light + Dark exhaustive BDD + keyboard; Agent B: Mobile `390×844` iOS WebView ergonomics + Adversarial "Break It" stress pass), saving numbered flow-by-flow PNG screenshots to `docs/screenshots/06/`.

## Mandatory Landscape Screenshot Deck PDF & Drive Upload (NEVER SKIP)
- Embed **every numbered Desktop (`1440×900`, Light + Dark) and Mobile (`390×844`) flow/state screenshot** (`Preloaded`, `Each Primary Action`, `Empty`, `Error`, `Modals/Bottom Sheets`, `Export/Share/Undo Toast`) + DOM overflow/touch-target measurements + Dual-Critic Round 1 -> Final diff log in `docs/steps/06-UI-Build.md`.
- Render in **Landscape** via `export-step-pdf.mjs --landscape`, upload to `<productFolderId>`, and refresh `00-Executive-Summary.pdf`:
  ```bash
  node ~/Desktop/repos/skills/scripts/export-step-pdf.mjs docs/steps/06-UI-Build.md docs/pdfs/06-UI-Build.pdf "<Product> — 06 UI Build" --landscape
  gdrive mutate upload docs/pdfs/06-UI-Build.pdf --parent <productFolderId>
  gdrive mutate update <execSummaryFileId> docs/pdfs/00-Executive-Summary.pdf
  ```

## Automated Gate (Objective Pass/Fail)
- `npm run lint`, `npx tsc --noEmit`, `npm test`, and `npm run build` exit `0` (zero `>500kB` unsplit chunk warnings).
- Both `post-deploy-qa` browser agents report **0 console errors**, **0 uncaught page exceptions**, **0px mobile horizontal overflow**, and **`>=44px` mobile touch targets**.
- `gdrive readonly ls <productFolderId>` confirms `06-UI-Build.pdf` exists in Google Drive.

## Dual-Critic Confidence Gate (Required: >=85% from BOTH Critics)
- **Critic A (Visual & Ergonomics Rubric):** Visually inspects **every rendered Desktop & Mobile PNG screenshot** + QA log for token fidelity, Light/Dark WCAG AA contrast, `>=44px` hitboxes, all 4 states, and 0 console errors -> `Confidence: X%`.
- **Critic B (Freeform Impatient Phone User):** Reviews the Mobile & Desktop screenshots cold and attacks anything cramped, confusing, clipped, desktop-squished, or AI-template-looking -> `Confidence: X%`.
- Fix every flagged UI defect, re-capture screenshots, and `gdrive mutate update` `06-UI-Build.pdf` until **both critics >=85%** (max 3 loops).

## Human Gate
**NONE — 100% Automated.** Advances directly to Step 7 once local 2-Agent QA, Drive PDF verification, and Dual-Critic (`>=85%`) pass.
