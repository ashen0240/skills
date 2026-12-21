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
5. **High-Traffic Hybrid Web Filter (Ads + Pro — 5 Hard Filters):**
   - Evaluate every web utility against the **EasyBib / Photopea / Coolors / Smallpdf** hybrid model (display ads monetize the 98% free visitors; recurring Pro subscription monetizes the 1–2% heavy users):
     - **1. Web-Native Advantage ("Why Browser Beats Download"):** A zero-install browser URL MUST be the genuinely best way to solve this problem — users want an instant 2-minute fix without downloading an app, need instant URL sharing, or work on locked-down office/school laptops. *(Reject ideas that are clearly better as native iOS/desktop apps needing background daemons, camera/push habits, or OS-level hooks.)*
     - **2. Massive Search Volume:** Broad, recurring everyday search intent (target **100k+ monthly Google searches**, not tiny micro-niches).
     - **3. ChatGPT-Proof Interactive UI:** Visual editors, file/PDF/image/audio/video tools, interactive calculators/simulators, or tactile workflows a text chat box cannot replace.
     - **4. Low Ad-Blocker Audience:** Prioritize everyday consumers, students, creators, teachers, or office workers (~15–25% ad-block rate) over dev-only tools (~60% ad-block rate).
     - **5. Near-$0 Marginal Cost per Free User:** Run heavy processing client-side in the browser (Canvas, `pdf.js`, `pdf-lib`, WASM) so massive free traffic stays pure profit.
   - Include an explicit **Variable Cost & Gross Margin Table** (hosting, AI/API cost per free vs. Pro user, gross margin ceiling).
6. **Pre-Mortem & Fastest Validation Test (*Shreyas Doshi*):**
   - Top 3 reasons this fails in 60 days + the fastest way to test the riskiest assumption.
7. **Top 5 `.com` Name Candidates + Trademark Check:**
   - Ranked with crisp 2-second subtitles, verified `.com` availability via fast non-hanging Verisign WHOIS (`perl -e 'alarm 4; exec @ARGV' whois -h whois.verisign-grs.com <name>.com | grep -iE "No match|Domain Name:"`), AND a quick Google/USPTO brand conflict check to ensure no active SaaS trademark collision.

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
