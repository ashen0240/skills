# Step 6: Build UI, Onboarding & All 4 States

## Context to Load
- ONLY Step 3B's winning UI candidate + locked Light/Dark tokens + `src/core/` public interfaces.

## Actions
1. Build every v1 screen strictly from Step 3B's locked CSS tokens (Light + Dark mode parity — in Tailwind v4, include `@custom-variant dark (&:where(.dark, .dark *));` in `index.css` so `dark:` utilities work cleanly, `<300ms ease-out` motion, zero stray hardcoded colors).
2. Implement all **4 UI states** (`Empty` / preloaded realistic demo, `Loading`, `Error`, `Populated`) + destructive confirmations + Undo toast.
3. Enforce **WCAG 2.2 + Keyboard Accessibility**: full keyboard navigation (`Tab`, `Enter`, `Escape`), semantic `aria-label`s, and **never color-only status indicators** (always icon + text, e.g., `⚠ 2` / `✓ OK`).
4. Ensure **2-second clarity** (unmistakable title/subtitle telling a first-time visitor what the app does) and reserve clean non-intrusive ad zones (hidden until traffic scales).

## Automated Gate (Objective Pass/Fail)
- `npm run lint`, `tsc --noEmit`, `npm run build`, and `npm test` exit `0`.
- Live `browser` subagent opens Desktop (`1440×900`, Light + Dark) and Mobile (`390×844`) and **actually interacts with every primary control**:
  - **0 console errors** and **0 uncaught page exceptions**.
  - **0px horizontal page overflow** on mobile.
  - Mobile touch targets **>=44px**; `touch-action: none` on draggable sliders; zero overlapping toasts/labels/scroll-chevrons.

## Dual-Critic Confidence Gate (Required: >=85% from BOTH Critics — Mandatory 2-Round Loop)
- **Critic A (Visual & Accessibility Rubric):** Grades Desktop + Mobile screenshots on alignment, truncation, Light/Dark contrast, touch hitboxes, and 4-state coverage -> `Confidence: X%`.
- **Critic B (Freeform First-Time Phone User):** Uses the app cold on Mobile `390×844` and flags anything clunky, clipped, confusing, or slow -> `Confidence: X%`.
- Fix every defect and re-verify in Round 2+ until **both critics >=85%** (max 3 loops).

## Human Gate
**NONE — 100% Automated** (saves screenshots for the consolidated Complete UI Visual Gallery at Step 8).
