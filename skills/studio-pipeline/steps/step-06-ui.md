# Step 6: Build UI, Onboarding & All 4 States

## Context to Load
- ONLY Step 3B's winning UI candidate + locked Light/Dark tokens + `src/core/` public interfaces.

## Actions
1. **Dedicated Desktop Web vs. Mobile / iOS In-App Shells (Shared `src/core/`):**
   - Build every v1 screen strictly from Step 3B's locked CSS tokens (Light + Dark mode parity — in Tailwind v4, include `@custom-variant dark (&:where(.dark, .dark *));` in `index.css`, `<300ms ease-out` motion, zero stray hardcoded colors).
   - Explicitly separate Desktop (`md+`: wide toolbar, side inspector, keyboard shortcuts) from Mobile (`<md`: thumb-first bottom dock with `100dvh` + `pb-[env(safe-area-inset-bottom)]`, bottom sheets, zero desktop keyboard hints like `Hold Space` or `⌘V`) while sharing 100% of `src/core/` logic.
2. Implement all **4 UI states** (`Empty` / preloaded realistic demo, `Loading`, `Error`, `Populated`) + destructive confirmations + Undo toast.
3. Enforce **WCAG 2.2 + iOS Safari / In-App WebView Ergonomics**:
   - Full keyboard navigation (`Tab`, `Enter`, `Escape`), semantic `aria-label`s, and **never color-only status indicators** (always icon + text, e.g., `⚠ 2` / `✓ OK`).
   - **iOS Safari & TikTok/IG WebView Safeguards:** Use `100dvh` + `env(safe-area-inset-bottom)` for sticky bottom docks; enforce **`>=16px` font-size on mobile `<input>` fields** (prevents iOS Safari auto-zoom); always provide a graceful fallback (Web Share API / tap-to-copy) when `<a download>` or `navigator.clipboard` is restricted in in-app WebViews.
4. Ensure **2-second clarity & Exact-Intent SEO visibility** (even if the brand name is abstract like `SplitHue`, visibly display the exact plain-English category/query in the TopBar subtitle and above-the-fold `<h1>` so a stranger and Google know immediately what the app accomplishes), `whitespace-nowrap` on compact mobile header pills/CTAs, auto-dismiss active Undo toasts when Undo is clicked, lazy-load / `manualChunks` heavy client-side libs (>100kB like `pdf-lib`/`pdfjs-dist`) to avoid Vite `>500kB` chunk warnings, and reserve clean non-intrusive ad zones (hidden until traffic scales).

## Automated Gate (Objective Pass/Fail)
- `npm run lint`, `tsc --noEmit`, `npm run build`, and `npm test` exit `0`.
- Live `browser` subagent opens Desktop (`1440×900`, Light + Dark) and Mobile (`390×844`) and **actually interacts with every primary control**:
  - **0 console errors** and **0 uncaught page exceptions**.
  - **0px horizontal page overflow** on mobile.
  - Mobile touch targets **>=44px**; `touch-action: none` on draggable sliders; zero overlapping toasts/labels/scroll-chevrons.

## Real-User Browser QA Protocol (4 Simulated User Personas — Desktop `1440×900` + Mobile `390×844`)
Launch a live `browser` subagent to simulate real messy users before exiting Step 6:
1. **Golden-Path First-Timer (Light & Dark):** Exercises every primary flow end-to-end (upload/sample, primary controls, export/download, reload persistence).
2. **Clumsy Thumb Mobile User (`390×844`):** Verifies `0px` horizontal overflow across all DOM nodes, `>=44px` touch targets, `touch-action: none` on sliders, and zero overlapping toasts/chevrons/docks.
3. **Adversarial "Break It" User:** Tests blank inputs, malformed strings, wrong/oversized files, rapid double-clicks, delete -> Undo, and mid-flow page refresh (**0 console errors / 0 uncaught exceptions**).
4. **Keyboard & Accessibility User:** Tests `Tab`/`Enter`/`Escape` on modals and verifies zero color-only status indicators.

## Dual-Critic Confidence Gate (Required: >=85% from BOTH Critics)
- **Critic A (Visual & QA Rubric):** Inspects the Desktop + Mobile screenshots and Browser QA log for alignment, Light/Dark contrast, touch hitboxes, 4-state coverage, and zero console errors -> `Confidence: X%`.
- **Critic B (Freeform Impatient Real User):** Reviews the rendered UI cold on a phone and attacks anything confusing, cramped, slow, or unpolished -> `Confidence: X%`.
- Fix every defect and re-verify in browser until **both critics >=85%** (max 3 loops).

## Human Gate
**NONE — 100% Automated** (saves screenshots for the consolidated Complete UI Visual Gallery at Step 8).
