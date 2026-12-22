# Shared Golden Reels Formats (`00-Golden-Formats` — Cross-Product Quality Baseline)

**Shared Google Drive Location:** `My Drive > work > Reels > 00-Golden-Formats` (`1HSngoIiLwsK3oob8LTKB9dSxwd5vJIrF`)

These **Golden Formats** live outside any individual product folder because **every studio product (`Step 09`)** builds its first 2 Reels (`Reels #1–#2`) against these evergreen Golden References, plus 3 Reels (`Reels #3–#5`) from the latest `01-Weekly-Rotating` outlier run.
- **Hard Pairwise Review Rule (`MATCHES_BENCHMARK_QUALITY: YES | NO`):** In `Step 09`, Blind Critic A and Blind Critic B MUST load each Reel's paired Golden or Rotating `Contact-Sheet.png` side-by-side against our rendered Reel's contact sheet and **cannot pass (`NO`)** until our visual craft, real-browser capture quality, and pacing visibly match the benchmark.
- **How to Swap In Your Own Screen-Recorded Instagram Reels Anytime:**
  Drop any screen-recorded `.mp4` Reel and tell the agent (or run):
  ```bash
  python3 ~/repos/skills/skills/ig-reels-scout/scripts/scout_outliers.py import-golden /path/to/your-reel.mp4 --name "Your Golden Format Name"
  ```
  It automatically generates the 8-frame `Contact-Sheet.png`, `[0.0s]` `scribe_v1` transcript, cut-cadence metrics, and updates this folder + `active-benchmarks.json`.

---

## Starter Golden Format #1: Tactile Floating Real UI + Spring Cursor Zoom *(Replace Anytime With Your Pick #1)*
- **Reference:** `@figma` Official Faceless Product Short (`https://www.youtube.com/shorts/VrhlLjrgqnw`)
- **Visual Signature:** Warm editorial solid studio backdrop (`#EB4A1A` / `#F4F4F5` — **zero** dark dotted CSS grid), real floating browser/app window (`>=78%` fill) with soft elevation shadow, smooth spring camera zoom tracking a real cursor clicking real controls on real content.

![Starter Golden 01 Contact Sheet](/Users/andy/repos/skills/references/benchmarks/reels/golden/Golden-01-tactile-floating-ui-zoom-Contact-Sheet.png)

---

## Starter Golden Format #2: Full-Bleed Live Browser + Optical Magnifier Fix *(Replace Anytime With Your Pick #2)*
- **Reference:** `@hyperplexed` Optical Magnifier Short (`https://www.youtube.com/shorts/o8LCc_DpNHY`)
- **Visual Signature:** `100%` full-bleed real browser capture, circular optical glass magnifier lens zooming `2.2x` onto the exact flawed pixel detail + hand-sketched white ink arrow, dry conversational commentary, and zero SaaS ad banners.

![Starter Golden 02 Contact Sheet](/Users/andy/repos/skills/references/benchmarks/reels/golden/Golden-02-optical-magnifier-live-fix-Contact-Sheet.png)
