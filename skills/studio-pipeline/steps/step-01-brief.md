# Step 01: Idea, All-Browser Mid/High Traffic Thesis, Early SEO Cluster, Legal Pre-Gate & Brief

## Context to Load
- User's raw idea prompt (or `Step 00`'s winning opportunity) + `.studio/drive-manifest.json` (if already created in Step 00).

## Mandatory Sections (Expert Frameworks: *The Mom Test*, YC, *7 Powers*, *Shreyas Doshi*, *Ahrefs*)
1. **The Idea & Core Thesis ("Why THIS All-Browser Site?"):** Crisp 1-sentence pitch + thesis for why this 100%-browser utility or daily interactive/game site can become a category default.
2. **Proof of Real Pain or Habit Pull (*Rob Fitzpatrick's The Mom Test* — Zero Hypotheticals):** Concrete evidence millions of people *already* search for or play this daily (dated 2008 tools ranking `#1` with huge traffic, clunky incumbents, viral repeat-play loops, Reddit/X complaints).
3. **AI Tailwind & Structural Anti-Clone Moat (*YC + Hamilton Helmer's 7 Powers*):**
   - **AI Trajectory & Google AI Overview Immunity:** Prove why **Google AI Overviews and ChatGPT cannot answer this query inline without a click** (hard-banning simple text converters, unit calculators, and basic code formatters in favor of live visual/file/WASM manipulation or daily bookmark/habit games).
   - **Anti-Clone Moat:** Commit to `>=1` structural moat (*Default `.com` + Hub-and-Spoke SEO + Reels Brand*, *Workflow/Preset Switching Costs*, *Daily Habit / Streak / Share-Grid Loop*, or *100% Free + 100% Local Zero-Upload Speed Moat*).
4. **Competitor Teardown (`>=3` Live Rivals) & Competition Winability Score (1–10):** Live URLs, estimated monthly traffic (single-tool vs. multi-tool suite clearly separated), **how good each incumbent actually is** (DR/authority wall, UX craft, speed, paywall/watermark/upload friction), realistic **odds & timeline to crack Top 3** on head terms vs. long-tail spokes, and exact product wedge.
5. **Ad-Traffic-Only Browser Utility Filter (ZERO Subscriptions · `>=$25k/yr` Top-3 Floor × Winable Competition, Uncapped Upside — 5 Hard Checks):**
   - **1. Web-Native Advantage ("Why Browser Beats Download")** · **2. `>=$25k/yr` (`~$2,100/mo`) Top-3 Niche Ceiling × Winable Competition (`>=150k–250k+` monthly visits / `>=210k–350k+` PVs/mo at `$6–$10` header-bidding RPM, or Hub subfolder fit for `30k–150k` visits/mo — never conflating multi-tool suite traffic with a single tool, and proving `#1–#5` are beatable)** · **3. ChatGPT/AI-Overview-Proof Interactive UI** · **4. Low Ad-Block Audience (~15–25%) & `>=30s–3m` Active Screen Dwell (realistic `1.2–2.0` SPA PVs/visit)** · **5. `$0` Client-Side Marginal Cost on Static Cloudflare Pages + Zero `COOP/COEP` Ad Breakage + Zero `Pro`/Paywall Gates**.
6. **Early SEO Keyword Cluster & Repeat-Traffic Engine (Phase-1 SEO Foundation — Do NOT Defer to Step 10!):**
   - Lock the **Exact Primary Search Query** (for `<title>`, `<h1>`, TopBar subtitle) PLUS **5–15 Long-Tail Sub-Intent Queries** (e.g., `/deuteranopia-simulator/`, `/strip-pdf-metadata/`) so Steps 02 & 03A architect the right features and pre-rendered static HTML routes from Day 1.
   - **No Guessed Keywords & Mechanical Hotness Gate (`$0/mo`):** Run `node ~/repos/skills/scripts/seo-demand-audit.mjs --queries="<primary,sub1,sub2,...>" --competitors="<rival1>,<rival2>" --standalone` (omit `--standalone` only for Hub subfolders) to mechanically confirm **`STANDALONE_READY`** (`>=1` `HOT_HEAD` keyword `>=2,000` Bing 90d exact AND `>=4,000` combined Bing 90d exact) plus Google Autocomplete and competitor sitemap gaps before locking the spoke list.
7. **Early Legal, Regulatory, AdSense-Eligibility & Trademark Pre-Gate (Kill Blockers Before Coding!):**
   - **Regulatory & Policy Screen:** Verify ZERO DMCA/ToS-violating scraping/ripping, ZERO COPPA under-13 data collection, ZERO regulated YMYL medical/legal/financial-advice liability (or specify required non-diagnostic disclaimer framing upfront), and **100% compliance with Google AdSense / Header-Bidding Ad Network Acceptable Use Policies**.
   - **Top 5 Standalone `.com` Name Candidates + Clear Self-Explanatory Naming Rule + Automated Multi-TLD Availability Gate:**
     - **Founder Naming Preference (Clear & Self-Explanatory First):** Every name MUST make it immediately obvious what the website does in 1 second to a cold visitor or Google searcher (e.g., `CrispWebTools` / `crispwebtools.com`, `SafeZoneCrop` / `safezonecrop.com`, `CleanPage PDF` / `cleanpagepdf.com`, `TimezoneBar` / `timezonebar.com`) — **ban** vague, clever, or misleading names. Never repeat the same verb/modifier across unrelated portfolio products.
     - **1:1 Brand = Domain = App Slug Lock:** Whatever `.com` domain passes MUST be the **exact** canonical brand name across app UI, `<title>`/SEO metadata, `apps/<slug>/`, Cloudflare Pages project (`<slug>.pages.dev`), Google Drive folder, `product-registry.json`, and Reels voiceovers — zero split branding.
     - **Required Automated Multi-TLD Gate (Before Any Scaffold!):** Run `node ~/repos/skills/scripts/check-brand-availability.mjs <cand1> <cand2> <cand3> --strict-all-tlds` — verifies exact `.com` availability (`HTTP 404` at Verisign RDAP), checks `.net`, `.org`, `.co`, `.dev`, `.app`, and `.io` for active brand/competitor collisions (required), checks local portfolio collisions, and outputs an optional `@<slug>` Instagram handle (Instagram is optional; domain clearance is required). Also run a quick USPTO Class 9/42 + Google check to confirm zero active software trademark conflicts.
8. **60-Day Pre-Mortem (*Shreyas Doshi*):** Top 3 failure modes + fastest falsifiable risk test.

## Mandatory Drive Bootstrap, Step PDF & `QA/Step-01-Brief/Turn-N` Bot Reports
1. Save `BRIEF.md` inside `~/repos/web-apps/apps/<slug>/`.
2. If `.studio/drive-manifest.json` does not exist yet, create the product folder + `Reels/` + `QA/` inside `My Drive > work > Products` (`1XqSbYB4wNSpYG8qIgADGK1xg0lgCQb5A`) and save `{ "productName", "productFolderId", "reelsReviewFolderId", "qaFolderId", "execSummaryFileId" }` to `.studio/drive-manifest.json`:
   ```bash
   node ~/repos/skills/scripts/upload-drive-safe.mjs mkdir "<ProductName>" 1XqSbYB4wNSpYG8qIgADGK1xg0lgCQb5A
   node ~/repos/skills/scripts/upload-drive-safe.mjs mkdir "Reels" <productFolderId>
   node ~/repos/skills/scripts/upload-drive-safe.mjs mkdir "QA" <productFolderId>
   ```
3. Create `Step-01-Brief` inside `<qaFolderId>`. On **every critic turn (`Turn 1..3`)**, render and upload verbatim `Turn-<N>-Critic-A-Rubric.pdf` and `Turn-<N>-Critic-B-Freeform.pdf` into `QA/Step-01-Brief/`.
4. Render and upload `01-Brief.pdf` + milestone `00-Executive-Summary.pdf` via `export-step-pdf.mjs` into `<productFolderId>`.

## Automated Gate (Objective Pass/Fail)
- `>=3` live competitor URLs with **Competition Quality & Winability Score (incumbent DR, UX craft, friction, Top-3 odds)**, 100% browser-only confirmation (zero `COOP/COEP` ad-iframe conflict), realistic Ad-Only Revenue Projection Table (conservative `$2–$4` early AdSense vs. `$6–$10` Mediavine/Raptive header-bidding RPM showing clear path to **`>=$25k/yr` at top-3 niche rank** + uncapped upside, with realistic `1.2–2.0` SPA PVs/visit), Keyword Cluster (`1` primary + `5–15` sub-intents) + Repeat-Traffic Engine, Verisign `.com` RDAP multi-TLD receipts, USPTO/Google trademark pass, and Ad-Network/Legal eligibility table present.
- `node ~/repos/skills/scripts/upload-drive-safe.mjs ls <productFolderId>` confirms `00-Executive-Summary.pdf`, `01-Brief.pdf`, `Reels/`, and `QA/`; `ls <stepQaFolderId>` confirms all `Turn-N-Critic-*.pdf` bot reports exist.

## Blind Adversarial Dual-Critic Gate (NEVER Reveal Target Threshold!) (Required: >=85% from BOTH Critics)
- **Critic A (Rubric, All-Browser Feasibility, Competition, Legal & SEO Cluster Auditor):** Grades all 8 sections, 100% client-side architecture (including zero `COOP/COEP` ad breakage), **Competition Quality & Winability** (incumbent DR wall + UX craft + Top-3 odds), honest top-3 `>=$25k/yr` ad-only math (no suite-traffic conflation, realistic early AdSense vs. header-bidding RPM), trademark/ad-network clearance, and keyword cluster -> uploads `Turn-<N>-Critic-A-Rubric.pdf` (`Confidence: X%`).
- **Critic B (Freeform Ad-Traffic Portfolio Devil's Advocate — `$25k/yr` Floor × Winable Competition, Uncapped Upside):** Attacks ruthlessly (*"How good is the competition—can a DR0 site realistically crack Top 3 against these incumbents, or are `#1–#3` already fast, free DR 85+ giants? If it hits top 2–3 on pure display ads with zero subscriptions, can it realistically make `>=$25k/yr` (`~$2.1k/mo`)? Is suite traffic inflated? Does it secretly need a backend? Should this be a standalone `.com` or a `crispwebtools.com` Hub subfolder?"*) -> uploads `Turn-<N>-Critic-B-Freeform.pdf` (`Confidence: X%`).
- Loop up to 3 turns until **both `>=85%`**, then update `01-Brief.pdf` + `00-Executive-Summary.pdf`.

## Human Gate (REQUIRED — 60 sec)
Go / No-Go + confirm **Hub Subfolder (`<hub>.com/<tool-slug>/`)** vs. **New Hub / Standalone `.com`** name.
