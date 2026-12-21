# Step 8: QA Pass & Checklist Audit

## Context to Load
- ONLY `Processes` tab `t.0` (General Framework) + matching Platform Add-On tab.

## Actions
1. Run full automated suite (`lint`, `typecheck`, `build`, `unit + fuzz tests`).
2. Run an **Adversarial "Break My Own App"** browser pass verifying EVERY `Given / When / Then` acceptance criterion from Step 2 plus blank inputs, huge files/strings, rapid double-clicks, refresh mid-flow, dark/light toggles, and mobile thumb scrolling.
3. Produce the **Complete UI Visual Gallery** covering every tab, modal, empty/error state, and viewport.
4. Fix every P0/P1 issue and log deferred polish in `BACKLOG.md`.
5. Save completed audit table to Project Doc tab `Checklist Audit`.

## Automated Gate (Objective Pass/Fail)
- Green CI (`lint`, `build`, `test`) + 0 P0/P1 defects + 0 console warnings/errors across all golden-path flows.

## Fresh Critic Subagent Rubric
Fresh QA Critic verifies every single item in `General Framework` (#1–#17) has concrete proof (not just "looks good").

## Human Gate (2 min)
Sign off on the Complete UI Visual Gallery + optional quick real-phone smoke test.
