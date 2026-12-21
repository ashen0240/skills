# Step 3B: UI Design & Design System (Dedicated Visual Design Step)

## Context to Load
- ONLY Step 2's `SPEC.md` (screens/loop/ad slots) + Step 3A's route list + `.studio/drive-manifest.json`.
- **Strict Scope Boundary:** Visual UI design, layout, typography, tokens, motion, and onboarding ONLY — zero backend/schema creep.

## Mandatory Craft Standards (*Mobbin*, *Don Norman*, *Laws of UX*, *Refactoring UI*, *Emil Kowalski*)
1. **Real-App Benchmarks First (*Mobbin* + *Jakob's Law*):** Search shipped production apps via Mobbin for the core screen pattern before designing from scratch.
2. **Cognitive Ergonomics (*Don Norman* + *Hick's & Fitts's Law*):** Clear clickable/draggable signifiers, progressive disclosure for secondary tools, and **>=44px mobile touch targets**.
3. **Visual Restraint (*Refactoring UI* — Wathan & Schoger):** Tight neutral ramp + 1 primary accent + semantic success/danger; strict type scale (`12/14/16/18/24/32px`, 2–3 weights); subtle surface shifts + hairline 1px borders; **zero AI slop** (ban purple-gradient hero cards, glow blobs, fake filler stats).
4. **High-Craft Motion (*Emil Kowalski* / Linear & Stripe):** Transitions **<300ms** (`ease-out` or spring, **never `ease-in`**), **never scale modals from `0`** (`scale(0.95) -> 1` + fade), instant feedback on every action.
5. **Dedicated Desktop Web vs. Mobile / iOS In-App WebView Shells (NO "Squished Desktop"):**
   - Every one of the **3 genuinely distinct** interactive HTML candidates in `ui-candidates.html` MUST implement two purposeful layouts:
     - **Desktop Web (`1440×900`):** Wide toolbar or 2-pane workbench, keyboard shortcuts (`⌘V`, `⌘Z`, `Space`), hover states, reserved zero-CLS ad slot.
     - **Mobile / iOS WebView (`390×844`):** Unobstructed hero canvas, thumb-first bottom dock (`100dvh` + `env(safe-area-inset-bottom)`), `>=44px` targets, `>=16px` inputs (no Safari auto-zoom), bottom sheets, **zero desktop keyboard hints**, Web Share fallbacks.

## Mandatory Landscape Screenshot Deck PDF & Drive Upload (NEVER SKIP)
- **NEVER `--print-to-pdf` raw `ui-candidates.html` directly!**
- Capture **6 crisp PNG screenshots** via headless Chrome (`Option 1 Desktop 1440×900` + `Option 1 Mobile 390×844`, `Option 2 Desktop + Mobile`, `Option 3 Desktop + Mobile`), embed all 6 in `docs/steps/03B-Design-System.md` alongside the WCAG AA Light/Dark token tables & 3-row Dual-Critic score table, render in Landscape:
  `node ~/Desktop/repos/skills/scripts/export-step-pdf.mjs docs/steps/03B-Design-System.md docs/pdfs/03B-Design-System.pdf "<Product> — 03B Design System" --landscape`
- Upload `03B-Design-System.pdf` to `<productFolderId>` and refresh `00-Executive-Summary.pdf`.

## Automated Gate (Objective Pass/Fail)
- 3 distinct UI options rendered with 6 verified Desktop + Mobile PNG screenshots + Light/Dark WCAG AA contrast tables.
- `gdrive readonly ls <productFolderId>` confirms `03B-Design-System.pdf` exists in Google Drive.

## Dual-Critic Confidence Gate (Required: >=85% from BOTH Critics on ALL 3 Options)
- Paired critic pass inspects `ui-candidates.html` **AND the 6 rendered PNG screenshots**, outputting a 3-row table (`Option 1: X%`, `Option 2: Y%`, `Option 3: Z%`):
  - **Critic A (Design System Rubric):** WCAG AA contrast, *Refactoring UI* restraint, Fitts's/Hick's Law, dedicated Desktop vs. Mobile shells, 2-second clarity.
  - **Critic B (Freeform Taste Critic):** *"Does every one of these 3 options look like a real $10M product, or generic AI template slop?"*
- Revise any candidate `<85%` (max 3 loops) until **all 3 pass >=85% from both critics**.

## Human Gate (REQUIRED — 60 sec)
Review `03B-Design-System.pdf` in Google Drive (or `ui-candidates.html`) and pick your 1 winning UI option.
