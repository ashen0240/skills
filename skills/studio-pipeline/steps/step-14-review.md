# Step 14: Day-7 Funnel & Reel-Hook Triage -> Day-30 Real GA4/GSC Portfolio Pull Review

## Context to Load
- ONLY **real date-stamped Google Analytics 4 (`GA4`)** metrics + **Google Search Console (`GSC`)** indexing/query data + TikTok/IG/Shorts Reel retention analytics + `feedback@<domain>.com` emails + `.studio/drive-manifest.json`.
- **Two-Stage Post-Launch Rhythm (Eliminates the 29-Day Blind Gap!):**
  - **Stage A — Day-7 Quick Triage (15 min):** Catch broken mobile funnels/crashes early and render 2–3 follow-up Reels in the winning hook archetype so TikTok/IG accounts never go cold.
  - **Stage B — Day-30 Portfolio Capital-Allocation Gate:** Make the ruthless **Double Down (`Step 15`) / `$0` Autopilot / Sunset** call on real 30-day data (**zero fabricated stats**).

## Actions
1. **Stage A — Day-7 Funnel, Crash & Reel-Retention Triage:**
   - **GA4 Funnel & Crash Check:** Inspect `app_open -> input_loaded -> core_action_completed -> export_completed` + `exception` events. Fix any mobile/WebView crash or `>50%` single-step UX drop-off immediately rather than losing 3 weeks of launch traffic.
   - **Reel Hook Iteration (Keep Social Algorithms Warm):** Compare `3-second hold rate`, `average watch %`, and `saves/shares` across the 5 starter Reels posted in Week 1 -> identify the `#1` winning archetype (e.g. `Speedrun-POV` or `8:58 AM Panic Story`) and batch-render **3–4 fresh variations** of that winning archetype in `~/repos/reels-factory` (`[CACHE HIT]` + new hooks) for Weeks 2–4 posting (`2–3 Reels/week`).
2. **Stage B — Day-30 Real GA4 + GSC Portfolio Pull Audit:**
   - **GA4 Acquisition & Retention:** Unique users, engaged sessions (`>=30s`), channel split (Google SEO vs. Reels vs. `AlternativeTo`/Communities vs. Share Loop `share_link_opened`), 7-day return %, and Crash-Free Session Rate.
   - **Google Search Console Velocity:** Spoke URL indexing ratio (`indexed / submitted` — checking the **`>=70%` indexing gate**), impressions slope, clicks, and breakout long-tail queries.
3. **Ruthless `$1M/yr` Portfolio Verdict ("Ship Wide, Double Down Narrow"):**
   - **DOUBLE DOWN (`Advance to Step 15`):** GSC impressions climbing, `>=70%` spoke indexing, strong Reel saves/clicks, or repeat/Pro workflow pull.
   - **`$0/mo` AUTOPILOT:** Steady modest utility traffic, `0` crashes, `$0/mo` Cloudflare Pages cost (guarded by Step 11's 12h uptime cron) -> spend `0` ongoing hours and launch the next `Step 00 / 01` product.
   - **CLEAN SUNSET:** Flat demand -> turn off domain auto-renew, archive repo, log lessons.

## Mandatory Step PDF & Blind Adversarial `QA/Step-14-Review/Turn-N` Bot Reports
1. Upload verbatim `Turn-<N>-Critic-A-Rubric.pdf` + `Turn-<N>-Critic-B-Freeform.pdf` (blind critics) to `QA/Step-14-Review/` via `node ~/repos/skills/scripts/upload-drive-safe.mjs`.
2. Render `14-Day7-and-Day30-Review.pdf` (real date-stamped GA4 + GSC + Reel retention tables, funnel fixes/follow-up Reels, capital-allocation verdict), upload to `<productFolderId>`, and refresh `00-Executive-Summary.pdf`.

## Automated Gate & Dual-Critic Gate (Required: >=80% from BOTH Blind Critics)
- Cites real date-stamped **GA4** + **GSC** metrics (zero fabricated numbers, zero Cloudflare Web Analytics); `upload-drive-safe.mjs ls` confirms PDFs; both blind critics `>=80%`.

## Human Gate (REQUIRED — 2 min)
Approve the verdict: **Double Down -> Run `Step 15`**, **`$0/mo` Autopilot**, or **Sunset**.
