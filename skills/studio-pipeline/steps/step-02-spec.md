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
   - Concrete **`Given / When / Then` Acceptance Criteria** for **100% of v1 features** (feeds Step 05 unit tests and Steps 08/10/15 2-Agent Browser QA).
4. **State × Action Matrix & All 4 UI States:** Full CRUD + Undo/Reset + Reload persistence across `Empty`, `Loading`, `Error`, and `Populated` + malformed/oversized input handling.
5. **Early SEO Landing Scope, Deep "Why + 8–12 FAQs" AEO Citation Bank, International Defaults & Ad-Traffic-Only Spec (Zero-CLS Ad Zones + Share Loop + Zero Paywalls):**
   - Select which **5–15 long-tail sub-intent URLs** from Step 01 ship in v1 as pre-configured tool spokes (e.g., `/deuteranopia-simulator/`) + scope **`800–1,500` words of high-information-gain below-the-fold content** (`whyBullets`, semantic HTML specification `<table>`, and **`8–12` concrete Q&As on primary tool pages / `4–6` unique Q&As per spoke** pre-rendered into `#seo-editorial` + `FAQPage` JSON-LD + `/llms-full.txt`).
   - **International Day-1 Defaults (`src/core/` & Presets):** Support UTF-8/non-Latin/CJK text & filenames, **`A4` + US `Letter`**, metric + imperial units, `24h` + `12h` clocks, and native `Intl` formatting (zero geo-IP auto-redirects).
   - Reserve **1–2 zero-CLS ad zones** (hidden until traffic threshold; never adjacent to Download/Export buttons per Google AdSense policy) + optional non-gating contextual partner links.
   - Bake in **1 built-in Organic Share Loop** (zero-DB URL state `?z=...` or branded export footer).
   - **Zero `Pro` Paywalls + Optionality Copy Law:** Ship every tool feature free to use with **zero `Pro` buttons, zero `ProModal`/`ProPreviewModal`, zero pricing modals, zero artificial daily/page gates, and zero paid `/functions` endpoints** — while **banning** any UI/SEO/legal claims of `"100% local"`, `"100% browser-local"`, `"100% free"`, `"free forever"`, `"always free"`, `"unlimited"`, `"0 bytes uploaded"`, `"files never leave your device"`, `"never leaves your browser"`, or `"works in Airplane Mode"`. Use truthful operational copy (*"Standard tools run directly in your browser tab. No account required to start."*).
6. **Upfront Google Analytics 4 (GA4-Only) Observability & Feature Discovery Map (`references/observability-standard.md`):** Lock the canonical studio-wide events (`app_open`, `input_loaded`, `feature_used`, `output_exported`, `feature_error`, `ui_friction`, `web_vital`, `sibling_link_clicked`, `consent_updated`, `exception`) plus a Feature Map table enumerating every v1 feature's `feature_name`, `data-track-id`, and handled `error_code`s (strictly zero-PII `snake_case`, `<=40` chars).

## Mandatory Step PDF & `QA/Step-02-Spec/Turn-N` Bot Reports (NEVER SKIP)
1. Save `SPEC.md` + `BACKLOG.md`.
2. Create `Step-02-Spec` inside `<qaFolderId>` (`node ~/repos/skills/scripts/upload-drive-safe.mjs mkdir "Step-02-Spec" <qaFolderId>`).
3. On **every critic turn (`Turn 1..3`)**, save and upload verbatim `Turn-<N>-Critic-A-Rubric.pdf` and `Turn-<N>-Critic-B-Freeform.pdf` (with `Subagent conversationId`, timestamp, defects, score) to `QA/Step-02-Spec/`.
4. Render `02-Spec-and-MVP.pdf` via `export-step-pdf.mjs` and upload to `<productFolderId>`.

## Automated Gate (Objective Pass/Fail)
- Competitor Parity table, 100% `Given / When / Then` BDD coverage, 4 UI states + State × Action matrix, SEO spoke list, and GA4-only event table present.
- `node ~/repos/skills/scripts/upload-drive-safe.mjs ls <productFolderId>` confirms `02-Spec-and-MVP.pdf`; `node ~/repos/skills/scripts/upload-drive-safe.mjs ls <stepQaFolderId>` confirms all `Turn-N-Critic-*.pdf` bot reports exist.

## Blind Adversarial Dual-Critic Gate (NEVER Reveal Target Threshold!) (Required: >=80% from BOTH Critics)
- **Critic A (Spec & BDD Rubric Auditor):** Audits Kano parity, BDD testability, 4-state + State × Action completeness, SEO spoke scope, and GA4 event spec -> uploads `Turn-<N>-Critic-A-Rubric.pdf` (`Confidence: X%`).
- **Critic B (Freeform Impatient Phone User):** Walks through the spec cold on mobile and flags anything bloated, confusing, missing, or half-baked -> uploads `Turn-<N>-Critic-B-Freeform.pdf` (`Confidence: X%`).
- Loop up to 3 turns until **both `>=80%`**, then update `02-Spec-and-MVP.pdf`.

## Human Gate
**NONE — 100% Automated.** Advances directly to `Step 03A`.
