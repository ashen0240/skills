# Step 5: Build Core Logic & Unit Tests First

## Context to Load
- ONLY Step 2's `Spec & MVP` + Step 3's `Tech & Design`.

## Actions
1. Implement pure domain models, math/algorithms, state reducer, parsers, and versioned storage inside `src/core/` (ZERO React/DOM/UI imports).
2. Write comprehensive unit tests covering every `Given / When / Then` acceptance criterion from Step 2, plus happy paths, invalid inputs, boundary values (`0`, `1`, max, negative, duplicates), and save/reload round-trips.
3. Add a randomized invariant/fuzz test (200+ random action sequences asserting core state invariants never break).

## Automated Gate (Objective Pass/Fail)
- `npm test` passes 100% of unit + fuzz tests.
- `grep` confirms zero UI framework imports inside `src/core/`.
- `npm run lint` passes with `--max-warnings 0`.

## Fresh Critic Subagent Rubric
Spawn a fresh Code Critic:
- Hunt for NaN/Infinity edge cases, float-money drift, timezone bugs, corrupt-storage crashes, and unhandled error paths.

## Human Gate (0 sec)
Auto-verified when CI + Code Critic pass.
