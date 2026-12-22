---
name: viral-remotion-reels
description: >-
  High-retention, non-robotic short-form vertical video (1080x1920 @ 30fps) skill
  for Remotion + ElevenLabs v3. Enforces <1.1s fast-cut visual pacing, 5-layer
  motion-graphics density, continuous rhythmic background music beds, expressive
  eleven_v3 conversational voices (zero announcer bots), and 85% character/story/
  roast/experiment scripts (<=15% casual tool mention — zero infomercial hard-selling).
---

# Viral Remotion Reels & Non-Robotic Storytelling Skill

You are creating a **scroll-stopping creator Reel (`1080×1920`, `30fps`, `13s–22s`)**, NOT a corporate SaaS product commercial and NOT a static webpage floating in a black rectangle.

---

## 1. The Anti-Infomercial Script Law (`85% Story / Curiosity / Roast` · `<=15% Casual Reveal`)

Viewers swipe away in `<0.8s` when a script smells like an ad. **NEVER write "sell, sell, sell" copy!**
- **BANNED Infomercial Phrases:** *"Stop guessing..."*, *"Introducing..."*, *"Try <Tool> free today!"*, *"With just one click, export in seconds!"*, *"Are you tired of..."*, or listing product features in the first 75% of the video.
- **What Viral Scripts Actually Do (`85%` of runtime):**
  1. **Forensic Design Roast / Crime Scene:** Deadpan commentary roasting a funny, painful real-world fail (*"[sighs] Who approved a two-thousand-dollar TikTok ad where the promo code lives directly behind the mute button?"*).
  2. **Visual Experiment / Hidden Lore:** Testing something surprising (*"I stacked TikTok, Reels, and Shorts' UI buttons on top of each other—they secretly eat almost forty percent of your phone screen."*).
  3. **Chaotic First-Person Mini-Story:** Self-deprecating creator/developer panic (*"Nothing wakes you up faster than your boss slacking 'why is half the subtitle cut off?' two minutes before the client call."*).
  4. **Genuine 3-Second Eye Test / Bet:** Fast interactive visual challenge with **zero Frame-1 answer spoilers** (*"Quick eye test for editors—one of these two cuts dies on Reels. You've got three seconds."*).
  5. **Workflow Myth-Buster / Manual-Workaround Roast:** Calling out an absurd manual ritual everyone still tolerates (*"Why are people still exporting four test drafts to their phone just to check if a caption clips?"*).
- **How the Tool Appears (`<=15%` casual aside in the final 2.5–3.5 seconds):** Mention or show the URL the way a friend shares a bookmark (*"I just toss mine into safezonecrop.com before exporting so I don't embarrass myself."*).
- **Monetization Optionality Ban (HARD RULE):** **NEVER** mock paid subscriptions/paywalls and **NEVER** advertise `"100% free"`, `"free forever"`, `"unlimited"`, or `"100% local / never uploaded"` in spoken audio, on-screen captions, or end-cards — you may add paid tiers, usage limits, or server processing later!
- **Write for Spoken Imperfection:** Use contractions, short conversational fragments, abrupt pivots (`"Wait—look at the bottom right."`, `"Yeah, no."`, `"Honestly kinda wild."`), and `8–14` word micro-clips.

---

## 2. Killing the "AI Announcer Voice" Tell (`eleven_v3` + Music Bed + J-Cuts)

1. **Use `eleven_v3` (`/with-timestamps`) + Conversational Performance Cues:**
   - Include subtle inline `eleven_v3` vocal cues where natural (`[sighs]`, `[chuckles]`, `[deadpan]`, `[skeptical]`, `[curious]`) — **strip bracketed cues from visible `<KineticCaptions />`** so captions only show spoken words!
   - **BAN Overused "AI Bot" Voices:** Never use `Adam` (`pNInz6obpgDQGcFmaJgB`) or `Brian` (`nPczCjzI2devNBz1zQrb`). Rotate authentic casual voices:
     - `laura` (`FGY2WhTYpPnrIDTdsKH5`) — sassy, quirky creator attitude (Roasts & Callouts)
     - `chris` (`iP95p4xoKVk53GoZ742B`) — casual, down-to-earth guy-next-door (Experiments & Breakdowns)
     - `will` (`bIHbv24MWmeRgasZH58o`) — chill, dry indie builder (8:58 AM Stories)
     - `charlie` (`IKne3meq5aSn9XLyUdCD`) — fast, energetic Australian creator (3-Second Eye Tests)
     - `roger` (`CwhRBWXzGAHq8TQ4Fs17`) — laid-back, dry deadpan commentator (Workflow Myth-Busters)
