# Step 00 (Optional): Niche, Traffic-Scale & All-Browser Opportunity Discovery

## When to Run
- Run `Step 00` whenever you want the agent to **hunt for and validate mid-to-high-traffic, 100%-browser web utilities or viral daily browser games** rather than supplying a locked idea prompt. *(Skip directly to `Step 01` when you already have a specific product idea.)*

## Portfolio Economics & 2–4 Hub Domain Mandate (Target Mid & High Tiers — NEVER 100 Separate `DR 0` Domains)
Build 100% browser-side tools and daily games mounted on **2–4 Topical Hub `.com` Domains (`<hub>.com/<tool-slug>/`)** rather than 100 fragmented `DR 0` domains:
- **Why 2–4 Hub Domains Beat 100 `.com`s:** Premium ad networks (**Mediavine, Raptive, Playwire, Venatus, NitroPay** paying `$5–$12+` RPM, `3x–6x` basic AdSense) enforce `10k–100k+` monthly session minimums **per root domain**. `20` tools × `3,000` visits on `20` separate `.com`s stay trapped on `$1.50` AdSense (`~$90/mo` minus `$200+/yr` domain fees) and face repeated AdSense "Thin Content" rejections; those **same 20 tools as `/<tool-slug>/` subfolders on 1 Hub `.com` aggregate `60,000` visits, unlock `$350–$600+/mo` header bidding immediately**, and share `DR 30+` backlink authority (`OmniCalculator.com`, `TinyWow.com`, `Neal.fun` model).
- **3-Tier Portfolio Filter (Ad-Traffic Only — ZERO Subscriptions · `>=$25k/yr` Standalone Floor, Uncapped Upside):**
  - **HARD REJECT — Sub-Scale Dud (`<$15k–$25k/yr` even at `#1–#3`):** Micro-tools whose top-3 niche ceiling is `<100k` visits/mo (`<150k` PVs/mo), queries answered inline by Google AI Overviews, or tools that secretly require paid server compute.
  - **TARGET FLOOR — `$25k+/yr` Standalone / Hub-Spoke Tier (`>=150k–250k+` visits/mo · `>=210k–350k+` PVs/mo -> `$2,100–$3,500+/mo` = `$25k–$42k+/yr`):** Standalone `.com` sites capable of hitting **`>=$25,000/year`** on pure display ads (`$6–$10` Mediavine/Raptive/NitroPay header-bidding RPM once `>=50k` sessions/mo; `$2–$4` early AdSense) if they reach the top 2–3 in their niche. Smaller `30k–150k` visit/mo tools mount as `/<tool-slug>/` subfolders on a Hub `.com` (`crispwebtools.com`) to pool DR & sessions.
  - **NORTH-STAR — Breakout Tier (`1M–15M+` PVs/mo -> `$8,000–$120,000+/mo` = `$100k–$1.4M+/yr`):** Category-winning visual/file browser tools **OR sticky/viral daily browser games** pulling huge repeat sessions (`2–5+` PVs/visit) — the more traffic & revenue upside, the better.

## Actions (Expert Frameworks: *Ahrefs SERP Gap Mining*, *The Mom Test*, *7 Powers*)
1. **Mine 10–15 Raw All-Browser Angles Across Two Lanes -> Filter Down to Top 3–5 Ranked Opportunities:**
   - **Lane A — Category-Scale "2008 Incumbent" All-Browser Utilities:** Proven demand (`>=150k–2M+/mo` category queries like TinyPNG, Wheel of Names, EasyBib, Photopea, Coolors, Online Stopwatch/Simulators) where `#1–#3` Google incumbents are slow, dated, watermark-gated, mobile-broken, or force annoying logins/uploads.
   - **Lane B — Viral Daily Browser Games & Repeat-Habit Interactive Sites:** Zero-backend daily puzzle/geography/trivia/visual-judgment games (seeded deterministically from `YYYY-MM-DD` in client JS + `localStorage` streaks + 1-click spoiler-free share grid) with massive repeat direct traffic and `3–6+` PVs/session.
