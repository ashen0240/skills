# Step 3B: UI Design & Design System (Dedicated Visual Design Step)

## Context to Load
- ONLY Step 2's `Spec & MVP` (screens/views + user loop + ad slots) and Step 3A's `Architecture` (only page/route list).
- Optional: `Processes` tab `t.6w2kcb6fp2mx` (Naming & UI Guides Part 2).
- **Strict Scope Boundary:** This step covers **visual UI design, layout, typography, tokens, and onboarding ONLY** — zero backend/schema architecture creep.

## Mandatory Sections
1. **Real-App Pattern Research (*Mobbin*):**
   - Search shipped production apps via Mobbin for the core screen pattern before designing from scratch so layouts follow proven ergonomics.
2. **3–4 Distinct Visual UI Candidates (*Refactoring UI*):**
   - Generate **3–4 genuinely different interactive HTML UI candidates** (not tiny color tweaks) applying *Refactoring UI* principles:
     - Crystal-clear 2-second product identity & typographic hierarchy (no icon soup).
     - Generous whitespace, crisp tactile borders, and unobstructed hero canvas.
     - Mobile-first thumb ergonomics (>=44px touch targets, zero awkward nav wrapping).
     - Reserved 1–2 non-intrusive ad zones (cleanly hidden until traffic scales).
3. **Locked Design Tokens (Light + Dark Mode Parity):**
   - Exact CSS custom properties (`--bg-canvas`, `--bg-surface`, `--bg-subtle`, `--border`, `--text-primary`, `--text-muted`, `--accent`, semantic success/danger) passing WCAG AA contrast in both Light and Dark themes.
4. **First-60-Seconds Onboarding & Preloaded Demo:**
   - Specify the exact preloaded realistic sample so users experience the "Aha!" moment in <5 seconds with zero blank walls.

## Output
- Project Doc tab `Design System` + rendered HTML UI candidates artifact for human selection.

## Automated Gate (Objective Pass/Fail)
- >=3 genuinely distinct rendered UI candidates generated.
- Locked Light + Dark token table passes WCAG AA contrast checks.

## Dual-Critic Confidence Gate (Required: >=85% from BOTH Critics)
- **Critic A (Design System Rubric):** Grades contrast, hierarchy, mobile ergonomics, 2-second clarity, and reserved ad-slot cleanliness -> `Confidence: X%`.
- **Critic B (Freeform Taste Critic):** *"Does this look like a modern $10M product (Linear/Stripe/Coolors), or generic AI-generated template slop?"* -> `Confidence: X%`.
- Loop revisions (max 3) until **both critics >=85%**, or escalate to human.

## Human Gate (60 sec)
Pick the winning UI candidate and lock the design tokens before starting Step 4 (Scaffolding).
