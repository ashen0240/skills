# Step 05: Build Core Logic, 100% BDD Unit Tests & 200-Run Fuzz Suite

## Context to Load
- ONLY Step 02's `SPEC.md` (`Given / When / Then` BDD criteria) + Step 03A's `ARCHITECTURE.md` + `.studio/drive-manifest.json`.

## Actions (Expert Frameworks: *Clean Architecture*, *Kent C. Dodds Testing Trophy*, *Martin Fowler*)
1. **Pure Domain Core (`src/core/` — *Robert C. Martin Clean Architecture*):**
   - Implement pure domain models, math/algorithms, state reducers, parsers, URL-state serializers, and versioned storage schemas inside `src/core/` with **ZERO React, DOM, UI, or browser-global references**.
2. **Co-Located Behavior Tests (*Kent C. Dodds* & *Martin Fowler*):**
   - Place `.test.ts` files directly alongside each module (`src/core/foo.ts` + `src/core/foo.test.ts`).
   - Test **public input/output contracts** covering **100% of Step 02's `Given / When / Then` BDD acceptance criteria** — zero mocking of internal private helpers.
3. **Property-Based / Fuzz Testing (`fast-check` + Vitest):**
   - Run **200+ randomized input/action sequences** per core algorithm, parser, and state reducer asserting domain invariants never break (`!Number.isNaN`, finite bounds, lossless serialize/deserialize + corrupt-JSON fallback, idempotent undo/redo). Lock any shrunk counterexample as a permanent regression test.
4. **Unbypassable Server-Side Pro Unit Tests (When Paid Pro Is Active in v1):**
   - Unit-test every server-side Pro endpoint's entitlement guard (`unauthenticated -> 401`, `free user -> 403`, `active Pro entitlement -> 200`). *(If Pro is deferred to Step 14 for a Free v1 launch, note `functions/` as Step-14-deferred in `05-Core-and-Tests.md`.)*

## Mandatory Step PDF & `QA/Step-05-Core/Turn-N` Bot Reports (NEVER SKIP)
1. Create `Step-05-Core` inside `<qaFolderId>` (`node ~/repos/skills/scripts/upload-drive-safe.mjs mkdir "Step-05-Core" <qaFolderId>`).
2. On **every critic turn (`Turn 1..3`)**, save and upload verbatim `Turn-<N>-Critic-A-Rubric.pdf` and `Turn-<N>-Critic-B-Freeform.pdf` (including `Subagent conversationId`, timestamp, defects, score) into `QA/Step-05-Core/`.
3. Write `docs/steps/05-Core-and-Tests.md` (module summary, **Step 02 BDD -> Unit Test traceability table**, **raw terminal stdout** of `npm test` + `fast-check` counts + `src/core/` zero-DOM `grep`/`eslint`/`tsc` logs + Turn-1 -> Final summary), render `05-Core-and-Tests.pdf`, upload to `<productFolderId>`, and refresh `00-Executive-Summary.pdf`.

## Automated Gate (Objective Pass/Fail)
- `npm test`, `npm run lint` (`--max-warnings 0`), and `npx tsc --noEmit` all exit `0`; `grep` confirms zero UI/DOM leaks in `src/core/`.
- `node ~/repos/skills/scripts/upload-drive-safe.mjs ls <productFolderId>` confirms `05-Core-and-Tests.pdf`; `node ~/repos/skills/scripts/upload-drive-safe.mjs ls <stepQaFolderId>` confirms all `Turn-N-Critic-*.pdf` bot reports exist.

## Blind Adversarial Dual-Critic Gate (NEVER Reveal Target Threshold!) (Required: >=80% from BOTH Critics)
- **Critic A (Testing & Clean-Core Rubric):** Verifies 100% Step 02 BDD coverage, zero DOM/React globals in `src/core/`, and 200+ `fast-check` runs -> uploads `Turn-<N>-Critic-A-Rubric.pdf` (`Confidence: X%`).
- **Critic B (Freeform Adversarial Systems Engineer):** Hunts for silent data corruption (`NaN`/`Infinity`, float drift, Unicode/file edge cases, corrupt `localStorage` recovery, race conditions, Pro auth bypass) -> uploads `Turn-<N>-Critic-B-Freeform.pdf` (`Confidence: X%`).
- Loop up to 3 turns until **both `>=80%`**, then update `05-Core-and-Tests.pdf` + `00-Executive-Summary.pdf`.

## Human Gate
**NONE — 100% Automated.** Advances directly to `Step 06`.
