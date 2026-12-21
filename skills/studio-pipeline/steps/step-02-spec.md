# Step 2: Feature Spec & MVP Lock

## Context to Load
- ONLY Step 1's `Brief` (`BRIEF.md` or `Brief` tab).

## Actions
1. Map the end-to-end core user loop (Entry → Aha Moment in <60s → Output/Share Hook).
2. Build a **CRUD + Undo/Reset** checklist and **State × Action Matrix** for every core entity.
3. Define all **4 UI States** for every screen: `Empty`, `Loading`, `Error`, `Populated`.
4. Hard-split features into **MVP (1–2 weeks)** vs. **V2 (`BACKLOG.md`)**.
5. Define exact Free vs. Paid (or Traffic-First Free) boundary — recurring subscriptions only if paid.
6. Save to Project Doc tab `Spec & MVP` + local `BACKLOG.md`.

## Automated Gate (Objective Pass/Fail)
- Every entity has all 4 UI states + State × Action coverage documented.
- Explicit V2 cut list exists (no unbounded scope).

## Fresh Critic Subagent Rubric
Spawn a fresh Scope Critic:
- *"Cut 30% of fluff — can a solo builder ship this MVP in 1–2 weeks?"*
- *"Are there any dead-end flows, missing undo paths, or confusing tab splits?"*

## Human Gate (60 sec)
Approve locked MVP scope (nothing enters v1 without cutting something else).
