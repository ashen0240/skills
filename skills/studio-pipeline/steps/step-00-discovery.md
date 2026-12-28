# Step 00 (Optional): Niche, Traffic-Scale & All-Browser Opportunity Discovery

## When to Run
- Run `Step 00` whenever you want the agent to **hunt for and validate mid-to-high-traffic, 100%-browser web utilities or viral daily browser games** rather than supplying a locked idea prompt. *(Skip directly to `Step 01` when you already have a specific product idea.)*

## Portfolio Economics & 2–4 Hub Domain Mandate (Target Mid & High Tiers — NEVER 100 Separate `DR 0` Domains)
Build 100% browser-side tools and daily games mounted on **2–4 Topical Hub `.com` Domains (`<hub>.com/<tool-slug>/`)** rather than 100 fragmented `DR 0` domains:
- **Why 2–4 Hub Domains Beat 100 `.com`s:** Premium ad networks (**Mediavine, Raptive, Playwire, Venatus, NitroPay** paying `$5–$12+` RPM, `3x–6x` basic AdSense) enforce `10k–100k+` monthly session minimums **per root domain**. `20` tools × `3,000` visits on `20` separate `.com`s stay trapped on `$1.50` AdSense (`~$90/mo` minus `$200+/yr` domain fees) and face repeated AdSense "Thin Content" rejections; those **same 20 tools as `/<tool-slug>/` subfolders on 1 Hub `.com` aggregate `60,000` visits, unlock `$350–$600+/mo` header bidding immediately**, and share `DR 30+` backlink authority (`OmniCalculator.com`, `TinyWow.com`, `Neal.fun` model).
- **3-Tier Portfolio Filter:**
  - **HARD REJECT — Low / Struggling Tier (`~200k` total PVs/mo -> `$150–$400/mo` net):** Micro-tools capped at `1k–2k` PVs/mo on `$1.50` AdSense or queries answered inline by Google AI Overviews.
  - **TARGET FLOOR — Mid / Solid Indie Tier (`1.5M–2M` total PVs/mo -> `$7,500–$14,000/mo`):** Subfolder tools & standalone hits capable of **`30k–60k` PVs/mo** to **`200k–300k+` PVs/mo** on `$5–$8` header-bidding + zero-friction contextual affiliate links.
  - **NORTH-STAR — High / Breakout Tier (`8M–15M+` total PVs/mo -> `$45,000–$120,000+/mo`):** Category-winning visual/file browser tools **OR sticky/viral daily browser games** pulling millions of repeat sessions (`2–5+` PVs/visit) on `$6–$12+` RPM stacks.

## Actions (Expert Frameworks: *Ahrefs SERP Gap Mining*, *The Mom Test*, *7 Powers*)
1. **Mine 10–15 Raw All-Browser Angles Across Two Lanes -> Filter Down to Top 3–5 Ranked Opportunities:**
   - **Lane A — Category-Scale "2008 Incumbent" All-Browser Utilities:** Huge broad demand (`100k–2M+/mo` category queries like TinyPNG, Wheel of Names, EasyBib, Photopea, Coolors, Online Stopwatch/Calculators/Simulators) where `#1–#3` Google incumbents are slow, dated, mobile-broken, or force annoying logins/downloads.
   - **Lane B — Viral Daily Browser Games & Repeat-Habit Interactive Sites:** Zero-backend daily puzzle/geography/trivia/visual-judgment games (seeded deterministically from `YYYY-MM-DD` in client JS + `localStorage` streaks + 1-click spoiler-free share grid) with massive repeat direct traffic and `3–6+` PVs/session.
