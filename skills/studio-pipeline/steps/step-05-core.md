# Step 05: Build Core Logic, 100% BDD Unit Tests & Conditional Fuzz Suite

## Context to Load
- ONLY Step 02's `SPEC.md` (`Given / When / Then` BDD criteria) + Step 03A's `ARCHITECTURE.md` + `.studio/drive-manifest.json`.

## Actions (Expert Frameworks: *Clean Architecture*, *Kent C. Dodds Testing Trophy*, *Lauren Tan*)
1. **Pure Domain Core (`src/core/` — *Robert C. Martin Clean Architecture*):**
   - Implement pure domain models, math/algorithms, state reducers, parsers, URL-state serializers, and versioned storage schemas inside `src/core/` with **ZERO React, DOM, UI, or browser-global references** (enforced mechanically by `eslint.config.js`).
2. **Co-Located Behavior & Edge-Case Tests (*Kent C. Dodds* & *Martin Fowler*):**
   - Place `.test.ts` files directly alongside each module (`src/core/foo.ts` + `src/core/foo.test.ts`).
   - Test **public input/output contracts** covering **100% of Step 02's `Given / When / Then` BDD acceptance criteria**, plus non-zero offsets, boundary values, malformed/empty inputs, and corrupt-JSON storage fallbacks — zero mocking of internal private helpers.
   - **Anti-Circular Validation & Real-World Perturbation Tests (Mandatory for Scientific/Perceptual/Media/Domain Engines):** Never validate a generator or classifier using ONLY the same approximation it was built with (e.g., validating a color-vision test only with CIE76 `ΔE` + Machado when CIE76 inflates blue-axis contrast by 3×). Always assert against **(a) an independent gold-standard reference model** (e.g., perceptually uniform OKLab / CIEDE2000 + Brettel 1997 S-cone projection for Tritan; WCAG 2.2 + APCA-W3 for contrast), **(b) real-world device/environment perturbations** (e.g., warm/True-Tone display `blue × 0.72`, odd pixel dimensions, non-standard DPI/gamma), and **(c) zero false-positive normal-user baselines** under those perturbations.
3. **Property-Based / Fuzz Testing (Conditional — Required for Parsers, File/Binary/PDF/SVG Transforms & Complex Reducers):**
   - If the app parses untrusted user files/strings (PDF, SVG, CSV, EXIF, JSON/YAML, image/canvas pipelines) or runs a multi-step undo/redo state engine, run **200+ randomized input/action sequences** (`fast-check` + Vitest) asserting domain invariants never break (`!Number.isNaN`, finite bounds, lossless round-trip, idempotent undo/redo) and lock any shrunk counterexample as a regression test.
   - For simpler calculators/converters/UI utilities, targeted edge-case unit tests in Action 2 are sufficient.
4. **Pre-Critic Deterministic Verification (`<1s`):**
   - Run `npm test && npm run lint && npx tsc --noEmit && node ~/repos/skills/scripts/verify-repo-gates.mjs . --stage=core` — must exit `0` BEFORE spawning Blind Critics!

## Mandatory Step PDF & `QA/Step-05-Core/Turn-N` Bot Reports (NEVER SKIP)
1. Create `Step-05-Core` inside `<qaFolderId>` (`node ~/repos/skills/scripts/upload-drive-safe.mjs mkdir "Step-05-Core" <qaFolderId>`).
2. On **every critic turn (`Turn 1..3`)**, save and upload verbatim `Turn-<N>-Critic-A-Rubric.pdf` and `Turn-<N>-Critic-B-Freeform.pdf` into `QA/Step-05-Core/`.
3. Write `docs/steps/05-Core-and-Tests.md` (module summary, **Step 02 BDD -> Unit Test traceability table**, **raw terminal stdout** of `npm test`, `npm run lint`, `verify-repo-gates.mjs --stage=core`), render `05-Core-and-Tests.pdf`, and upload to `<productFolderId>`.

## Automated Gate (Objective Pass/Fail)
- `npm test`, `npm run lint` (`--max-warnings 0`), `npx tsc --noEmit`, and `verify-repo-gates.mjs . --stage=core` all exit `0`.
- `node ~/repos/skills/scripts/upload-drive-safe.mjs ls` confirms `05-Core-and-Tests.pdf` and all `Turn-N-Critic-*.pdf` bot reports.

## Blind Adversarial Dual-Critic Gate (NEVER Reveal Target Threshold!) (Required: >=80% from BOTH Critics)
- **Critic A (Testing & Clean-Core Rubric)** + **Critic B (Freeform Adversarial Systems Engineer)** loop up to 3 turns until **both `>=80%`**, then update `05-Core-and-Tests.pdf`.

## Human Gate
**NONE — 100% Automated.** Advances directly to `Step 06`.
