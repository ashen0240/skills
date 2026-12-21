# Step 11: Create & Render 5 Distinct High-Converting Reels (Studio Motion & Sales Engine)

## Context to Load
- ONLY `.studio/drive-manifest.json` + live `https://<domain>.com` (or local `vite preview`) + centralized factory `~/Desktop/repos/reels-factory` (`src/shared/` motion kit & `scripts/`).
- **NON-NEGOTIABLE EXECUTION RULE:**
  1. Writing a markdown plan (`REELS-PLAN.md`) without rendering real `.mp4` videos **FAILS Step 11**.
  2. **HARD BAN ON "COLOR-SWAP CLONES":** Rendering 1 composition in 3 color themes (`dark` / `light` / `whiteboard`) **FAILS Step 11**. You MUST author **5 separate Remotion compositions** implementing the **5 Structurally Distinct Conversion Archetypes** below, using **real `2x` Retina captures of the built app**, **at least 3 distinct human creator voices**, **word-timestamped kinetic captions**, and **automated `1.5s` pixel-delta verification**!

## Two-Folder Google Drive Rule
1. **Product Review Bucket (`My Drive > work > Products/<ProductName>/Reels/` — `<reelsReviewFolderId>`):** **AUTO-UPLOAD** all **5 rendered `.mp4` files** here (plus Landscape `11-Reels-Plan.pdf` in `<productFolderId>` and verbatim per-turn critic PDFs in `QA/Step-11-Reels/`).
2. **Approved Publishing Archive (`My Drive > work > Reels > <ProductName>`, parent `1_91khPdCKDfnroVLYqxUG2vqf0Nl4WgH`):** **HUMAN-GATED** — copy winners here **ONLY AFTER** the human watches `<reelsReviewFolderId>` and picks favorites!

---

## 1. The 5 Mandatory Distinct Reel Archetypes (Render ALL 5 Per Product)
Every product renders **5 structurally different `1080×1920` @ `30fps` (`15–25s`) `.mp4` videos** — each using a different scroll-stop psychology, visual layout from `src/shared/`, and rotated ElevenLabs voice (`liam`, `brian`, `will`, `jessica`):

1. **`01-speedrun-pov.mp4` — The 200% Camera-Zoom Cheat-Code Speedrun *(Voice: `liam` · Drives Bookmarks/Saves)***
   - **Hook (`0–2s`):** *"Stop spending 20 minutes `[doing painful manual task]` — watch this in 2 clicks."*
   - **Choreography:** Wrap real `2x` Retina app captures inside `<BrowserWindowFrame domain="<domain>.com">` + `<CameraRig>` zooming `1.0x -> 2.15x` onto the exact active input/button + `<AnimatedCursor>` (`Teleport + Spring Glide + Click Ripple` synced to `click.wav`) -> zoom out to reveal finished downloaded artifact.
2. **`02-split-shock.mp4` — The Before/After Laser Wipe or Top/Bottom Vs. Battle *(Voice: `brian` · Drives Cold Shares)***
   - **Hook (`0–2s`):** Pre-verbal visual contrast on **Frame 1** (*"What you think `[file/site/chart]` looks like vs. what `[client/boss/audience]` actually sees"* or Top `"Manual 15-min mess"` vs. Bottom `"3 seconds on <domain>.com"`).
   - **Choreography:** `<SplitScannerWipe beforeSrc=... afterSrc=... />` sweeping across real `before` vs. `fixed` product captures paired with `whoosh.wav` + `riser.wav` -> `ding.wav`.
3. **`03-panic-story.mp4` — The 8:58 AM Slack / iMessage Panic Story *(Voice: `jessica` or `will` · Drives Emotional Retention)***
   - **Hook (`0–2s`):** Frame-1 `<NotificationDrop appLabel="Slack" sender="Boss" timeLabel="8:58 AM" />` + `notification.wav` (*"Need the clean version before the 9am client call!"*).
   - **Choreography:** Fast cut into the real `2x` Mobile (`390×844`) or Desktop UI solving it in 4 seconds -> crisp green `"Sent ✓ 8:58 AM"` reply relief.
4. **`04-spot-the-flaw-quiz.mp4` — The 3-Second Interactive Quiz / Live Public Teardown *(Voice: `liam` or `brian` · Drives Rewatches & Comments)***
   - **Hook (`0–3s`):** Real recognizable artifact (slide, PDF, startup page, schedule) + `<CountdownQuizBar prompt="SPOT WHAT'S BROKEN" />` + `tick.wav` × 3 (*"90% of people miss the mistake hiding right here..."*).
   - **Choreography:** Drops the artifact into `<domain>.com` at `2.8s` to highlight the exact hidden culprit + 1-click fix.