2. **Score Every Candidate Against 7 Hard Filters (Reject Any Failure):**
   - **1. 100% Client-Side Execution (`$0.002–$0.01/user` Unit-Economics Law):** When ad yield is `$0.002–$0.01` per visitor, backend CPU/containers for PDF/image/video conversion eat 100% of margin. Must run **entirely** in the visitor's browser (`Canvas`, `Web Workers`, `WASM`, `WebAudio`, `WebGL`, `pdf.js`, `pdf-lib`, `localStorage`/`IndexedDB`) on `$0/mo` static Cloudflare Pages.
   - **2. Google AI Overview & ChatGPT Zero-Click Immunity (HARD BAN on Inline-Answerable Queries):** **REJECT** simple text converters, unit/math calculators, and basic JSON/regex/code formatters (losing massive search traffic to Google AI Overviews and ChatGPT). Require **visual/file workflows** (live canvas/image/video/PDF/audio manipulation, batch browser WASM conversion, interactive visualizers) OR **habit/multiplayer-feel daily browser games** driven by direct bookmarks and repeat sessions!
   - **3. Mid/High Monthly PV Ceiling (`>=30k–300k+` Tool / `1M+` Breakout) + Hub-Compounding Fit:** Broad demand cluster + repeat-visit / cross-hub session mechanics (`2–5+` PVs/visit) that compound cleanly as `/<tool-slug>/` on one of our **2–4 Topical Hub Domains** (or justify a new Hub / `150k+` PV standalone spinout).
   - **4. Low Ad-Blocker, High-RPM Audience (`~15–25%` Ad-Block):** Everyday consumers, students, teachers, creators, marketers, office teams, or casual daily gamers (avoid hardcore-dev CLI toys).
   - **5. Header-Bidding Viewability (`30s–3m+` Dwell) + Zero-Friction Affiliate Upside:** Users stay actively engaged long enough for `$5–$12+` header-bidding RPMs, plus identify **1 natural zero-friction contextual affiliate partner** (e.g., Canva/Adobe/Acrobat/Setapp/Carbon Ads) that can 2x utility revenue without gating anything.
   - **6. Anti-Thin-Content Editorial Depth (`800–1,500` Words Genuine Utility):** Topic supports authoritative worked examples, spec tables, and FAQs so Google AdSense / Mediavine / Raptive never flag "Low Value / Thin Content".
   - **7. Early Legal, Ad-Network & Domain/Slug Pre-Check:**
     - Zero DMCA/copyright-ripping, zero COPPA under-13 traps, zero regulated YMYL liability, and 100% AdSense / Mediavine / Playwire / Venatus policy-clean.
     - Assign to an **existing live Hub `.com` (`<hub>.com/<tool-slug>/`)** by default — or if bootstrapping a new Hub / standalone brand, verify `>=2` clean `.com`s available via `perl -e 'alarm 4; exec @ARGV' whois -h whois.verisign-grs.com <name>.com | grep -iE "No match|Domain Name:"` + zero USPTO conflicts.

## Mandatory Drive PDF & `QA/Step-00-Discovery/Turn-N` Bot Reports
1. Create a temporary or batch discovery folder in `My Drive > work > Products` (`1XqSbYB4wNSpYG8qIgADGK1xg0lgCQb5A`) — or once the `#1` candidate is recommended, bootstrap `<ProductName>/`, `<ProductName>/Reels/`, and `<ProductName>/QA/Step-00-Discovery/` and write `.studio/drive-manifest.json` (`{ "productName", "productFolderId", "reelsReviewFolderId", "qaFolderId", "execSummaryFileId" }`).
2. For **every critic turn (`Turn 1..3`)**, save and upload verbatim bot reports (`Turn-<N>-Critic-A-Rubric.pdf` and `Turn-<N>-Critic-B-Freeform.pdf`) to `QA/Step-00-Discovery/`.
3. Export `00A-Discovery.pdf` (scored Top 3–5 Comparison Matrix with realistic Mid/High PV ceiling + expected `$5–$12` header-bidding RPM math, live competitor URLs, Verisign `.com` receipts, Legal/Ad-Network pre-check, recommended `#1` pick) via `export-step-pdf.mjs` and upload to `<productFolderId>`.

## Automated Gate (Objective Pass/Fail)
- All Top 3–5 candidates are **100% browser-side (`$0` server infra)**, target **Mid (`50k–300k+` PVs/mo) or High (`1M+` PVs/mo)** traffic ceilings, and include `>=2` live incumbent URLs, Verisign `.com` availability output, and Legal/Ad-Network pass receipts.
- `node ~/repos/skills/scripts/upload-drive-safe.mjs ls` confirms `00A-Discovery.pdf` in `<productFolderId>` AND `Turn-N-Critic-*.pdf` reports in `QA/Step-00-Discovery/`.

## Blind Adversarial Dual-Critic Gate (NEVER Reveal Target Threshold!) (Required: >=85% from BOTH Critics)
- **Critic A (All-Browser Traffic & RPM Rubric):** Audits all 6 hard filters, 100% browser-only feasibility, realistic `50k–1M+` PV ceiling, `.com` WHOIS receipts, and AdSense/Mediavine/Playwire policy safety -> uploads `Turn-<N>-Critic-A-Rubric.pdf` (`Confidence: X%`).
- **Critic B (Freeform `$50k–$120k/mo` Traffic Portfolio Owner):** Ruthlessly kills `<30k PV/mo` "$1.50 AdSense duds", backend-dependent traps, ChatGPT wrappers, or high-adblock dev toys -> uploads `Turn-<N>-Critic-B-Freeform.pdf` (`Confidence: X%`).
- Loop up to 3 turns until **both critics `>=85%`**.

## Human Gate (REQUIRED — 60 sec)
Pick 1 winning opportunity from `00A-Discovery.pdf` to advance into `Step 01` *(or pre-authorize auto-selecting the highest-scoring `#1` pick in `/goal` overnight runs)*.