2. **Score Every Candidate Against 7 Hard Filters (Reject Any Failure):**
   - **1. 100% Client-Side Execution & Zero `COOP/COEP` Ad Breakage (`$0.002–$0.01/user` Unit-Economics Law):** When ad yield is `$0.002–$0.01` per visitor, backend CPU/containers eat 100% of margin. Must run **entirely** in the visitor's browser (`Canvas`, `Web Workers`, single-threaded `WASM` without `SharedArrayBuffer`/`COOP-COEP` headers that break AdSense/header bidding, `WebAudio`, `WebGL`, `pdf.js`, `pdf-lib`, `localStorage`/`IndexedDB`) on `$0/mo` static Cloudflare Pages.
   - **2. Google AI Overview & ChatGPT Zero-Click Immunity (HARD BAN on Inline-Answerable Queries):** **REJECT** simple text converters, unit/math calculators, and basic JSON/regex/code formatters (losing massive search traffic to Google AI Overviews and ChatGPT). Require **visual/file workflows** (live canvas/image/video/PDF/audio manipulation, batch browser WASM conversion, interactive visualizers) OR **habit/multiplayer-feel daily browser games** driven by direct bookmarks and repeat sessions!
   - **3. `>=$25k/yr` Top-3 Niche Ceiling (`>=150k–250k+` Visits/Mo Standalone · `30k–150k` Hub Subfolder) — No Suite-Traffic Inflation:** Prove with real incumbent data (never conflating a 20-tool suite's sitewide traffic with a single tool's traffic) that top-3 rank hits `>=$25k/yr` (`~$2,100/mo`) on pure display ads, with uncapped upside if larger.
   - **4. Low Ad-Blocker, High-RPM Audience (`~15–25%` Ad-Block):** Everyday consumers, students, teachers, creators, marketers, office teams, or casual daily gamers (avoid hardcore-dev CLI toys).
   - **5. Header-Bidding Viewability (`30s–3m+` Dwell) + Realistic SPA PVs (`1.2–2.0+`):** Users stay actively engaged long enough for `$5–$10+` header-bidding RPMs once past `50k` sessions/mo (model early AdSense conservatively at `$2–$4` RPM).
   - **6. Anti-Thin-Content Editorial Depth (`800–1,500` Words Genuine Utility):** Topic supports authoritative worked examples, spec tables, and FAQs so Google AdSense / Mediavine / Raptive never flag "Low Value / Thin Content".
   - **7. Early Legal, Ad-Network & Domain/Slug Pre-Check:**
     - Zero DMCA/copyright-ripping, zero COPPA under-13 traps, zero regulated YMYL liability, and 100% AdSense / Mediavine / Playwire / Venatus policy-clean.
     - Assign to an **existing live Hub `.com` (`<hub>.com/<tool-slug>/`)** when top-3 ceiling is `30k–150k` visits/mo — or if bootstrapping a new Hub / standalone brand (`>=150k+` visits/mo top-3 ceiling), verify `>=2` clean `.com`s via `node ~/repos/skills/scripts/check-brand-availability.mjs <cands...> --strict-all-tlds` + zero USPTO conflicts.

## Mandatory Drive PDF & `QA/Step-00-Discovery/Turn-N` Bot Reports
1. Create a temporary or batch discovery folder in `My Drive > work > Products` (`1XqSbYB4wNSpYG8qIgADGK1xg0lgCQb5A`) — or once the `#1` candidate is recommended, bootstrap `<ProductName>/`, `<ProductName>/Reels/`, and `<ProductName>/QA/Step-00-Discovery/` and write `.studio/drive-manifest.json` (`{ "productName", "productFolderId", "reelsReviewFolderId", "qaFolderId", "execSummaryFileId" }`).
2. For **every critic turn (`Turn 1..3`)**, save and upload verbatim bot reports (`Turn-<N>-Critic-A-Rubric.pdf` and `Turn-<N>-Critic-B-Freeform.pdf`) to `QA/Step-00-Discovery/`.
3. Export `00A-Discovery.pdf` (scored Top 3–5 Comparison Matrix with realistic top-3 monthly visits/PVs + conservative `$2–$4` early AdSense vs. `$6–$10` header-bidding RPM math proving `>=$25k/yr` floor & upside, live competitor URLs, Verisign `.com` receipts, Legal/Ad-Network pre-check, recommended `#1` pick) via `export-step-pdf.mjs` and upload to `<productFolderId>`.

## Automated Gate (Objective Pass/Fail)
- All Top 3–5 candidates are **100% browser-side (`$0` server infra, zero `COOP/COEP` ad breakage)**, clear the **`>=$25k/yr` ad-only top-3 bar (`>=150k–250k+` visits/mo standalone, or `30k–150k` Hub subfolder)** without conflating multi-tool suite traffic, and include `>=2` live incumbent URLs, Verisign `.com` availability output, and Legal/Ad-Network pass receipts.
- `node ~/repos/skills/scripts/upload-drive-safe.mjs ls` confirms `00A-Discovery.pdf` in `<productFolderId>` AND `Turn-N-Critic-*.pdf` reports in `QA/Step-00-Discovery/`.

## Blind Adversarial Dual-Critic Gate (NEVER Reveal Target Threshold!) (Required: >=85% from BOTH Critics)
- **Critic A (All-Browser Traffic & RPM Rubric):** Audits all 7 hard filters, 100% browser-only feasibility (including zero `COOP/COEP` ad conflict), honest top-3 `>=$25k/yr` ad-only math (early `$2–$4` AdSense vs. `$6–$10` header-bidding RPM, realistic `1.2–2.0` SPA PVs/visit), `.com` RDAP receipts, and AdSense/Mediavine/Playwire policy safety -> uploads `Turn-<N>-Critic-A-Rubric.pdf` (`Confidence: X%`).
- **Critic B (Freeform Ad-Traffic Portfolio Owner — `$25k/yr` Floor, Uncapped Upside):** Ruthlessly kills `<$25k/yr` top-3 standalone duds (unless cleanly routed to a Hub subfolder), inflated multi-tool suite TAM claims, backend-dependent traps, ChatGPT wrappers, or high-adblock dev toys — while rewarding realistic `$25k–$500k+/yr` pure-ad winners -> uploads `Turn-<N>-Critic-B-Freeform.pdf` (`Confidence: X%`).
- Loop up to 3 turns until **both critics `>=85%`**.

## Human Gate (REQUIRED — 60 sec)
Pick 1 winning opportunity from `00A-Discovery.pdf` to advance into `Step 01` *(or pre-authorize auto-selecting the highest-scoring `#1` pick in `/goal` overnight runs)*.
