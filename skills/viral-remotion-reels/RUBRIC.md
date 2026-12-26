# ReelFactory v5.0 Calibrated Pairwise Grading Rubric (`100-Point` · `10 Dimensions` + Hard Score Caps)

Every Reel produced by `viral-remotion-reels` — and every external candidate evaluated by `ig-reels-scout` — is graded **side-by-side in a blind pairwise comparison (`Video X` vs. `Video Y`)** against `@reelfactory.dev`'s flagship Reel **`Golden-01-IG-DhSXCN0uq96-ReelFactory-Launch.mp4`** (`~96/100` anchor).

## Mandatory Blind Pairwise Multimodal `.mp4` Protocol
1. Both independent read-only critics (`Critic A` and `Critic B`) **MUST call `read_file` on BOTH `.mp4` video+audio files** (`Video X.mp4` and `Video Y.mp4` — listening to the actual voices, breath pacing, and spoken brand pronunciation AND watching the caption arrivals and visual motion choreography in real time), plus the paired style benchmark `.mp4` and Contact Sheet / Cover PNGs.
2. **NO GRADING IN A VACUUM:** You MUST output full `D1..D10` scores (`0.0–10.0`) for **BOTH `videoX` and `videoY`** side-by-side in the same JSON.
3. **HARD SCORE CAPS ARE MANDATORY:** Never soften a real flaw into an `8/10`. Whenever any condition listed under **Hard Cap (`<= 6.0` or `0.0`)** occurs in a video, you **MUST** cap that dimension at or below the stated ceiling AND log the defect in `defects`!

---

## The 10 Calibrated Dimensions (`0.0–10.0` Points Each)

### `D1` — Voice Quality, Human Warmth & Breath Rhythm (`0–10`)
- **`9.0–10.0` (`DhSXCN0uq96` Bar):** Authentic, warm, expressive **ElevenLabs** creator voice at native `1.0x` (`playbackRate: 1.0`) with natural human micro-inflections, conversational chest resonance, crisp **`7–15` word breath beats**, seamless cross-scene sentence flow, `-14 ± 1 LUFS` dry studio mix, and ultra-subtle (`<= 0.14`) foley.
- **HARD CAP `<= 6.0`:**
  - Flat, robotic, or broadcast-newscaster synthetic TTS timbre (any non-ElevenLabs or lifeless delivery).
  - Any breathless run-on sentence/clause **`> 18` words** without a natural punctuation breath pause.
  - Choppy start-stop audio splices, time-stretch warble, or loud SFX stepping on speech.

### `D2` — Script Clarity, Story Character & Conciseness (`0–10`)
- **`9.0–10.0` (`DhSXCN0uq96` Bar):** Sounds like a sharp human builder sharing a concrete observation or story in crisp 7–15 word plain-English clauses (*"But nobody's actually showing you how. So I automated mine."*). Instant 7th-grade comprehension on first listen; zero pixel/spec jargon; zero banned `"100% free / unlimited / 100% local / 0 bytes uploaded"` locks.
- **HARD CAP `<= 6.0`:**
  - Reads like generic compressed SaaS ad copy ("sell, sell, sell") with zero human voice or curiosity hook.
  - Any cryptic developer/spec jargon (*"420px HUD"*, *"720px safe box"*, *"palette token"*).
  - Choppy 2-word LinkedIn-bro fragments (*"Feed looks fine. Here's why."*).

### `D3` — Literal Visual Comprehension (`Sound-Off Mute Test`) (`0–10`)
- **`9.0–10.0` (`DhSXCN0uq96` Bar):** Muting audio and covering upper-third captions, a first-time viewer watching ONLY the center stage understands within **2 seconds** what real-world thing is on screen, what is breaking, and physically sees it transform into the fixed state.
- **HARD CAP `<= 6.0`:**
  - Small, muddy, or overcrowded device interior where the broken -> fixed change does not pop instantly at a glance on mute.
  - Abstract boxes/charts (`"PAID -40%"`, `"420PX HUD"`) instead of literal visual metaphors or screens.

### `D4` — Chunky Vector Glanceability & Zero Micro-Chrome (`0–10`)
- **`9.0–10.0` (`DhSXCN0uq96` Bar):** Bold, edge-to-edge chunky vector iconography and skeleton silhouettes with **`0` to `4` stage words** at any moment (`>= 26–48px`), generous margins (`top 245px`, `bottom 390px` clear), zero text collision.
- **HARD CAP `<= 6.0`:**
  - **Dense miniature UI chrome inside mockups** (`< 22px` labels like `"Following | For You"`, `"24K"`, `"@yourbrand"`, `"New summer collection..."`, `"Safe Mask"`, `"3-App Combined Mask"`).
  - Duplicate status pills saying the same thing twice, or any cursor/badge resting on top of readable text.

