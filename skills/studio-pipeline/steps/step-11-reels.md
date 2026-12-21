# Step 11: Create & Render Reels — Anti-AI-Slop Video Factory (Categories × Styles Matrix)

## Context to Load
- ONLY `Processes` tab `t.2st8pvb9doe2` (Reels Factory & Design Guide) + `.studio/drive-manifest.json` + live product UI/screenshots + centralized local factory `~/Desktop/repos/reels-factory`.
- **NON-NEGOTIABLE EXECUTION RULE:** Writing a text/markdown plan alone (`REELS-PLAN.md`) **FAILS Step 11**. You MUST build compositions in `~/Desktop/repos/reels-factory`, render **3 to 5 real `1080×1920` @ `30fps` `.mp4` videos**, extract PNG keyframes for visual critic inspection, upload verbatim per-turn critic PDFs to `QA/Step-11-Reels/`, and upload `11-Reels-Plan.pdf` + all 3–5 `.mp4`s to Google Drive!

## Two-Folder Google Drive Rule (Review Bucket vs. Approved Publishing Archive)
1. **Product Review Bucket (`My Drive > work > Products/<ProductName>/Reels/` — `<reelsReviewFolderId>` from `.studio/drive-manifest.json`):**
   - **UPLOAD AUTOMATICALLY IN STEP 11:** Upload all **3–5 rendered candidate `.mp4` videos** to `<reelsReviewFolderId>` (and `11-Reels-Plan.pdf` to `<productFolderId>`) so the founder can watch every candidate Reel from one central Google Drive hub!
2. **Approved Publishing Archive (`My Drive > work > Reels > <ProductName>`, parent `1_91khPdCKDfnroVLYqxUG2vqf0Nl4WgH`):**
   - **HUMAN-GATED:** Copy winning MP4s into `My Drive > work > Reels > <ProductName>` **ONLY AFTER** the human watches `<reelsReviewFolderId>` and explicitly approves the winners!

---

## Retention & Anti-AI-Slop Guardrails (*Paddy Galloway* + *Alex Hormozi* Hook–Retain–Reward)
1. **0–3s Hook (Frame-1 Pattern Interrupt):** Motion on **Frame 1** (`0.0–0.5s`) opening mid-action (live split-scanner wipe, jarring true stat, broken-detail zoom, or workflow call-out). Zero logo intros, zero *"Hey guys..."*.
2. **Retain (`1.5–2.0s` Visual State-Change Cadence — ZERO Static Holds `>2.0s`):** Every **45–60 frames (`1.5–2.0s` @ `30fps`)** MUST trigger a visible state change (spring card entrance, cursor click + UI state flip, slider sweep, zoom punch, red->green badge, kinetic callout) synced to micro-SFX (`pop.mp3`, `whoosh.mp3`, `click.mp3`, `ding.mp3` at `-10dB` to `-14dB`).
3. **Reward (`70 / 25 / 5` Value Payoff + Crisp `.com` CTA):** 70% useful visual proof -> 25% real product UI solving it -> 5% `.com` URL CTA (`15–26s` total).
4. **Real Product UI & Human Slack-Friend Speech ONLY:** ZERO stock video, ZERO floating 3D blobs; ban ChatGPT words (*"leverage, seamless, revolutionary, empower, unlock, game-changer"*).
5. **Natural Voice & 9:16 Safe Zones:** Generate ElevenLabs `eleven_multilingual_v2` **Brian** (`nPczCjzI2devNBz1zQrb`) via `scripts/generate-vo.mjs` at **`speed: 1.0`** with `previous_text`/`next_text` continuity; apply **`1.1x–1.2x` speedup in Remotion ONLY**; keep UI inside `top >= 150px`, `right >= 120px`, and fixed-slot kinetic captions at **`bottom >= 440px`** (2D transforms + `zIndex: 45+`).

---

