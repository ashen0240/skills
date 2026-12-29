# Weekly Reels Scout Report — `2026-W53` (Final 4-Winner High-Performer Batch)

- **Date:** 2026-12-28
- **Platform:** Instagram Reels (via Apify Watchlist + Broad Product/Motion Discovery)
- **Scraped Pool Size:** **136** unique Reels (p25: 1,766 views | **p50: 37,781 views** | p75: 426,607 views | p90: 4,567,296 views)
- **Active Rules Enforced:**
  1. **Zero Duplicate Channels (`maxReelsPerChannel: 1`):** 4 distinct creators (`@stef__builds`, `@adilet.fndr`, `@app.engineering`, `@divyansh.fx_`). Low-view `@reelfactory.dev` Reels removed.
  2. **Dual Account-Outlier + Overall High-Performer Floor:** All 4 winners have **183,613 – 4,567,296 views** (well above the `25,000`-view floor).
  3. **Auto-Snowballed New Creators into `watchlist.json`:** `@stef__builds` (94/100) and `@adilet.fndr` (95/100).

---

## 1. Channels, Discovery Sources & Full Engagements

| # | Channel / Handle | Discovery Source | Views | Acct Median | Outlier | Likes (% of views) | Comments (% of views) | Rubric | Link |
| :---: | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **1** | **`@stef__builds`** *(Snowballed)* | Broad IG Search (`saas, ai tool, web app`) | **183,613** | 848 | **216.5x** | 1,053 (0.57%) | **478** (0.26%) | **94 / 100** | https://www.instagram.com/p/DfkLRsexpNn/ |
| **2** | **`@adilet.fndr`** *(Snowballed)* | Broad IG Search (`saas, ai tool, web app`) | **2,029,016** | *(broad)* | *(2.0M viral)* | **43,975** (2.17%) | **8,244** (0.41%) | **95 / 100** | https://www.instagram.com/p/DdyqycEINNe/ |
| **3** | **`@app.engineering`** | Watchlist (`@app.engineering`) | **4,567,296** | 2,568 | **1,778.5x** | **334,274** (**7.32%**) | **1,448** (0.03%) | **93 / 100** | https://www.instagram.com/p/DegBX3qB-FP/ |
| **4** | **`@divyansh.fx_`** | Watchlist (`@divyansh.fx_`) | **630,726** | 31,742 | **19.9x** | **17,230** (2.73%) | 382 (0.06%) | **90 / 100** | https://www.instagram.com/p/Da0DayIpsie/ |

---

## 2. Performance Percentiles (vs. All 136 Scraped Reels — Overall & Per-Category)

| Channel / Handle | Overall %ile | Views %ile | Outlier %ile | Likes %ile | Like Rate %ile | Comments %ile | Comment Rate %ile | Within Category %ile |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **`@stef__builds`** | **86.8th** | 64.7th | **94.9th** | 54.4th | 23.5th | 66.9th | 52.2nd | **90.6th** (`broad_discovery`) |
| **`@adilet.fndr`** | **68.0th*** | **86.4th** | *(n/a — no med)* | **86.4th** | 57.0th | **87.9th** | **62.1st** | 60.2nd (`broad_discovery`) |
| **`@app.engineering`** | **94.5th** | **90.1st** | **98.2nd** | **93.8th** | **98.9th** | **75.4th** | 22.4th | **93.6th** (`watchlist`) |
| **`@divyansh.fx_`** | **88.6th** | **76.1st** | **89.3rd** | **76.1st** | **71.0th** | 62.9th | 33.5th | **82.7th** (`watchlist`) |

*\*Note: `@adilet.fndr`'s Overall %ile is conservative because its broad-discovery scrape didn't fetch an account median; on raw Views (86.4th), Likes (86.4th), and Comments (87.9th) it is top ~12–14% of all 136 scraped Reels.*

---

## 3. Viral Creative Teardowns (3 Things Each Reel Did Well)

