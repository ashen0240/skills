---
name: ig-reels-scout
description: >-
  Broad Instagram Reels product-demo scout & own-account performance analyzer (v4.0):
  keyword/hashtag IG discovery + auto-snowball watchlist, strict M1-M5
  product-selling Motion-UI mimic gate BEFORE outlier/views/likes/comments
  ranking, 10-dimension RUBRIC.md gate, and Google Drive Reels Benchmark Hub manager.
---

# `ig-reels-scout` v4.0 — Broad Product-Selling Motion-UI Reels Discovery, `M1–M5` Mimic Gate & Own-Account Analyzer

Maintains the shared cross-product **Pure-AI Motion-UI Benchmark Hub** (`My Drive > work > Reels` `1_91khPdCKDfnroVLYqxUG2vqf0Nl4WgH`), discovers breakout **product/website-selling** Motion-UI Reels across all of Instagram (auto-snowballing winning creators into `data/watchlist.json`), AND closes the **`05 · LEARN` feedback loop** on your own Instagram account.

> **THE v4.0 LAW — MIMIC-ELIGIBILITY FIRST (`M1–M5`), VIEWS / LIKES / OUTLIER RANKING SECOND:**
> Raw views or outlier multiples are **worthless** if a Reel is a human talking head, a meme/B-roll collage (`@fireship_dev`), a silent website slideshow (`@framer`), or general non-product trivia/news (`@voxdotcom`, airline-overbooking math).
> **Every candidate Reel MUST pass ALL 5 Mimic-Eligibility Gates (`M1–M5`) BEFORE entering Stage-2 performance ranking:**
> 1. **`M1` — 100% Faceless Designed UI / Motion Graphics:** Clean design-system canvas (`#FFFFFF`, `#FAF9F6`, `#F5F4F0`, `#081E3F`, `#090A0E`) — **zero** human faces/talking-head PIPs, **zero** street/stock B-roll, **zero** reaction memes, **zero** 3D cartoons.
> 2. **`M2` — Entertainment-First Relevance, Strict 3-Tier Verbal Callout Contract (`1 HARD_SELL + 2 MEDIUM_SELL + 1 SOFT_SELL`) & Evolving Storyline DNA (`storyArchetype` + `narrativeSkeleton`):** Classifies every passing Reel by exact product callout placement: **`SOFT_SELL`** (`100%` entertaining story/experiment with **ZERO verbal product/domain callout in speech** — product only flashes visually for `~1–2s`), **`MEDIUM_SELL`** (`85–90%` entertaining story/game/roast first with zero product mention until the **very final sentence**), and **`HARD_SELL`** (hooky showcase calling out the product **early & throughout** alongside a live demo), while extracting its 4-beat `storylineDna` (`storyArchetype` + `narrativeSkeleton` + `EMERGING_*_ARC` tags) into `active-benchmarks.json`.
> 3. **`M3` — Voiced Hook -> Problem -> Visual Proof -> CTA (`14s–70s`):** Real spoken narration (`>= 32` words, `105–235 WPM`, non-greeting `0–3s` Hook Stack) hooking a concrete pain and closing on an actionable product payoff — **zero** silent music montages.
> 4. **`M4` — Replicable in Our 50-Component Remotion Engine:** Vertical `9:16` kinetic typography + chunky vector UI cards, browser stages, split comparisons, or diagrams that map 1:1 to `~/repos/reels-factory/COMPONENT_CATALOG.md` and our 4 pinned styles (`minimalistic`, `blueprint`, `bouncy`, `tech`).
> 5. **`M5` — Craft Floor (`machineCraftScore >= 72` + Multimodal `RUBRIC.md >= 80` Discovery / `>= 85` Weekly Benchmark):** Deterministic machine pre-screen first, followed by blind pairwise `.mp4` `read_file` grading against `Golden-01-IG-DhSXCN0uq96-ReelFactory-Launch.mp4` on `~/repos/skills/skills/viral-remotion-reels/RUBRIC.md`.

---

## 1. Own-Account Performance & Winner-Loop Analyzer (`05 · LEARN`)

Reads your published Instagram Reels via Meta Graph API Insights (`views`, `reach`, `saved`, `shares`, `comments`, `ig_reels_avg_watch_time`), identifies breakout **`WINNER`** Reels vs **`SKIPPED_EARLY`** (`0–3s` hook drop-off) Reels, and generates `next-batch-recommendations.json`:

```bash
python3 ~/repos/skills/skills/ig-reels-scout/scripts/analyze_accounts.py own --limit 25 --out ~/repos/reels-factory/out/own-account-learn.json
```
*(Requires `IG_USER_ID` and `IG_ACCESS_TOKEN` in `~/repos/reels-factory/.env`.)*

---

## 2. Broad IG Discovery + `M1–M5` Mimic Gate -> Performance Ranker (`01-Weekly-Rotating`)

### Step 1 — Sweep Watchlist + Broad IG Keywords/Hashtags & Run Deterministic `M1–M5` Pre-Gate
Sweeps both `data/watchlist.json` (`accounts[]`) **and** broad Instagram keyword/hashtag queries (`saas`, `ai tool`, `web app`, `free tool`, `built a website`, `.com comment`, `comment link tool`, `chrome extension`, `#saas`, `#aitools`, `#webapp`, `#microsaas`), enriches newly discovered handles with their profile median views, enforces `M1–M5`, and ranks **only** `100%` Mimic-Eligible survivors by `outlier_multiple` (`views / median`), `views`, `likes` (`likes/views %`), and `comments` (`comments/views %` + `"Comment KEYWORD"` CTA bonus):

