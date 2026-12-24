---
name: ig-reels-scout
description: >-
  Weekly Instagram Reels & vertical short-form viral outlier scraper, multimodal
  8-frame contact-sheet + ElevenLabs scribe_v1 [0.0s] audio deconstructor, and
  shared cross-product Google Drive Reels Benchmark Hub manager. Enforces the
  100% AI-Only / Code-Rendered Motion-UI Benchmark Rule across evergreen
  00-Golden-Formats + 3 weekly 01-Weekly-Rotating outlier video formats in
  My Drive > work > Reels.
---

# `ig-reels-scout` — Weekly Pure-AI Motion-UI Reels Outlier Scout & Benchmark Hub

Maintains a **shared, cross-product Pure-AI Reels Benchmark System** (outside any single product folder, in **`My Drive > work > Reels`** `1_91khPdCKDfnroVLYqxUG2vqf0Nl4WgH`):
- **`00-Golden-Formats/` (`1HSngoIiLwsK3oob8LTKB9dSxwd5vJIrF`):** Evergreen **100% AI-generated / code-rendered motion-UI benchmarks** (anchored by `@reelfactory.dev` `DhSXCN0uq96` + the 4 canonical styles: `Minimalistic`, `Blueprint`, `Bouncy`, `Tech`) used on **every** product launch.
- **`01-Weekly-Rotating/` (`19sob_4vY-4AqjiUPvsXig7LU9ltrGG8B`):** Dated weekly folders (`YYYY-Www/`) holding the **3 highest-performing 100% AI / code-rendered motion-UI outlier formats of the week** (reference `.mp4`s + 8-frame contact sheets + Format Blueprint PDFs + master `Weekly-Outlier-Report-YYYY-Www.pdf`).

