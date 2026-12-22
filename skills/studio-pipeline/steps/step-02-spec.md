# Step 02: Feature Spec, Early SEO Scope & GA4 Event Lock

## Context to Load
- ONLY Step 01's `BRIEF.md` (including its Primary + Long-Tail SEO Keyword Cluster) + `.studio/drive-manifest.json`.

## Mandatory Sections (Expert Frameworks: *Kano Model*, *Don't Make Me Think*, *Nielsen*, *BDD*)
1. **5-Second First Impression & Core Loop ("Finish the Job"):** Land -> Instant Action (`<2s` preloaded demo, zero login) -> Complete Deliverable (downloaded file / copied fix / shareable link — never stop halfway at a passive diagnosis).
2. **Feature Completeness (*Noriaki Kano* + Competitor Parity Matrix):**
   - Map every top feature from Step 01's `>=3` competitors as **`Match`**, **`Beat`**, or **`Intentionally Cut (reason)`** so zero expected table-stakes capabilities are missed.
   - Bucket v1 into **Table Stakes**, **Differentiators**, and **Delighters**; cap v1 to **1–3 focused interactive surfaces** + Step 01's high-intent SEO spoke presets, pushing extras to `BACKLOG.md`.
3. **Usability & Testable BDD Contracts (*Steve Krug* + *Jakob Nielsen* + *Dan North BDD*):**
   - 3-Second Self-Evident controls, instant Undo + destructive confirmations, and plain-English inline error recovery.
   - Concrete **`Given / When / Then` Acceptance Criteria** for **100% of v1 features** (feeds Step 05 unit tests and Steps 06/08/09B 2-Agent Browser QA).
4. **State × Action Matrix & All 4 UI States:** Full CRUD + Undo/Reset + Reload persistence across `Empty`, `Loading`, `Error`, and `Populated` + malformed/oversized input handling.
5. **Early SEO Landing Scope & High-Traffic Hybrid Spec (Ad Zones + Share Loop + Free vs. Pro):**
   - Select which **5–15 long-tail sub-intent URLs** from Step 01 ship in v1 as pre-configured tool spokes (e.g., `/deuteranopia-simulator/`) + define the below-the-fold Worked-Example & Methodology FAQ topics.
   - Reserve **1–2 zero-CLS ad zones** (hidden until `>=10k` visits/mo; never adjacent to Download/Export buttons per Google AdSense policy).
   - Bake in **1 built-in Organic Share Loop** (zero-DB URL state `?z=...` or branded export footer) + optional non-gating *"Email me this report"* hook where natural.
   - Define the exact **client-side Free (`$0` marginal cost)** vs. **unbypassable server-side Pro** feature split (anchoring Pro on **batch/volume scale, heavy file sizes, saved presets, and ad-free speed** of the core job — while **banning** any UI/SEO claims of `"100% free"`, `"free forever"`, `"unlimited"`, or `"100% local / 0 bytes uploaded"` so pricing and cloud architecture can evolve freely).
6. **Upfront Google Analytics 4 (GA4-Only) Event Spec:** Lock 6–10 PII-free `snake_case` `object_action` GA4 events covering Acquisition/Share Loop, Activation, Export, and Pro upgrade intent.

## Mandatory Step PDF & `QA/Step-02-Spec/Turn-N` Bot Reports (NEVER SKIP)
1. Save `SPEC.md` + `BACKLOG.md`.
2. Create `Step-02-Spec` inside `<qaFolderId>` (`node ~/repos/skills/scripts/upload-drive-safe.mjs mkdir "Step-02-Spec" <qaFolderId>`).
3. On **every critic turn (`Turn 1..3`)**, save and upload verbatim `Turn-<N>-Critic-A-Rubric.pdf` and `Turn-<N>-Critic-B-Freeform.pdf` (with `Subagent conversationId`, timestamp, defects, score) to `QA/Step-02-Spec/`.
4. Render `02-Spec-and-MVP.pdf` via `export-step-pdf.mjs`, upload to `<productFolderId>`, and refresh `00-Executive-Summary.pdf`.

## Automated Gate (Objective Pass/Fail)
- Competitor Parity table, 100% `Given / When / Then` BDD coverage, 4 UI states + State × Action matrix, SEO spoke list, and GA4-only event table present.
- `node ~/repos/skills/scripts/upload-drive-safe.mjs ls <productFolderId>` confirms `02-Spec-and-MVP.pdf`; `node ~/repos/skills/scripts/upload-drive-safe.mjs ls <stepQaFolderId>` confirms all `Turn-N-Critic-*.pdf` bot reports exist.

## Blind Adversarial Dual-Critic Gate (NEVER Reveal Target Threshold!) (Required: >=80% from BOTH Critics)
- **Critic A (Spec & BDD Rubric Auditor):** Audits Kano parity, BDD testability, 4-state + State × Action completeness, SEO spoke scope, and GA4 event spec -> uploads `Turn-<N>-Critic-A-Rubric.pdf` (`Confidence: X%`).
- **Critic B (Freeform Impatient Phone User):** Walks through the spec cold on mobile and flags anything bloated, confusing, missing, or half-baked -> uploads `Turn-<N>-Critic-B-Freeform.pdf` (`Confidence: X%`).
- Loop up to 3 turns until **both `>=80%`**, then update `02-Spec-and-MVP.pdf` + `00-Executive-Summary.pdf`.

## Human Gate
**NONE — 100% Automated.** Advances directly to `Step 03A`.
