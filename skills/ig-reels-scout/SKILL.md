---
name: ig-reels-scout
description: >-
  Weekly Instagram Reels & vertical short-form viral outlier scraper, multimodal
  8-frame contact-sheet + ElevenLabs scribe_v1 [0.0s] audio deconstructor, and
  shared cross-product Google Drive Reels Benchmark Hub manager. Maintains
  evergreen 00-Golden-Formats + 3 weekly 01-Weekly-Rotating outlier video
  formats in My Drive > work > Reels so every product's Step 09 Reels match
  current real-world top performers.
---

# `ig-reels-scout` — Weekly Viral Reels Outlier Scout & Shared Benchmark Hub

Maintains a **shared, cross-product Reels Benchmark System** (outside any single product folder, in **`My Drive > work > Reels`** `1_91khPdCKDfnroVLYqxUG2vqf0Nl4WgH`):
- **`00-Golden-Formats/` (`1HSngoIiLwsK3oob8LTKB9dSxwd5vJIrF`):** 2 evergreen Golden Reference Formats (user-selected screen recordings or promoted all-time winners) used on **every** product launch.
- **`01-Weekly-Rotating/` (`19sob_4vY-4AqjiUPvsXig7LU9ltrGG8B`):** Dated weekly folders (`YYYY-Www/`) holding the **3 highest-performing outlier formats of the week** (reference `.mp4`s + 8-frame `ffmpeg` contact sheets + Format Blueprint PDFs + master `Weekly-Outlier-Report-YYYY-Www.pdf`).

Synthesizes the MIT `14k★` `Jakeschincariol/instagram-agent-skill` (`swipe.py`, `hookscore.py`, `beats.py`, `detect.py`, 26 hook formulas), `ScrapeCreators`/`Apify` proxy-safe Instagram Reels adapters, Ava Yuergens's multi-frame contact-sheet `[0.0s]` audio method, and ElevenLabs `scribe_v1` audio-event transcription.

---

## 1. End-to-End Weekly Scout Workflow (`Run Once a Week` or On-Demand)

### Step 1: Sweep Watchlist & Deconstruct Statistical Outliers (`views / account_median`)
Run the deterministic scout across `data/watchlist.json` (`direct`, `adjacent`, and `outsized` creator buckets):
```bash
python3 ~/repos/skills/skills/ig-reels-scout/scripts/scout_outliers.py scout --top 5
```
- **Auto-Detected Data Layer (Zero Personal IG Login Risk):**
  1. Uses **ScrapeCreators** (`/v1/instagram/user/reels`) if `SCRAPECREATORS_API_KEY` is in `.env`
  2. Else uses **Apify** (`apify/instagram-reel-scraper`) if `APIFY_API_TOKEN` is in `.env`
  3. Else sweeps live cross-posted creator vertical feeds (`public-crossposted-vertical` via `~/repos/skills/bin/yt-dlp`).
- **Why Outlier Multiples Beat Raw Views:** Ranks every Reel by `views / account_median_views` (`>=2.0x–5.0x+` + `>=50k` cold views) across diverse creators, downloads the top 5 diverse `.mp4`s, measures real `ffmpeg` scene-cut cadence (`avg_sec_per_cut`), renders an **8-frame `4×2` Contact Sheet PNG** (`0.25s` hook frame through final CTA), transcribes `[0.0s]` speech + `[sighs]`/`[music]` events via ElevenLabs `scribe_v1`, and runs `hookscore.py` + `beats.py`.

### Step 2: Multimodal Vision Triage & Pick the 3 Winning Rotating Formats
1. Call `read_file` on **every candidate's `*-Contact-Sheet.png`** + `scout-manifest.json`.
2. Classify each candidate's **Faceless Produceability**:
   - **`FACELESS_DIRECT`:** 100% faceless screen capture, UI zoom, optical magnifier, document/photo breakdown, or motion graphics -> directly reproducible 1:1 in `~/repos/reels-factory`.
   - **`HYBRID_ADAPTABLE`:** Talking-head opener + strong visual/screen demo -> keep the **verbal hook formula, cut speed, and visual B-roll structure**, and translate the talking-head shots into live Playwright `2x` browser captures + real photography/documents (never uncanny AI avatars).
   - **Discard** skits, stunts, or physical vlogs that cannot translate cleanly to faceless software/utility storytelling.
