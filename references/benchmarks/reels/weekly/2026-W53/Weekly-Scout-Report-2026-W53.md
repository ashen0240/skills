# Weekly Reels Scout Report — `2026-W53`

- **Date:** 2026-12-28
- **Platform:** Instagram Reels (via Apify Watchlist + Broad Product/Motion Discovery)
- **Funnel:** 124 unique Reels collected (60 watchlist + 64 broad discovery) -> 20 inspected via `M1–M5` Mimic Gate -> 4 machine survivors -> **3 multimodal craft passes** (**1** meets new `>= 25,000`-view overall high-performer bar: `@stef__builds`), **1 rejected** (`@kuldeep.mp4`).
- **Auto-Snowballed into `watchlist.json`:** `@stef__builds`
- **Updated Rules (Active Going Forward):**
  1. **No Duplicate Channels (`maxReelsPerChannel: 1`):** Maximum 1 Reel per channel/creator in any weekly batch (enforced in both Pass 1 and backfill).
  2. **Dual Outlier + Overall High-Performer Gate:** Weekly Rotating winners must be **both** an outlier for their own account (`>= 2.0x` account median, preferred `>= 3.0x`) **and** an overall high performer (`>= 25,000` raw views, preferred `>= 50,000` views).

---

## Channel, Discovery Source & Engagement Breakdown

| Status | Channel / Handle | Discovery Source | Views | Acct Median | Outlier | Likes (% of views) | Comments (% of views) | Rubric | High-Performer (`>=25k` & `>=2x`) | Link |
| :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **PASS (Snowballed)** | **`@stef__builds`** | Broad IG Search (`saas, ai tool, web app`) | **183,613** | 848 | **216.5x** | 1,053 (0.57%) | **478** (0.26%) | **94 / 100** | **YES** | https://www.instagram.com/p/DfkLRsexpNn/ |
| **PASS (Craft Only — Below 25k Floor)** | **`@reelfactory.dev`** | Watchlist (`@reelfactory.dev`) | 6,045 | 1,668 | 3.62x | 76 (1.26%) | 28 (0.46%) | **91 / 100** | No (<25k views) | https://www.instagram.com/p/DhfZhHRCFnx/ |
| **PASS (Craft Only — Below 25k Floor & Dup Channel)** | **`@reelfactory.dev`** | Watchlist (`@reelfactory.dev`) | 4,132 | 1,668 | 2.48x | 72 (1.74%) | **73 (1.77%)** | **89 / 100** | No (<25k views) | https://www.instagram.com/p/DhcZRtyvuRY/ |
| **REJECT (`M4`)** | **`@kuldeep.mp4`** | Broad IG Search (`saas, ai tool, web app`) | 95,547 | ~9,536 | 10.0x | 3,524 (3.69%) | 99 (0.10%) | 68 / 100 | Rejected on visual review | https://www.instagram.com/p/DNMHK85z74D/ |

*(Note: Public Instagram scraping exposes views, likes, and comments; private saves/shares are tracked on your own account via Meta Graph API Insights.)*

---

## Performance Percentiles (Overall & Per-Category)

*Percentiles below show **Views Percentile across all 20 inspected Reels (`Views vs 20`)** plus **per-category percentiles across the 4 fully-deconstructed `M1–M5` machine survivors** (using standard mid-rank percentiles `0–100%`). Starting with the next weekly scrape (`schema_version: 4.1`), `scout_outliers.py` automatically computes and stores these exact overall + per-category percentiles across **100% of all scraped Reels (`scraped_pool_percentiles`)** in `scout-manifest.json`.*

