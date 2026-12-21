---
name: studio-pipeline
description: >-
  Lazy-loaded 12-step indie web product build, SEO, Reels & verification pipeline
  with independent automated gates and Dual-Critic (>=80-85% confidence) loops.
  Use when starting a new app, running any numbered step (Step 1-12), auditing an
  idea, designing UI, setting up SEO, or producing non-AI-slop Reels without
  overloading context.
---

# Studio 12-Step Automated Pipeline (Lazy Router)

**Context Budget Rule (MANDATORY):** NEVER load the full `Processes` Google Doc or all 12 step files at once. Read **ONLY** the single `steps/step-*.md` file for the active step plus the previous step's saved output artifact.

**Async Execution Mindset:** Do NOT reject or shrink strong ideas based on "human coding weeks" — agents execute asynchronously. Optimize for **product quality, real moats, High-Traffic Hybrid (Ads + Pro) upside, and clean UX**.

**Dual-Critic Confidence Gate (MANDATORY ON EVERY STEP — v3.5):**
Because agents run asynchronously, **never sacrifice rigor for speed**. Every single step (except pure deterministic CI scaffold Step 4) runs **two fresh, isolated critic subagents (`Model: "flash"` or `"inherit"`)** with opposite personalities (neither sees the other's review before scoring):
1. **Critic A — Structured Rubric Auditor:** Grades every required section / automated gate output against explicit criteria and outputs a **Confidence Score (0–100%)** + itemized gaps.
2. **Critic B — Freeform Devil's Advocate:** Ignores the rubric and attacks from raw user/customer/attacker/competitor instinct and outputs its own **Confidence Score (0–100%)**.
- **Progression Threshold:** **>=85% from BOTH critics** on **Step 1 (Idea)**, **Step 3B (UI Design — ALL 3 options)**, **Step 6 (UI Build)**, **Step 8 (Final QA)**, and **Step 11 (Reels)**; **>=80% from BOTH critics** on **Steps 2, 3A, 5, 7, 9, 10, 12**.
- **Max 3 fix loops:** If either critic remains below threshold after 3 revisions, stop and escalate the exact disagreement to the human.

**Mandatory Per-Step Quality Artifact Rule — Central Google Drive Audit Hub (v3.8):**
Every product gets a complete, 100% auditable folder inside **`My Drive > work > Products`** (Folder ID: `1XqSbYB4wNSpYG8qIgADGK1xg0lgCQb5A`, account `ashen0246@gmail.com`):
```text
My Drive > work > Products > <ProductName>/
├── 00-Executive-Summary.pdf   <-- 1-page Master Index (URLs, 12-step status, all Critic scores, open Human Gates)
├── 01-Brief.pdf
├── 02-Spec-and-MVP.pdf
├── 03A-Architecture.pdf
├── 03B-Design-System.pdf      <-- Landscape deck: ALL 3 UI options screenshotted individually (Desktop + Mobile)
├── 04-Scaffold-and-CI.pdf
├── 05-Core-and-Tests.pdf
├── 06-UI-Build.pdf            <-- Landscape deck: Flow-by-flow screenshots of every feature working
├── 07-Prod-Wiring.pdf
├── 08-QA-Visual-Gallery.pdf   <-- Landscape deck: BDD Traceability Table + screenshots of EVERY flow, state, modal, error & mobile view
├── 09-Release.pdf
├── 09B-Observability-and-GA4.pdf <-- GA4 Data Dictionary, Share Loop, Crash Tracking & Live Beacons
├── 10-SEO.pdf
├── 11-Reels-Plan.pdf
├── 12-Post-Launch.pdf
└── Reels/                     <-- Bucket of rendered MP4 Reels (uploaded ONLY after human approval!)
```
- **Absolute Audit Completeness Standard (Every Step PDF MUST Include):**
  1. **Raw Verifiable Proof:** Exact command outputs (`tsc`, `eslint`, `vitest`/fuzz counts, `vite build` bundle sizes, `npm audit`, live `curl -I` HTTP status codes, `0` browser console errors) — never vague "all good" claims.
  2. **Flow-by-Flow Visual Proof (`03B`, `06`, `08`):** Screenshot **every single tested UI flow and state** (Preloaded, Each Primary Action Before/After, Empty State, Error State, Modals, Export Toast, Dark Mode, Mobile `390×844`, and all 3 Options separately in `03B`) embedded in Landscape PDFs via `export-step-pdf.mjs --landscape`.
  3. **BDD Traceability Matrix (`08`):** Table mapping every Step 2 `Given / When / Then` criterion -> passing test name -> numbered screenshot proving it works.
  4. **Dual-Critic Revision Diff Log:** Exact Round 1 -> Final scores (`Critic A: X%`, `Critic B: Y%`) + bullet list of what the Critics attacked and how it was fixed.
  5. **Decision & Risk Register:** Explicit One-Way Doors, known limitations, and V2 `BACKLOG.md` cuts.
- **How to generate & upload every step PDF (NEVER skip any executed step — every step 01 through 12 gets its own PDF!):**
  1. **Text / Spec / Audit Steps (`01, 02, 03A, 04, 05, 07, 09, 10, 11, 12`):** Write a crisp Markdown report (`docs/steps/<NN>-<name>.md`) and render via:
     `node ~/Desktop/repos/skills/scripts/export-step-pdf.mjs <input.md> <output.pdf>`
  2. **Visual UI Steps (`03B-Design-System.pdf`, `06-UI-Build.pdf`, `08-QA-Visual-Gallery.pdf`):** **NEVER `--print-to-pdf` a raw interactive HTML page!** Instead, capture crisp PNG screenshots at exact viewports (`1440×900` Desktop Light/Dark + `390×844` Mobile — and each of the 3 UI options separately for `03B`), embed them in a Markdown visual deck (`![Caption](screenshot.png)`), and render in **Landscape** mode with exact color printing:
     `node ~/Desktop/repos/skills/scripts/export-step-pdf.mjs <visual-deck.md> <output.pdf> "<Title>" --landscape`
  3. Create product folder (once) & upload EVERY step PDF via `gdrive`:
     - `gdrive mutate mkdir "<ProductName>" --parent 1XqSbYB4wNSpYG8qIgADGK1xg0lgCQb5A`
     - `gdrive mutate mkdir "Reels" --parent <PRODUCT_FOLDER_ID>`
     - `gdrive mutate upload <output.pdf> --parent <PRODUCT_FOLDER_ID>` (or `gdrive mutate update <FILE_ID> <output.pdf>` to replace in-place)
- Every step PDF MUST include: (1) deliverable summary/screenshots, (2) exact Automated Gate proof (`exit 0`, test/fuzz counts, live URL checks), and (3) exact Dual-Critic scores & fixes applied.

**Doc vs. Skill Boundary:**
- **`Processes` Google Doc** = High-level **hard requirements & business rules** (human source of truth).
- **`ashen0240/skills` GitHub Repo** = Lazy-loaded **agent execution procedures, prompts, and automated gates**.

## Step Router

| Step | Phase | Gate Mode | Read ONLY This File | Mandatory Per-Step Quality Artifact (Google Doc Tab + Local/PDF) |
| :---: | :--- | :--- | :--- | :--- |
| **1** | Plan | **Human Gate** | `steps/step-01-brief.md` | Tab `01 Brief` (`BRIEF.md` + Competitor/WHOIS/Cost/Critic scores) |
| **2** | Plan | Automated | `steps/step-02-spec.md` | Tab `02 Spec & MVP` (`SPEC.md` + Kano Parity + BDD + `BACKLOG.md`) |
| **3A** | Plan | Automated | `steps/step-03-design.md` | Tab `03A Architecture` (`ARCHITECTURE.md` + Server-Pro & RLS proof) |
| **3B** | Plan | **Human Gate (3 Options)** | `steps/step-03b-ui-design.md` | Tab `03B Design System` (`ui-candidates.html` + 3-option Critic table) |
| **4** | Build | Automated | `steps/step-04-scaffold.md` | Tab `04 Scaffold & CI` (Repo tree + green CI / `tsc` / `lint` / `audit` log) |
| **5** | Build | Automated | `steps/step-05-core.md` | Tab `05 Core & Tests` (`vitest` + `fast-check` fuzz counts + core isolation proof) |
| **6** | Build | Automated | `steps/step-06-ui.md` | Tab `06 UI Build` (Desktop + Mobile screenshots + 0-error browser QA log) |
| **7** | Build | Automated* | `steps/step-07-prod.md` | Tab `07 Prod Wiring` (GA4 events, Email/Payments, security & spend-cap proof) |
| **8** | Verify | **Human Gate (2m Gallery)** | `steps/step-08-qa.md` + `post-deploy-qa` | `08-QA-Visual-Gallery.pdf` (2-Agent Desktop/Mobile Flow Proof + BDD Matrix) |
| **9** | Ship | **Human Gate (Buy `.com`)** | `steps/step-09-release.md` + `post-deploy-qa` | `09-Release.pdf` (Buy `.com`, Legal/Google Policy Gate, Post-Deploy Live QA) |
| **9B** | Ship | Automated | `steps/step-09b-observability.md` | `09B-Observability-and-GA4.pdf` (GA4 Plan, Share Loop, Crash Visibility, CWV) |
| **10** | Grow | Automated | `steps/step-10-seo.md` | Tab `10 SEO` (JSON-LD, `sitemap.xml`, CWV scores, Search Console, pSEO pilot) |
| **11** | Grow | **Human Gate (Approve)** | `steps/step-11-reels.md` | Tab `11 Reels` (`REELS-PLAN.md` + 3–5 local MP4 specs + Critic scores) |
| **12** | Grow | **Human Gate (Day 30)** | `steps/step-12-review.md` | Tab `12 Post-Launch` (Real GA4/CF/GSC metrics + Double Down / Autopilot / Sunset) |

*\*Step 7 is 100% automated for free launches; 30-sec human billing-cap/checkout check only if Paid Pro is enabled in v1.*

## Shared Studio Constants
- **Local Repos Root:** `~/Desktop/repos/<project-name>` (never hidden `.gemini/`).
- **Domain Timing & Preference:** Stage free on `*.pages.dev` during Steps 4–8; buy `.com` on Cloudflare Registrar (~$10.44/yr) ONLY at Step 9 once QA passes.
- **Brandable Name + Exact-Intent SEO Rule (MANDATORY):** Even when the brand name is abstract (e.g., `SplitHue` instead of `ColorBlindSimulator`), every page MUST explicitly state the exact plain-English search query users type in: (1) `<title>`, (2) visible TopBar subtitle + above-the-fold `<h1>`, (3) `<meta description>` + JSON-LD `SoftwareApplication`/`FAQPage`, and (4) a clean below-the-fold SEO/FAQ block — so both humans and Google immediately know what the site accomplishes.
- **Analytics Default:** Cloudflare Web Analytics (edge traffic) + Google Analytics 4 (`gtag` feature events).
- **Payments Default:** Recurring subscriptions only via **Stripe** (or **Paddle** as Merchant of Record for hands-off global tax/VAT; note Lemon Squeezy wound down independent sign-ups).
- **Email Default:** Cloudflare Email Routing (`feedback@<domain>.com` -> Gmail) Day 1; **Resend** (free 3k/mo) for transactional/waitlist; **Loops** later at 1k+ users.
- **Processes Google Doc (Human Master):** `1Aq354OG02pAtDycmugNkXdXoP6rTLHl3teSgciKX2F4`
- **Accounts Google Sheet:** `1fugnBWDFktujKVozA-VFtISMV7E5-DksJXSHPd8xuyE` (never store raw passwords or API keys).
