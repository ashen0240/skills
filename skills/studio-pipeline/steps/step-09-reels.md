# Step 09: Create & Render 5 Distinct High-Converting Reels (Before Buying `.com`!)

## Context to Load
- ONLY `.studio/drive-manifest.json` + Step 01's pre-cleared `<winning-name>.com` + live `https://<project-name>.pages.dev` staging URL + centralized factory `~/repos/reels-factory` (`src/shared/` & `scripts/`).
- **Why Reels Run Here at Step 09 (Before Buying `.com` at Step 10):**
  1. Overnight autonomous runs finish **both** the verified `*.pages.dev` product AND **all 5 rendered `.mp4` Reels** without pausing for a credit card!
  2. You review the live staging app, `08-QA-Visual-Gallery.pdf`, and all **5 `.mp4` Reels** together at `Step 10` before spending `$10.44` on the `.com` domain.
- **HARD RULES:** Writing a text plan alone **FAILS Step 09**. Color-swap clones (1 layout in 3 themes) **FAIL Step 09**. Author **5 separate Remotion compositions** implementing the **5 Distinct Conversion Archetypes** below!

## 1. The 5 Mandatory Distinct Reel Archetypes (Render ALL 5 — 4 Rotated Creator Voices)
1. **`01-speedrun-pov.mp4` — 200% Camera-Zoom Cheat-Code Speedrun *(Voice: `liam` · Drives Saves/Bookmarks)***
   - `<BrowserWindowFrame domain="<winning-name>.com">` wrapping real `2x` Retina captures from `*.pages.dev` + `<CameraRig>` `1.0x -> 2.15x` focal zoom + `<AnimatedCursor>` (`Teleport + Spring Glide + Click Ripple` + `click.wav`).
2. **`02-split-shock.mp4` — Before/After Laser Wipe or Top/Bottom Vs. Battle *(Voice: `brian` · Drives Cold Shares)***
   - Frame-1 `<SplitScannerWipe>` sweeping across real `before` vs. `fixed` product captures (`whoosh.wav` + `riser.wav` -> `ding.wav`).
3. **`03-panic-story.mp4` — 8:58 AM Slack / iMessage Boss Ping *(Voice: `jessica` or `will` · Drives Story Retention)***
   - Frame-1 `<NotificationDrop appLabel="Slack" sender="Boss" timeLabel="8:58 AM" />` + `notification.wav` -> real `2x` mobile/desktop UI solving it in 4s -> `"Sent ✓ 8:58 AM"`.
4. **`04-spot-the-flaw-quiz.mp4` — 3-Second Interactive Challenge / Public Teardown *(Voice: `liam` or `brian` · Drives Rewatches & Comments)***
   - Recognizable broken artifact + `<CountdownQuizBar prompt="SPOT WHAT'S BROKEN" />` + `tick.wav` × 3 -> exposed & fixed live at `2.8s`.
5. **`05-anti-paywall-receipt.mp4` — Greedy Paywall / 2008 Incumbent Call-Out *(Voice: `will` · Drives Switching)***
   - Incumbent paywall trap slammed with `<RedXStamp label="PAYWALL TRAP" />` + `buzzer.wav` + `shutter.wav` -> whip-pan `whoosh.wav` into our `$0` no-login `<winning-name>.com` tool.

## 2. Studio Polish, Portrait-Studio `2x` Captures, SHA-256 Cached Voiceovers & Sales Close
- **True CDP `2x` Retina Captures (`540×780` Portrait-Studio + `390×780` Mobile + `1280×800` Desktop):** Run `node scripts/capture-app-states.mjs <product> https://<project-name>.pages.dev /` (uses CDP `Emulation.setDeviceMetricsOverride` so `390px` mobile never right-clips and `540×780 @ 2x` fills vertical `9:16` Reels with zero lateral dark voids!).
- **Split-Deck HUD, Touch Indicators & Zero Quiz Spoilers (Critic-B `>=85%` Rules):**
  1. Mount HUD headers/badges *outside* `<CameraRig>` using `<SplitDeckStage>` so `200%` camera zooms never slice HUD words off-screen!
  2. On Mobile/iPhone Story Reels (`Archetype 3`), ALWAYS use `<TouchTapIndicator />` instead of a desktop mouse cursor!
  3. On `Archetype 4` (3-Second Quiz), **NEVER show the answer/error badge on Frame 1** during the countdown — keep the flaw unlabelled until `>=2.7s` so viewers genuinely play the quiz!
