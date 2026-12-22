---
name: studio-pipeline
description: >-
  Unified lazy-loaded indie web product discovery, Impeccable anti-AI-slop UI build,
  Lauren Tan deterministic ESLint/verifier gates, 2-agent browser/post-deploy QA,
  Viral Remotion + ElevenLabs v3 Reels factory, GA4 telemetry, SEO & monetization
  pipeline (v7.2) with mandatory per-step Google Drive PDFs, per-turn QA/<Step>/Turn-N
  bot audit folders, and Blind Adversarial Dual-Critic (>=80-85%) loops.
---

# Studio Automated Pipeline v7.2 (Unified Lazy Router)

**Context Budget Rule (MANDATORY):** NEVER load the full `Processes` Google Doc or all step files at once. Read **ONLY** the single `steps/step-*.md` file for the active step (plus **`impeccable-ui/SKILL.md`** on UI steps `03B`/`06`/`08`, **`references/two-agent-browser-qa.md`** on QA steps `06`/`08`/`11`/`15`, and **`viral-remotion-reels/SKILL.md`** on `Step 09`), `.studio/drive-manifest.json`, and the immediately required prior step artifact.

**Lauren Tan (Grok Build) Trust-Pyramid Mandate:** *"A rule in markdown is a request; a lint rule is a fact."* Every repo MUST copy `~/repos/skills/templates/eslint.config.js` (banning raw `useEffect` in `src/components/**` & `src/App.tsx` and enforcing zero-DOM `src/core/**`) AND pass **`node ~/repos/skills/scripts/verify-repo-gates.mjs <repoDir>`** (`<1s` mechanical & anti-AI-slop check) **BEFORE** spawning any Critic subagents.

**Async Execution Mindset:** Never shrink product quality or reject high-upside ideas based on human coding weeks — agents execute asynchronously. Optimize for **structural moats, High-Traffic Hybrid (Ads + Server-Pro) upside, Impeccable non-AI UI craft, and high-retention character-driven Reels**.

---

## Blind Adversarial Dual-Critic Gate & `QA/Step-XX/Turn-N` Bot Audit Trail

Never sacrifice rigor for speed. Every step (except pure deterministic CI scaffold `Step 04`) spawns **two fresh, isolated critic subagents** (plus **2 parallel Browser QA subagents** on `Steps 06`, `08`, `11`, and `15`):
1. **Critic A — Structured Rubric Auditor:** Grades every required section, automated gate log, or visual frame -> outputs **Confidence Score (0–100%)** + itemized defects.
2. **Critic B — Freeform Devil's Advocate:** Attacks from raw customer / design-director / mobile-user / TikTok-scroller instinct -> outputs **Confidence Score (0–100%)**.
- **BLIND ADVERSARIAL PROMPT CONTRACT (ANTI-RUBBER-STAMP RULE):**
  - **NEVER** tell Critic A or Critic B the required passing score (`80%` / `85%`) or say *"please approve my completed step."*
  - Every Critic prompt MUST begin: *"You are an independent adversarial auditor inspecting an unverified draft. Assume at least 3 concrete flaws exist. Identify every real defect, UX friction, missing edge case, security/policy gap, or AI-slop tell before assigning a strict, honest 0–100 score."*
- **Progression Threshold (Enforced by Router Only):** **`>=85%` from BOTH critics** on **`00` (Discovery)**, **`01` (Brief)**, **`03B` (UI Design — ALL 3 options)**, **`06` (UI Build)**, **`08` (Staging QA)**, **`09` (Reels — ALL 5 MP4s)**, **`11` (Post-Deploy `.com` QA)**, and **`15` (Monetization Scale)**; **`>=80%` from BOTH critics** on **`02`, `03A`, `05`, `07`, `10`, `12`, `13`, `14`** (up to 3 turns; allow Turn 4 when Turn 3 has 1 critic passing and the other within `10%` of threshold).
- **Anti-Meta-Label Editorial Rule:** NEVER include internal pipeline meta-strings like `(Turn 2 Revision — All Critic Findings Resolved)` in product Markdown/PDF headers; `verify-repo-gates.mjs` and Blind Critics reject meta-leakage.

