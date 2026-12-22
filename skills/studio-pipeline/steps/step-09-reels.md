# Step 09: Create & Render 5 High-Density, Character-Driven Reels (`eleven_v3` + Music Bed)

## Context to Load
- **MANDATORY FIRST READ:** `~/repos/skills/skills/viral-remotion-reels/SKILL.md` (High-density `<1.1s` fast-cut motion, `eleven_v3` expressive conversational voices + continuous rhythmic music beds, and `85% story/character/roast / <=15% casual tool reveal` script contract).
- ONLY `.studio/drive-manifest.json` + Step 01's pre-cleared `<winning-name>.com` + live `https://<project-name>.pages.dev` URL + centralized factory `~/repos/reels-factory` (`src/shared/` & `scripts/`).
- **HARD RULES:** Writing a text plan alone **FAILS Step 09**. Color-swap clones **FAIL Step 09**. Infomercial "sell, sell, sell" scripts or overused `Brian`/`Adam` announcer voices **FAIL Step 09**. Author **5 separate Remotion compositions** implementing the **5 Character & Curiosity Archetypes** below!

## 1. The 5 Mandatory Character & Curiosity Archetypes (`85%` Story/Entertainment · `<=15%` Casual Mention)
1. **`01-forensic-roast.mp4` — Forensic Design-Fail Crime Scene / Roast *(Voice: `laura` — sassy creative director)***
   - Opens on a funny, painful real-world artifact mistake -> rapid `<1.0s` punch-zooms + hand-drawn `<RoughCircle>` / `<RoughArrow>` + live pixel/percentage collision counter exposing the disaster -> casual 3-second fix & bookmark drop at the end.
2. **`02-visual-experiment.mp4` — Surprising Multi-Layer Experiment / Hidden Lore *(Voice: `chris` — curious casual creator)***
   - Tests a wild visual truth (e.g., stacking every platform's dead zones or stripping hidden metadata layers live) with full-bleed split-deck scans, ticking `<LiveMetricTicker>` counters, and fast whip-cuts -> tool appears naturally as the viewport running the experiment.
3. **`03-panic-monologue.mp4` — Chaotic 8:58 AM First-Person Creator Story *(Voice: `will` — dry, self-deprecating humor)***
   - Expressive `[sighs]` opening + `<NotificationDrop />` (`notification.wav`) -> fast comedic monologue + `390×780@2x` mobile `<TouchTapIndicator />` rescue -> `"Sent 8:59 AM"` punchline.
4. **`04-eye-test-challenge.mp4` — "Bet You Miss It" 3-Second Eye Test *(Voice: `charlie` — fast energetic challenge)***
   - Side-by-side / A-vs-B visual puzzle + `<CountdownQuizBar />` (`tick.wav` × 3) with **ZERO Frame-1 answer spoilers** -> `2.7s` X-ray overlay slam revealing what 90% of people miss.
5. **`05-workflow-myth-buster.mp4` — Counter-Intuitive Workflow Myth-Buster / Manual-Workaround Roast *(Voice: `roger` — laid-back deadpan commentator)***
   - Roasts the tedious old manual workaround people still waste 20 minutes doing (`<RedXStamp />` + `buzzer.wav` + `shutter.wav`) -> whip-pan into `"Anyway, I just drop mine into <winning-name>.com before exporting so I don't eyeball it."` (**HARD BAN:** Never run "anti-paywall" rants or claim `"100% free"`, `"unlimited"`, or `"100% local"` — preserve future monetization optionality!)

## 2. 5-Layer Visual Density, `<1.1s` Pacing, `eleven_v3` Voices & Continuous Music Bed
- **True CDP `2x` Retina Captures (`540×780@2x`, `390×780@2x`, `1280×800@2x`):** Run `node scripts/capture-app-states.mjs <product> https://<project-name>.pages.dev /` so vertical `9:16` stages fill `>=76%` of the screen with **zero 50% empty black voids** and **zero horizontally sliced words**!
- **5 Simultaneous Visual Layers (`<1.1s` / `<=33`-Frame Visual Shift Budget):**
  1. `<KineticBackdrop />` (animated dot-matrix/grid + drifting color mood shifts per scene — never flat static black)
  2. Full-bleed / `<SplitDeckStage />` `2x` interactive stage with continuous Ken Burns tracking, punch-zooms, and whip-cuts
  3. Staggered (`3–5` frames) `<RoughCircle />`, `<RoughArrow />`, `<LiveMetricTicker />`, and floating receipt/callout chips
  4. Center-safe word-by-word `<KineticCaptions />` (`bottom: 430–470px`, active-word `1.14x` pop + highlight pill, bracketed `[sighs]` tags stripped)
  5. `<WhipCutFlash />` transitions + auto-hidden cursor/tap indicators before `<EndCardCTA />` enters!
- **`eleven_v3` Expressive Audio + Continuous Rhythmic Music Bed (`scripts/generate-vo.mjs` & `scripts/generate-sfx.mjs`):**
  - `generate-vo.mjs` uses **`eleven_v3`** (`/with-timestamps`, SHA-256 cached `$0` re-runs, `gapFrames: 0` rapid J-cut creator cadence, `playbackRate: 1.11`, inline `[sighs]`/`[chuckles]`/`[deadpan]` cues stripped from caption tokens).
  - Mix one of the synthesized rhythmic beds (`audio/beds/lofi-groove-bed.wav`, `tense-tick-bed.wav`, `upbeat-synth-bed.wav` at `volume={0.14}`) continuously across every frame + timed WAV foley SFX so the voice **never** sits over sterile digital silence!

## 3. Automated `1.0s` Fast-Pacing Audit, Blind Visual Critics & Drive Upload (`upload-drive-safe.mjs`)
1. Render all 5 `.mp4`s (`npx remotion render src/index.ts <CompId> out/<product>/<file>.mp4 --codec=h264`) and run **`node scripts/audit-reel.mjs <CompId> out/<product>/<file>.mp4 <totalFrames>`** on **all 5** (`1.0s` / `30-frame` PNG contact strips + `<1.0s` pixel-delta motion gate + non-silent audio stream verification).
2. Spawn **Blind Adversarial Critic A & Critic B** (never reveal the `85%` threshold!) to inspect all 5 Reels' `1.0s` PNG strips AND script JSONs against `viral-remotion-reels/SKILL.md` (explicitly rejecting "sell, sell, sell" ad copy, empty dark voids, sliced text, or slow pacing), score **all 5 individually**, and upload verbatim `Turn-<N>-Critic-*.pdf` reports to `QA/Step-09-Reels/`. Re-render any Reel `<85%` (max 3 turns).
3. Upload Landscape `09-Reels-Plan.pdf` (`--landscape`) to `<productFolderId>`, upload **all 5 `.mp4`s** to `<reelsReviewFolderId>` (`Products/<ProductName>/Reels/`), and refresh `00-Executive-Summary.pdf`.

## Human Gate
**NONE Here — Feeds Directly Into `Step 10` (Unified Go-Live Gate)**!
