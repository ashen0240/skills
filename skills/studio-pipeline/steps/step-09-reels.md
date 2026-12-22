# Step 09: Create & Render 5 Benchmark-Matched Reels (`2 Golden + 3 Weekly Rotating` · Pairwise Gate)

## Context to Load
- **MANDATORY FIRST READ:** `~/repos/skills/skills/viral-remotion-reels/SKILL.md` + **`~/repos/skills/references/benchmarks/reels/active-benchmarks.json`** (maintained weekly by `ig-reels-scout` in shared Google Drive `My Drive > work > Reels` `1_91khPdCKDfnroVLYqxUG2vqf0Nl4WgH`).
- ONLY `.studio/drive-manifest.json` + Step 01's pre-cleared `<winning-name>.com` + live `https://<project-name>.pages.dev` URL + centralized factory `~/repos/reels-factory` (`src/shared/` & `scripts/`).
- **HARD RULES:** Writing a text plan alone **FAILS Step 09**. Synthetic CSS `<div>` mockups pretending to be websites on a dark dotted grid **FAIL Step 09**. Infomercial "sell, sell, sell" scripts, overused `Brian`/`Adam` voices, or any `"100% free / unlimited / 100% local / 0 bytes uploaded"` claim **FAIL Step 09**.

## 1. The `2 Golden + 3 Weekly Rotating` Format Lineup (Shared Across All Products)
Load `~/repos/skills/references/benchmarks/reels/active-benchmarks.json` and call `read_file` on **all 5 benchmark `*-Contact-Sheet.png` files** BEFORE authoring compositions:
1. **`Reel #1` & `Reel #2` — Shared Evergreen `00-Golden-Formats` (`My Drive > work > Reels > 00-Golden-Formats` `1HSngoIiLwsK3oob8LTKB9dSxwd5vJIrF`):**
   - Implement the 2 permanent Golden Reference Formats in `active-benchmarks.json -> goldenFormats[0..1]` (matching their exact canvas framing, real-browser capture aesthetic, camera zoom physics, and minimalism).
2. **`Reel #3`, `Reel #4`, & `Reel #5` — Latest `01-Weekly-Rotating` Top 3 Outlier Formats (`My Drive > work > Reels > 01-Weekly-Rotating/<YYYY-Www>` `19sob_4vY-4AqjiUPvsXig7LU9ltrGG8B`):**
   - Implement the 3 current top-performing outlier formats in `active-benchmarks.json -> weeklyRotatingFormats[0..2]` (reading each format's `*-Card.md` + `*-Contact-Sheet.png` for its exact `[0.0s]` hook formula, measured cut cadence, silent-music vs. deadpan-VO signature, and visual layout).
   - *(If `activeWeek` is `>7` days old, run `ig-reels-scout` first to refresh the week's top 3 rotating outlier formats!)*
3. **Mechanical Pre-VO Script Verification (`ig-reels-scout/scripts/`):**
   - For every voiced Reel, lint the script BEFORE calling ElevenLabs `eleven_v3`:
     - `python3 ~/repos/skills/skills/ig-reels-scout/scripts/hookscore.py --hook "<0-3s line>"`
     - `python3 ~/repos/skills/skills/ig-reels-scout/scripts/beats.py <script.txt> --target 20` (hook `<=3.0s`, zero beats `>4.0s`)
     - `python3 ~/repos/skills/skills/ig-reels-scout/scripts/detect.py <script.txt>` (zero AI-slop phrasing)
   - For silent `[instrumental music]` showcase formats (like `Objection Flip -> Beat-Synced Browser Showcase`), skip VO and sync real browser cuts directly to the music bed (`1.4s–1.8s / cut`).

## 2. Real Live-Browser Captures, Benchmark Restraint & Audio Craft
- **True CDP `2x` Retina Real-Browser Captures (`540×780@2x`, `390×780@2x`, `1280×800@2x`):** Run `node scripts/capture-app-states.mjs <product> https://<project-name>.pages.dev /` using **real photographs/PDFs/datasets** (never synthetic SVG placeholder boxes!) so vertical `9:16` stages fill `>=76%` of the screen with **zero horizontally sliced words**!
- **Match Benchmark Visual Restraint (Kill AI-Remotion Clutter):**
  - When a benchmark uses a clean solid `#28282E` or `#EB4A1A` or `#0F1014` studio canvas with borderless typography and hand-drawn white stroke arrows (`@hyperplexed` / `@figma` / `@fireship_dev`), **match that exact clean studio canvas** — do NOT slap `[PART 1 · $2K FAIL]` dashboard header pills or cluttered dotted grids onto it!
- **`eleven_v3` Expressive Audio + Continuous Rhythmic Music Bed (`scripts/generate-vo.mjs` & `scripts/generate-sfx.mjs`):**
  - Voiced formats use **`eleven_v3`** (`/with-timestamps`, SHA-256 cached, `gapFrames: 0` J-cut cadence, `playbackRate: 1.11`, inline `[sighs]`/`[deadpan]` cues stripped from visible captions) over a continuous `-19dB` music bed (`audio/beds/*.wav`) + timed foley SFX.

## 3. Automated `1.0s` Audit + Hard Pairwise Benchmark Gate (`MATCHES_BENCHMARK_QUALITY: YES`)
1. Render all 5 `.mp4`s and run **`node scripts/audit-reel.mjs <CompId> out/<product>/<file>.mp4 <totalFrames>`** on **all 5** (`1.0s` pixel-delta gate + audio stream check + Monetization Optionality regex check banning `"100% free / unlimited / 100% local / 0 bytes uploaded"`).
2. **Hard Pairwise Visual Benchmark Gate (`Critic A` & `Critic B`):**
   - Both fresh blind critics MUST call `read_file` on **each Reel's extracted `1.0s` PNG frames RIGHT NEXT TO its paired Benchmark `*-Contact-Sheet.png`** from `active-benchmarks.json`.
   - Every Reel MUST receive **`MATCHES_BENCHMARK_QUALITY: YES`** (and **`>=85%`**) from **BOTH** critics. Any `MATCHES_BENCHMARK_QUALITY: NO` automatically fails that Reel and forces a genuine visual/pacing re-render (max 3 turns, uploading verbatim `Turn-<N>-Critic-*.pdf` reports to `QA/Step-09-Reels/`).
3. Upload Landscape `09-Reels-Plan.pdf` (`--landscape`) to `<productFolderId>`, upload **all 5 `.mp4`s** to `<reelsReviewFolderId>` (`Products/<ProductName>/Reels/`), and refresh `00-Executive-Summary.pdf`.

## Human Gate
**NONE Here — Feeds Directly Into `Step 10` (Unified Go-Live Gate)**!
