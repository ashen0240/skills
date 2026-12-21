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

**Isolation Rule (MANDATORY):** When running multiple steps in sequence (e.g., overnight), run each step in a **fresh subagent** (Builder → Automated Gate → Fresh Critic subagent) so context stays lean and critique stays unbiased.

## Step Router

| Step | Phase | Read ONLY This File | Output Artifact / Repo Target |
| :---: | :--- | :--- | :--- |
| **1** | Plan | `steps/step-01-brief.md` | Project Doc tab `Brief` + `BRIEF.md` |
| **2** | Plan | `steps/step-02-spec.md` | Project Doc tab `Spec & MVP` + `BACKLOG.md` |
| **3** | Plan | `steps/step-03-design.md` | Project Doc tab `Tech & Design` + UI candidates HTML |
| **4** | Build | `steps/step-04-scaffold.md` | `~/Desktop/repos/<name>` + GitHub CI |
| **5** | Build | `steps/step-05-core.md` | Decoupled `src/core/` + Unit & Fuzz Tests |
| **6** | Build | `steps/step-06-ui.md` | Full UI + 4 States + `UI Review` Visual Gallery |
| **7** | Build | `steps/step-07-prod.md` | Security, GA4, Cloudflare Analytics, `Prod Readiness` |
| **8** | Ship | `steps/step-08-qa.md` | 5-Layer QA Gate + `Checklist Audit` Visual Gallery |
| **9** | Ship | `steps/step-09-release.md` | Legal pages, OG/Storefront, Deploy + Rollback |
| **10** | Grow | `steps/step-10-launch.md` | Reels Factory MP4, Launch Posts, 30-Day Review |

## Shared Studio Constants
- **Local Repos Root:** `~/Desktop/repos/<project-name>` (never hidden `.gemini/`).
- **Domain Preference:** Prefer `.com` over `.app` when available (Cloudflare Registrar + Pages + Email Routing).
- **Analytics Default:** Cloudflare Web Analytics (edge traffic) + Google Analytics 4 (`gtag` feature events).
- **Monetization Default:** Recurring subscriptions only (never lifetime/one-time plans); validate traffic free first before adding paywalls or clean native ads.
- **Processes Google Doc (Human Master):** `1Aq354OG02pAtDycmugNkXdXoP6rTLHl3teSgciKX2F4`
- **Accounts Google Sheet:** `1fugnBWDFktujKVozA-VFtISMV7E5-DksJXSHPd8xuyE` (never store raw passwords or API keys).