| Channel / Handle | Reel | Views %ile (vs 20 Inspected) | Overall %ile (Survivors) | Views %ile | Outlier %ile | Likes %ile | Like Rate %ile | Comments %ile | Comment Rate %ile | Within Discovery Category %ile |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **`@stef__builds`** | [DfkLRsexpNn](https://www.instagram.com/p/DfkLRsexpNn/) | **62.5th** | **62.5th** | **87.5th** | **87.5th** | 62.5th | 12.5th | **87.5th** | 37.5th | 25.0th (`broad_discovery`) |
| **`@reelfactory.dev`** | [DhfZhHRCFnx](https://www.instagram.com/p/DhfZhHRCFnx/) | 17.5th | 12.5th | 37.5th | 37.5th | 37.5th | 37.5th | 12.5th | 62.5th | 25.0th (`watchlist`) |
| **`@reelfactory.dev`** | [DhcZRtyvuRY](https://www.instagram.com/p/DhcZRtyvuRY/) | 12.5th | 37.5th | 12.5th | 12.5th | 12.5th | 62.5th | 37.5th | **87.5th** | 75.0th (`watchlist`) |
| **`@kuldeep.mp4`** *(Rejected `M4`)* | [DNMHK85z74D](https://www.instagram.com/p/DNMHK85z74D/) | 42.5th | 87.5th | 62.5th | 62.5th | **87.5th** | **87.5th** | 62.5th | 12.5th | 75.0th (`broad_discovery`) |

---

## Viral Creative Teardowns (3 Things Each Reel Did Well)

### 1. `@stef__builds` — **94 / 100** *(183,613 views · 216.5x outlier · 478 comments)*
- **Hook:** *"Can someone steal your app in 60 seconds? Watch. I don't need your password, I just need your link."*
- **3 Viral Takeaways:**
  1. **Live dual-tracker tension HUD:** Runs a `TIME LEFT 0:58 -> 0:00` countdown clock + `DOORS OPEN 0/5 -> 5/5` red-door tray that **flips into 5/5 green checkmarks (`FOUND BY THE SCAN 5/5`)** the exact moment the product enters.
  2. **Expressive minimalist vector mascot:** A Remotion-friendly robber stick figure reacts on every beat and **drops its robber beanie** at the product reveal to become the helpful builder — personality without talking-head footage.
  3. **Scannable 3-line myth-buster pivot + animated comment-bar CTA:** Crosses out `guess a password` and `write a virus`, highlights `just looked`, then types `S-C-A-N` live into an IG comment bar with a simulated DM bubble popping underneath.
- **Experiment to Steal:** Add a persistent bottom progress/score tray that flips from red failure slots to green verified slots at the product reveal, plus an animated comment-bar CTA.
- **New Component Idea:** `CountdownDoorProgressTray` + `AnimatedCommentDmCta` + `CrossedOutMythStack`.

### 2. `@reelfactory.dev` (`DhfZhHRCFnx`) — **91 / 100** *(6,045 views · 3.62x outlier · 28 comments)*
- **Hook:** *"Double Claude usage ends on January 3rd. So here are six jobs to give it before then, one a day."*
- **3 Viral Takeaways:**
  1. **Calendar-deadline urgency hook:** Anchors the first 3 seconds to a real external deadline rather than a product pitch.
  2. **Persistent 6-slot visual inventory tray:** Six mini cards at the bottom fill with vivid icons as each day completes, creating an open-loop completion urge.
  3. **Explicit halfway rehook:** At 34.6s, resets attention (*"That was the easy half. The next three days are where the customers come from."*).
- **Experiment to Steal:** Use a persistent multi-slot bottom visual tray that fills one icon per beat + an explicit halfway rehook sentence.
- **New Component Idea:** `VisualInventorySlotTray`.

### 3. `@reelfactory.dev` (`DhcZRtyvuRY`) — **89 / 100** *(4,132 views · 2.48x outlier · 73 comments / 1.77% comment rate)*
- **Hook:** *"How to get Opus 5.6 to make your reels, post them, and learn which ones win."*
- **3 Viral Takeaways:**
  1. **Front-loaded delayed payoff promise:** Telegraphs why to stay in the first 12s (*"And stay for step seven — it's the one that turns this into a machine."*).
  2. **Concrete physical metaphors for abstract software steps:** Locked `"Trial -> Upgrade"` cage, live `"Make the hook bigger"` chat bubble mutating a chart, and a `"7"` gear machine on a conveyor belt.
  3. **High-intent reusable-asset comment trigger:** Teased *"I'll give you the prompt at the end"* in step 2 and closed with *"Comment APP and I'll send you the prompt"* (1.77% comment rate).
- **Experiment to Steal:** Tease a concrete giveaway or final step in the first 10s, then pay it off with a literal visual metaphor and a single-word comment trigger.
- **New Component Idea:** `LiveChatEditMutationStage`.

### 4. Rejected on Visual Inspection: `@kuldeep.mp4` (`DNMHK85z74D`) — **68 / 100 (`M4 = fail`)**
- Tiny 16:9 landscape SaaS ad boxed inside a mostly blank 9:16 white frame with static *"POV: You hire me to create your SAAS explainer video"* text underneath and generic B2B ad copy. Rejected so it does not pollute `active-benchmarks.json` or `watchlist.json`.