3. Select the **Top 3 Distinct Rotating Formats of the Week** (`Format-01`, `Format-02`, `Format-03`).

### Step 3: Compile the 4 Deliverables & Upload to Shared Google Drive (`01-Weekly-Rotating/YYYY-Www/`)
For each weekly run:
1. Write **3 Individual Format Blueprint Cards** (`Format-01-<slug>-Card.md`..`03`) and **1 Master Landscape Report** (`Weekly-Outlier-Report-<YYYY-Www>.md`), embedding the 8-frame contact sheets and specifying:
   - **Outlier Proof:** Creator, Views vs. Account Median, Outlier Multiple (`e.g. 6.8x`), Duration, Measured Cut Cadence (`sec/cut`).
   - **Frame-1 (`0.25s`) Visual Hook + Verbatim `[0.0s]` Spoken Hook** (`hookscore.py` score & 26-formula ID).
   - **Fill-in-the-Blank Script & Visual Beat Skeleton** (adaptable to *any* studio web product while strictly obeying the **Monetization Optionality Law** — zero `"100% free"`, `"unlimited"`, or `"100% local / 0 bytes uploaded"` claims!).
   - **Remotion `reels-factory` Camera & Layer Recipe** (live Playwright browser capture state, zoom curve, callout overlay, audio bed, and loop word).
2. Render PDFs via `node ~/repos/skills/scripts/export-step-pdf.mjs ... --landscape`.
3. Create `YYYY-Www` inside `01-Weekly-Rotating` (`19sob_4vY-4AqjiUPvsXig7LU9ltrGG8B`) and upload via `upload-drive-safe.mjs`:
   - `Weekly-Outlier-Report-<YYYY-Www>.pdf`
   - All 3 `Format-0N-<slug>-Reference.mp4` videos
   - All 3 `Format-0N-<slug>-Contact-Sheet.png` frame grids
   - All 3 `Format-0N-<slug>-Card.pdf` blueprint cards
4. Update `~/repos/skills/references/benchmarks/reels/active-benchmarks.json` pointing to the active `00-Golden-Formats` + latest `01-Weekly-Rotating` 3 formats so `Step 09` builders and Blind Critics load them automatically!

---

## 2. Importing a User's Screen-Recorded Golden Reel (`00-Golden-Formats`)

Whenever the user screen-records or drops a favorite `.mp4` Reel:
```bash
python3 ~/repos/skills/skills/ig-reels-scout/scripts/scout_outliers.py import-golden /path/to/recording.mp4 --name "Format Name" --notes "Why this hits the quality bar"
```
Then inspect its generated `Golden-<slug>-Contact-Sheet.png`, render `Golden-<slug>-Blueprint.pdf`, upload `.mp4` + `.png` + `.pdf` to **`My Drive > work > Reels > 00-Golden-Formats`** (`1HSngoIiLwsK3oob8LTKB9dSxwd5vJIrF`), and register it in `active-benchmarks.json`.

---

## 3. Standalone Script Utilities (`scripts/`)
- `python3 scripts/hookscore.py --hook "Your opening line"` — 5-signal hook scorer (`>=70` STRONG)
- `python3 scripts/beats.py script.txt --target 22` — flags hooks `>3.0s`, static beats `>4.0s`, and missing replay loops
- `python3 scripts/detect.py script.txt` — 5-signal human-vs-AI script linter (`PASS` required before ElevenLabs `eleven_v3` synthesis)
- `python3 scripts/swipe.py captured.tsv` — manual TSV outlier ranker
