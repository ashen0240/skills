# Step 1: Idea & Competitor Brief

## Context to Load
- User's raw idea prompt only (do NOT limit scope by human dev weeks; distribution defaults to SEO + Reels in Steps 10–11).

## Mandatory Sections (Expert Frameworks: *The Mom Test*, YC, *7 Powers*, *Shreyas Doshi*)
1. **The Idea & Core Thesis ("Why THIS Idea?"):** 1-sentence pitch + clear thesis for why this problem is worth building.
2. **Proof of Real Pain (*Rob Fitzpatrick's The Mom Test* — Zero Hypotheticals):** Concrete evidence people *already* spend money or suffer ugly workarounds today (paid competitors, Reddit/X complaints, dated 2008 tools still ranking #1 on Google, painful manual hacks).
3. **AI Tailwind & Copycat Moat Test (*YC + Hamilton Helmer's 7 Powers*):**
   - **AI Trajectory:** As AI gets 10x smarter/cheaper over 2 years, does this get **better** or **obsoleted**?
   - **Anti-Clone Moat:** Commit to >=1 structural moat (*Default Destination / `.com` + SEO + Reels Brand*, *Workflow & Switching Costs*, *Unsexy Vertical / Compliance Niche*, or *Data / Trust Loop*).
4. **Competitor Teardown (>=3 Real Rivals):** Live URLs, UX weaknesses, pricing, acquisition surfaces, and exact wedge.
5. **High-Traffic Hybrid Web Filter (Ads + Pro — 5 Hard Filters):**
   - **1. Web-Native Advantage ("Why Browser Beats Download"):** Zero-install browser URL is genuinely better than downloading an app (instant 2-min task, URL sharing, locked-down school/work laptops).
   - **2. Massive Search Volume:** 100k+ monthly Google searches.
   - **3. ChatGPT-Proof Interactive UI:** Visual/file/PDF/image/audio/video/tactile UI a chat box cannot replace.
   - **4. Low Ad-Blocker Audience:** Consumers, students, creators, teachers, office workers (~15–25% ad-block) over dev-only (~60%).
   - **5. Near-$0 Marginal Cost per Free User:** 100% client-side free tier (Canvas, `pdf.js`, `pdf-lib`, WASM) + **Variable Cost & Gross Margin Table**.
6. **Pre-Mortem & Fastest Validation Test (*Shreyas Doshi*):** Top 3 reasons this fails in 60 days + fastest risk test.
7. **Top 5 `.com` Name Candidates + Trademark Check:** Ranked with 2-second subtitles, verified via `perl -e 'alarm 4; exec @ARGV' whois -h whois.verisign-grs.com <name>.com | grep -iE "No match|Domain Name:"`, plus Google/USPTO brand conflict check.

## Mandatory Step PDF & Drive Bootstrap (NEVER SKIP)
1. Save `BRIEF.md` inside `~/Desktop/repos/<project-name>/`.
2. Create the product's Google Drive folder + `Reels` review subfolder inside `My Drive > work > Products` (`1XqSbYB4wNSpYG8qIgADGK1xg0lgCQb5A`):
   - `gdrive mutate mkdir "<ProductName>" --parent 1XqSbYB4wNSpYG8qIgADGK1xg0lgCQb5A`
   - `gdrive mutate mkdir "Reels" --parent <PRODUCT_FOLDER_ID>`
3. Render & upload `01-Brief.pdf` AND initial `00-Executive-Summary.pdf` via `node ~/Desktop/repos/skills/scripts/export-step-pdf.mjs`, then save `{ "productName", "productFolderId", "reelsReviewFolderId", "execSummaryFileId" }` to `.studio/drive-manifest.json`.

## Automated Gate (Objective Pass/Fail)
- >=3 live competitor URLs + Verisign `.com` WHOIS + USPTO/Google trademark check + Variable Cost Table verified.
- `gdrive readonly ls <PRODUCT_FOLDER_ID>` confirms `00-Executive-Summary.pdf`, `01-Brief.pdf`, and `Reels/` exist in Google Drive.

## Dual-Critic Confidence Gate (Required: >=85% from BOTH Critics)
- **Critic A (Structured Rubric Auditor):** Verifies all 7 sections + real evidence + Drive PDF uploaded -> `Confidence: X%`.
- **Critic B (Freeform Devil's Advocate):** Attacks ruthlessly (*"Why wouldn't someone use ChatGPT or clone this in 10 minutes? Would anyone pay or bookmark this?"*) -> `Confidence: X%`.
- Append Dual-Critic Round 1 -> Final diff log to `BRIEF.md`, re-export `01-Brief.pdf`, and `gdrive mutate update` before exiting.

## Human Gate (REQUIRED — 60 sec)
Go / No-Go + pick 1 primary & 1 backup `.com` name.