2. **Continuous Rhythmic Music/Beat Bed (`-19dB`, Zero Sterile Silence):**
   - Dry TTS voice floating over `0.00` digital silence instantly screams AI. Every Reel MUST layer a continuous rhythmic audio bed (`audio/beds/lofi-groove-bed.wav`, `tense-tick-bed.wav`, or `upbeat-synth-bed.wav` at `volume={0.14}`) underneath the voice + timed foley SFX (`whoosh`, `pop`, `click`, `shutter`, `ding`, `buzzer`, `tick`, `notification`).
3. **Rapid Creator J-Cuts (`gapFrames: -1` or `0`, `playbackRate: 1.10–1.14`):**
   - Real short-form editors cut out every dead breath between clauses. Set `gapFrames: 0` (or `-1` slight overlap) so sentences snap with momentum.

---

## 3. High Visual Density & `<1.1s` (`<=33` Frames) Fast-Cut Choreography

**NEVER place one static card in the middle of a `50%` empty dark background.** Every composition must orchestrate **5 Simultaneous Visual Layers** and shift camera/angle/annotation **at least once every `0.8s–1.1s` (`24–33` frames)**:
1. **Layer 1 — `<KineticBackdrop />`:** Full-bleed animated grid/dot-matrix/halftone + drifting radial light + scene-by-scene palette shifts so the background is alive on every frame.
2. **Layer 2 — Full-Bleed / Split-Deck `2x` Hero Stage (`>=76%` viewport fill):** Edge-to-edge or top/bottom split `540×780@2x` / `390×780@2x` captures with continuous tracking pans, punch-zooms (`1.0x -> 1.85x`), and tilted 3D perspective cards — **zero horizontally sliced UI words**!
3. **Layer 3 — Staggered Live Graphic Callouts (`3–5` frame stagger):** Frame-driven SVG stroke-draw red circles (`<RoughCircle>`), curved pointer arrows (`<RoughArrow>`), live ticking percentage/pixel meters (`<LiveMetricTicker>`), flashing danger stripes, and floating reaction/receipt chips!
4. **Layer 4 — Center-Safe `<KineticCaptions />` (`bottom: 420–470px`, `>=80px` side margin):** Word-by-word spring-pop karaoke pills (`48–60px` bold type, active word `1.14x` bounce + highlight pill, bracketed `[sighs]` tags stripped).
5. **Layer 5 — `<WhipCutFlash />` & Clean `<EndCardCTA />`:** Crisp `4-frame` whip/flash transitions on major scene cuts; **always hide `<AnimatedCursor />` / `<TouchTapIndicator />` before `<EndCardCTA />` enters** so pointers never overlap the `.com` URL card.

---

## 4. Shared `2 Golden + 3 Weekly Rotating` Benchmark System & Remotion Discipline

- **Shared Benchmark Manifest (`~/repos/skills/references/benchmarks/reels/active-benchmarks.json`):**
  - Maintained in shared Google Drive **`My Drive > work > Reels`** (`1_91khPdCKDfnroVLYqxUG2vqf0Nl4WgH`) via the **`ig-reels-scout`** skill (`00-Golden-Formats` `1HSngoIiLwsK3oob8LTKB9dSxwd5vJIrF` + `01-Weekly-Rotating` `19sob_4vY-4AqjiUPvsXig7LU9ltrGG8B`).
  - Always inspect all 5 benchmark `*-Contact-Sheet.png` grids via `read_file` before building, and match their visual restraint (solid studio slate/editorial backdrops, real live-browser footage, zero fake `[PART 1 | $2K FAIL]` CSS dashboard header pills).
  - Neither Critic A nor Critic B can pass a Reel unless side-by-side comparison against its paired Benchmark Contact Sheet earns **`MATCHES_BENCHMARK_QUALITY: YES`**.
- **Remotion Engineering Discipline (*`remotion-dev/skills`*):**
  - Drive **100%** of motion from `useCurrentFrame()`, `useVideoConfig()`, `interpolate()`, `spring()`, and `Easing.bezier(0.16, 1, 0.3, 1)` — **never** CSS `transition`, CSS `@keyframes`, Tailwind `animate-*`, or `Math.random()`.
  - Keep key text inside the `1080×1920` safe box (`>=80px` left/right, `>=110px` top, `>=400px` bottom), and verify every `.mp4` with `node scripts/audit-reel.mjs`.