> **HARD RULE — 100% AI-ONLY / CODE-RENDERED VISUAL BENCHMARKS (`ZERO HUMAN TALKING HEADS`):**
> Every video saved into `00-Golden-Formats` or `01-Weekly-Rotating` MUST be **100% AI-generated / code-rendered faceless motion graphics or animated software UI** (`AI_CODE_NATIVE` — zero human talking heads, zero webcam PIP bubbles, zero physical hands or cameras filming a laptop monitor!).
> Why: Our Remotion engine renders pure programmatic UI, vector motion diagrams, and `2x` browser captures. Comparing a code-rendered Reel against a human talking-head video breaks pairwise visual benchmarking. (If a human creator's verbal hook formula performs well, extract **only** the text formula into `data/hooks.json` — **never** store human-filmed `.mp4`s in the visual benchmark folders.)

---

## 1. End-to-End Weekly Scout Workflow (`Run Once a Week` or On-Demand)

### Step 1: Sweep Pure-AI / Motion-UI Watchlist & Deconstruct Statistical Outliers (`views / account_median`)
Run the deterministic scout across `data/watchlist.json` (prioritizing pure-AI motion-graphics & software-UI accounts like `@reelfactory.dev` and faceless code-to-video / product-motion creators):
```bash
python3 ~/repos/skills/skills/ig-reels-scout/scripts/scout_outliers.py scout --top 8
```
- **Auto-Detected Data Layer (Zero Personal IG Login Risk):**
  1. Uses **ScrapeCreators** (`/v1/instagram/user/reels`) if `SCRAPECREATORS_API_KEY` is in `.env`
  2. Else uses **Apify** (`apify/instagram-reel-scraper`) if `APIFY_API_TOKEN` is in `.env`
  3. Else sweeps public vertical feeds / IG Reels URLs via `~/repos/skills/bin/yt-dlp --js-runtimes node`.
- Ranks candidates by `views / account_median_views` (`>=2.0x–5.0x+`), downloads candidate `.mp4`s, measures `ffmpeg` scene-cut cadence (`avg_sec_per_cut`), renders an **8-frame `4×2` Contact Sheet PNG**, transcribes `[0.0s]` word-level speech via ElevenLabs `scribe_v1`, and runs `hookscore.py` + `beats.py`.

### Step 2: Multimodal Vision Triage — Strict `AI_CODE_NATIVE` Filter
1. Call `read_file` on **every candidate's `*-Contact-Sheet.png`** + `scout-manifest.json`.
2. Enforce the **`AI_CODE_NATIVE` Eligibility Gate**:
   - **`ACCEPT (AI_CODE_NATIVE)`:** 100% programmatic motion graphics, animated typography, vector diagrams, code/UI window choreography, or clean browser capture animations with zero human camera footage.
   - **`REJECT IMMEDIATELY`:** Any frame showing a human face, talking head, presenter avatar, physical room/desk filmed with a camera, or unstyled screen-recording dump.
3. Select the **Top 3 Distinct Pure-AI Rotating Formats of the Week** (`Format-01`, `Format-02`, `Format-03`).

### Step 3: Compile Deliverables & Upload Paced to Shared Google Drive (`01-Weekly-Rotating/YYYY-Www/`)
1. Write **3 Format Blueprint Cards** (`Format-01-<slug>-Card.md`..`03`) + **1 Master Landscape Report** (`Weekly-Outlier-Report-<YYYY-Www>.md`), documenting:
   - **Outlier & Pacing Metrics:** Source account, Views / Engagement vs. Account Median, Duration, Scene-Cut & State-Mutation Cadence.
   - **Visual System Spec:** Canvas hex + grid spacing, typography hierarchy, caption highlight style, accent color budget (60/30/10), and camera/focus behavior.
   - **Hook Stack (`0–10s`) + Sentence-to-Scene Skeleton** (strictly obeying the **Monetization Optionality Law** — zero `"100% free"`, `"unlimited"`, or `"100% local / 0 bytes uploaded"` claims).
2. Render PDFs via `node ~/repos/skills/scripts/export-step-pdf.mjs ... --landscape`.
3. Check existing files first (`gdrive readonly ls <folder_id> --json`) and upload sequentially with `1.5s` pacing + exponential backoff on `RATE_LIMIT_EXCEEDED`.
4. Update `~/repos/skills/references/benchmarks/reels/active-benchmarks.json`.

---

## 2. Importing a User-Approved Pure-AI Golden Reference Reel (`00-Golden-Formats`)

Whenever the user shares a high-bar pure-AI Instagram Reel URL (such as `https://www.instagram.com/reel/DhSXCN0uq96/`) or `.mp4`:
1. Download `1080×1920` `.mp4` via `~/repos/skills/bin/yt-dlp --js-runtimes node --ffmpeg-location ~/repos/skills/bin "<url>"`.
2. Render both an **8-frame (`4×2`)** and **16-frame (`4×4`)** contact sheet PNG and inspect them via `read_file` to confirm `100% AI_CODE_NATIVE` (zero human camera footage).
3. Transcribe full word-timed `[0.0s]` script via ElevenLabs `scribe_v1` and extract its color tokens, spatial zones, caption mechanics, and scene transitions.
4. Upload `.mp4` + contact sheets + updated architecture/format doc to **`My Drive > work > Reels > 00-Golden-Formats`** (`1HSngoIiLwsK3oob8LTKB9dSxwd5vJIrF`) and register it in `active-benchmarks.json`.

---

## 3. Standalone Script Linter Utilities (`scripts/`)
- `python3 ~/repos/skills/skills/ig-reels-scout/scripts/hookscore.py --hook "Your opening line"` — 5-signal hook scorer (`>=70` STRONG required for Gate 1)
- `python3 ~/repos/skills/skills/ig-reels-scout/scripts/beats.py script.txt --target 24` — flags hooks `>3.0s` and sluggish beats `>4.0s` (Gate 2)
- `python3 ~/repos/skills/skills/ig-reels-scout/scripts/detect.py script.txt` — 5-signal anti-AI-slop copy linter (`PASS` required before `eleven_v3` TTS)
- `python3 ~/repos/skills/skills/ig-reels-scout/scripts/swipe.py captured.tsv` — TSV outlier multiple ranker
