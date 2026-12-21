# Step 5: Build Core Logic & Unit Tests First

## Context to Load
- ONLY Step 2's `Spec & MVP` (`Given / When / Then` acceptance criteria) + Step 3A's `Architecture` (`ARCHITECTURE.md`).

## Actions
1. Implement pure domain models, math/algorithms, state reducer, parsers, and versioned storage inside `src/core/` (**ZERO React/DOM/UI imports** — Clean Architecture).
2. Co-locate `.test.ts` files directly next to each domain module (`foo.ts` + `foo.test.ts`).
3. **Test Behavior, Not Implementation (*Kent C. Dodds* & *Martin Fowler*):** Test public input/output contracts covering EVERY `Given / When / Then` acceptance criterion from Step 2 — zero mocking of internal helpers.
4. **Property-Based / Fuzz Testing (`fast-check` + Vitest):** Run 200+ randomized input/action sequences on math, parsers, and state transitions asserting core invariants never break (no `NaN`, no corrupt state, lossless save/reload). Lock any shrunk failure as a permanent regression test.
5. **Server-Side Pro Tests (If Paid in v1):** Unit-test every server-side Pro endpoint's entitlement guard (`unauthenticated -> 401`, `free -> 403`, `active Pro -> 200`). *(If Pro is deferred to v1.5 for a Free v1 launch, skip server Pro tests here and mark `functions/` as v1.5 stubbed.)*

## Automated Gate (Objective Pass/Fail)
- `npm test` passes 100% of unit, BDD, server-Pro, and 200-step fuzz tests.
- `grep` confirms zero React/DOM imports inside `src/core/`.
- `npm run lint` passes with `--max-warnings 0` and `tsc --noEmit` exits `0`.

## Dual-Critic Confidence Gate (Required: >=80% from BOTH Critics)
- **Critic A (Rubric Auditor):** Verifies 100% of Step 2 `Given / When / Then` criteria are tested, zero UI/browser-global references in `src/core/`, and 200+ `fast-check` fuzz tests pass -> `Confidence: X%`.
- **Critic B (Freeform Adversarial Engineer):** Hunts for sneaky bugs (`NaN`/`Infinity`, float-money drift, corrupt `localStorage` JSON, timezone/DST bugs, race conditions, Pro auth bypass) -> `Confidence: X%`.
- Loop revisions (max 3) until **both critics >=80%**, or escalate to human.

## Human Gate
**NONE — 100% Automated.** Advances directly to Step 6 once CI (`lint` + `tsc` + `vitest` + `fast-check`) and the self-audit pass.
