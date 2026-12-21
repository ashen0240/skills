# Step 8: 5-Layer QA Gate & Complete UI Visual Gallery

## Context to Load
- ONLY `Processes` tab `t.0` (General Framework) + Step 2's `Given / When / Then` acceptance criteria + matching Platform Add-On tab.

## Actions
1. **Layer 1 — Automated Code Gate:** Run full `npm run lint`, `tsc --noEmit`, `npm run build`, and `npm test` (unit + BDD + 200-step fuzz tests).
2. **Layer 2 — Adversarial "Break My Own App" Browser Pass:** Use live `browser` subagent to verify EVERY `Given / When / Then` acceptance criterion from Step 2 plus blank inputs, huge/corrupt files, rapid double-clicks, mid-flow page refresh, Dark/Light toggles, and mobile thumb scrolling.
3. **Layer 3 — Staging Preview Verification:** Deploy to free **`<project>.pages.dev`** staging URL on Cloudflare Pages and verify live production build (zero broken assets, zero console errors, backend functions working).
4. **Layer 4 — Complete UI Visual Gallery:** Copy verified Desktop (`1440×900`) and Mobile (`390×844`) screenshots of every tab, modal, empty/error state, and populated state into a single **10-Second Visual Gallery** artifact (`ui-visual-gallery.md` + Project Doc `Checklist Audit` tab) so the human can review 100% of the UI without manually clicking around.
5. Fix every P0/P1 defect and log deferred polish in `BACKLOG.md`.

## Automated Gate (Objective Pass/Fail)
- Green CI (`lint`, `tsc`, `build`, `test`) + 0 console/page errors + 0 P0/P1 defects on staging `*.pages.dev`.

## Dual-Critic Confidence Gate (Required: >=80% from BOTH Critics)
- **Critic A (General Framework Rubric):** Audits every item in `General Framework` (#1–#17) against hard evidence -> `Confidence: X%`.
- **Critic B (Freeform Harsh QA Tester):** Tries to break edge cases and grades whether a real stranger would trust and recommend the site -> `Confidence: X%`.

## Human Gate (2 min — Visual Gallery Sign-Off)
Glance through the **10-Second Visual Gallery** (and optional quick phone check on `*.pages.dev`) before buying the `.com` domain in Step 9.
