# Reels Factory v5.0 (`~/repos/reels-factory`)

Pure-AI Remotion (`1080×1920 @ 30fps`) + **100% ElevenLabs** (`eleven_v3` / `eleven_multilingual_v2` single-take `/with-timestamps` + `scribe_v1` ASR) Motion-UI video engine paired with `skills/viral-remotion-reels` (`Step 13`, `Step 14` & `Step 15`).

## Core Engine Highlights (`src/shared/`)
- **4 Pinned Design Systems (`reelStyles.ts`):** `minimalistic` (`DhSXCN0uq96` light studio grid), `blueprint` (technical navy CAD schematic), `bouncy` (warm paper + 4-handle Figma selection box), and `tech` (dark carbon multi-surface depth camera).
- **Progressive Word-by-Word Blur-In Captions (`EditorialCaptions.tsx`):** Pure geometric `Geist` sans (`1–4` words per single-line beat). Unspoken words remain unmounted (`opacity: 0`) until `5` frames before speech, gliding and snapping from `blur(9.5px) -> 0px` right on the word timestamp.
- **50 Zero-Micro-Chrome Motion Primitives (`COMPONENT_CATALOG.md` + `src/shared/kit/`):** Chunky vector silhouettes, `SpatialWorldCamera`, directional velocity whip-pans, and staggered wave-cascade stages (`LiteralSocialPhoneStage`, `LiteralProfileGridStage`, `LiteralColorblindStage`).
- **Canonical Brand & Verbal Registry (`src/products/product-registry.json`):** Single source of truth for visual `.com` spelling and ordered spoken syllable verification.

## CLI Scripts (`scripts/`)
- **`node scripts/generate-vo.mjs src/products/<product>/<slug>-script.json --force`** — Synthesizes continuous single-take ElevenLabs VO (`mp3_44100_192` / `mp3_44100_128`, non-ElevenLabs fallbacks disabled), rejects `> 18`-word breathless clauses, verifies exact ordered brand/domain syllables via `scribe_v1` ASR, and writes `<slug>-audio-manifest.json`.
- **`node scripts/master-audio.mjs out/<product>/<slug>.mp4`** — Masters audio in-place to ITU-R BS.1770-4 **`-14.0 LUFS`** (`<= -1.0 dBFS` true-peak soft limiter).
- **`node scripts/audit-reel.mjs <CompId> out/<product>/<slug>.mp4 <totalFrames> --style=<styleId>`** — Enforces `ttsProvider === "elevenlabs"`, canonical visual + verbal brand accuracy, Monetization Optionality bans, `0.5s` (`15`-frame) motion/contrast/HUD margin gates, and renders `*-Contact-Sheet.png`.
- **`node scripts/generate-sfx.mjs`** — Synthesizes subtle deterministic WAV foley in `public/audio/sfx/`.
- **`node scripts/capture-app-states.mjs <product> <url> [routes]`** — Captures `2x` Retina Desktop & Mobile product screenshots into `public/captures/<product>/`.

## Output Folder Hygiene (`out/<product>/`)
- Top-level `out/<product>/` holds **ONLY final mastered `.mp4` files**.
- All Contact Sheets, `3:4` Cover PNGs, extracted frame directories, and blind pairwise rubric reports live inside `out/<product>/storyboards/`.
