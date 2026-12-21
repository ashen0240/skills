---
name: studio-pipeline
description: >-
  Unified lazy-loaded indie web product discovery, build, 2-agent browser/post-deploy
  QA, GA4 telemetry, SEO, Reels & monetization pipeline (v6.0) with mandatory
  per-step Google Drive PDFs, per-turn QA/<Step>/Turn-N bot audit folders, and
  Dual-Critic (>=80-85%) confidence loops. Use when discovering ideas, starting a
  new app, running any step (Step 00-14), running post-deploy QA on any staging
  or live .com site, setting up SEO/GA4, rendering Reels, or activating ads/Pro.
---

# Studio Automated Pipeline v6.0 (Unified Lazy Router)

**Context Budget Rule (MANDATORY):** NEVER load the full `Processes` Google Doc or all step files at once. Read **ONLY** the single `steps/step-*.md` file for the active step (plus `references/two-agent-browser-qa.md` on UI/QA steps `06`, `08`, `09B`), `.studio/drive-manifest.json`, and the immediately required prior step artifact.

**Async Execution Mindset:** Never shrink product quality or reject high-upside ideas based on human coding weeks — agents execute asynchronously. Optimize for **structural moats, High-Traffic Hybrid (Ads + Server-Pro) upside, and world-class Desktop + Mobile UX**.

---

## Dual-Critic Gate & Mandatory `QA/Step-XX/Turn-N` Bot Audit Trail

Never sacrifice rigor for speed. Every step (except pure deterministic CI scaffold `Step 04`) spawns **two fresh, isolated critic subagents** (plus **2 parallel Browser QA subagents** on `Steps 06`, `08`, and `09B`):
1. **Critic A — Structured Rubric Auditor:** Grades every required section, automated gate log, or visual frame against explicit criteria -> outputs **Confidence Score (0–100%)** + itemized defects.
2. **Critic B — Freeform Devil's Advocate:** Ignores the rubric and attacks from raw customer/phone-user/attacker/scroller instinct -> outputs **Confidence Score (0–100%)**.
- **Progression Threshold:** **`>=85%` from BOTH critics** on **`00` (Discovery)**, **`01` (Brief)**, **`03B` (UI Design — ALL 3 options)**, **`06` (UI Build)**, **`08` (Staging QA)**, **`09B` (Post-Deploy `.com` QA)**, and **`11` (Reels)**; **`>=80%` from BOTH critics** on **`02`, `03A`, `05`, `07`, `09`, `09C`, `10`, `12`, `13`, `14`**.
- **Max 3 turns:** Fix every flagged gap and re-spawn fresh critics until both pass threshold (or escalate after Turn 3).

**Mandatory `QA/` Google Drive Bot Folder Rule (Proof QA Agents Actually Worked):**
Every spawned Browser-QA and Critic subagent MUST leave its **raw, unedited verbatim report PDF** for **every turn (`Turn 1`, `Turn 2`, `Turn 3`)** inside that step's `QA/` subfolder in Google Drive (**NEVER overwrite Turn 1 when uploading Turn 2**). Every bot report PDF header MUST record: `Step`, `Turn #`, `Bot Role`, `Subagent conversationId`, `Timestamp`, and `Score / Verdict`.

```text
My Drive > work > Products > <ProductName>/    (Parent: 1XqSbYB4wNSpYG8qIgADGK1xg0lgCQb5A)
├── 00-Executive-Summary.pdf                   <-- Master Index (refreshed after every step)
├── 00A-Discovery.pdf                          <-- (Optional Step 00) Scored Top 3–5 Idea Opportunities
├── 01-Brief.pdf ... 14-Monetization-Scale.pdf <-- Mandatory main deliverable PDF for EVERY step
├── Reels/                                     <-- Review Bucket: 3–5 rendered candidate .mp4s (Step 11)
└── QA/                                        <-- Mandatory Raw Bot Audit Trail (qaFolderId)
    ├── Step-01-Brief/
    │   ├── Turn-1-Critic-A-Rubric.pdf
    │   ├── Turn-1-Critic-B-Freeform.pdf
    │   ├── Turn-2-Critic-A-Rubric.pdf         <-- Uploaded whenever Turn 1 < threshold!
    │   └── Turn-2-Critic-B-Freeform.pdf
    ├── Step-06-UI-Build/ (and Step-08-Staging-QA / Step-09B-Post-Deploy-QA)
    │   ├── Turn-1-Browser-QA-Desktop.pdf      <-- Landscape raw report + screenshots from Test Agent A
    │   ├── Turn-1-Browser-QA-Mobile.pdf       <-- Landscape raw report + screenshots from Test Agent B
    │   ├── Turn-1-Critic-A-Rubric.pdf
    │   ├── Turn-1-Critic-B-Freeform.pdf
    │   └── Turn-2-... / Turn-3-...
    └── Step-XX-.../
```
`.studio/drive-manifest.json` stores: `{ "productName", "productFolderId", "reelsReviewFolderId", "qaFolderId", "execSummaryFileId" }`.

---

## Step Router (18 Unified Steps — `Step 00` through `Step 14`)