- **SHA-256 Cached Word-Timestamped Audio (`scripts/generate-vo.mjs`):** Generates ElevenLabs `eleven_multilingual_v2` `/with-timestamps` (`speed: 1.0`, warm `playbackRate: 1.08`) and outputs `<style>-audio-manifest.json` while **caching unchanged `{ voiceId, text }` clips via SHA-256 (`[CACHE HIT — $0]`)** so Turn 2/3 visual tweaks burn `$0` extra ElevenLabs credits!
- **Word-by-Word `<KineticCaptions />` + `One-Hero-Move` Cadence:** Feed `manifest.clips` into `<KineticCaptions wordsPerChunk={3} />` (`bottom >= 460px`); pair every `<=1.5s` focal move with the 9 WAV SFX (`pop`, `whoosh`, `click`, `ding`, `notification`, `tick`, `buzzer`, `riser`, `shutter`); never use `Math.random()`.
- **Direct-Response `<EndCardCTA domain="<winning-name>.com" />` (`2.2s` close):** Giant searchable `.com` address bar + `100% Free · No Login · Instant in Browser` chips + `"★ Bookmark & save this for the next time you need it"`.

## 3. Automated `1.5s` Pixel-Delta Audit, Blind Visual Critics & Drive Upload (`upload-drive-safe.mjs`)
1. Render all 5 `.mp4`s (`npx remotion render src/index.ts <CompId> out/<product>/<file>.mp4 --codec=h264`) and run **`node scripts/audit-reel.mjs <CompId> out/<product>/<file>.mp4 <totalFrames>`** on **all 5** (uses bundled `ffmpeg` in `<0.4s`/Reel to extract `1.5s` PNG contact strips directly from the encoded `.mp4` and **fails exit `1` if any `1.5s` interval changes `<2.5%` of pixels**!).
2. Spawn **Blind Adversarial Critic A & Critic B** (never reveal the `85%` threshold!) to visually inspect all 5 Reels' `1.5s` PNG strips via `read_file`, score **all 5 Reels individually**, and upload verbatim `Turn-<N>-Critic-*.pdf` reports to `QA/Step-09-Reels/` via `node ~/repos/skills/scripts/upload-drive-safe.mjs`. Re-render any Reel `<85%` (max 3 turns).
3. Upload Landscape `09-Reels-Plan.pdf` (`--landscape`) to `<productFolderId>`, upload **all 5 `.mp4`s** to `<reelsReviewFolderId>` (`My Drive > work > Products/<ProductName>/Reels/`), and refresh `00-Executive-Summary.pdf`. *(Never copy to `My Drive > work > Reels` until Human Gate #3 approves!)*

## Automated Gate & Dual-Critic Gate (`>=85%` on ALL 5 Reels)
- `npx tsc --noEmit` + `audit-reel.mjs` exit `0` across all 5 distinct compositions; `upload-drive-safe.mjs ls` confirms `09-Reels-Plan.pdf`, all 5 `.mp4`s in `Reels/`, and `Turn-N-Critic-*.pdf` in `QA/Step-09-Reels/`.

## Human Gate
**NONE Here — Feeds Directly Into `Step 10` (Unified Go-Live Gate)** so you inspect the Visual Gallery + 5 `.mp4` Reels + `.com` purchase decision in one single sitting!