## The 20-Reel Matrix (5 Categories × 4 Styles — Render 3–5 Starters Across `>=3` Categories)
- **Cat 1 — Visual Shock & Before/After:** (1) Split-Screen Wipe · (2) What You See vs. What They See · (3) 3-Second Instant Transformation · (4) Hidden Failure Zoom-In
- **Cat 2 — Over-the-Shoulder Real UI ("Anti-Demo"):** (5) 3-Click Speedrun · (6) Famous-Site / Public-File Teardown · (7) Free Alternative to `[2008/Paid Tool]` · (8) Hidden `⌘V` Cheat-Code Trick
- **Cat 3 — Pain-Point Call-Outs & Workflow Trauma:** (9) *"If you still [X], stop scrolling"* · (10) Stat-Shock Opener · (11) Boss/Client 8:55 AM Ping · (12) Contrarian Hot Take
- **Cat 4 — Interactive Challenge & Community:** (13) *"Can You Spot What's Broken?"* 3s Quiz · (14) Live 3-Example Pass/Fail Scorecard · (15) Myth-Busting Demo · (16) *"Try Yours Free"* Challenge
- **Cat 5 — Founder / Build-in-Public & Receipts:** (17) Raw Founder Voiceover · (18) *"I Built This Free Because `[Incumbent]` Looked Like 2008"* · (19) User Feedback -> 10-Min Fix · (20) GA4 Traffic/Usage Receipt

---

## Executable `~/Desktop/repos/reels-factory` Workflow & `QA/Step-11-Reels/Turn-N` Bot Reports
1. **Factory Health Check (macOS iCloud Safeguard):** `cd ~/Desktop/repos/reels-factory && ./node_modules/.bin/remotion --version` (if iCloud evicted `node_modules` and stalls `>5s`, run `rm -rf node_modules && npm ci`).
2. **Generate Voiceovers:** Write `src/products/<product>/<style>-script.json` and run `node scripts/generate-vo.mjs src/products/<product>/<style>-script.json` *(fallback to `edge-tts` into `public/audio/<product>/` ONLY if `ELEVENLABS_API_KEY` is missing/quota-blocked — never skip MP4 rendering)*.
3. **Render 3–5 Real `1080×1920` @ `30fps` `.mp4` Videos & Extract 5–6 PNG Keyframes Each:**
   ```bash
   npx remotion render src/index.ts <CompId> out/<product>/<01-category-style>.mp4 --codec=h264
   npx remotion still src/index.ts <CompId> out/<product>/frames/<style>-f015.png --frame=15   # repeat for 3s, 7s, 12s, CTA
   ```
4. **Visual Dual-Critic Loop & Per-Turn QA Bot Reports:** Create `Step-11-Reels` inside `<qaFolderId>`. On **every turn `N` (`1..3`)**, both critics inspect **all extracted PNG keyframes** via `read_file` + timing code and upload verbatim `Turn-<N>-Critic-A-Rubric.pdf` and `Turn-<N>-Critic-B-Freeform.pdf` into `QA/Step-11-Reels/`. Re-render any Reel `<85%` until **both critics `>=85%`**.
5. **Upload Landscape `11-Reels-Plan.pdf` + All 3–5 `.mp4`s to Google Drive:**
   - Render `docs/steps/11-Reels-Plan.md` (embedded keyframe contact sheets + scripts + UTM links) via `export-step-pdf.mjs --landscape` -> upload `11-Reels-Plan.pdf` to `<productFolderId>`, upload all `out/<product>/*.mp4` files to `<reelsReviewFolderId>`, and refresh `00-Executive-Summary.pdf`.

## Automated Gate (Objective Pass/Fail)
- `3–5` non-empty `.mp4` files (`1080×1920`, `30fps`, H.264 + audio, `>200KB`) verified via `gdrive readonly ls <reelsReviewFolderId>`.
- `gdrive readonly ls <productFolderId>` confirms `11-Reels-Plan.pdf`; `gdrive readonly ls <stepQaFolderId>` confirms `Turn-N-Critic-*.pdf`.

## Dual-Critic Confidence Gate (Required: >=85% from BOTH Critics)
- **Critic A (Hook/Cadence/Safe-Zone Visual Keyframe Rubric)** + **Critic B (Freeform TikTok/Reels Scroller — Anti-AI-Slop)** -> both `>=85%`.

## Human Gate (REQUIRED — 2 min)
Watch the `3–5` candidate `.mp4`s in `My Drive > work > Products/<ProductName>/Reels/`, pick winners, and approve promoting them to `My Drive > work > Reels > <ProductName>`.
