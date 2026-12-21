# Step 13: 30-Day Real GA4 & Search Console Portfolio Pull Review

## Context to Load
- ONLY **real 30-day accumulated Google Analytics 4 (`GA4`)** metrics + **Google Search Console (`GSC`)** query/indexing data + TikTok/IG/Shorts Reel retention stats + incoming `feedback@<domain>.com` emails + `.studio/drive-manifest.json`.
- **Timing Rule:** Run `Step 13` **30 days after live `.com` launch** (never fabricate visitor numbers; if triggered early, stop or report exact real-to-date GA4/GSC numbers clearly labeled with the exact date range).

## Actions
1. **30-Day Real GA4 + GSC Telemetry Audit (Zero Guesses):**
   - **Acquisition & Channel ROI (`GA4`):** Total users, engaged sessions (`>=30s`), and channel breakdown (Google Organic SEO vs. TikTok/IG/Shorts Reels vs. `AlternativeTo`/Reddit/HN vs. Viral Share Loop `share_link_opened`) + Desktop vs. Mobile/WebView split.
   - **Activation, Retention & Crash-Free Rate (`GA4` AARRR + HEART):** `input_loaded -> core_action_completed -> export_completed` funnel completion %, Share Loop K-factor (`share_link_opened / share_link_created`), 7-day returning user %, and **Crash-Free Session Rate** (`exception` events).
   - **Organic Search Velocity (`Google Search Console`):** Indexed URL ratio (`indexed / submitted` — checking the **`>=70%` indexing threshold** for spoke pages), total impressions, clicks, average position, and breakout long-tail queries.
2. **Ruthless `$1M/yr` Portfolio Capital-Allocation Decision ("Ship Wide, Double Down Narrow"):**
   - **Verdict A — DOUBLE DOWN (`Advance to Step 14 Monetization & Scale`):** Clear organic pull (GSC impressions climbing week-over-week, `>=70%` spoke indexing, strong Reel saves/clicks, high activation/repeat usage, or inbound Pro requests).
   - **Verdict B — `$0/mo` AUTOPILOT:** Modest steady utility traffic, `0` crashes, `$0/mo` Cloudflare Pages cost (protected by Step 09B's 12-hour uptime monitor) -> spend **0 ongoing hours** and start the next `Step 00 / Step 01` product immediately.
   - **Verdict C — CLEAN SUNSET:** Dead demand or broken thesis -> disable auto-renew on the `.com`, shut down any paid services, archive repo, and document lessons learned.

## Mandatory Step PDF & `QA/Step-13-Day30-Review/Turn-N` Bot Reports (NEVER SKIP)
1. Create `Step-13-Day30-Review` inside `<qaFolderId>` and upload verbatim `Turn-<N>-Critic-A-Rubric.pdf` + `Turn-<N>-Critic-B-Freeform.pdf` on every turn (`1..3`).
2. Render `13-Day30-Review.pdf` (exact date-stamped GA4 + GSC tables, bottleneck diagnosis, capital-allocation verdict & exact Step 14 action plan if Doubling Down), upload to `<productFolderId>`, and refresh `00-Executive-Summary.pdf`.

## Automated Gate (Objective Pass/Fail)
- Every metric cites real date-stamped **GA4** and **Google Search Console** exports (**zero fabricated numbers, zero Cloudflare Web Analytics references**).
- `gdrive readonly ls <productFolderId>` confirms `13-Day30-Review.pdf`; `gdrive readonly ls <stepQaFolderId>` confirms `Turn-N-Critic-*.pdf`.

## Dual-Critic Confidence Gate (Required: >=80% from BOTH Critics)
- **Critic A (Data Integrity & Funnel Diagnosis Rubric)** + **Critic B (Freeform `$1M/yr` Portfolio Capital Allocator)** -> upload `Turn-<N>-Critic-*.pdf` and loop (max 3 turns) until **both `>=80%`**.

## Human Gate (REQUIRED — 2 min)
Approve the Day-30 verdict: **Double Down -> Run `Step 14`**, **`$0/mo` Autopilot**, or **Sunset**.
