# Step 12: Launch Seeding & 30-Day Portfolio Pull Review

## Context to Load
- ONLY real **GA4** AARRR/HEART metrics + **Cloudflare Web Analytics** edge traffic + **Google Search Console** query/indexing numbers + incoming `feedback@<domain>.com` emails + `.studio/drive-manifest.json`.

## Actions
1. **Launch Seeding Packet (Day 1–3):**
   - Draft non-spammy, high-signal launch posts tailored to 2–3 relevant communities (niche subreddits, Hacker News `Show HN`, Product Hunt, X/Threads) paired with the human-approved winning Reels from Step 11.
2. **30-Day Real Telemetry Snapshot (Zero Fabricated Numbers):**
   - Pull real data across Step 9B's AARRR + HEART framework:
     - **Acquisition:** Unique visitors & channel split (Google Organic SEO vs. TikTok/IG Reels vs. Share Loop `?ref=share` vs. Direct) + desktop vs. mobile WebView %.
     - **Activation & Task Success:** `input_loaded` -> `core_action_completed` -> `export_completed` funnel completion rate + top-used features.
     - **Search & Stability:** Google Search Console indexed URLs (`>=70%` threshold before pSEO expansion), top ranking queries/CTR, and **Crash-Free Session Rate** (`exception` events).
   - *(Note: When executing Step 12 immediately on Launch Day as a Day-1 Seeding & Day-30 Trigger Packet, explicitly label baseline metrics as `Day 0 Pre-Traffic Baseline` and include the exact Day-30 measurement thresholds — NEVER invent fake visitor stats!)*
3. **Ruthless Portfolio Capital-Allocation Decision ("Ship Wide, Double Down Narrow" toward `$1M/yr`):**
   - **Clear Organic Pull (SEO impressions climbing, Reels saving/clicking, strong activation/share rate, or paying users):** **Double Down** — turn on clean display ads (AdSense / Mediavine Journey / Carbon once `>=10k` monthly visits with Consent Mode v2 ON), ship/expand Unbypassable Server-Side Pro, and scale the winning Reel format across all 20 styles.
   - **Flat / Low Pull After 30–60 Days:** Leave on **`$0/mo` Cloudflare Pages Autopilot** (zero ongoing maintenance hours) or cleanly **Sunset** — and immediately redeploy focus to the next Step 1 high-traffic utility shot on goal.

## Mandatory Step PDF & Drive Upload (NEVER SKIP)
- Write `docs/steps/12-Post-Launch.md` containing: tailored Day-1 community launch posts, real AARRR + HEART telemetry table (or Day-0 baseline + Day-30 decision thresholds), capital-allocation recommendation, and Dual-Critic Round 1 -> Final diff log.
- Render `12-Post-Launch.pdf` via `export-step-pdf.mjs`, upload to `<productFolderId>`, and perform the final refresh of `00-Executive-Summary.pdf`:
  ```bash
  node ~/Desktop/repos/skills/scripts/export-step-pdf.mjs docs/steps/12-Post-Launch.md docs/pdfs/12-Post-Launch.pdf "<Product> — 12 Launch & 30-Day Review"
  gdrive mutate upload docs/pdfs/12-Post-Launch.pdf --parent <productFolderId>
  gdrive mutate update <execSummaryFileId> docs/pdfs/00-Executive-Summary.pdf
  ```

## Automated Gate (Objective Pass/Fail)
- Report cites real GA4 + Cloudflare Web Analytics + Search Console metrics (or explicitly labeled Day-0 Baseline + concrete Day-30 numeric thresholds — **zero fabricated metrics**).
- `gdrive readonly ls <productFolderId>` confirms `12-Post-Launch.pdf` AND all prior PDFs (`00` through `12` + `Reels/` MP4s) exist in `My Drive > work > Products/<ProductName>/`.

## Dual-Critic Confidence Gate (Required: >=80% from BOTH Critics)
- **Critic A (Portfolio Analytics & Completeness Rubric):** Verifies zero fabricated stats, full Drive folder completeness (`00`–`12` PDFs + `Reels/` MP4s), authentic non-spammy launch copy, and quantitative decision thresholds -> `Confidence: X%`.
- **Critic B (Freeform `$1M/yr` Portfolio Capital Allocator):** *"Is this launch seeding sharp enough to earn real Day-1 traction without getting banned on Reddit/HN, and is the 30-day Double-Down vs. `$0` Autopilot trigger ruthless and objective?"* -> `Confidence: X%`.
- Loop fixes (max 3) until **both critics >=80%**, append the Round 1 -> Final diff log, and `gdrive mutate update` `12-Post-Launch.pdf`.

## Human Gate (REQUIRED — 2 min at Day 30)
Approve the 30-day portfolio allocation decision: **Double Down**, **`$0/mo` Autopilot**, or **Sunset**.