```bash
python3 ~/repos/skills/skills/ig-reels-scout/scripts/scout_outliers.py scout --top 8 --max-inspect 20
```
*(Uses `SCRAPECREATORS_API_KEY` -> `APIFY_API_TOKEN` -> zero-key cross-posted vertical `yt-dlp` fallback from `~/repos/reels-factory/.env`.)*

### Step 2 — Standalone Single-Video `M1–M5` Mimic-Eligibility Check
```bash
python3 ~/repos/skills/skills/ig-reels-scout/scripts/analyze_accounts.py filter-candidate \
  --mp4 <candidate.mp4> --transcript "<scribe_v1_text>" --caption "<ig_caption>" --duration <sec>
```

### Step 3 — Multimodal `.mp4` `RUBRIC.md` Gate, 3 Viral Takeaways & Automatic Watchlist Snowball (`record-rubric`)
1. Call `read_file` on each surviving candidate's **`.mp4` video+audio** AND `*-Contact-Sheet.png` alongside `Golden-01-IG-DhSXCN0uq96-ReelFactory-Launch.mp4` (`16Frame-Grid.png`).
2. Grade all 10 dimensions of `~/repos/skills/skills/viral-remotion-reels/RUBRIC.md` **AND extract an open-ended Viral Creative Teardown**:
   - **3 concrete things this Reel does well that made it go viral** (`--takeaway`, repeated 3x — hook/psychology, visual/motion craft, retention/comment trigger; NOT generic archetype labels).
   - **1 specific technique to steal in our next batch** (`--experiment`).
   - **Optional new visual/motion pattern** worth adding to `COMPONENT_CATALOG.md` (`--component-idea`).
3. Record the verdict and takeaways:
   ```bash
   python3 ~/repos/skills/skills/ig-reels-scout/scripts/scout_outliers.py record-rubric \
     --manifest ~/repos/skills/references/benchmarks/reels/weekly/<YYYY-Www>/scout-manifest.json \
     --candidate-id <Candidate-XX-slug> --rubric-score <score> \
     --m1 pass --m2 pass --m3 pass --m4 pass \
     --takeaway "1) Specific hook/story move that stopped the scroll" \
     --takeaway "2) Specific visual/motion/pacing craft detail that held retention" \
     --takeaway "3) Specific payoff/comment/share trigger that drove distribution" \
     --experiment "Concrete technique to test in our next batch" \
     --component-idea "Optional new Remotion motion/UI primitive to build" \
     --notes "Style + COMPONENT_CATALOG mapping"
   ```
   - **Strict Unique-Channel Rule (`maxReelsPerChannel: 1`):** Never repeat the same channel/creator twice in a weekly batch (enforced across both Pass 1 and backfill in `select_balanced_portfolio()`).
   - **Dual Outlier + Overall High-Performer Floor:** Weekly Rotating winners MUST be **both** an outlier for their own account (`>= 2.0x` account median, preferred `>= 3.0x`) **AND** an overall high performer (`>= 25,000` raw views, preferred `>= 50,000` views). Low-view account outliers (e.g., 4k–6k views) stay out of `weeklyRotatingFormats[]` even if their craft is strong.
   - **Auto-Snowball:** Any newly discovered creator scoring `>= 80/100` with `M1–M5 == pass` and `>= 25,000` views is **automatically added to `data/watchlist.json`** (`bucket: "snowballed_product_motion"`).
   - **Weekly Benchmark, Creative Brief & Drive Stats Report (`>= 85/100`):** Auto-populates `weeklyRotatingFormats[]` AND `weeklyCreativeBrief` (`viralTakeaways`, `experimentsToTry`, `newComponentIdeas`) in `active-benchmarks.json`. Upload the top verified survivors (`.mp4`, `-Contact-Sheet.png`) **PLUS `Weekly-Scout-Report-<YYYY-Www>.md` & `.pdf`** (containing the full Channel, Discovery Source, Views, Account Median, Outlier Multiple, Likes/%, Comments/%, **Overall & Per-Category Performance Percentiles across all scraped Reels** — `Overall`, `Views`, `Outlier`, `Likes`, `Like Rate %`, `Comments`, `Comment Rate %`, and `Within Category` — Rubric Score, 3 Viral Takeaways, Experiment to Try, and New Component Ideas) to `My Drive > work > Reels > 01-Weekly-Rotating/<YYYY-Www>/` (`19sob_4vY-4AqjiUPvsXig7LU9ltrGG8B`).

---

## 3. Standalone CLI Utilities (`scripts/`)
- `python3 ~/repos/skills/skills/ig-reels-scout/scripts/scout_outliers.py --self-test` — verifies broad discovery parsers, `M1–M5` product-selling mimic gate (`DhSXCN0uq96` PASS vs silent/trivia/`@voxdotcom` REJECT), Stage-2 ranker, and watchlist auto-snowball.
- `python3 ~/repos/skills/skills/ig-reels-scout/scripts/analyze_accounts.py --self-test` — verifies own-account analytics ranker + `M1–M5` mimic gate.
- `python3 ~/repos/skills/skills/ig-reels-scout/scripts/hookscore.py --hook "Your opening line"` — 5-signal hook scorer (`>=70` gate).
- `python3 ~/repos/skills/skills/ig-reels-scout/scripts/beats.py --reel script.txt` — spoken Reel beat timing & breath-clause auditor.
- `python3 ~/repos/skills/skills/ig-reels-scout/scripts/detect.py --reel script.txt` — anti-AI-slop spoken Reel & prose copy linter.
- `python3 ~/repos/skills/skills/ig-reels-scout/scripts/swipe.py captured.tsv` — hook-formula classifier & outlier swipe-file helper (also imported by `scout_outliers.py`).