5. **`05-anti-paywall-receipt.mp4` — The Greedy Paywall / 2008 Incumbent Call-Out *(Voice: `will` · Drives Direct Switching)***
   - **Hook (`0–2.5s`):** Shows the hated incumbent trap (*"Upload file... create account... enter credit card just to download your own file?!"*) slammed with `<RedXStamp label="PAYWALL TRAP" />` + `buzzer.wav` + `shutter.wav`.
   - **Choreography:** Whip-pan `whoosh.wav` into our clean `<domain>.com` UI finishing & downloading immediately (`$0 · No Login · Private in Browser`).

*(Scale Library: Once 1–2 archetypes win on TikTok/IG, Step 14 expands the full 20-Reel Matrix across Hidden Shortcut `⌘V`, Stat-Shock Opener, Myth-Buster, 3-Example Pass/Fail Scorecard, Founder Raw Voice Memo, and User-Feedback 10-Min Fix.)*

---

## 2. Studio Polish, Stimulation & Direct-Response Sales Rules (MANDATORY)
1. **Real `2x` Retina Live-App Captures (Zero Fake Toy Divs, Zero Blurry 1x Zooms):**
   - Always capture crisp `2x` Retina Desktop (`2880×1800`) and Mobile (`780×1688`) states of the **actual built app** via `scripts/capture-app-states.mjs` (plus state-specific Playwright/Chrome captures for Before, Active/Modal, and Fixed/Exported states) into `public/captures/<product>/`.
2. **Frame-Exact Audio Manifest + Word-by-Word `<KineticCaptions />` (Zero Guessed Frame Numbers!):**
   - NEVER hand-guess frame offsets! `scripts/generate-vo.mjs` calls ElevenLabs `eleven_multilingual_v2` `/with-timestamps` at `speed: 1.0` (`previous_text`/`next_text` continuity, warm `playbackRate: 1.08`, tight `4`-frame breath gap) and writes **`<style>-audio-manifest.json`** (`totalFrames`, per-clip `startFrame`/`durationInFrames`, and exact per-word `words: [{ word, startFrame, endFrame }]`).
   - Feed `manifest.clips` directly into `<Sequence>` `<Audio playbackRate={manifest.playbackRate} />` AND `<KineticCaptions clips={manifest.clips} wordsPerChunk={3} />` (`bottom >= 460px` safe zone) so every word pops and highlights on the **exact spoken millisecond** (100% effective even on mute!).
3. **The `1-2-3 Cadence` & `One-Hero-Move Rule (70% Anchored, 30% Moving)`:**
   - **Every `0.5–1.0s`:** Micro-stimulation (word-by-word spring pop + `<CameraRig>` subtle ambient float + live counter/progress bar).
   - **Every `1.5s` (`45` frames) MAX:** **ONE** hero visual event (`CameraRig` zoom/pan to focal point, `AnimatedCursor` click ripple, `SplitScannerWipe` sweep, or badge stamp) paired with one of the **9 studio WAV SFX** in `public/audio/sfx/` (`pop.wav`, `whoosh.wav`, `click.wav`, `ding.wav`, `notification.wav`, `tick.wav`, `buzzer.wav`, `riser.wav`, `shutter.wav` at `volume={0.22–0.35}`). Keep 70% of the frame anchored so the viewer's eye locks immediately onto the action.
   - **Determinism:** NEVER call `Math.random()` inside Remotion components (causes multi-thread flicker).