**Mandatory `QA/` Google Drive Bot Folder & Orchestrator Upload Rule:**
Read-only `research` and sandboxed `browser` subagents return their **unedited verbatim Markdown report** directly to the active Run Orchestrator, which prepends the audit metadata header (`Step`, `Turn #`, `Bot Role`, `Subagent conversationId`, `Timestamp`, `Score / Verdict`), renders PDFs via `export-step-pdf.mjs`, and uploads sequentially via **`node ~/repos/skills/scripts/upload-drive-safe.mjs`** (`mkdir` / `upload` / `upload-many` / `update` / `ls` / `trash`) inside `QA/<Step-Folder>/` (**NEVER overwrite Turn 1 when uploading Turn 2**).

```text
My Drive > work > Products > <ProductName>/    (Parent: 1XqSbYB4wNSpYG8qIgADGK1xg0lgCQb5A)
├── 00-Executive-Summary.pdf                   <-- Master Index (refreshed after every step)
├── 00A-Discovery.pdf ... 15-Monetization-Scale.pdf
├── Reels/                                     <-- Review Bucket: 5 distinct rendered .mp4s (Step 09)
└── QA/                                        <-- Mandatory Verbatim Bot Audit Trail (qaFolderId)
    ├── Step-01-Brief/
    │   ├── Turn-1-Critic-A-Rubric.pdf
    │   ├── Turn-1-Critic-B-Freeform.pdf
    │   └── Turn-2-...                         <-- Added whenever Turn 1 < threshold!
    ├── Step-06-UI-Build/ (and Step-08 / Step-11 / Step-15)
    │   ├── Turn-1-Browser-QA-Desktop.pdf
    │   ├── Turn-1-Browser-QA-Mobile.pdf
    │   ├── Turn-1-Critic-A-Rubric.pdf
    │   └── Turn-1-Critic-B-Freeform.pdf
    └── Step-XX-.../
```
`.studio/drive-manifest.json`: `{ "productName", "productFolderId", "reelsReviewFolderId", "qaFolderId", "execSummaryFileId" }`.

---

## Step Router (17 Cohesive Steps — Zero Post-QA Edits, Reels Before `.com` Purchase)

