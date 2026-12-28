# Step 01: Idea, Early SEO Cluster, Legal/Trademark Pre-Gate & Competitor Brief

## Context to Load
- User's raw idea prompt (or `Step 00`'s winning opportunity) + `.studio/drive-manifest.json` (if already created in Step 00).

## Mandatory Sections (Expert Frameworks: *The Mom Test*, YC, *7 Powers*, *Shreyas Doshi*, *Ahrefs*)
1. **The Idea & Core Thesis ("Why THIS Idea?"):** Crisp 1-sentence pitch + thesis for why this utility deserves to exist.
2. **Proof of Real Pain (*Rob Fitzpatrick's The Mom Test* — Zero Hypotheticals):** Concrete evidence people *already* pay money or suffer ugly workarounds today (dated 2008 tools ranking `#1`, paid incumbents, Reddit/X complaints, tedious manual steps).
3. **AI Tailwind & Structural Anti-Clone Moat (*YC + Hamilton Helmer's 7 Powers*):**
   - **AI Trajectory:** Does this product get **more valuable** or **obsoleted** as AI gets 10x smarter/cheaper over 24 months?
   - **Anti-Clone Moat:** Commit to `>=1` structural moat (*Default `.com` + Hub-and-Spoke SEO + Reels Brand*, *Workflow/Preset Switching Costs*, *Compliance/Vertical Niche*, or *Instant Zero-Signup Speed Moat* — **never** market `"100% free forever"`, `"unlimited"`, or `"100% local / never uploaded"`, preserving full optionality to add cloud compute or paid usage limits later).
4. **Competitor Teardown (`>=3` Live Rivals):** Live URLs, UX weaknesses, pricing, traffic/acquisition surfaces, and exact wedge.
5. **Ad-Traffic-Only Browser Utility Filter (Separate `.com` + `$0` Marginal Cost — 5 Hard Checks):**
   - **1. Web-Native Advantage ("Why Browser Beats Download")** · **2. Mid (`1.5M–2M` PVs/mo) / High (`8M–15M+` PVs/mo) Search + Repeat Traffic Ceiling** · **3. ChatGPT-Proof Interactive UI** · **4. Low Ad-Block Audience (~15–25%)** · **5. `$0` Client-Side Marginal Cost on Static Cloudflare Pages + Zero `Pro`/Paywall Gates**.
6. **Early SEO Keyword Cluster (Phase-1 SEO Foundation — Do NOT Defer to Step 10!):**
   - Lock the **Exact Primary Search Query** (for `<title>`, `<h1>`, TopBar subtitle) PLUS **5–15 Long-Tail Sub-Intent Queries** (e.g., `/deuteranopia-simulator/`, `/strip-pdf-metadata/`) so Steps 2 & 3A architect the right features and pre-rendered static HTML routes from Day 1.
7. **Early Legal, Regulatory, AdSense-Eligibility & Trademark Pre-Gate (Kill Blockers Before Coding!):**
   - **Regulatory & Policy Screen:** Verify ZERO DMCA/ToS-violating scraping/ripping, ZERO COPPA under-13 data collection, ZERO regulated YMYL medical/legal/financial-advice liability (or specify required non-diagnostic disclaimer framing upfront), and **100% compliance with Google AdSense / Header-Bidding Ad Network Acceptable Use Policies**.
   - **Top 5 Standalone `.com` Name Candidates + USPTO / Brand Conflict Check:** Verify standalone `.com` availability via `perl -e 'alarm 4; exec @ARGV' whois -h whois.verisign-grs.com <name>.com | grep -iE "No match|Domain Name:"` AND search USPTO Class 9/42 + Google/App Store to guarantee zero active software trademark conflicts.
8. **60-Day Pre-Mortem (*Shreyas Doshi*):** Top 3 failure modes + fastest falsifiable risk test.

## Mandatory Drive Bootstrap, Step PDF & `QA/Step-01-Brief/Turn-N` Bot Reports
1. Save `BRIEF.md` inside `~/repos/<project-name>/`.
2. If `.studio/drive-manifest.json` does not exist yet, create the product folder + `Reels/` + `QA/` inside `My Drive > work > Products` (`1XqSbYB4wNSpYG8qIgADGK1xg0lgCQb5A`) and save `{ "productName", "productFolderId", "reelsReviewFolderId", "qaFolderId", "execSummaryFileId" }` to `.studio/drive-manifest.json`:
   ```bash
   node ~/repos/skills/scripts/upload-drive-safe.mjs mkdir "<ProductName>" 1XqSbYB4wNSpYG8qIgADGK1xg0lgCQb5A
   node ~/repos/skills/scripts/upload-drive-safe.mjs mkdir "Reels" <productFolderId>
   node ~/repos/skills/scripts/upload-drive-safe.mjs mkdir "QA" <productFolderId>
   ```
3. Create `Step-01-Brief` inside `<qaFolderId>` (`node ~/repos/skills/scripts/upload-drive-safe.mjs mkdir "Step-01-Brief" <qaFolderId>`). On **every critic turn (`Turn 1..3`)**, render and upload verbatim `Turn-<N>-Critic-A-Rubric.pdf` and `Turn-<N>-Critic-B-Freeform.pdf` (with `Subagent conversationId`, timestamp, raw gaps, score) into `QA/Step-01-Brief/`.
4. Render and upload `01-Brief.pdf` + `00-Executive-Summary.pdf` via `export-step-pdf.mjs` into `<productFolderId>`.

## Automated Gate (Objective Pass/Fail)
- `>=3` live competitor URLs, Keyword Cluster (`1` primary + `5–15` sub-intents), Verisign `.com` WHOIS receipts, USPTO/Google trademark pass, AdSense/Legal eligibility table, and Variable Cost Table present.
- `node ~/repos/skills/scripts/upload-drive-safe.mjs ls <productFolderId>` confirms `00-Executive-Summary.pdf`, `01-Brief.pdf`, `Reels/`, and `QA/`; `node ~/repos/skills/scripts/upload-drive-safe.mjs ls <stepQaFolderId>` confirms all `Turn-N-Critic-*.pdf` bot reports exist.

## Blind Adversarial Dual-Critic Gate (NEVER Reveal Target Threshold!) (Required: >=85% from BOTH Critics)
- **Critic A (Rubric, Legal & SEO Cluster Auditor):** Grades all 8 sections, real pain receipts, trademark/AdSense clearance, and keyword cluster -> uploads `Turn-<N>-Critic-A-Rubric.pdf` (`Confidence: X%`).
- **Critic B (Freeform Devil's Advocate):** Attacks ruthlessly (*"Why wouldn't someone use ChatGPT? Will Google or AdSense hate this? Why would this reach $100k/yr?"*) -> uploads `Turn-<N>-Critic-B-Freeform.pdf` (`Confidence: X%`).
- Loop up to 3 turns until **both `>=85%`**, then update `01-Brief.pdf` + `00-Executive-Summary.pdf`.

## Human Gate (REQUIRED — 60 sec)
Go / No-Go + pick 1 primary & 1 backup `.com` name.
