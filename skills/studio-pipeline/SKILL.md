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

**Dual-Critic Confidence Gate (Targeted High-Leverage Gates — v2):**
To keep runs fast and high-signal (without spawning 30 subagents), run **two fresh, isolated critic subagents (`Model: "flash"` recommended)** on the **5 highest-leverage subjective gates**: **Step 1 (Idea, ≥85%)**, **Step 2 (Spec, ≥80%)**, **Step 3A (Architecture/Security, ≥80%)**, **Step 3B (UI — all 3 options graded in ONE paired pass, ≥85%)**, and **Step 11 (Reels, ≥85%)**. On execution steps (**4, 5, 6, 7, 8, 9, 10, 12**), enforce **hard machine/browser automated gates** + a single-pass self-audit unless a P0/P1 defect triggers a fresh critic.
1. **Critic A — Structured Rubric Auditor:** Grades every required section against explicit criteria and outputs a **Confidence Score (0–100%)** + itemized gaps.
2. **Critic B — Freeform Devil's Advocate:** Ignores the rubric and attacks from raw user/customer/competitor instinct and outputs its own **Confidence Score (0–100%)**.
- **Max 3 fix loops:** If either critic remains below threshold after 3 revisions, stop and escalate the exact disagreement to the human.

**Doc vs. Skill Boundary:**
- **`Processes` Google Doc** = High-level **hard requirements & business rules** (human source of truth).
- **`ashen0240/skills` GitHub Repo** = Lazy-loaded **agent execution procedures, prompts, and automated gates**.

## Step Router

| Step | Phase | Gate Mode | Read ONLY This File | Output Artifact / Repo Target |
| :---: | :--- | :--- | :--- | :--- |
| **1** | Plan | **Human Gate** | `steps/step-01-brief.md` | `Brief` tab + `BRIEF.md` (AI Moat + Hybrid 4-Filter) |
| **2** | Plan | Automated | `steps/step-02-spec.md` | `Spec & MVP` + `BACKLOG.md` (Kano + BDD) |
| **3A** | Plan | Automated | `steps/step-03-design.md` | `Architecture` (Unbypassable Server-Side Pro, No UI) |
| **3B** | Plan | **Human Gate (3 Options)** | `steps/step-03b-ui-design.md` | `Design System` + 3 gate-verified UI options |
| **4** | Build | Automated | `steps/step-04-scaffold.md` | `~/Desktop/repos/<name>` + Hardened GitHub CI |
| **5** | Build | Automated | `steps/step-05-core.md` | Decoupled `src/core/` + BDD & Fuzz Tests |
| **6** | Build | Automated | `steps/step-06-ui.md` | Full UI + 4 States + 2-Round Browser QA |
| **7** | Build | Automated* | `steps/step-07-prod.md` | Security, GA4, Email (Resend/CF), Payments (Stripe/Paddle) |
| **8** | Verify | **Human Gate (2m Gallery)** | `steps/step-08-qa.md` | 5-Layer QA on `*.pages.dev` + 10s Visual Gallery |
| **9** | Ship | **Human Gate (Buy `.com`)** | `steps/step-09-release.md` | Buy `.com` on Cloudflare, Legal, Email Routing, Live Go-Live |
| **10** | Grow | Automated | `steps/step-10-seo.md` | JSON-LD Schema, CWV, Search Console, pSEO Pilot |
| **11** | Grow | **Human Gate (Approve)** | `steps/step-11-reels.md` | 3–5 Starter Styles from 20-Reel Anti-AI-Slop Matrix (Local MP4s) |
| **12** | Grow | **Human Gate (Day 30)** | `steps/step-12-review.md` | Real GA4/CF Metrics -> Double Down / $0 Autopilot / Sunset |

*\*Step 7 is 100% automated for free launches; 30-sec human billing-cap/checkout check only if Paid Pro is enabled in v1.*

## Shared Studio Constants
- **Local Repos Root:** `~/Desktop/repos/<project-name>` (never hidden `.gemini/`).
- **Domain Timing & Preference:** Stage free on `*.pages.dev` during Steps 4–8; buy `.com` on Cloudflare Registrar (~$10.44/yr) ONLY at Step 9 once QA passes.
- **Analytics Default:** Cloudflare Web Analytics (edge traffic) + Google Analytics 4 (`gtag` feature events).
- **Payments Default:** Recurring subscriptions only via **Stripe** (or **Paddle** as Merchant of Record for hands-off global tax/VAT; note Lemon Squeezy wound down independent sign-ups).
- **Email Default:** Cloudflare Email Routing (`feedback@<domain>.com` -> Gmail) Day 1; **Resend** (free 3k/mo) for transactional/waitlist; **Loops** later at 1k+ users.
- **Processes Google Doc (Human Master):** `1Aq354OG02pAtDycmugNkXdXoP6rTLHl3teSgciKX2F4`
- **Accounts Google Sheet:** `1fugnBWDFktujKVozA-VFtISMV7E5-DksJXSHPd8xuyE` (never store raw passwords or API keys).