### `D5` — Scene-to-Scene Fluidity, Scale Morphs & Kinetic Choreography (`0–10`)
- **`9.0–10.0` (`DhSXCN0uq96` Bar):** Continuous cinematic flow across 3–4 connected acts: camera zooms *through* focal cards into the next space, objects physically morph or shatter into the next beat, and directional whip-pans carry real optical motion blur.
- **HARD CAP `<= 6.0`:**
  - Stiff **"park-and-pan"** framing (parking one card for 8s, panning flatly sideways to a box grid, panning back to the exact same card, and hard-cutting to an end card).
  - Disconnected 8–9 widget PowerPoint swaps.

### `D6` — Pacing, Scale Cadence & Zero Static Outer Holds (`0–10`)
- **`9.0–10.0` (`DhSXCN0uq96` Bar):** Visual composition, camera scale, or primary state shifts every **`1.5s–2.5s`** with crisp spring settle (`0.6–0.9s`) so the eye never gets bored and never feels rushed.
- **HARD CAP `<= 6.0`:**
  - Holding the **same outer silhouette/camera framing for `> 2.5s` (`75` frames)** while only a tiny cursor or tint moves inside.
  - Frantic `< 1.2s` cuts with zero readable settle.

### `D7` — Playful Secondary Physics & Live On-Camera Healing (`0–10`)
- **`9.0–10.0` (`DhSXCN0uq96` Bar):** Rich overlapping follow-through physics: staggered wave cascades across grid tiles, live ticking counters, full-canvas color floods on toggle switches, tactile plug-ins, and **watching the broken UI physically glide/heal live on-camera**.
- **HARD CAP `<= 6.0`:**
  - **Off-camera "teleported" fixes** (where elements arrive already fixed after a camera pan instead of visibly gliding/healing live on-camera!).
  - Flat 2D CSS-like translations/opacity fades where elements move in rigid lockstep without staggered secondary motion.

### `D8` — Progressive Word-by-Word Blur-In Captions & Frame Sync (`0–10`)
- **`9.0–10.0` (`DhSXCN0uq96` Bar):**
  - Upper-third captions use **100% pure clean geometric sans (`Geist`)** in compact **`1–4` word single-line beats** (`#64748B` calm gray context words + `#0F172A` bold ink + max `1` `#2563EB` accent word).
  - **Progressive Word-by-Word Optical Arrival:** Unspoken future words are **completely invisible (`unmounted / opacity 0`)** until **`~5` frames before speech**, materializing word-by-word via a crisp Gaussian blur-to-sharp entrance (`blur(9px -> 0px)` + smooth slot expansion).
  - Stage visual transformations fire within `±2 frames` of the spoken trigger word.
- **HARD CAP `<= 6.0`:**
  - **Pre-parked blurry ghost words** (dumping all 4–6 words of a 2-line block onto the screen at once so unspoken words sit visibly smudged at `opacity ~0.25–0.35, blur(6px)` for `1+` seconds!).
  - Fussy mixed blue italic serif inside sans captions, sideways 1-frame flex snapping, or `> 6f` audio-visual sync drift.

### `D9` — Pinned `60/30/10` Design System Craft & Non-AI Polish (`0–10`)
- **`9.0–10.0` (`DhSXCN0uq96` Bar):** Disciplined `60/30/10` palette (`#FAF9F6` cream + `#FFFFFF` surface + `#2563EB` royal blue / `#0F172A` ink, or pinned `blueprint` / `bouncy` / `tech` tokens), bespoke vector craft, zero generic SaaS wireframe look.
- **HARD CAP `<= 6.0`:**
  - Rainbow pastel wireframe boxes (6 different pink/yellow/green/purple tile fills breaking the `60/30/10` palette), dark karaoke boxes, neon glows, or raw emojis.

### `D10` — Exact Visual & Verbal Brand/Domain Gate + Earned Payoff (`0–10` · ZERO-TOLERANCE VETO)
- **`9.0–10.0` (`DhSXCN0uq96` Bar):**
  - **100% Exact Visual Brand & Domain Spelling:** Every caption, browser bar, cover, and end-card matches the product's canonical brand & domain in `product-registry.json` character-for-character (e.g. `SafeZoneCrop` / `safezonecrop.com`; `SplitHue` / `splithue.com`).
  - **100% Exact Verbal Pronunciation & Word Order:** In the `.mp4` audio, every syllable of the product/domain name is spoken clearly in the **exact canonical word order** (e.g. `"safe zone crop dot com"` — zero slurred syllables, zero transposed words like `"safe crop zone"`, zero spoken `"dash"` or `"hyphen"`).
  - Natural earned `<domain>.com` end-card with `>= 30` frames of clean hold and unclipped `3:4` & `1:1` Cover PNG.
- **HARD ZERO-TOLERANCE VETO (`0.0 / 10` AUTOMATIC FAIL):**
  - **ANY** misspelled, transposed, or wrong product/domain name on screen OR **ANY** slurred, transposed, hyphen-spoken (`"dash"`), or wrong product name in the voiceover audio!
