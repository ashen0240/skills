# Step 02: Feature Spec, Early SEO Scope & GA4 Event Lock

## Context to Load
- ONLY Step 01's `BRIEF.md` (including its Primary + Long-Tail SEO Keyword Cluster) + `.studio/drive-manifest.json`.

## Mandatory Sections (Expert Frameworks: *Kano Model*, *Don't Make Me Think*, *Nielsen*, *BDD*)
1. **5-Second First Impression & Core Loop ("Finish the Job"):** Land -> Instant Action (`<2s` preloaded demo, zero login) -> Complete Deliverable (downloaded file / copied fix / shareable link — never stop halfway at a passive diagnosis).
2. **Full-Vision Product Spec (Minus Payments — *Noriaki Kano* + Live Competitor Parity & Explicit Competitive Advantages — ZERO MVP / v1-vs-v2 Deferral):**
   - **Live Competitor Feature Inventory (`>= 3` Top Competitors):** Search and inspect the live pages/docs of the top `>= 3` real competitors in this category (never guess from stale memory). List **every** core feature, sub-tool, format, output quality, and UX detail they offer, and mark each as **`Match`**, **`Beat`**, or **`Intentionally Cut (hard boundary only)`** so zero expected table-stakes or power-user capabilities are missed.
   - **Explicit Competitive Advantages ("How We Win") Table:** Explicitly call out **every concrete advantage** our build will have over those competitors across all 4 axes:
     1. **More Complete Feature Set:** Exact features we ship free that competitors lock behind paywalls, split across multiple tools, or omit entirely.
     2. **Higher Accuracy, Clarity & Domain Rigor:** Exact math/scientific/visual superiority (e.g., higher-contrast calibrated plates, balanced coverage across all sub-types, exact WCAG/APCA/CIELUV/PDF standards, zero blurry/muddy outputs).
     3. **Superior UI & UX Friction Removal:** Cleaner layout, instant 1-click flow, keyboard shortcuts, mobile ergonomics, zero sign-up/email walls, and 100% local on-device privacy.
     4. **Global Reach & Agent Readiness:** Multi-language support (including RTL where applicable), WebMCP agent tools, and `$0/mo` offline-capable client-side speed.
   - **Build Out the Entire Full Vision Upfront (Minus Payments — No MVP / No v1-vs-v2 Punting):** Spec and build **100% of the full product vision** immediately — every **Table Stakes** capability, every **client-side competitor-parity feature** (e.g., if a top competitor offers freehand canvas drawing, multi-layer decals, paired preview, or batch export, build it upfront), and every high-impact **Differentiator** MUST be built end-to-end with zero stubs. Keep the workspace calm via clean progressive disclosure (tabs/drawers), NEVER by cutting core features or dumping them into a "Post-v1" `BACKLOG.md`. Only exclude payments/paywalls (deferred until post-traction `Step 15`), paid server/GPU backends, user-account databases, or permanent external safety boundaries.
3. **Usability & Testable BDD Contracts (*Steve Krug* + *Jakob Nielsen* + *Dan North BDD*):**
   - 3-Second Self-Evident controls, instant Undo + destructive confirmations, and plain-English inline error recovery.
   - Concrete **`Given / When / Then` Acceptance Criteria** for **100% of product features** (feeds Step 05 unit tests and Steps 08/10/15 2-Agent Browser QA).