| Step | Phase | Gate Mode | Read ONLY This File (+ Companion Skill) | Main Drive PDF + `QA/<Step>/` Bot Folder |
| :---: | :--- | :--- | :--- | :--- |
| **00*** | Discover | **Human Gate (Optional)** | `steps/step-00-discovery.md` | `00A-Discovery.pdf` + `QA/Step-00-Discovery/` |
| **01** | Plan | **Human Gate #1 (60s)** | `steps/step-01-brief.md` | `01-Brief.pdf` + `00-Executive-Summary.pdf` + `QA/Step-01-Brief/` |
| **02** | Plan | Automated | `steps/step-02-spec.md` | `02-Spec-and-MVP.pdf` + `QA/Step-02-Spec/` |
| **03A** | Plan | Automated | `steps/step-03-design.md` | `03A-Architecture.pdf` + `QA/Step-03A-Architecture/` |
| **03B** | Plan | **Human Gate #2 (3 UIs)** | `steps/step-03b-ui-design.md` + `impeccable-ui` | `03B-Design-System.pdf` (`--landscape`) + `QA/Step-03B-UI-Design/` |
| **04** | Build | Automated (CI Exit 0) | `steps/step-04-scaffold.md` | `04-Scaffold-and-CI.pdf` + `QA/Step-04-Scaffold/` |
| **05** | Build | Automated | `steps/step-05-core.md` | `05-Core-and-Tests.pdf` + `QA/Step-05-Core/` |
| **06** | Build | Automated | `steps/step-06-ui.md` + `impeccable-ui` | `06-UI-Build.pdf` (`--landscape`, + OG/Icons) + `QA/Step-06-UI-Build/` |
| **07** | Build | Automated** | `steps/step-07-prod.md` | `07-Prod-and-SEO-Wiring.pdf` (GA4, OWASP, SEO/CWV, Siblings) + `QA/Step-07-Prod-Wiring/` |
| **08** | Verify | Automated | `steps/step-08-qa.md` + `impeccable-ui` | `08-QA-Visual-Gallery.pdf` (`--landscape`, `*.pages.dev`) + `QA/Step-08-Staging-QA/` |
| **09** | Verify | Automated | `steps/step-09-reels.md` + `viral-remotion-reels` | `09-Reels-Plan.pdf` (`--landscape`) + `5 MP4s in Reels/` + `QA/Step-09-Reels/` |
| **10** | Ship | **Human Gate #3 (Go-Live)** | `steps/step-10-release.md` | `10-Release.pdf` (Review Gallery+Reels -> Buy `.com` & Deploy) + `QA/Step-10-Release/` |
| **11** | Ship | Automated | `steps/step-11-post-deploy-qa.md` | `11-Post-Deploy-QA.pdf` (`--landscape`, live `.com` + Uptime) + `QA/Step-11-Post-Deploy-QA/` |
| **12** | Ship | Automated | `steps/step-12-live-ga4-gsc.md` | `12-Live-GA4-and-GSC.pdf` (GA4 Beacons, Search Console, Registry) + `QA/Step-12-Live-GA4-and-GSC/` |
| **13** | Grow | Automated | `steps/step-13-launch.md` | `13-Launch-and-Backlinks.pdf` (DR0 Directories + Native Mobile Reels) + `QA/Step-13-Launch/` |
| **14** | Grow | **Human Gate (Day 7 / 30)** | `steps/step-14-review.md` | `14-Day7-and-Day30-Review.pdf` (Day-7 Triage -> Day-30 Pull) + `QA/Step-14-Review/` |
| **15** | Scale | **Human Gate (Monetize)** | `steps/step-15-monetize.md` | `15-Monetization-Scale.pdf` (`--landscape`, Ads+CMP, Pro, 20 Reels) + `QA/Step-15-Monetization-Scale/` |

*\*Run Step 00 to discover new ideas; start at Step 01 when you already have an idea. Notice Steps 00->09 run 100% through staging + 5 rendered Reels before spending \$10.44 on a `.com` at Step 10!*
*\*\*Step 07 is 100% automated for free v1 launches; 30s human billing-cap check only if Paid Pro is enabled in v1.*

## Shared Studio Constants
- **Local Repos Root (iCloud-Safe):** Physical storage at `~/repos/<project-name>` (aliased via symlink `~/Desktop/repos/<project-name>` — never inside hidden `.gemini/`).
- **Turnkey Scripts & Templates:**
  - `~/repos/skills/templates/eslint.config.js` (Lauren Tan ESLint boundary rules copied into every repo in Step 04)
  - `node ~/repos/skills/scripts/verify-repo-gates.mjs <repoDir> [--stage=core|ui|prod]` (`<1s` pre-critic deterministic & anti-AI-slop gate)
  - `node ~/repos/skills/scripts/export-step-pdf.mjs <in.md> <out.pdf> "<Title>" [--landscape]`
  - `node ~/repos/skills/scripts/upload-drive-safe.mjs <mkdir|upload|upload-many|update|ls|trash> ...`
  - `node ~/repos/skills/scripts/pack-pages-deploy.mjs dist /tmp/<project>-manifest.json --upload-with-jwt "<JWT>"`
  - `~/repos/skills/scripts/prerender-routes.mjs` (copied into `<project>/scripts/` in Step 04)
- **Analytics Standard:** **100% Google Analytics 4 (`gtag.js` ONLY)** under `ashen0246@gmail.com` (1 GA4 property `G-...` per app; do NOT enable Cloudflare Web Analytics).
- **Processes Google Doc:** `1Aq354OG02pAtDycmugNkXdXoP6rTLHl3teSgciKX2F4` · **Accounts Sheet:** `1fugnBWDFktujKVozA-VFtISMV7E5-DksJXSHPd8xuyE`.
