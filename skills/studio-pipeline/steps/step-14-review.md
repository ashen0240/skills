# Step 14: Day-7 Funnel & Reel-Hook Triage -> Day-30 Real GA4/GSC Portfolio Pull Review

## Context to Load
- ONLY **real date-stamped Google Analytics 4 (`GA4`)** metrics + **Google Search Console (`GSC`)** indexing/query data + Instagram/TikTok/Shorts Reel retention analytics (`ig-reels-scout` `analyze_accounts.py own`) + `feedback@<domain>.com` emails + `.studio/drive-manifest.json`.
- **Two-Stage Post-Launch Rhythm (Eliminates the 29-Day Blind Gap!):**
  - **Stage A — Day-7 Quick Triage (15 min):** Catch broken mobile funnels/crashes early and render 3–4 follow-up Reels in the winning pinned style & hook formula so social accounts never go cold.
  - **Stage B — Day-30 Portfolio Capital-Allocation Gate:** Make the ruthless **Double Down (`Step 15`) / `$0` Autopilot / Sunset** call on real 30-day data (**zero fabricated stats**).

## Actions
1. **Stage A — Day-7 Funnel, Friction, Error & `05 · LEARN` Reel-Retention Triage:**
   - **GA4 "Studio Health" Check (`references/observability-standard.md`):** Inspect `app_open -> input_loaded -> feature_used -> output_exported` (mobile vs. desktop & WebView), `feature_error` + `exception` rates, `ui_friction` (`rage_click` / `dead_click` / `search_zero_results`), `<2%` hidden/unused `feature_name`s, and real-user `web_vital` (`LCP`/`INP`/`CLS`). Fix any mobile/WebView crash, top friction hotspot, or `>50%` single-step UX drop-off immediately rather than losing 3 weeks of launch traffic.
   - **Reel Winner-Loop Iteration (`ig-reels-scout` `05 · LEARN`):** Run `python3 ~/repos/skills/skills/ig-reels-scout/scripts/analyze_accounts.py own --limit 25` (plus TikTok/Shorts `3s` hold & watch-time checks) across Step 13's starter Reels -> identify the `#1` winning pinned style (`minimalistic`, `blueprint`, `bouncy`, or `tech`) & Hook Stack formula, and batch-render **3–4 fresh variations** via `workflows/build_batch.py` (`>=90/100` rubric gate) for Weeks 2–4 posting (`2–3 Reels/week`).
2. **Stage B — Day-30 Real GA4 + GSC Portfolio Pull Audit:**
   - **GA4 Acquisition, Activation, Reliability & Flywheel:** Unique users (with Cloudflare Edge sanity-check for ad-block delta), engaged sessions (`>=30s`), channel split (Google SEO vs. AI search vs. Reels vs. Sibling Flywheel `sibling_link_clicked`), `input_loaded -> output_exported` completion %, 7-day return %, `feature_error` rate (`<3%`), Crash-Free Session Rate (`>=99.5%`), and real-user CWV `good` %.
   - **Google Search Console Velocity & Keep / Rename / Add Loop:** Spoke URL indexing ratio (`indexed / submitted` — checking the **`>=70%` indexing gate**), impressions slope, clicks, and breakout long-tail queries. Re-run `node ~/repos/skills/scripts/seo-demand-audit.mjs apps/<slug> --competitors=<rivals>` alongside real GSC + Bing queries: **Keep** pages gaining impressions, **Rename** zero-impression spokes to match real search phrasing, and **Add** new spokes for high-impression queries we're accidentally ranking for.
3. **Ruthless Mid/High Traffic Portfolio Verdict ("Kill `<3k PV` Renewal Drag; Double Down on `30k–1M+ PV` All-Browser Hits"):**
   - Benchmark trajectory directly against our **All-Browser Traffic Portfolio Tiers**:
     - **DOUBLE DOWN (`Advance to Step 15` — Mid `30k–60k+` PVs/mo or Breakout `200k–1M+` PVs/mo Trajectory):** GSC impressions climbing steeply, `>=70%` spoke indexing, strong repeat visits / PVs per session (`>=1.8–3+`), or breakout Reel/share velocity -> scale pSEO spokes, Reels, and **header-bidding ad networks (`$5–$12+` RPM)**.
     - **`$0/mo` AUTOPILOT (`5k–25k` PVs/mo Steady Climb, `$0` Infra):** Organic impressions still compounding at `$0/mo` Cloudflare Pages cost (`0` backend maintenance, guarded by Step 10's 12h uptime cron) -> spend `0` ongoing hours, re-check at Day 90 for `30k+ PV` header-bidding graduation, and launch the next `Step 00 / 01` all-browser site.
     - **CLEAN SUNSET (Avoid the "100-Dud `$1.50` AdSense Portfolio" Trap!):** Stuck `<3k PVs/mo` with flat GSC impressions and weak repeat retention -> **turn off `.com` auto-renew immediately** (never bleed `$10.44/yr × N` domain renewals on dead micro-sites!), archive repo, and log lessons.

## Mandatory Step PDF, Milestone Executive Summary & Blind Adversarial `QA/Step-14-Review/Turn-N` Bot Reports
1. Upload verbatim `Turn-<N>-Critic-A-Rubric.pdf` + `Turn-<N>-Critic-B-Freeform.pdf` (blind critics) to `QA/Step-14-Review/` via `node ~/repos/skills/scripts/upload-drive-safe.mjs`.
2. Render `14-Day7-and-Day30-Review.pdf` (real date-stamped GA4 + GSC + Reel retention tables, funnel fixes/follow-up Reels, capital-allocation verdict), upload to `<productFolderId>`, and **refresh milestone `00-Executive-Summary.pdf`**.

## Automated Gate & Dual-Critic Gate (Required: >=80% from BOTH Blind Critics)
- Cites real date-stamped **GA4** + **GSC** metrics (zero fabricated numbers, zero Cloudflare Web Analytics); `upload-drive-safe.mjs ls` confirms PDFs; both blind critics `>=80%`.

## Human Gate (Automated Report — Pause Only for Sunset/Kill or Pivot)
- Deliver the Day-7 / Day-30 report (`14-Day7-and-Day30-Review.pdf` + chat summary) automatically without blocking when the verdict is **Double Down** or **`$0/mo` Autopilot**.
- Pause for explicit human approval **only** when recommending a destructive **Clean Sunset (Kill / disable domain auto-renew)** or major **Product Pivot**.
