---
name: studio-pipeline
description: >-
  Lazy-loaded 14-step indie web product build, SEO, Reels & verification pipeline
  (v5.0) with mandatory per-step Google Drive PDFs, 2-agent post-deploy QA, and
  Dual-Critic (>=80-85% confidence) loops. Use when starting a new app, running
  any step (Step 1-12), auditing an idea, designing UI, setting up SEO, or
  rendering non-AI-slop Reels without overloading context.
---

# Studio Automated Pipeline v5.0 (Lazy Router)

**Context Budget Rule (MANDATORY):** NEVER load the full `Processes` Google Doc or all step files at once. Read **ONLY** the single `steps/step-*.md` file for the active step plus `.studio/drive-manifest.json` and the previous step's output artifact.

**Async Execution Mindset:** Do NOT reject or shrink strong ideas based on "human coding weeks" — agents execute asynchronously. Optimize for **product quality, structural moats, High-Traffic Hybrid (Ads + Pro) upside, and world-class UX**.

**Dual-Critic Confidence Gate (MANDATORY ON EVERY STEP):**
Never sacrifice rigor for speed. Every step (except pure deterministic CI scaffold Step 4) spawns **two fresh, isolated critic subagents** with opposite personalities (neither sees the other's review before scoring):
1. **Critic A — Structured Rubric Auditor:** Grades every required section / raw automated gate log / visual frame against explicit criteria -> outputs **Confidence Score (0–100%)** + itemized gaps.
2. **Critic B — Freeform Devil's Advocate:** Ignores the rubric and attacks from raw customer/user/attacker/scroller instinct -> outputs **Confidence Score (0–100%)**.
- **Progression Threshold:** **>=85% from BOTH critics** on **Step 1 (Idea)**, **Step 3B (UI Design — ALL 3 options)**, **Step 6 (UI Build)**, **Step 8 (Final QA)**, and **Step 11 (Reels)**; **>=80% from BOTH critics** on **Steps 2, 3A, 5, 7, 9, 9B, 10, 12**.
- **Max 3 fix loops:** If either critic remains below threshold after 3 revisions, stop and escalate the exact disagreement to the human.

**Central Google Drive Audit Hub & `.studio/drive-manifest.json` (MANDATORY EVERY STEP):**
Step 1 creates the product's folder + `Reels/` review bucket inside **`My Drive > work > Products`** (Parent Folder ID: `1XqSbYB4wNSpYG8qIgADGK1xg0lgCQb5A`, account `ashen0246@gmail.com`) and saves their IDs to **`.studio/drive-manifest.json`** (`{ "productName", "productFolderId", "reelsReviewFolderId", "execSummaryFileId" }`). Every subsequent step reads `.studio/drive-manifest.json`, uploads its own step PDF, and refreshes `00-Executive-Summary.pdf`:
```text
My Drive > work > Products > <ProductName>/
├── 00-Executive-Summary.pdf       <-- Master Index (refreshed after each step: URLs, status, all Critic scores)
├── 01-Brief.pdf
├── 02-Spec-and-MVP.pdf
├── 03A-Architecture.pdf
├── 03B-Design-System.pdf          <-- Landscape deck: ALL 3 UI options screenshotted (Desktop + Mobile)
├── 04-Scaffold-and-CI.pdf
├── 05-Core-and-Tests.pdf
├── 06-UI-Build.pdf                <-- Landscape deck: Flow-by-flow Desktop + Mobile screenshots
├── 07-Prod-Wiring.pdf
├── 08-QA-Visual-Gallery.pdf       <-- Landscape deck: BDD Traceability Matrix + every flow/state/error screenshot
├── 09-Release.pdf
├── 09B-Observability-and-GA4.pdf
├── 10-SEO.pdf
├── 11-Reels-Plan.pdf              <-- Landscape deck: 3–5 rendered MP4 keyframe contact sheets + scripts
├── 12-Post-Launch.pdf
└── Reels/                         <-- Review Bucket: 3–5 rendered candidate MP4s uploaded automatically for review!
                                       (Winners move to Approved Publishing Archive `1zDtuD6Psetio28kD1P7Wj__Bg8iweOuh` ONLY after human approval.)
```

## Step Router (14 Cohesive Steps)

| Step | Phase | Gate Mode | Read ONLY This File | Mandatory Google Drive PDF Artifact |
| :---: | :--- | :--- | :--- | :--- |
| **1** | Plan | **Human Gate** | `steps/step-01-brief.md` | `01-Brief.pdf` + `00-Executive-Summary.pdf` + `.studio/drive-manifest.json` |
| **2** | Plan | Automated | `steps/step-02-spec.md` | `02-Spec-and-MVP.pdf` (Kano Parity + BDD + State Matrix) |
| **3A** | Plan | Automated | `steps/step-03-design.md` | `03A-Architecture.pdf` (Unbypassable Server-Pro + OWASP ASVS L1) |
| **3B** | Plan | **Human Gate (3 Options)** | `steps/step-03b-ui-design.md` | `03B-Design-System.pdf` (`--landscape`, all 3 Desktop+Mobile options) |
| **4** | Build | Automated | `steps/step-04-scaffold.md` | `04-Scaffold-and-CI.pdf` (Repo tree + raw `tsc`/`lint`/`audit`/CI logs) |
| **5** | Build | Automated | `steps/step-05-core.md` | `05-Core-and-Tests.pdf` (`vitest` + `fast-check` fuzz counts + isolation log) |
| **6** | Build | Automated | `steps/step-06-ui.md` + `post-deploy-qa` | `06-UI-Build.pdf` (`--landscape`, Desktop + Mobile flow screenshots) |
| **7** | Build | Automated* | `steps/step-07-prod.md` | `07-Prod-Wiring.pdf` (Code wiring: GA4, Crash handler, OWASP, Email/Stripe) |
| **8** | Verify | **Human Gate (2m Gallery)** | `steps/step-08-qa.md` + `post-deploy-qa` | `08-QA-Visual-Gallery.pdf` (`--landscape`, `*.pages.dev` + BDD Matrix) |
| **9** | Ship | **Human Gate (Buy `.com`)** | `steps/step-09-release.md` + `post-deploy-qa` | `09-Release.pdf` (Buy `.com`, Legal/Google Policy Gate, Live Post-Deploy QA) |
| **9B** | Ship | Automated | `steps/step-09b-observability.md` | `09B-Observability-and-GA4.pdf` (AARRR + HEART Live Telemetry Audit) |
| **10** | Grow | Automated | `steps/step-10-seo.md` | `10-SEO.pdf` (E-E-A-T, JSON-LD, CWV, Search Console, pSEO Pilot) |
| **11** | Grow | **Human Gate (Pick Reels)** | `steps/step-11-reels.md` | `11-Reels-Plan.pdf` (`--landscape` keyframes) + **3–5 MP4s in `Reels/`** |
| **12** | Grow | **Human Gate (Day 30)** | `steps/step-12-review.md` | `12-Post-Launch.pdf` (Real 30-day metrics -> Double Down / Autopilot / Sunset) |

*\*Step 7 is 100% automated for free launches; 30-sec human billing-cap/checkout check only if Paid Pro is enabled in v1.*

## Shared Studio Constants
- **Local Repos Root:** `~/Desktop/repos/<project-name>` (never hidden `.gemini/`).
- **PDF Converter:** `node ~/Desktop/repos/skills/scripts/export-step-pdf.mjs <in.md> <out.pdf> "<Title>" [--landscape]`
- **Domain Timing & Preference:** Stage free on `*.pages.dev` during Steps 4–8; buy `.com` on Cloudflare Registrar (~$10.44/yr) ONLY at Step 9 once QA passes.
- **Brandable Name + Exact-Intent SEO Rule:** Even when the brand name is abstract (`SplitHue`), explicitly surface the exact plain-English search query in `<title>`, TopBar subtitle + `<h1>`, `<meta description>` + JSON-LD, and below-the-fold FAQ.
- **Payments & Email Defaults:** Recurring subscriptions only via **Stripe** or **Paddle** (MoR); Cloudflare Email Routing Day 1 -> **Resend** (free 3k/mo) -> **Loops** (1k+ users).
- **Processes Google Doc (Human Master):** `1Aq354OG02pAtDycmugNkXdXoP6rTLHl3teSgciKX2F4` · **Accounts Sheet:** `1fugnBWDFktujKVozA-VFtISMV7E5-DksJXSHPd8xuyE`.
