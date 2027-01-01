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
5. **Core Business Model Filter (`Studio Core Business Model` — `≥$30/day` Easy Floor · 100% Free Launch, Ads-First · Post-Traction Step 15 Scale — 5 Hard Checks):**
   - **1. Web-Native, Interactive Advantage & Session Dwell** (live UI beats a 2-sentence AI summary or native SERP widget; `≥30–45s` active dwell required for ad-monetized sites to trigger header-bid ad refresh) · **2. Track-Aligned Demand & Profit × Competition Math** (Track A `≤6h` Zero-Day catalyst + `≥90d` repeatability, OR Track B Evergreen `(Cluster Vol × 10% Top-3 CTR [20% #1 no-AIO] ÷ 30) × $/Visit` with `≥40%` Tier-1 US/UK/CA/AU share or `5×` non-Tier-1 discount clearing **`≥$30/day`** Easy, **`≥$100/day`** Medium `DR 30–55`, **`≥$300/day`** Hard `DR 60+`) · **3. Monetization Path** (**Always 100% Free & Client-Side at Launch** — zero paywalls, zero Stripe wiring, zero backends until real usage proves demand; post-traction `Step 15` activates **Display Ads** first, with an optional stateless `$9–$49` Stripe Pass only if high WTP is proven) · **4. Unattended-QA Technical Scope** (pure math, W3C API, or mature `≥1k★`/`≥50k` npm dl/wk library + synthetic-fixture programmatic oracle proving `20/20` outputs with `0` human eyes) · **5. `$0/mo` Client-Side Infra & Zero `COOP/COEP` Ad Breakage**.
6. **Early SEO Keyword Cluster & Repeat-Traffic Engine (Phase-1 SEO Foundation — Do NOT Defer to Step 10!):**
   - Lock the **Exact Primary Search Query** (for `<title>`, `<h1>`, TopBar subtitle) PLUS **3–15 Long-Tail Sub-Intent Queries** so Steps 02 & 03A architect the right features and pre-rendered static HTML routes from Day 1.
   - **No Guessed Keywords (Track B Evergreen):** Run `node ~/repos/skills/scripts/seo-demand-audit.mjs --queries="<primary,sub1,sub2,...>" --competitors="<rival1>,<rival2>"` to verify Bing impressions, Google Autocomplete, and competitor sitemap gaps before locking the spoke list. *(Track A `≤6h` Zero-Day skips historical volume and cites its live Catalyst + Autocomplete receipt.)*
7. **Early Legal, Regulatory, AdSense/Stripe Policy & Trademark Pre-Gate (Kill Blockers Before Coding!):**
   - **Regulatory & Policy Screen:** Verify ZERO DMCA/ToS-violating scraping/ripping, ZERO COPPA under-13 data collection, ZERO regulated YMYL medical/legal/financial-advice liability (or specify required non-diagnostic disclaimer framing upfront), and **100% compliance with Google AdSense / Header-Bidding & Stripe Acceptable Use Policies**.
   - **Top 5 Standalone `.com` Name Candidates + Clear Self-Explanatory Naming Rule + Automated Multi-TLD Availability Gate:**
     - **Founder Naming Preference (Keyword-Steered, Clear & Self-Explanatory First):** Steer every candidate `.com` toward the **primary non-trademarked search keyword(s)** so a cold visitor or Google searcher instantly recognizes what the tool does AND the domain reinforces SERP click-through and topical relevance. **Two hard guardrails:** (a) **NEVER** include third-party trademarks (`roblox`, `tiktok`, `instagram`, `youtube`, `adobe`, `openai`, etc.) in the domain (zero UDRP risk), and (b) keep it short (`<= 14–16` chars, `2` simple words, zero hyphens/numbers, natural human flow).
     - **1:1 Brand = Domain = App Slug Lock:** Whatever `.com` domain passes MUST be the **exact** canonical brand name across app UI, `<title>`/SEO metadata, `apps/<slug>/`, Cloudflare Pages project (`<slug>.pages.dev`), Google Drive folder, `product-registry.json`, and Reels voiceovers — zero split branding.
     - **Required Automated Multi-TLD Gate (Before Any Scaffold!):** Run `node ~/repos/skills/scripts/check-brand-availability.mjs <cand1> <cand2> <cand3> --strict-all-tlds` — verifies exact `.com` availability (`HTTP 404` at Verisign RDAP), checks `.net`, `.org`, `.co`, `.dev`, `.app`, and `.io` for active brand/competitor collisions, and checks local portfolio collisions. Also run a quick USPTO Class 9/42 + Google check to confirm zero active software trademark conflicts.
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
- Live Top-5 SERP proof + Competition Tier (`Easy / Medium / Hard`), `100%` browser-only + **Unattended-QA Synthetic-Fixture Oracle** spec (zero `COOP/COEP` ad conflict), realistic `Views × $/Visitor` Revenue Table (`$0.0023` AdSense, `$0.015–$0.025` header-bid, plus optional post-traction `Step 15` Stripe pass upside if proven WTP) clearing the tier's `≥$30/$100/$300/day` floor, Keyword Cluster (`1` primary + `3–15` sub-intents), Verisign `.com` RDAP multi-TLD receipts, USPTO/Google trademark pass, and Legal/Ad-Network/Stripe eligibility table present.
- `node ~/repos/skills/scripts/upload-drive-safe.mjs ls <productFolderId>` confirms `00-Executive-Summary.pdf`, `01-Brief.pdf`, `Reels/`, and `QA/`; `ls <stepQaFolderId>` confirms all `Turn-N-Critic-*.pdf` bot reports exist.

## Blind Adversarial Dual-Critic Gate (NEVER Reveal Target Threshold!) (Required: >=85% from BOTH Critics)
- **Critic A (Rubric, Unattended-QA Scope, Competition, Legal & SEO Cluster Auditor):** Grades all 8 sections, `100%` client-side architecture (zero `COOP/COEP` ad breakage), **synthetic-fixture QA oracle completeness**, Competition Tier & SERP openness, honest `Views × $/Visitor` math (no suite-traffic conflation), trademark/ad-network/Stripe clearance, and keyword cluster -> uploads `Turn-<N>-Critic-A-Rubric.pdf` (`Confidence: X%`).
- **Critic B (Freeform Studio Portfolio Devil's Advocate — `≥$30/day` Tiered Floor & Zero Manual QA):** Attacks ruthlessly (*"Can a brand-new `.com` actually crack Top 3 here, or are `≥2` free DR 60+ giants already entrenched? Does `Views × $/Visitor` honestly clear the tier's `$30/$100/$300/day` floor? Will an automated QA bot really catch every real-world bug without human eyes?"*) -> uploads `Turn-<N>-Critic-B-Freeform.pdf` (`Confidence: X%`).
- Loop up to 3 turns until **both `>=85%`**, then update `01-Brief.pdf` + `00-Executive-Summary.pdf`.

## Human Gate (REQUIRED — 60 sec)
Go / No-Go + confirm standalone `.com` name (initial launch is always **100% free & client-side**; confirm post-traction `Step 15` monetization target: `Display Ads` or `Ads + Optional Stripe Pass`).
