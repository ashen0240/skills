# Step 3A: Technical Architecture & Data Model (No Visual UI Design)

## Context to Load
- ONLY Step 2's `Spec & MVP`.
- Optional: `Processes` tab `t.advzmr6mttyc` (Backend & Hosting Guide) if a backend is required.
- **Strict Scope Boundary:** This step covers **engineering architecture, data models, security, and Pro enforcement ONLY**. Visual UI design, layouts, and color tokens belong strictly in **Step 3B (`step-03b-ui-design.md`)**.

## Mandatory Sections
1. **Client-First Free + Unbypassable Server-Side Pro Split (HARD REQUIREMENT):**
   - **Free Tier (98% traffic -> Ads):** Run heavy processing 100% client-side in the browser (Canvas, `pdf.js`, WASM, `localStorage`) so massive free traffic costs ~$0/mo on Cloudflare Pages.
   - **Pro Tier (ALWAYS UNBYPASSABLE):** Every paid Pro capability (AI processing, file rewriting, bulk/batch jobs, Pro exports, cloud-saved workspaces, entitlement checks) MUST execute and verify entitlement **on the server** (Supabase Edge Function or Cloudflare Function validating a signed JWT + Postgres subscription record). **NEVER gate paid value behind a client-side `if (isPro)` flag.**
   - Default to zero backend ONLY when the entire product is 100% free; otherwise use **Supabase** (RLS ON Day 1, Spend Cap ON) + Cloudflare Pages Functions.
2. **Strict Core / UI Decoupling:**
   - Define the exact module tree strictly separating pure framework-free domain logic (`src/core/`) from thin UI views (`src/components/`) and server endpoints (`functions/` or `supabase/functions/`).
3. **Typed Data Model & Persistence Safety:**
   - Exact types: integer cents for money, ISO-8601 UTC for timestamps, explicit `schemaVersion`, and corrupt-storage backup/fallback so updates never crash or wipe user data.
   - If using Supabase Postgres: define tables, indexes, and Row Level Security (`auth.uid() = user_id`) upfront.
4. **One-Way Doors Callout (Hard-to-Reverse Decisions):**
   - Explicitly flag irreversible choices for human sign-off: final `.com` domain, public SEO URL structure, database schema & permanent IDs, auth provider, and client-vs-server Pro boundary.
5. **Security & Abuse Guardrails:**
   - File size caps, timeout caps, SSRF/private-IP blocking, per-IP/per-user rate limits, and hard API spend caps.

## Output
- Project Doc tab `Architecture` (or `ARCHITECTURE.md` inside `~/Desktop/repos/<project-name>`).

## Automated Gate (Objective Pass/Fail)
- Module tree enforces `src/core/` <-> `src/components/` split.
- Every Pro feature from Step 2 is explicitly mapped to a server-side endpoint + entitlement check (0 client-only Pro gates).
- One-Way Doors and typed schema (`schemaVersion`, exact money/time types) are documented.

## Dual-Critic Confidence Gate (Required: >=80% from BOTH Critics)
- **Critic A (Staff Architect Rubric):** Audits decoupling, $0 free scalability, typed schema, RLS, and One-Way Doors -> `Confidence: X%`.
- **Critic B (Freeform Security & Systems Devil's Advocate):** Tries to break the design (*"Can I unlock Pro in Chrome DevTools? Can a bot run up a $500 API bill overnight? Which one-way door will hurt in 6 months?"*) -> `Confidence: X%`.
- Loop revisions (max 3) until **both critics >=80%**, or escalate exact disagreement to the human.

## Human Gate
**NONE — 100% Automated.** Advances directly to Step 3B (UI Design) once the Automated Gate, Unbypassable Server-Side Pro check, and Dual-Critic >=80% Gate pass (only escalates to human if 3 revision loops fail to reach >=80% or an unresolvable One-Way Door trade-off appears).
