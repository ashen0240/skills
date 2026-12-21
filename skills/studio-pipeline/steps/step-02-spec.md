# Step 2: Feature Spec & Scope Lock

## Context to Load
- ONLY Step 1's `BRIEF.md` + `.studio/drive-manifest.json`.

## Mandatory Sections (Expert Frameworks: *Kano Model*, *Don't Make Me Think*, *Nielsen*, *BDD*)
1. **5-Second First Impression & Core Loop ("Finish the Job"):** Land -> Instant Action (<5s, zero login) -> Complete Deliverable (downloaded file / copied fix / exported report — never stop halfway at a diagnosis).
2. **Feature Completeness (*Noriaki Kano* + Competitor Parity Table):**
   - Mark every top feature from Step 1's >=3 competitors as **`Match`**, **`Beat`**, or **`Intentionally Cut (reason)`** so zero table-stakes features are forgotten.
   - Bucket v1 into **Table Stakes**, **Differentiators**, and **Delighters**; cap v1 to **1–3 focused surfaces** and push extras to `BACKLOG.md`.
3. **Usability & Expected Behavior (*Steve Krug's Don't Make Me Think* + *Jakob Nielsen* + *Dan North BDD*):**
   - 3-Second Self-Evident controls + preloaded realistic demo; instant Undo + destructive confirmations + recoverable plain-English errors.
   - Concrete **`Given / When / Then` Acceptance Criteria** for EVERY v1 feature (handoff to Step 5 unit tests & Step 6/8 browser QA).
4. **State x Action Matrix & All 4 UI States:** Full CRUD + Undo/Reset + Reload persistence + `Empty`, `Loading`, `Error`, `Populated` + bad/oversized input handling.
5. **High-Traffic Hybrid Spec (Ad Slots + Share Loop + Free vs. Pro):**
   - Reserve 1–2 zero-CLS ad zones (never adjacent to Download buttons per Google AdSense policy).
   - Bake in **1 organic share hook** (shareable URL state `?z=...` or optional `Made with <domain>.com` export footer).
   - Define exact client-side Free (`$0` cost) vs. server-side Pro split.
6. **Upfront GA4 Event Spec:** Lock 6–10 `snake_case` `object_action` events (incl. share loop events).

## Mandatory Step PDF & Drive Upload (NEVER SKIP)
- Save `SPEC.md` + `BACKLOG.md`, append Dual-Critic diff log, render `02-Spec-and-MVP.pdf` via `export-step-pdf.mjs`, upload to `<productFolderId>` from `.studio/drive-manifest.json`, and refresh `00-Executive-Summary.pdf`.

## Automated Gate (Objective Pass/Fail)
- Competitor Parity table, `Given / When / Then` criteria for 100% of v1 features, 4 UI states, State x Action matrix, and GA4 events present.
- `gdrive readonly ls <productFolderId>` confirms `02-Spec-and-MVP.pdf` exists in Google Drive.

## Dual-Critic Confidence Gate (Required: >=80% from BOTH Critics)
- **Critic A (Rubric Auditor):** Verifies Kano parity, 4-state + State x Action completeness, BDD coverage, server/client Pro split, and Drive PDF -> `Confidence: X%`.
- **Critic B (Freeform Impatient Phone User):** Walks through the spec cold on mobile; flags anything confusing, missing, bloated, or half-finished -> `Confidence: X%`.

## Human Gate
**NONE — 100% Automated.** Advances directly to Step 3A once Automated + Dual-Critic >=80% pass.
