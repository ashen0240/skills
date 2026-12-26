---
name: ig-reels-scout
description: >-
  Weekly Instagram Reels & own-account performance analyzer, strict
  DESIGNED_MOTION_UI_EDITORIAL theme-matching outlier filter, 10-dimension
  RUBRIC.md benchmark gate, and shared Google Drive Reels Benchmark Hub manager.
---

# `ig-reels-scout` v3.0 — Theme-Matched Motion-UI Reels Scout & Own-Account Performance Analyzer

Maintains the shared cross-product **Pure-AI Motion-UI Benchmark Hub** (`My Drive > work > Reels` `1_91khPdCKDfnroVLYqxUG2vqf0Nl4WgH`) AND closes the **`05 · LEARN` feedback loop** on your own Instagram account + watched pure-AI motion-UI accounts.

> **WHY EARLIER SCOUTING FAILED — AND THE STRICT v3.0 `DESIGNED_MOTION_UI_EDITORIAL` THEME LAW:**
> High raw outlier views (`views / median`) are **worthless** if the video is a silent website montage (`@framer`), a meme/stock-footage collage (`@fireship_dev`), a raw desktop screencast with MS-Paint arrows (`@hyperplexed`), a 3D Blender cartoon, or a human talking head!
> **Every candidate Reel MUST match our exact medium & theme (`DESIGNED_MOTION_UI_EDITORIAL`):**
> 1. **Structured Design-System Canvas:** Clean architectural grid or flat editorial surface (`#FFFFFF`, `#F5F4F0`, `#081E3F`, `#090A0E`) — **zero** live camera footage, **zero** stock B-roll, **zero** reaction memes, **zero** 3D cartoons.
> 2. **Voiced Conversational Studio Narrative:** Real spoken narration (`>=35` words, `115–215 WPM`, strong `0–3s` Hook Stack) teaching or proving a concrete software, AI, SaaS, or utility insight — **zero** silent music montages.
> 3. **Programmatic UI & Vector Metaphor Stage:** Kinetic editorial typography + crisp animated vector UI cards, charts, funnels, calendars, code inspectors, or schematic diagrams that translate 1:1 into `~/repos/reels-factory/COMPONENT_CATALOG.md`.
> 4. **Pre-Acceptance `RUBRIC.md` Gate (`>= 85 / 100`):** Every candidate `.mp4` MUST be watched via `read_file` and scored against `~/repos/skills/skills/viral-remotion-reels/RUBRIC.md` (`>= 85/100`, `themeMatch == "DESIGNED_MOTION_UI_EDITORIAL"`) BEFORE entering `01-Weekly-Rotating/` or `00-Golden-Formats/`.

---

## 1. Own-Account Performance & Winner-Loop Analyzer (`05 · LEARN`)

Reads your published Instagram Reels via Meta Graph API Insights (`views`, `reach`, `saved`, `shares`, `comments`, `ig_reels_avg_watch_time`), identifies breakout **`WINNER`** Reels vs **`SKIPPED_EARLY`** (`0–3s` hook drop-off) Reels, and generates `next-batch-recommendations.json`:

```bash
python3 ~/repos/skills/skills/ig-reels-scout/scripts/analyze_accounts.py own --limit 25 --out ~/repos/reels-factory/out/own-account-learn.json
```
*(Requires `IG_USER_ID` and `IG_ACCESS_TOKEN` in `~/repos/reels-factory/.env`.)*

---

## 2. Two-Gate Weekly Competitor Outlier Scout (`01-Weekly-Rotating`)

### Step 1 — Sweep Curated Motion-UI Watchlist (`data/watchlist.json` v3.0)
```bash
python3 ~/repos/skills/skills/ig-reels-scout/scripts/scout_outliers.py scout --top 8
```

### Step 2 — Deterministic Audio + Structured-Canvas Theme Pre-Filter (`analyze_accounts.py filter-candidate`)
Run on every candidate `.mp4` + `scribe_v1` transcript BEFORE visual review:
```bash
python3 ~/repos/skills/skills/ig-reels-scout/scripts/analyze_accounts.py filter-candidate \
  --mp4 <candidate.mp4> --transcript "<scribe_v1_text>" --duration <sec>
```
Automatically rejects silent montages (`<32` spoken words), abnormal WPM, weak verbal hooks (`<60`), and non-grid camera/meme/B-roll footage (`structuredCanvasRatio < 0.50`).

### Step 3 — Multimodal `.mp4` `RUBRIC.md` Gate (`>= 85/100` + Exact Theme Match)
1. Call `read_file` on the candidate's **`.mp4` video+audio** AND `*-Contact-Sheet.png` alongside `Golden-01-IG-DhSXCN0uq96-ReelFactory-Launch-16Frame-Grid.png`.
2. Grade all 10 dimensions of `~/repos/skills/skills/viral-remotion-reels/RUBRIC.md` and classify `themeMatch`:
   - **ACCEPT ONLY** if `themeMatch == "DESIGNED_MOTION_UI_EDITORIAL"`, `replicableInRemotionKit == true`, and `totalScore >= 85`.
   - Map each accepted format directly to its `COMPONENT_CATALOG.md` primitives + pinned `styleId`.
3. Upload the top 3 verified pure-AI Motion-UI formats (`.mp4`, `-Contact-Sheet.png`, Landscape Format Card PDFs) paced (`1.5s`) to `My Drive > work > Reels > 01-Weekly-Rotating/YYYY-Www/` (`19sob_4vY-4AqjiUPvsXig7LU9ltrGG8B`) and update `active-benchmarks.json`.

---

## 3. Standalone CLI Utilities (`scripts/`)
- `python3 ~/repos/skills/skills/ig-reels-scout/scripts/analyze_accounts.py --self-test` — verifies analytics winner/dropoff ranker + `DESIGNED_MOTION_UI_EDITORIAL` theme filter against `DhSXCN0uq96`.
- `python3 ~/repos/skills/skills/ig-reels-scout/scripts/hookscore.py --hook "Your opening line"` — 5-signal hook scorer (`>=75` target).
- `python3 ~/repos/skills/skills/ig-reels-scout/scripts/beats.py script.txt --target 22` — beat density & hook timing auditor.
- `python3 ~/repos/skills/skills/ig-reels-scout/scripts/detect.py script.txt` — anti-AI-slop copy linter.