### 1. `@stef__builds` — **94 / 100** *(183,613 views · 216.5x outlier · 478 comments)*
- **Hook:** *"Can someone steal your app in 60 seconds? Watch. I don't need your password, I just need your link."*
- **3 Viral Takeaways:**
  1. **Live dual-tracker tension HUD:** Runs a `TIME LEFT 0:58 -> 0:00` countdown clock + `DOORS OPEN 0/5 -> 5/5` red-door tray that **flips into 5/5 green checkmarks (`FOUND BY THE SCAN 5/5`)** the exact moment the product enters.
  2. **Expressive minimalist vector mascot:** A Remotion-friendly robber stick figure reacts on every beat and **drops its robber beanie** at the product reveal to become the helpful builder — personality without talking-head footage.
  3. **Scannable 3-line myth-buster pivot + animated comment-bar CTA:** Crosses out `guess a password` and `write a virus`, highlights `just looked`, then types `S-C-A-N` live into an IG comment bar with a simulated DM bubble popping underneath.
- **Experiment to Steal:** Add a persistent bottom progress/score tray that flips from red failure slots to green verified slots at the product reveal, plus an animated comment-bar CTA.
- **New Component Idea:** `CountdownDoorProgressTray` + `AnimatedCommentDmCta` + `CrossedOutMythStack`.

### 2. `@adilet.fndr` — **95 / 100** *(2,029,016 views · 43,975 likes · 8,244 comments)*
- **Hook:** *"Your vibe-coded app can get sued for $100K before it makes..."*
- **3 Viral Takeaways:**
  1. **Live running dollar-cost HUD pinned top-right (`LIABILITY $0 -> $53,000 -> $111,110 -> $261,110`)** paired with monospace chapter tags (`// 01 - hook` -> `// 08 - the word`) turns abstract mistakes into a visceral escalating scoreboard.
  2. **Full-bleed canvas color-shock flips** (warm paper -> bold red `#F0380F` on beat 2 -> pitch black `#0A0A0A` on the `"0 sales"` climax) break visual fatigue and spike retention.
  3. **Real-world legal receipts** (court judgment cards, California B&P § 17603 badges) + italic red emphasis words make the stakes undeniable and drove **8,244 comments** (87.9th percentile).
- **Experiment to Steal:** Pin a live running cost/loss counter in the top-right corner that increments on every beat and trigger one full-bleed red or black color-shock flip at the climax.
- **New Component Idea:** `TopCornerLiabilityTicker` + `FullBleedColorShockFlip`.

### 3. `@app.engineering` — **93 / 100** *(4,567,296 views · 1,778.5x outlier · 334,274 likes / 7.32% like rate)*
- **Hook:** *"When you play online, why do you get shot behind a wall?"*
- **3 Viral Takeaways:**
  1. **Persistent top-of-frame conceptual ruler (`PING: SEEN <---> NOW`)** stays anchored across every scene so viewers effortlessly track the invisible delay.
  2. **Dual ghost-vs-solid color coding** (cyan `"NOW"` vs purple translucent `"SEEN"` ghost) makes an invisible technical bug instantly understandable with zero walls of text.
  3. **Universal relatable frustration + clean mid-reel pivot (`"But here's the twist."`)** drove a **7.32% like rate (98.9th percentile)** and 4.57M views.
- **Experiment to Steal:** Pin a 2-node conceptual comparison ruler (`Before <-> After` or `Seen <-> Actual`) at the top of the frame and render the broken state as a translucent ghost beside the fixed state.
- **New Component Idea:** `PersistentTopComparisonRuler` + `GhostVsActualOverlay`.

### 4. `@divyansh.fx_` — **90 / 100** *(630,726 views · 19.9x outlier · 17,230 likes · 382 comments)*
- **Hook:** *"Attention — your audience spends seconds deciding if you're worth their attention."*
- **3 Viral Takeaways:**
  1. **Extreme visual restraint** (pure `#FFFFFF` canvas + 1 vivid `#16A34A` emerald accent + generous negative space) creates instant thumb-stopping contrast against cluttered Reels.
  2. **Tight 26-second pacing** with rapid visual archetype swaps (L-bracket viewfinder -> radial 15s countdown ring -> 3-hex loss diagram -> staggered pill cloud) keeps completion rate high.
  3. **Staggered pill-cloud climax** mixing filled green and outlined white pills turns a list of benefits into a punchy rhythmic visual crescendo.
- **Experiment to Steal:** Use a tight 22–26s structure with extreme white-space restraint and finish on a staggered filled-vs-outlined pill-cloud reveal.
- **New Component Idea:** `StaggeredContrastPillCloud` + `RadialCountdownRing`.
