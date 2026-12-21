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

## Quality Gate (v3 — Automated + Single-Pass Self-Audit)
- Machine gates above (`vitest` + 200-step `fast-check` + `eslint` core isolation + `tsc`) are authoritative.
- Perform a focused single-pass adversarial self-audit for `NaN`/`Infinity`, float-money drift, corrupt `localStorage` JSON, and timezone edge cases. *(Only spawn a fresh Flash Critic if a P0/P1 invariant failure persists.)*

## Human Gate
**NONE — 100% Automated.** Advances directly to Step 6 once CI (`lint` + `tsc` + `vitest` + `fast-check`) and the self-audit pass.
