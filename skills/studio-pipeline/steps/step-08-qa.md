# Step 8: 5-Layer QA Gate & Complete UI Visual Gallery

## Context to Load
- ONLY Step 2's `Given / When / Then` acceptance criteria + the inline **Core QA Checklist** below (no need to read the full `Processes` Google Doc in autonomous runs):
  - **Code & Data:** 0 lint warnings, 0 TS errors, 100% BDD + fuzz tests passing, versioned storage + corrupt-JSON fallback, zero secrets in repo/`dist/`.
  - **Live Browser (Desktop `1440×900` + Mobile `390×844`, Light + Dark):** 0 console errors, 0 uncaught exceptions, 0px mobile horizontal overflow, ≥44px mobile touch targets, all 4 UI states + primary interactions verified live, zero overlapping labels/toasts.
  - **Performance & SEO:** Bundle gzipped cleanly (lazy-load heavy libs), canonical/OG/JSON-LD/`robots.txt`/`sitemap.xml` present.

## Actions
1. **Layer 1 — Automated Code Gate:** Run full `npm run lint`, `tsc --noEmit`, `npm run build`, and `npm test` (unit + BDD + 200-step fuzz tests).
2. **Layer 2 — Adversarial "Break My Own App" Browser Pass:** Use live `browser` subagent to verify EVERY `Given / When / Then` acceptance criterion from Step 2 plus blank inputs, huge/corrupt files, rapid double-clicks, mid-flow page refresh, Dark/Light toggles, and mobile thumb scrolling.
3. **Layer 3 — Staging Preview Verification:** Deploy to free **`<project>.pages.dev`** staging URL on Cloudflare Pages and verify live production build (zero broken assets, zero console errors, backend functions working).
4. **Layer 4 — Complete Flow-by-Flow Visual Proof PDF (`08-QA-Visual-Gallery.pdf`):** Embed crisp Desktop (`1440×900`, Light + Dark) and Mobile (`390×844`) screenshots proving **EVERY single working flow and state** (Preloaded, Each Primary Action, Empty, Loading, Error, Modals, Export Toast, Mobile) paired with a **BDD Traceability Matrix** (`Given / When / Then` -> Automated Test -> Screenshot #) + raw CI/test/console logs + Dual-Critic revision diff log, rendered via `export-step-pdf.mjs --landscape` and uploaded to Google Drive. Also update `00-Executive-Summary.pdf`.
5. Fix every P0/P1 defect and log deferred polish in `BACKLOG.md`.

## Automated Gate (Objective Pass/Fail)
- Green CI (`lint`, `tsc`, `build`, `test`) + 0 console/page errors + 0 P0/P1 defects on staging `*.pages.dev`.

## Dual-Critic Confidence Gate (Required: >=85% from BOTH Critics)
- **Critic A (Full QA & BDD Rubric):** Audits the 5-Layer QA results, 100% Step 2 `Given / When / Then` pass log, `*.pages.dev` live check, and Visual Gallery completeness -> `Confidence: X%`.
- **Critic B (Freeform Harsh Real-World User):** Inspects the Visual Gallery & adversarial test log and asks *"Would a real stranger trust this, finish their task on mobile, and recommend it?"* -> `Confidence: X%`.
- Fix every defect and re-verify until **both critics >=85%** (max 3 loops).

## Human Gate (2 min — Visual Gallery Sign-Off)
Glance through the **10-Second Visual Gallery** (and optional quick phone check on `*.pages.dev`) before buying the `.com` domain in Step 9.
