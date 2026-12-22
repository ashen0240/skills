# Step 03B: UI Design, Brand System & SEO Layout (3 Distinct Options)

## Context to Load
- ONLY Step 02's `SPEC.md` + Step 03A's SEO Route Map + `.studio/drive-manifest.json`.
- **Strict Scope Boundary:** Visual UI design, layout, brand mark/OG template design, typography, tokens, motion, and SEO content placement ONLY — zero backend/schema creep.

## Mandatory Craft Standards (*Mobbin*, *Don Norman*, *Laws of UX*, *Refactoring UI*, *Emil Kowalski*)
1. **Real-App Benchmarks First (*Mobbin* + *Jakob's Law* — 1-Try Fallback):** Attempt 1 search via Mobbin MCP for the core screen pattern; if Mobbin returns a paid-plan refusal, immediately fall back (0 retries) to inspecting 2–3 live category-leader web apps directly.
2. **Cognitive Ergonomics (*Don Norman* + *Hick's & Fitts's Law*):** Self-evident clickable/draggable signifiers, progressive disclosure for advanced settings, and **`>=44px` mobile touch targets**.
3. **Visual Restraint (*Refactoring UI* — Wathan & Schoger):** Tight neutral ramp + 1 primary accent + semantic success/danger; strict type scale (`12/14/16/18/24/32px`, 2–3 weights); subtle surface elevation + hairline `1px` borders; **zero AI slop** (ban purple-gradient hero banners, neon glow blobs, fake filler metrics).
4. **High-Craft Motion (*Emil Kowalski* / Linear & Stripe):** Transitions **`<300ms`** (`ease-out` or spring, **never `ease-in`**), **never scale modals from `0`** (`scale(0.95) -> 1` + fade), instant tactile feedback.
5. **Dedicated Desktop Web vs. Mobile / iOS In-App WebView Shells (NO "Squished Desktop"):**
   - Every one of the **3 genuinely distinct** interactive HTML candidates in `ui-candidates.html` MUST implement two purposeful shells:
     - **Desktop Web (`1440×900`):** Wide toolbar or 2-pane workbench, keyboard shortcuts (`⌘V`, `⌘Z`, `Space`), hover states, reserved zero-CLS ad slot.
     - **Mobile / iOS WebView (`390×844`):** Unobstructed hero canvas, thumb-first bottom dock (`100dvh` + `env(safe-area-inset-bottom)`), `>=44px` targets, `>=16px` inputs (no Safari auto-zoom), bottom sheets, **zero desktop keyboard hints**, Web Share fallbacks.
6. **Integrated SEO & Brand Surface Design (No Bolted-On SEO Later):**
   - Cleanly integrate the Exact-Intent TopBar subtitle + above-the-fold `<h1>` (without cluttering the hero tool) AND design the below-the-fold **Worked Examples, Domain Methodology & FAQ** editorial section (satisfies Google E-E-A-T + AdSense content depth) plus a clean geometric vector logo mark (used for `favicon.svg` and the `1200×630` `og-image.png` card in Step 06).

## Mandatory Landscape Screenshot PDF & `QA/Step-03B-UI-Design/Turn-N` Bot Reports
1. **NEVER `--print-to-pdf` raw `ui-candidates.html` directly, and NEVER use `--window-size=390,844` directly on macOS Chrome** (macOS enforces a `500px` minimum window width that right-clips `110px` off mobile!). Capture **6 crisp unclipped `2x` PNG screenshots** using CDP `Emulation.setDeviceMetricsOverride` (`width: 1280, height: 800` Desktop + `width: 390, height: 780` Mobile — see `~/repos/reels-factory/scripts/capture-app-states.mjs`).
2. Create `Step-03B-UI-Design` inside `<qaFolderId>`. On **every critic turn (`Turn 1..3`)**, both critics inspect `ui-candidates.html` **AND all 6 PNG screenshots** via `read_file`, and upload their verbatim per-turn reports (`Turn-<N>-Critic-A-Rubric.pdf` and `Turn-<N>-Critic-B-Freeform.pdf`) to `QA/Step-03B-UI-Design/`.
3. Embed all 6 PNG screenshots + Light/Dark WCAG AA token tables + 3-option score matrix into `docs/steps/03B-Design-System.md`, render Landscape `03B-Design-System.pdf` (`--landscape`), upload to `<productFolderId>`, and refresh `00-Executive-Summary.pdf`.

## Automated Gate (Objective Pass/Fail)
- 3 distinct UI options rendered with 6 verified Desktop + Mobile PNG screenshots + Light/Dark WCAG AA contrast tables.
- `node ~/repos/skills/scripts/upload-drive-safe.mjs ls <productFolderId>` confirms `03B-Design-System.pdf`; `node ~/repos/skills/scripts/upload-drive-safe.mjs ls <stepQaFolderId>` confirms all `Turn-N-Critic-*.pdf` bot reports exist.

## Blind Adversarial Dual-Critic Gate (NEVER Reveal Target Threshold!) (Required: >=85% from BOTH Critics on ALL 3 Options)
- Paired critic pass inspects all 6 PNG screenshots and scores **each option separately** (`Option 1: X%`, `Option 2: Y%`, `Option 3: Z%`):
  - **Critic A (Design System & Ergonomics Rubric):** WCAG AA contrast, *Refactoring UI* restraint, Fitts's/Hick's Law, dedicated Desktop vs. Mobile shells, 2-second SEO/value clarity -> uploads `Turn-<N>-Critic-A-Rubric.pdf`.
  - **Critic B (Freeform Taste Critic):** *"Does every single one of these 3 options look like a real $10M shipped product, or generic AI template slop?"* -> uploads `Turn-<N>-Critic-B-Freeform.pdf`.
- Revise any candidate `<85%`, re-screenshot, and run Turn `N+1` (max 3 turns) until **ALL 3 options pass `>=85%` from both critics**.

## Human Gate (REQUIRED — 60 sec)
Review `03B-Design-System.pdf` in Google Drive (or `ui-candidates.html`) and pick your 1 winning UI option.
