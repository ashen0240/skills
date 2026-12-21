# Step 3: Architecture, Data Model & Design System

## Context to Load
- ONLY Step 2's `Spec & MVP`.
- Optional: `Processes` tab `t.advzmr6mttyc` (Backend & Hosting Guide) if backend is needed.

## Actions
1. Design clean folder structure strictly separating pure core logic (`src/core/`) from UI (`src/components/`).
2. Default to **zero backend (client-side)** unless auth, shared DB, secret API keys, or payments require **Supabase** (Spend Cap ON).
3. Define typed schemas (integer cents for money, ISO-8601 UTC for time, `schemaVersion` + corrupt-store fallback).
4. Explicitly flag **One-Way Doors** (domain, permanent IDs, DB schema, auth, monetization).
5. Build **3–4 distinct visual UI candidates** (HTML/screenshots) applying progressive disclosure, tactile editorial clarity, and Light + Dark tokens.
6. Save to Project Doc tab `Tech & Design`.

## Automated Gate (Objective Pass/Fail)
- Logic/UI split diagram present, One-Way Doors explicitly called out, and ≥3 rendered UI candidates generated.

## Fresh Critic Subagent Rubric
Spawn a fresh Design Critic (referencing Mobbin patterns where applicable):
- Grade contrast, typographic hierarchy, mobile ergonomics, and *"Can a stranger understand what this app does in 2 seconds?"*

## Human Gate (60 sec)
Pick winning UI candidate + approve One-Way Doors before writing app code.
