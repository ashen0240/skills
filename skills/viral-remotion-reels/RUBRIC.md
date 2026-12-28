# ReelFactory v5.0 Calibrated Pairwise Grading Rubric (`100-Point` · `10 Dimensions` + Hard Score Caps)

Every Reel produced by `viral-remotion-reels` — and every external candidate evaluated by `ig-reels-scout` — is graded **side-by-side in a blind pairwise comparison (`Video X` vs. `Video Y`)** against `@reelfactory.dev`'s flagship Reel **`Golden-01-IG-DhSXCN0uq96-ReelFactory-Launch.mp4`** (`~96/100` anchor).

## Mandatory Blind Pairwise Multimodal `.mp4` Protocol
1. Both independent read-only critics (`Critic A` and `Critic B`) **MUST call `read_file` on BOTH `.mp4` video+audio files** (`Video X.mp4` and `Video Y.mp4` — listening to the actual voices, breath pacing, and spoken brand pronunciation AND watching the caption arrivals and visual motion choreography in real time), plus the paired style benchmark `.mp4` and Contact Sheet / Cover PNGs.
2. **NO GRADING IN A VACUUM:** You MUST output full `D1..D10` scores (`0.0–10.0`) for **BOTH `videoX` and `videoY`** side-by-side in the same JSON.
3. **HARD SCORE CAPS ARE MANDATORY:** Never soften a real flaw into an `8/10`. Whenever any condition listed under **Hard Cap (`<= 6.0` or `0.0`)** occurs in a video, you **MUST** cap that dimension at or below the stated ceiling AND log the defect in `defects`!

---

## The 10 Calibrated Dimensions (`0.0–10.0` Points Each)

### `D1` — Voice Quality, Smooth Scene-to-Scene Flow & Brisk Breath Rhythm (`0–10`)
- **`9.0–10.0` (`DhSXCN0uq96` Bar):** Authentic, silky-smooth, expressive **ElevenLabs `eleven_v3`** creator voice at brisk native pacing (`voiceSpeed ~1.06–1.08`, `playbackRate: 1.0`) with natural human micro-inflections, conversational chest resonance, crisp **`7–15` word breath beats**, tight **`125–180ms` inter-sentence breaths** that glide seamlessly across scene transitions (zero cue-card full stops, matching `@reelfactory.dev` tempo!), `-14 ± 1 LUFS` dry studio mix, and ultra-subtle (`<= 0.14`) foley.
- **HARD CAP `<= 6.0`:**
  - Flat, robotic, or theatrical ad-announcer TTS timbre (any non-ElevenLabs or stiff delivery).
  - Sluggish delivery or awkward **`> 320ms` dead-air pauses** between sentences that make lines sound like disconnected cue cards instead of one continuous brisk human thought.
  - Any breathless run-on sentence/clause **`> 18` words** without a natural punctuation breath pause, time-stretch warble, or loud SFX stepping on speech.

### `D2` — Entertainment-First Hook Power & Strict `SOFT / MEDIUM / HARD` Sell Contract (`0–10`)
- **`9.0–10.0` (`DhSXCN0uq96` / `overbooking-bouncy` / `passwords-tech` Bar):**
  - **Entertaining Reel First, Ad Second (Universal Zero-Brand Hook):** Opens in `0–2.5s` (`5–11` punchy words) with genuine scroll-stopping entertainment — **NEVER mentioning or showing the website or product being sold in the opening Hook (`clips[0]` / `0–3s`), even for `HARD_SELL` or `MEDIUM_SELL`!** Use a fourth-wall surprise (*"Almost forty percent of your phone screen is fake."*), a painful/funny self-own bet (*"I paid two hundred dollars for zero clicks. Spot why."*), an interactive viewer game (*"One button saves your work. The other deletes everything. Pick."*), or a high-energy live rescue challenge. Instant 7th-grade clarity; zero pixel jargon; zero `"100% free / unlimited / 100% local / 0 bytes uploaded"`.
  - **Strict 3-Tier Product Callout Obedience:**
    1. **`SOFT_SELL`:** `100%` entertaining story/experiment from first word to final human punchline. **ZERO verbal mention of the product name, `.com` domain, or any CTA in the voiceover!** However, the product name (`canonicalBrand` / `<domain>.com`) **MUST appear subtly somewhere on screen** (tasteful watermark/instrument mark or clean cameo, never a loud CTA end-card).
    2. **`MEDIUM_SELL`:** `85–90%` pure entertaining story, game, mystery, or roast first (**ZERO** product name, `.com`, or `"I built"` anywhere before the final sentence!). **Calls out `<domain>.com` ONLY in the very final sentence (`<= 3s`)**.
    3. **`HARD_SELL`:** Opens with a **brand-free Hook (`clips[0]` / `0–3s`)**, then **calls out the product name right after the hook (`clips[1..2]` / `>= 3s`) & throughout (`>= 2` verbal callouts + final `<domain>.com`) AND walks through a live step-by-step visual demo across the Reel**.