| Step | Phase | Gate Mode | Read ONLY This File | Main Drive PDF + `QA/<Step>/` Bot Folder |
| :---: | :--- | :--- | :--- | :--- |
| **00*** | Discover | **Human Gate (Optional)** | `steps/step-00-discovery.md` | `00A-Discovery.pdf` + `QA/Step-00-Discovery/` |
| **01** | Plan | **Human Gate (60s)** | `steps/step-01-brief.md` | `01-Brief.pdf` + `00-Executive-Summary.pdf` + `QA/Step-01-Brief/` |
| **02** | Plan | Automated | `steps/step-02-spec.md` | `02-Spec-and-MVP.pdf` + `QA/Step-02-Spec/` |
| **03A** | Plan | Automated | `steps/step-03-design.md` | `03A-Architecture.pdf` + `QA/Step-03A-Architecture/` |
| **03B** | Plan | **Human Gate (3 UIs)** | `steps/step-03b-ui-design.md` | `03B-Design-System.pdf` (`--landscape`) + `QA/Step-03B-UI-Design/` |
| **04** | Build | Automated (CI Exit 0) | `steps/step-04-scaffold.md` | `04-Scaffold-and-CI.pdf` *(Machine-gated CI logs)* |
| **05** | Build | Automated | `steps/step-05-core.md` | `05-Core-and-Tests.pdf` + `QA/Step-05-Core/` |
| **06** | Build | Automated | `steps/step-06-ui.md` | `06-UI-Build.pdf` (`--landscape`, + OG/Icons) + `QA/Step-06-UI-Build/` |
| **07** | Build | Automated** | `steps/step-07-prod.md` | `07-Prod-Wiring.pdf` (GA4-only, OWASP, Legal) + `QA/Step-07-Prod-Wiring/` |
| **08** | Verify | **Human Gate (2m)** | `steps/step-08-qa.md` | `08-QA-Visual-Gallery.pdf` (`--landscape`, `*.pages.dev`) + `QA/Step-08-Staging-QA/` |
| **09** | Ship | **Human Gate (Buy `.com`)** | `steps/step-09-release.md` | `09-Release.pdf` (`.com` DNS, GA4 ID, Legal) + `QA/Step-09-Release/` |
| **09B** | Ship | Automated | `steps/step-09b-post-deploy-qa.md` | `09B-Post-Deploy-QA.pdf` (`--landscape`, live `.com` + Uptime) + `QA/Step-09B-Post-Deploy-QA/` |
| **09C** | Ship | Automated | `steps/step-09c-observability.md` | `09C-GA4-Observability.pdf` (GA4-only AARRR/HEART) + `QA/Step-09C-GA4-Observability/` |
| **10** | Grow | Automated | `steps/step-10-seo.md` | `10-SEO.pdf` (Live E-E-A-T, JSON-LD, CWV, GSC) + `QA/Step-10-SEO/` |
| **11** | Grow | **Human Gate (Pick MP4s)** | `steps/step-11-reels.md` | `11-Reels-Plan.pdf` (`--landscape`) + `5 Distinct MP4s in Reels/` + `QA/Step-11-Reels/` |
| **12** | Grow | Automated | `steps/step-12-launch.md` | `12-Launch-and-Backlinks.pdf` (Day-1 Launch & DR0 Backlinks) + `QA/Step-12-Launch/` |
| **13** | Grow | **Human Gate (Day 30)** | `steps/step-13-review.md` | `13-Day30-Review.pdf` (Real 30d GA4/GSC Pull) + `QA/Step-13-Day30-Review/` |
| **14** | Scale | **Human Gate (Monetize)** | `steps/step-14-monetize.md` | `14-Monetization-Scale.pdf` (Ads+CMP, Live Pro, 20 Reels) + `QA/Step-14-Monetization-Scale/` |

*\*Run Step 00 when hunting for new product ideas; start directly at Step 01 when you already have an idea.*
*\*\*Step 07 is 100% automated for free v1 launches; 30-sec human billing-cap/checkout check only if Paid Pro is enabled in v1.*

## Shared Studio Constants
- **Local Repos Root:** `~/Desktop/repos/<project-name>` (never hidden `.gemini/`).
- **PDF Converter:** `node ~/Desktop/repos/skills/scripts/export-step-pdf.mjs <in.md> <out.pdf> "<Title>" [--landscape]`
- **Analytics Standard:** **100% Google Analytics 4 (GA4 `gtag.js` ONLY)** under `ashen0246@gmail.com` (1 GA4 property `G-...` per app; do NOT enable Cloudflare Web Analytics).
- **Stack & Storage Defaults:** Browser-only frontend default (`$0/mo`) -> Cloudflare Pages Functions for stateless CORS/keys (`$0/mo`, no DB) -> Supabase (Auth + Postgres + RLS + Edge Functions, Spend Cap ON) *only* when user login or Paid Pro subscriptions exist.
- **Domain Timing & SEO Rule:** Stage free on `*.pages.dev` through Step 08; buy `.com` on Cloudflare Registrar (~$10.44/yr) ONLY at Step 09. Always surface exact-intent plain-English search queries across `<title>`, TopBar subtitle + `<h1>`, `<meta description>` + JSON-LD, and below-the-fold worked-example FAQ.
- **Processes Google Doc (Human Master):** `1Aq354OG02pAtDycmugNkXdXoP6rTLHl3teSgciKX2F4` · **Accounts Sheet:** `1fugnBWDFktujKVozA-VFtISMV7E5-DksJXSHPd8xuyE`.
