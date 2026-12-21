# Step 3B: UI Design & Design System (Dedicated Visual Design Step)

## Context to Load
- ONLY Step 2's `Spec & MVP` (screens/views + user loop + ad slots) and Step 3A's `Architecture` (page/route list only).
- Optional: `Processes` tab `t.6w2kcb6fp2mx` (Naming & UI Guides Part 2).
- **Strict Scope Boundary:** Visual UI design, layout, typography, tokens, motion, and onboarding ONLY — zero backend/schema architecture creep.

## Mandatory Craft Standards
1. **Real-App Benchmarks First (*Mobbin* + *Jakob's Law*):**
   - Search shipped production apps via Mobbin for the core screen pattern before designing from scratch so layouts feel instantly familiar.
2. **Cognitive Ergonomics (*Don Norman* + *Laws of UX*):**
   - **Affordance & Signifiers:** Interactive controls must visibly look clickable/draggable (no flat mystery text).
   - **Hick's Law:** Minimize choices per screen; tuck secondary tools behind progressive disclosure.
   - **Fitts's Law:** Place primary actions where thumbs/cursors rest naturally, with **>=44px mobile touch targets**.
3. **Visual Restraint (*Refactoring UI* — Adam Wathan & Steve Schoger):**
   - Tight neutral gray ramp + 1 primary accent + semantic success/danger only; strict type scale (`12 / 14 / 16 / 18 / 24 / 32px`, 2–3 weights max).
   - Generous whitespace, subtle surface shifts, and hairline 1px borders instead of heavy boxes or icon soup.
   - **Anti-AI-Slop Rule:** Ban generic purple-gradient hero cards, decorative glow blobs, and empty filler stats.
4. **High-Craft Motion (*Emil Kowalski* / Linear & Stripe standard):**
   - Transitions **<300ms** using `ease-out` or spring curves (**never `ease-in`**).
   - **Never scale modals/popovers from `0`** (`scale(0.95) -> 1` + opacity fade).
   - Instant visual feedback on every click, toggle, copy, or drag.
5. **Dedicated Desktop Web vs. Mobile / iOS In-App WebView Layouts (NO "Squished Desktop"):**
   - Every one of the **3 genuinely distinct** interactive HTML UI candidates MUST design **two purposeful, ergonomic layouts** (never just shrinking desktop chrome onto a phone):
     - **Desktop Web (`1440×900` — Pointer + Keyboard):** Wide horizontal toolbar or 2-pane workbench, keyboard shortcuts (`⌘V`, `⌘Z`, `Space`), hover states, side inspector, and reserved non-intrusive side/below ad zone.
     - **Mobile Web & iOS In-App WebView (`390×844` — Thumb-First):** Unobstructed hero canvas above the fold, sticky bottom thumb dock (`100dvh` + `env(safe-area-inset-bottom)` safe from Safari/TikTok/IG bottom bars), `>=44px` touch targets, `>=16px` input font-size (prevents iOS auto-zoom), bottom sheets instead of cramped popovers, **zero desktop keyboard hints** (`⌘V` / `Hold Space` hidden on mobile), and Web Share / tap-to-copy fallbacks.
   - **HARD RULE:** **ALL 3 options** must include Light + Dark WCAG AA tokens, a preloaded `<5s` demo, AND **both Desktop (`1440×900`) and Mobile (`390×844`) screenshots** in `03B-Design-System.pdf`, and **all 3 must independently pass Automated + Dual-Critic >=85%** before human selection.

## Output
- Project Doc tab `Design System` + interactive HTML artifact showing all **3 verified UI options** side-by-side.

## Automated Gate (Objective Pass/Fail — Per Candidate)
- Exactly **3 genuinely distinct** rendered UI candidates generated (Desktop + Mobile).
- Locked Light + Dark token table passes WCAG AA contrast for **all 3 candidates**.

## Dual-Critic Confidence Gate (Required: >=85% from BOTH Critics on ALL 3 Candidates)
- Run **ONE paired critic pass** (`Model: "flash"`) grading the single `ui-candidates.html` file and outputting a **3-row confidence table** (`Option 1: X%`, `Option 2: Y%`, `Option 3: Z%`):
  - **Critic A (Design System Rubric):** Audits WCAG AA contrast (Light + Dark), *Refactoring UI* restraint, Fitts's/Hick's Law, 2-second clarity, mobile >=44px targets, and clean reserved ad zones.
  - **Critic B (Freeform Taste Critic):** *"Does each of these 3 options look like a real $10M product (Linear / Stripe / Coolors), or generic AI-generated template slop?"*
- Revise only candidates scoring `<85%` (max 3 loops) until **all 3 pass >=85% from both critics**.

## Human Gate (REQUIRED — 60 sec)
Review the **3 gate-verified UI options** and pick your 1 winner before Step 4 (Scaffolding) begins.
