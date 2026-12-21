# Step 2: Feature Spec & MVP Lock

## Context to Load
- ONLY Step 1's `Brief` (`BRIEF.md` or `Brief` tab).

## Actions
1. Map the end-to-end core user loop (Entry → Aha Moment in <60s → Output/Share Hook).
2. Build a **CRUD + Undo/Reset** checklist and **State × Action Matrix** for every core entity.
3. Define all **4 UI States** for every screen: `Empty`, `Loading`, `Error`, `Populated`.
4. Split features cleanly into **Core v1** (sharp, focused, zero bloat) vs. **V2 (`BACKLOG.md`)** — judge by UX clarity and user value, not artificial human calendar weeks.
5. Define exact Free vs. Paid (or Traffic-First Free) boundary — recurring subscriptions only if paid.
6. Save to Project Doc tab `Spec & MVP` + local `BACKLOG.md`.

## Automated Gate (Objective Pass/Fail)
- Every entity has all 4 UI states + State × Action coverage documented.
- Explicit V2 cut list exists (no unbounded scope).

## Dual-Critic Confidence Gate (Required: ≥80% from BOTH Critics)
- **Critic A (Structured Rubric Auditor):** Checks every entity has CRUD, State × Action Matrix, all 4 UI states, and a crisp v1 vs. V2 boundary → `Confidence: X%`.
- **Critic B (Freeform Devil's Advocate):** Attacks UX bloat, dead-end flows, missing undo paths, and weak Free vs. Paid boundaries → `Confidence: X%`.

## Human Gate (60 sec)
Approve locked MVP scope (nothing enters v1 without cutting something else).
