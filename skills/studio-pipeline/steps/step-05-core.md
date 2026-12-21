# Step 5: Build Core Logic & Unit Tests First

## Context to Load
- ONLY Step 2's `SPEC.md` (`Given / When / Then` BDD acceptance criteria) + Step 3A's `ARCHITECTURE.md` + `.studio/drive-manifest.json`.

## Actions (Expert Frameworks: *Clean Architecture*, *Kent C. Dodds Testing Trophy*, *Martin Fowler*)
1. **Pure Domain Core (`src/core/` — *Robert C. Martin Clean Architecture*):**
   - Implement pure domain models, math/algorithms, state reducers, parsers, and versioned storage schemas inside `src/core/` with **ZERO React, DOM, UI, or browser-global references** (enforced by ESLint `no-restricted-imports` + `no-restricted-globals`).
2. **Co-Located Behavior Tests (*Kent C. Dodds* & *Martin Fowler*):**
   - Place `.test.ts` files directly alongside each module (`src/core/foo.ts` + `src/core/foo.test.ts`).
   - Test **public input/output behavior contracts** covering **100% of Step 2's `Given / When / Then` BDD acceptance criteria** — zero mocking of internal private helpers.
3. **Property-Based / Fuzz Testing (`fast-check` + Vitest):**
   - Run **200+ randomized input/action sequences** per core algorithm, parser, and state reducer asserting domain invariants never break (`!Number.isNaN`, finite bounds, lossless serialize/deserialize + corrupt-JSON fallback, idempotent undo/redo). Lock any shrunk counterexample as a permanent regression test.
4. **Unbypassable Server-Side Pro Unit Tests (If Paid Pro Is Active in v1):**
   - Unit-test every server-side Pro endpoint's entitlement guard (`unauthenticated -> 401`, `free user -> 403`, `active Pro entitlement -> 200`). *(If Pro is deferred to v1.5 for a Free v1 launch, document `functions/` as v1.5-deferred in `05-Core-and-Tests.md`.)*

## Mandatory Step PDF & Drive Upload (NEVER SKIP)
- Write `docs/steps/05-Core-and-Tests.md` containing: `src/core/` module architecture summary, **Step 2 BDD Criterion -> Unit Test traceability table**, **raw terminal stdout** of `npm test` (unit + 200-run `fast-check` fuzz counts), `src/core/` zero-DOM `grep` + `npm run lint` + `npx tsc --noEmit` outputs, and the **Dual-Critic Round 1 -> Final revision diff log**.
- Render & upload `05-Core-and-Tests.pdf` using IDs from `.studio/drive-manifest.json`, then refresh `00-Executive-Summary.pdf`:
  ```bash
  node ~/Desktop/repos/skills/scripts/export-step-pdf.mjs docs/steps/05-Core-and-Tests.md docs/pdfs/05-Core-and-Tests.pdf "<Product> — 05 Core & Tests"
  gdrive mutate upload docs/pdfs/05-Core-and-Tests.pdf --parent <productFolderId>
  gdrive mutate update <execSummaryFileId> docs/pdfs/00-Executive-Summary.pdf
  ```

## Automated Gate (Objective Pass/Fail)
- `npm test` passes 100% of unit, BDD, server-Pro (if v1), and 200-run `fast-check` fuzz tests.
- `grep` + `npm run lint` (`--max-warnings 0`) + `npx tsc --noEmit` all exit `0` confirming zero UI/DOM leaks in `src/core/`.
- `gdrive readonly ls <productFolderId>` confirms `05-Core-and-Tests.pdf` exists in Google Drive.

## Dual-Critic Confidence Gate (Required: >=80% from BOTH Critics)
- **Critic A (Testing & Clean-Core Rubric):** Verifies 100% of Step 2 `Given / When / Then` criteria map to passing behavioral tests, zero DOM/React globals in `src/core/`, 200+ `fast-check` runs pass, and `05-Core-and-Tests.pdf` is uploaded -> `Confidence: X%`.
- **Critic B (Freeform Adversarial Systems Engineer):** Hunts for silent data corruption (`NaN`/`Infinity`, IEEE-754 float drift, malformed Unicode/PDF/file edge cases, corrupt `localStorage` recovery, race conditions, Pro auth bypass) -> `Confidence: X%`.
- Loop fixes (max 3) until **both critics >=80%**, append the Round 1 -> Final diff log, and `gdrive mutate update` `05-Core-and-Tests.pdf`.

## Human Gate
**NONE — 100% Automated.** Advances directly to Step 6 once CI, Drive PDF verification, and Dual-Critic gates pass.