4. **State × Action Matrix & All 4 UI States:** Full CRUD + Undo/Reset + Reload persistence across `Empty`, `Loading`, `Error`, and `Populated` + malformed/oversized input handling.
5. **Early SEO Landing Scope, Deep "Why + 8–12 FAQs" AEO Citation Bank, International Defaults & Ad-Traffic-Only Spec (Zero-CLS Ad Zones + Share Loop + Zero Paywalls):**
   - Select which **5–15 long-tail sub-intent URLs** from Step 01 ship at launch as pre-configured tool spokes (e.g., `/deuteranopia-simulator/`) + scope **`800–1,500` words of high-information-gain below-the-fold content** (`whyBullets`, semantic HTML specification `<table>`, and **`8–12` concrete Q&As on primary tool pages / `4–6` unique Q&As per spoke** pre-rendered into `#seo-editorial` + `FAQPage` JSON-LD + `/llms-full.txt`).
   - **International Day-1 Defaults (`src/core/` & Presets):** Support UTF-8/non-Latin/CJK text & filenames, **`A4` + US `Letter`**, metric + imperial units, `24h` + `12h` clocks, and native `Intl` formatting (zero geo-IP auto-redirects).
   - Reserve **1–2 zero-CLS ad zones** (hidden until traffic threshold; never adjacent to Download/Export buttons per Google AdSense policy) — zero third-party outbound or partner links.
   - Bake in **1 built-in Organic Share Loop** (zero-DB URL state `?z=...` or branded export footer).
   - **Zero `Pro` Paywalls + 100% Free & Local Positioning:** Ship every tool feature 100% free to use with **zero `Pro` buttons, zero `ProModal`/`ProPreviewModal`, zero pricing modals, zero artificial daily/page gates, and zero paid `/functions` endpoints** — and lead clearly with truthful **"100% Free & 100% Local"** file-processing value-prop copy (*"100% free, 100% local in your browser — your files never leave your device."*).
6. **Upfront Google Analytics 4 (GA4-Only) Observability & Feature Discovery Map (`references/observability-standard.md`):** Lock the canonical studio-wide events (`app_open`, `input_loaded`, `feature_used`, `output_exported`, `feature_error`, `ui_friction`, `web_vital`, `sibling_link_clicked`, `consent_updated`, `exception`) plus a Feature Map table enumerating every feature's `feature_name`, `data-track-id`, and handled `error_code`s (strictly zero-PII `snake_case`, `<=40` chars).

## Mandatory Step PDF & `QA/Step-02-Spec/Turn-N` Bot Reports (NEVER SKIP)
1. Save `SPEC.md` (no "Post-v1" `BACKLOG.md` dumping ground).
2. Create `Step-02-Spec` inside `<qaFolderId>` (`node ~/repos/skills/scripts/upload-drive-safe.mjs mkdir "Step-02-Spec" <qaFolderId>`).
3. On **every critic turn (`Turn 1..3`)**, save and upload verbatim `Turn-<N>-Critic-A-Rubric.pdf` and `Turn-<N>-Critic-B-Freeform.pdf` (with `Subagent conversationId`, timestamp, defects, score) to `QA/Step-02-Spec/`.
4. Render `02-Spec.pdf` via `export-step-pdf.mjs` and upload to `<productFolderId>`.

## Automated Gate (Objective Pass/Fail)
- Live Competitor Feature Inventory (`>=3` competitors, zero client-side table-stakes features punted to "v2"), Explicit Competitive Advantages ("How We Win") table, 100% `Given / When / Then` BDD coverage, 4 UI states + State × Action matrix, SEO spoke list, and GA4-only event table present.
- `node ~/repos/skills/scripts/upload-drive-safe.mjs ls <productFolderId>` confirms `02-Spec.pdf`; `node ~/repos/skills/scripts/upload-drive-safe.mjs ls <stepQaFolderId>` confirms all `Turn-N-Critic-*.pdf` bot reports exist.

## Blind Adversarial Dual-Critic Gate (NEVER Reveal Target Threshold!) (Required: >=80% from BOTH Critics)
- **Critic A (Spec, Feature Completeness & BDD Rubric Auditor):** Audits Kano parity (MUST veto `<80%` if `SPEC.md` lacks a live-verified `>=3` competitor feature inventory, lacks an explicit **Competitive Advantages ("How We Win")** table, or misses/punts any 100% client-side competitor-parity or category table-stakes feature — e.g., brush/eraser, undo/redo, format conversion, compare-original, or 1:1 WYSIWYG preview=export fidelity — to "v2"/backlog), BDD testability, 4-state + State × Action completeness, SEO spoke scope, and GA4 event spec -> uploads `Turn-<N>-Critic-A-Rubric.pdf` (`Confidence: X%`).
- **Critic B (Freeform Impatient Phone User):** Walks through the spec cold on mobile and flags anything missing, half-baked, confusing, or weaker than top competitors -> uploads `Turn-<N>-Critic-B-Freeform.pdf` (`Confidence: X%`).
- Loop up to 3 turns until **both `>=80%`**, then update `02-Spec.pdf`.

## Human Gate
**NONE — 100% Automated.** Advances directly to `Step 03A`.
