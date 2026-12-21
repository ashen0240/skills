# Step 1: Idea & Competitor Brief

## Context to Load
- User's raw idea prompt only.
- Optional: `Processes` doc tab `t.6w2kcb6fp2mx` (Naming Part 1) only if needed.
- Note: Do NOT limit scope by "2-week human dev time" — agents build asynchronously. Do NOT over-detail Distribution here (every web app defaults to **SEO + Reels**, handled in its own Distribution section).

## Mandatory Sections
1. **The Idea & Core Thesis ("Why THIS Idea?"):**
   - 1-sentence pitch + clear thesis for *why this idea is the one worth building*.
2. **Proof of Real Pain (*The Mom Test* — Zero Hypotheticals):**
   - Concrete evidence people *already* pay money or suffer ugly workarounds today (paid competitors, Reddit/X complaints, dated 2008 tools still ranking #1 on Google, painful manual Excel/PowerPoint/Figma hacks).
3. **AI Tailwind & Copycat Moat Test (*YC + Hamilton Helmer's 7 Powers*):**
   - **AI Trajectory:** As AI models get 10x smarter and cheaper over the next 2 years, does this product get **better** (faster, cheaper, higher quality) or get **obsoleted** (swallowed by ChatGPT/Claude)?
   - **Anti-Clone Moat:** If a competitor clones our UI in a weekend with AI, why do users still pick us? Must commit to at least **1 structural moat**:
     - *Default Destination / Brand* (exact `.com` + #1 SEO + viral Reels brand)
     - *Workflow & Switching Costs* (saved state, history, multi-step file/API execution, team workspace, native integrations)
     - *Unsexy Vertical / Compliance Niche* (too specific for general AI labs to build natively)
     - *Data / Trust Loop* (proprietary benchmarks, verified templates, or trusted compliance reports)
4. **Competitor Teardown (≥3 Real Rivals):**
   - Live URLs, UX weaknesses, pricing, acquisition surfaces, and the **exact wedge** where we beat them.
5. **Monetization & Unit Economics:**
   - Exact revenue model (Recurring Subscription / B2B Agency / High-Volume Free + Native Ads / Studio Funnel), honest repeat-usage frequency, and variable API/hosting cost ceiling (`$0/mo` vs paid APIs).
6. **Pre-Mortem & Fastest Validation Test (*Shreyas Doshi*):**
   - Top 3 reasons this fails in 60 days + the fastest way to test the riskiest assumption.
7. **Top 5 `.com` Name Candidates:**
   - Ranked with crisp 2-second subtitles and `.com` availability check.

## Output
- New Project Google Doc in `My Drive > work > Products` (`1XqSbYB4wNSpYG8qIgADGK1xg0lgCQb5A`) tab `Brief` + local `BRIEF.md` inside `~/Desktop/repos/<project-name>`.

## Automated Gate (Objective Pass/Fail)
- ≥3 live competitor URLs verified via `search_web`.
- Explicit AI Tailwind + Anti-Clone Moat + Cost Table + `.com` availability checked.

## Dual-Critic Confidence Gate (Required: ≥85% from BOTH Critics)
- **Critic A (Structured Rubric Auditor):** Verifies all 7 sections have real evidence (no hand-waving or hypothetical demand) → outputs `Confidence: X%`.
- **Critic B (Freeform Devil's Advocate):** Attacks ruthlessly (*"Why wouldn't someone just ask ChatGPT or clone this in 10 minutes? Would a real buyer pay monthly?"*) → outputs `Confidence: X%`.
- Loop revisions (max 3) until **both critics ≥85%**, or escalate exact disagreement to the human.

## Human Gate (60 sec)
Go / No-Go + pick 1 primary & 1 backup `.com` name.