4. **4 Direct-Response Conversion Triggers (Sell the Tool, Don't Just Demo It!):**
   - **1. Name the Specific Enemy/Pain in `0–2s`** (ban ChatGPT fluff like *"seamless, leverage, revolutionary, game-changer"* — talk like a sharp friend on Slack).
   - **2. Show the Concrete Output Artifact** (the downloaded clean file, copied fix, or shareable URL).
   - **3. Flash Zero-Friction Proof** (`100% Free · No Login · Runs in Browser`) right at the payoff beat.
   - **4. Close Every Reel with `<EndCardCTA domain="<domain>.com" />` (`2.2s` tail):** Because TikTok/IG captions aren't clickable, display the **giant searchable `<domain>.com` address bar** + 3 Zero-Friction chips + `"★ Bookmark & save this for the next time you need it"` (drives direct `.com` type-ins, branded Google SEO searches, and algorithmic Saves!).

---

## 3. Executable `~/Desktop/repos/reels-factory` Workflow & Automated Pixel-Delta Audit
1. **Factory & SFX Health Check (macOS iCloud Safeguard):**
   ```bash
   cd ~/Desktop/repos/reels-factory
   ./node_modules/.bin/remotion --version || (rm -rf node_modules && npm ci)
   node scripts/generate-sfx.mjs
   ```
2. **Capture `2x` Retina Real-App States:**
   ```bash
   node scripts/capture-app-states.mjs <product> https://<domain>.com /
   ```
   *(Capture additional interactive states — preloaded, mid-action, fixed/exported — into `public/captures/<product>/` as needed.)*
3. **Generate Multi-Voice Word-Timestamped Audio & Manifests for All 5 Archetypes:**
   - Write 5 script JSONs in `src/products/<product>/` (`01-speedrun-script.json` [`"voice": "liam"`], `02-split-script.json` [`"voice": "brian"`], `03-panic-script.json` [`"voice": "jessica"`], `04-quiz-script.json` [`"voice": "liam"`], `05-receipt-script.json` [`"voice": "will"`], each with `highlightWords` per clip) and run:
     ```bash
     for s in src/products/<product>/*-script.json; do node scripts/generate-vo.mjs "$s"; done
     ```
4. **Build 5 Distinct Compositions (`src/shared/`), Typecheck & Render All 5 `.mp4`s:**
   - Import `CameraRig`, `AnimatedCursor`, `KineticCaptions`, `BrowserWindowFrame`, `NotificationDrop`, `SplitScannerWipe`, `CountdownQuizBar`, `RedXStamp`, and `EndCardCTA` from `../../shared`, register all 5 `<Composition width={1080} height={1920} fps={30} durationInFrames={manifest.totalFrames} />` entries in `src/Root.tsx`, verify `npx tsc --noEmit`, and render:
     ```bash
     npx remotion render src/index.ts <CompId> out/<product>/<01-archetype>.mp4 --codec=h264
     ```
5. **Run Objective `1.5s` Pixel-Delta Stimulation Audit (`scripts/audit-reel.mjs`) on ALL 5 MP4s:**
   ```bash
   node scripts/audit-reel.mjs <CompId> out/<product>/<01-archetype>.mp4 <totalFrames>
   ```
   *(Automatically extracts a complete `1.5s` [`45`-frame] PNG contact strip per Reel into `out/<product>/frames/<CompId>/` AND **fails exit `1`** if any consecutive `1.5s` interval has `<2.5%` pixel change!)*
6. **Visual Dual-Critic Gate (`>=85%` on ALL 5 Reels) & `QA/Step-11-Reels/Turn-N` Bot Reports:**
   - Create `Step-11-Reels` inside `<qaFolderId>`. On **every turn `N` (`1..3`)**, Critic A and Critic B visually inspect **all 5 Reels' `1.5s` PNG keyframe strips** via `read_file` + scripts, score **each of the 5 Reels individually**, and upload verbatim `Turn-<N>-Critic-A-Rubric.pdf` and `Turn-<N>-Critic-B-Freeform.pdf` to `QA/Step-11-Reels/`.
7. **Upload Landscape `11-Reels-Plan.pdf` + All 5 `.mp4`s to Google Drive:**
   - Embed all 5 Reels' `1.5s` keyframe contact strips, `audit-reel.mjs` pixel-delta tables, scripts, and 5-row Dual-Critic scores into `docs/steps/11-Reels-Plan.md` -> render `11-Reels-Plan.pdf` (`--landscape`), upload to `<productFolderId>`, upload all 5 `.mp4`s to `<reelsReviewFolderId>`, and refresh `00-Executive-Summary.pdf`.

## Automated Gate (Objective Pass/Fail)
- `5` separate `.tsx` archetype compositions (`npx tsc --noEmit` exits `0`) using `>=3` distinct voices + real `2x` Retina captures in `public/captures/<product>/` + frame-exact `*-audio-manifest.json` files.
- `node scripts/audit-reel.mjs` exits `0` on **all 5 `.mp4`s** (`>200KB` each, `0` frozen `>1.5s` intervals).
- `gdrive readonly ls <reelsReviewFolderId>` confirms all 5 `.mp4`s; `gdrive readonly ls <productFolderId>` confirms `11-Reels-Plan.pdf`; `gdrive readonly ls <stepQaFolderId>` confirms `Turn-N-Critic-*.pdf`.

## Dual-Critic Confidence Gate (Required: >=85% from BOTH Critics on ALL 5 Reels)
- **Critic A (Motion Craft, Audio-Manifest Sync & Safe-Zone Rubric):** Inspects every `1.5s` keyframe strip to verify `2x` Retina sharpness under `200%` `<CameraRig>` zoom, `bottom >= 460px` / `right >= 132px` safe zones, zero text clipping, and `One-Hero-Move` clarity -> uploads `Turn-<N>-Critic-A-Rubric.pdf` (5-row score table).
- **Critic B (Direct-Response TikTok Scroller & Conversion Copywriter):** Grades **Thumb-Stop Power, True Structural Distinctness Across All 5 Reels, & `.com` Sales Conversion** (*"Do these look like 5 genuinely different viral creator formats? Does every one make me itch to type `<domain>.com` or hit Save?"*) -> uploads `Turn-<N>-Critic-B-Freeform.pdf` (5-row score table).
- Re-choreograph and re-render any Reel scoring `<85%` (max 3 turns) until **all 5 pass `>=85%` from both critics**.

## Human Gate (REQUIRED — 2 min)
Watch the **5 distinct candidate `.mp4` Reels** in `My Drive > work > Products/<ProductName>/Reels/`, pick your top winners, and approve promoting winners to `My Drive > work > Reels > <ProductName>` for TikTok, Instagram Reels, and YouTube Shorts.
