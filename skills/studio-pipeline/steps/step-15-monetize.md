# Step 15: Ad-Traffic Monetization Activation & Scale (Header-Bidding Ads + CMP, 20 Reels & 100+ pSEO)

## When to Run
- Run `Step 15` **ONLY on winning standalone `.com` products** approved for **Double Down** in `Step 14` (typically at `10k–30k+` monthly sessions) to scale proven free search + repeat traffic into high-margin ad-traffic revenue.

## Actions
1. **Display Ad Rollout + Google Certified CMP (`Consent Mode v2` / `IAB TCF 2.2`):**
   - Pick highest-RPM tier for traffic: **Google AdSense / Carbon Ads** (`5k–10k`/mo) -> **Journey by Mediavine / NitroPay / Snigel** (`10k–50k`/mo) -> **Mediavine / Raptive** (`50k–100k+`/mo, `$6–$12+` RPM).
   - Publish live `public/ads.txt`, enable a **Google-Certified CMP (Consent Mode v2 / IAB TCF 2.2)** for EEA/UK traffic, and unhide ONLY Step 06's pre-reserved **zero-CLS ad slots** (never adjacent to Download/Export buttons; verify **`CLS <= 0.1`** + **`INP <= 200ms`**).
2. **Ads-First Rollout, Optional Post-Traction Stripe Pass & Hard Ban on Third-Party Outbound / Affiliate Links:**
   - Default to **Display Ads with 100% free core workflows** (zero `Pro` buttons, zero paywall modals, `$0/mo` static Cloudflare Pages). Only consider adding an optional **stateless `$9–$49` Stripe Pass** (for high-WTP pro/batch exports) *here in `Step 15`* once live usage proves real demand — never build payment flows speculatively before traction.
   - **NEVER link to external third-party websites, SaaS tools, booking services, or affiliate/partner programs we do not own** (zero `rel="sponsored"` links, zero affiliate disclosures, zero promotional outbound `<a href="https://...">`). `verify-repo-gates.mjs` mechanically blocks any non-owned outbound link in app UI.
3. **Scale Both Organic Growth Engines (`15 -> 100+` pSEO Spokes & `20-Reel` Batch):**
   - **Programmatic SEO Scale (Only if Step 14 GSC Indexing `>=70%`):** Expand `seo-routes.json` + `prerender-routes.mjs` to **50–150+ pre-rendered, preset-configured Hub-and-Spoke URLs** on the product's standalone `.com` + refresh cross-portfolio footer links and `CrispWebTools` directory listings.
   - **20-Reel Matrix Scale:** Batch-render **15–20 fresh variations** of Step 14's highest-retention pinned style & hook formula via `workflows/build_batch.py` (`1.0x` ElevenLabs single-take VO + `-14 LUFS` master + `0.5s` `audit-reel.mjs` + `>=90/100` blind pairwise rubric gate) and upload final `.mp4`s to `<reelsReviewFolderId>`.
4. **Re-Run Live `.com` 2-Agent Browser QA (`references/two-agent-browser-qa.md`):**
   - Verify live header-bidding ads + CMP + expanded pSEO spokes + zero paywall/copy-law regressions pass with **`0` console errors**, **`0px` mobile overflow**, **`CLS <= 0.1`**, **`INP <= 200ms`**, **`OBVIOUSLY_AI_UI: NO`**, **`MATCHES_BENCHMARK_QUALITY: YES`**, and **`AGENT_USABILITY_PASS: YES`**.

## Mandatory Landscape PDF, Milestone Executive Summary & `QA/Step-15-Monetization-Scale/Turn-N` Bot Reports
1. On **every turn `N` (`1..3`)**, upload all **4 verbatim bot report PDFs** (`Turn-<N>-Browser-QA-Desktop.pdf`, `Turn-<N>-Browser-QA-Mobile.pdf`, `Turn-<N>-Critic-A-Rubric.pdf`, `Turn-<N>-Critic-B-Freeform.pdf`) to `QA/Step-15-Monetization-Scale/` via `node ~/repos/skills/scripts/upload-drive-safe.mjs upload-many`.
2. Render Landscape `15-Monetization-Scale.pdf` (`--landscape`), upload to `<productFolderId>`, and **refresh milestone `00-Executive-Summary.pdf`**.

## Automated Gate & Dual-Critic Gate (Required: >=85% from BOTH Blind Critics + Veto Passes)
- Live `/ads.txt` + CMP Consent Mode v2 + `CLS <= 0.1` + `INP <= 200ms` + `0` console/page errors + `OBVIOUSLY_AI_UI: NO` + `MATCHES_BENCHMARK_QUALITY: YES` + `AGENT_USABILITY_PASS: YES` verified; `upload-drive-safe.mjs ls` confirms PDFs; both blind critics `>=85%`.

## Human Gate (REQUIRED — 2 min)
Approve header-bidding ad network + CMP live viewability/CLS check and pSEO/Reels scale rollout.
