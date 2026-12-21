---
name: studio-pipeline
description: >-
  Lazy-loaded 10-step indie product build & verification pipeline with independent
  quality gates and Fresh Critic subagent loops. Use when starting a new app, running
  a specific numbered step (Step 1-10), auditing a product idea, designing UI, or
  running overnight QA without overloading context.
---

# Studio 10-Step Automated Pipeline (Lazy Router)

**Context Budget Rule (MANDATORY):** NEVER load the full `Processes` Google Doc or all 10 step files at once. Read **ONLY** the single `steps/step-0N-*.md` file for the active step plus the previous step's saved output artifact.

**Async Execution Mindset:** Do NOT reject or shrink strong ideas based on "human coding weeks" — agents execute asynchronously. Optimize for **product quality, real moats, AI tailwinds, and clean UX**, not artificial calendar limits.

**Dual-Critic Confidence Gate (MANDATORY on all subjective steps):**
Every subjective step runs **two fresh, isolated critic subagents** with opposite personalities (neither sees the other's review before scoring):
1. **Critic A — Structured Rubric Auditor:** Grades every required section against explicit criteria and outputs a **Confidence Score (0–100%)** + itemized gaps.
2. **Critic B — Freeform Devil's Advocate:** Ignores the rubric and attacks from raw user/customer/competitor instinct (*"Would I actually pay? Why wouldn't I use ChatGPT or clone this? What feels confusing?"*) and outputs its own **Confidence Score (0–100%)**.
- **Progression Threshold:** **≥85% from BOTH critics** on **Step 1 (Idea Brief)** and **Step 6 (UI)**; **≥80% from BOTH critics** on **Steps 2, 3, 5, 7, 8, 9, 10**.
- **Max 3 fix loops:** If either critic remains below threshold after 3 revisions, stop and escalate the exact disagreement to the human.

**Doc vs. Skill Boundary:**
- **`Processes` Google Doc** = High-level **hard requirements & business rules** (human source of truth).
- **`ashen0240/skills` GitHub Repo** = Lazy-loaded **agent execution procedures, prompts, and automated gates**.

## Step Router

| Step | Phase | Gate Mode | Read ONLY This File | Output Artifact / Repo Target |
| :---: | :--- | :--- | :--- | :--- |
| **1** | Plan | **Human Gate** | `steps/step-01-brief.md` | Project Doc tab `Brief` + `BRIEF.md` |
| **2** | Plan | Automated | `steps/step-02-spec.md` | Project Doc tab `Spec & MVP` + `BACKLOG.md` |
| **3A** | Plan | Automated | `steps/step-03-design.md` | Project Doc tab `Architecture` + `ARCHITECTURE.md` |
| **3B** | Plan | **Human Gate (3 Options)** | `steps/step-03b-ui-design.md` | Project Doc tab `Design System` + 3 verified UI options |
| **4** | Build | Automated | `steps/step-04-scaffold.md` | `~/Desktop/repos/<name>` + GitHub CI |
| **5** | Build | Automated | `steps/step-05-core.md` | Decoupled `src/core/` + Unit & Fuzz Tests |
| **6** | Build | Visual Gallery | `steps/step-06-ui.md` | Full UI + 4 States + `UI Review` Visual Gallery |
| **7** | Build | Automated | `steps/step-07-prod.md` | Security, GA4, Cloudflare Analytics, `Prod Readiness` |
| **8** | Ship | Visual Gallery | `steps/step-08-qa.md` | 5-Layer QA Gate + `Checklist Audit` Visual Gallery |
| **9** | Ship | **Human Gate** | `steps/step-09-release.md` | Legal pages, OG/Storefront, Deploy + Rollback |
| **10** | Grow | **Human Gate** | `steps/step-10-launch.md` | Reels Factory MP4, Launch Posts, 30-Day Review |

## Shared Studio Constants
- **Local Repos Root:** `~/Desktop/repos/<project-name>` (never hidden `.gemini/`).
- **Domain Preference:** Prefer `.com` over `.app` when available (Cloudflare Registrar + Pages + Email Routing).
- **Analytics Default:** Cloudflare Web Analytics (edge traffic) + Google Analytics 4 (`gtag` feature events).
- **Monetization Default:** Recurring subscriptions only (never lifetime/one-time plans); validate traffic free first before adding paywalls or clean native ads.
- **Processes Google Doc (Human Master):** `1Aq354OG02pAtDycmugNkXdXoP6rTLHl3teSgciKX2F4`
- **Accounts Google Sheet:** `1fugnBWDFktujKVozA-VFtISMV7E5-DksJXSHPd8xuyE` (never store raw passwords or API keys).