- **HARD CAP `<= 6.0`:**
  - **Product/Website in Hook Breach (ALL Tiers):** Mentions or displays the product name or website being sold inside the opening Hook (`clips[0]` / `0–3s`) — even in `HARD_SELL` or `MEDIUM_SELL`.
  - **Un-hooky / Ad-First Opener:** Dry tutorial, lecture, or corporate SaaS ad openings (*"Every vertical video gets..."*, *"Posting one vertical video..."*, *"Tap your profile..."*, *"Two identical ads ran..."*, *"You waste hours..."*) that feel like an ad instead of entertainment.
  - **`SOFT_SELL` Breach:** Voiceover speaks the product name, `.com` domain, `"I built"`, or ANY CTA out loud, OR completely omits the product name visually on screen, OR parks a full sales end-card for `> 3s`.
  - **`MEDIUM_SELL` Breach:** Mentions the product name, `.com` domain, or `"I built"` anywhere before the final closing sentence.
  - **`HARD_SELL` Breach:** Puts the product/website in `clips[0]`, or hides the product name until the end instead of calling it out from `clips[1]+` alongside a live product demo.
  - Any cryptic developer/spec jargon (*"420px HUD"*, *"720px safe box"*) or choppy 2-word LinkedIn-bro fragments.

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

### `D6` — Brisk `@reelfactory.dev` Pacing, Scale Cadence & Zero Static Outer Holds (`0–10`)
- **`9.0–10.0` (`DhSXCN0uq96` Bar):** Visual composition, camera scale, or primary state shifts briskly every **`1.3s–2.0s`** (`39–60` frames) with crisp spring settle (`0.5–0.8s`) so the Reel feels energetic and matches `@reelfactory.dev`'s snappy momentum without feeling frantic.
- **HARD CAP `<= 6.0`:**
  - Holding the **same outer silhouette/camera framing for `> 2.2s` (`66` frames)** while only a tiny cursor or tint moves inside.
  - Frantic `< 1.0s` cuts with zero readable settle.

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

### `D10` — Tier-Aware Visual & Verbal Brand/Domain Gate + Payoff Discipline (`0–10` · ZERO-TOLERANCE VETO)
- **`9.0–10.0` (`DhSXCN0uq96` / `passwords-tech` Bar):**
  - **100% Exact Visual Brand & Domain Spelling + Universal Presence:** Every on-screen brand/domain appearance matches `product-registry.json` character-for-character (`SafeZoneCrop` / `safezonecrop.com`; `SplitHue` / `splithue.com`) with an unclipped `3:4` & `1:1` Cover PNG, AND **every Reel (including `SOFT_SELL`) visibly places the product name subtly somewhere on screen** (never in `clips[0]` Hook!).
  - **Tier-Exact Verbal & Visual Timing:**
    - **`SOFT_SELL`:** Voiceover speaks **ZERO** product/domain words (`spokenBrandHeard` = `"none"`), while `canonicalBrand` / `<domain>.com` appears **subtly placed on screen** (e.g. tasteful corner watermark, instrument mark, or clean subtle cameo — zero loud sales end-card).
    - **`MEDIUM_SELL`:** Product/domain is **invisible and unspoken for the first `85%`** (and never in Hook), then spoken clearly in exact canonical word order (`"safe zone crop dot com"`) **ONLY in the final sentence** with a crisp `26–36f` end hold.
    - **`HARD_SELL`:** Opening Hook (`clips[0]`) is **brand-free**, then brand is spoken clearly **right after the hook (`clips[1..2]`) & throughout (`>= 2` callouts)** during the live demo and closes on exact canonical spoken & visual `<domain>.com`.
- **HARD CAP `<= 6.0`:**
  - Product/website appears in `clips[0]` Hook (any tier), `SOFT_SELL` omits the product name visually or speaks it out loud, `MEDIUM_SELL` pitches the product before the final sentence, or `HARD_SELL` fails to call out & demo the product from `clips[1]+` onward.
- **HARD ZERO-TOLERANCE VETO (`0.0 / 10` AUTOMATIC FAIL):**
  - **ANY** misspelled, transposed, or wrong product/domain name on screen OR **ANY** slurred, transposed (`"safe crop zone"`), hyphen-spoken (`"dash"`), or wrong product name in the voiceover audio!
