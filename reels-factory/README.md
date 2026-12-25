# Reels Factory (`~/Desktop/repos/reels-factory` — Studio Motion & Conversion Engine)

Centralized Remotion (`1080×1920` @ `30fps`) + ElevenLabs (`eleven_multilingual_v2` `/with-timestamps`) short-form video factory used by `studio-pipeline` **Step 11** and **Step 14**.

## Shared Studio Motion Kit (`src/shared/`)
- **`CameraRig`** — Virtual 2D/2.5D focal-point cinema camera (`1.0x -> 2.3x` critically-damped spring zoom/pan + deterministic ambient float + top retention progress bar) built for `2x` Retina real-app screenshots.
- **`AnimatedCursor`** — Intentional `Teleport + Spring Glide` vector pointer with tactile press depression and expanding radial click-ripples.
- **`KineticCaptions`** — Submagic/Hormozi word-by-word spring-bouncing captions driven directly by `*-audio-manifest.json` word timestamps inside the `bottom >= 460px` safe zone.
- **`HookAndCtaOverlays`** — `<BrowserWindowFrame>`, `<NotificationDrop>` (8:58 AM Slack/iMessage hook), `<SplitScannerWipe>` (laser before/after wipe), `<CountdownQuizBar>` (3s quiz hook), `<RedXStamp>` (paywall reject stamp), and `<EndCardCTA>` (giant searchable `.com` address bar + 3 Zero-Friction chips + Save trigger).

## Turnkey CLI Scripts (`scripts/`)
- **`node scripts/generate-sfx.mjs`** — Synthesizes 9 studio WAV micro-SFX in `public/audio/sfx/` (`pop.wav`, `whoosh.wav`, `click.wav`, `ding.wav`, `notification.wav`, `tick.wav`, `buzzer.wav`, `riser.wav`, `shutter.wav`).
- **`node scripts/capture-app-states.mjs <product> <url> [routes]`** — Captures crisp `2x` Retina Desktop (`2880×1800`) and Mobile (`780×1688`) PNGs of the real live product into `public/captures/<product>/`.
- **`node scripts/generate-vo.mjs src/products/<product>/<style>-script.json`** — Generates multi-voice (`liam`, `brian`, `will`, `jessica`) ElevenLabs `eleven_multilingual_v2` clips at `speed: 1.0` with `previous_text`/`next_text` continuity and writes frame-exact word-timestamped **`<style>-audio-manifest.json`**.
- **`node scripts/audit-reel.mjs <CompId> out/<product>/<reel>.mp4 <totalFrames>`** — Extracts a `1.5s` (`45`-frame) PNG keyframe contact strip and fails automatically if any consecutive `1.5s` interval changes by `<2.5%` of pixels.
