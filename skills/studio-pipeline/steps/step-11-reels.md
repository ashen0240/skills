# Step 11: Create & Render Reels — Anti-AI-Slop Video Factory (Categories × Styles Matrix)

## Context to Load
- ONLY `Processes` tab `t.2st8pvb9doe2` (Reels Factory & Design Guide) + `.studio/drive-manifest.json` + live product UI/screenshots + centralized local factory repo `~/Desktop/repos/reels-factory`.
- **NON-NEGOTIABLE EXECUTION RULE:** Writing a text/markdown plan alone (`REELS-PLAN.md`) **FAILS Step 11**. You MUST build compositions in `~/Desktop/repos/reels-factory`, render **3 to 5 real 1080×1920 @ 30fps `.mp4` videos**, extract PNG keyframes for Dual-Critic visual inspection, and upload both `11-Reels-Plan.pdf` AND the 3–5 candidate `.mp4` files to the product's Google Drive review folder!

## Two-Folder Google Drive Rule (Review Bucket vs. Approved Publishing Archive)
1. **Product Review Bucket (`My Drive > work > Products/<ProductName>/Reels/` — `<reelsReviewFolderId>` from `.studio/drive-manifest.json`):**
   - **UPLOAD AUTOMATICALLY IN STEP 11:** Upload all **3–5 rendered candidate `.mp4` videos** to `<reelsReviewFolderId>` (and `11-Reels-Plan.pdf` to `<productFolderId>`) so the founder can watch every candidate Reel from one central Google Drive hub!
2. **Approved Publishing Archive (`My Drive > work > Reels > <ProductName>`, parent `1_91khPdCKDfnroVLYqxUG2vqf0Nl4WgH`):**
   - **HUMAN-GATED:** Copy winning MP4s into `My Drive > work > Reels > <ProductName>` **ONLY AFTER** the human watches `<reelsReviewFolderId>` and explicitly approves the winners for TikTok / IG Reels / YouTube Shorts posting!

---

## Retention & Anti-AI-Slop Guardrails (*Paddy Galloway* + *Alex Hormozi* Hook–Retain–Reward)
Viewers swipe away in `<1.5s` if a video smells like faceless AI slop. Every rendered Reel MUST enforce:
1. **0–3s Hook (Frame-1 Pattern Interrupt — *Hormozi / Galloway*):**
   - Motion on **Frame 1** (`0.0–0.5s`): open mid-action (live split-scanner wipe, jarring real stat, broken-detail zoom-in, or workflow call-out). **Zero** logo intros, **zero** *"Hey guys, today I built..."*.
2. **Retain (`1.5–2.0s` Visual State-Change Cadence — ZERO Static Frames `>2.0s`):**
   - Every **45–60 frames (`1.5–2.0s` @ 30fps)** MUST trigger a visible state change (spring card entrance, animated cursor click + UI state flip, slider sweep, zoom punch, red->green pass badge, or kinetic callout) synced to micro-SFX (`public/audio/sfx/pop.mp3`, `whoosh.mp3`, `click.mp3`, `ding.mp3` at `-10dB` to `-14dB`).
3. **Reward (Value-First `70 / 25 / 5` Payoff + Crisp `.com` CTA):**
   - **70%** genuinely useful visual proof / relatable pain -> **25%** real product UI solving it effortlessly -> **5%** crisp `.com` URL CTA (`15–26s` total runtime).
4. **Real Product UI & Human Slack-Friend Speech ONLY:**
   - **ZERO** stock footage of people at laptops, **ZERO** floating 3D blobs. Show the **actual product UI, real files, and real transformations**.
   - Ban ChatGPT buzzwords (*"leverage, seamless, revolutionary, empower, unlock, game-changer"*). Write punchy spoken lines like texting a coworker on Slack.
5. **Natural Voice (`speed: 1.0` Generation -> `1.1x–1.2x` Remotion Pacing) & 9:16 Safe Zones:**
   - Default voice: ElevenLabs `eleven_multilingual_v2` **Brian** (`nPczCjzI2devNBz1zQrb`) generated via `scripts/generate-vo.mjs` at **`speed: 1.0`** with `previous_text`/`next_text` continuity; apply **`1.1x–1.2x` speedup in Remotion ONLY** so clips never double-speed or overlap.
   - Enforce 1080×1920 TikTok/Reels safe zones: `top >= 150px`, `right >= 120px`, and fixed-slot kinetic captions at **`bottom >= 440px`**; use 2D transforms + `zIndex: 45+` transitions (no 3D z-fighting) + Social SEO problem phrase on screen.

---

## The 20-Reel Matrix (5 Categories × 4 Styles — Render 3 to 5 Starters Across >=3 Categories)

### Category 1: Visual Shock & Before/After Reveals *(Cold Virality & Shares)*
1. **Split-Screen Wipe Reveal:** Live scanner beam wiping across a real UI/photo/PDF/schedule to expose a hidden flaw instantly.
2. **Side-by-Side "What You See vs. What They See":** Top/bottom comparison with dramatic reveal + 1-click fix.
3. **3-Second Instant Transformation:** Messy broken input -> 1 click in our tool -> clean finished output in `<18s`.
4. **Hidden Failure Zoom-In:** Tight zoom on one broken detail before pulling back to reveal the instant fix.

### Category 2: Over-the-Shoulder Real UI Demos ("The Anti-Demo") *(Saves & Search Clicks)*
5. **3-Click Speedrun:** Fast cursor demo — *"Stop doing [tedious task] in 20 minutes. Watch this in 3 clicks."*
6. **Live Famous-Site / Public-File Teardown:** Run a recognizable public site, chart, or PDF through the live tool.
7. **"Free Alternative to [Clunky/Paid Incumbent]":** Side-by-side of dated/paywalled tool vs. our free `.com` utility.
8. **Hidden Shortcut / Cheat-Code Trick:** Show one instant power workflow (`⌘V` paste -> done in 2 seconds).

### Category 3: Pain-Point Call-Outs & Workflow Trauma *(Comments & Shares)*
9. **Direct Call-Out Hook:** *"If you still [painful manual workaround], stop scrolling."* -> real-UI fix.
10. **Stat-Shock Opener:** Jarring true number (*"1 in 12 guys in your meeting literally can't read this slide"*) + visual proof.
11. **Boss / Client 8:55 AM Ping:** Slack/iMessage banner (*"Can you send the clean version before 9?"*) -> solved in 5s.
12. **Contrarian Hot Take:** *"Unpopular opinion: [common habit] is quietly breaking your [file/deck/site]."* -> receipt.

### Category 4: Interactive Challenge & Community Hooks *(Rewatches & Comments)*
13. **"Can You Spot What's Broken?" 3s Quiz:** 3-second countdown on a real artifact before the tool highlights the culprit.
14. **Live Pass / Fail Scorecard:** Audit 3 recognizable examples back-to-back with fast `FAIL / PASS` stamps.
15. **Myth-Busting Demo:** *"Everyone thinks [common myth] works — watch what actually happens."*
16. **"Try Yours Free" Direct Challenge:** Drop a real file / URL into `<domain>.com` live -> *"Test yours free, no signup."*

### Category 5: Founder / Build-in-Public & Receipts *(Trust & Brand Loyalty)*
17. **Raw Founder Voiceover Demo:** Authentic casual narration over real UI explaining why you built it free.
18. **"I Built a Free Tool Because [Incumbent] Looked Like 2008":** Crisp contrast of legacy clutter vs. clean modern workbench.
19. **User Feedback -> 10-Minute Fix:** *"Someone said [specific UX annoyance] — here's the fix live."*
20. **Traffic / Usage Receipt:** Real GA4 / Cloudflare milestone + 5-second visual demo of the tool behind it.

---

## Executable `~/Desktop/repos/reels-factory` Build, Render & Upload Workflow (MANDATORY)
1. **Factory Health Check (macOS iCloud `node_modules` Safeguard):**
   - Run `cd ~/Desktop/repos/reels-factory && ./node_modules/.bin/remotion --version`. If `node_modules` was evicted by iCloud Drive and stalls `>5s`, run `rm -rf node_modules && npm ci`.
2. **Generate Voiceover Clips (`scripts/generate-vo.mjs`):**
   - For each of your **3–5 chosen starter styles** (spanning `>=3` categories above and distinct visual vibes such as *Warm Editorial `#FAF8F5`*, *Sleek Dark SaaS `#0B0D12`*, *Whiteboard Sketch*, or *Kinetic Bold*), write `src/products/<product>/<style>-script.json` (`{ "product": "<product>", "clips": [{ "id": "<style>-01-hook", "text": "..." }, ...] }`) and run:
     ```bash
     cd ~/Desktop/repos/reels-factory
     node scripts/generate-vo.mjs src/products/<product>/<style>-script.json
     ```
   - *(Fallback ONLY if `ELEVENLABS_API_KEY` is unavailable/quota-blocked: synthesize neural voice clips via `edge-tts` into `public/audio/<product>/` and note the TTS fallback in `11-Reels-Plan.md` — NEVER skip rendering the MP4s!)*
3. **Author Compositions & Render 3–5 Real `1080×1920` @ `30fps` H.264 `.mp4` Files:**
   - Build Remotion components in `src/products/<product>/`, register each `<Composition width={1080} height={1920} fps={30} ... />` in `src/Root.tsx`, and render all 3–5 MP4s:
     ```bash
     cd ~/Desktop/repos/reels-factory
     npx remotion render src/index.ts <CompId> out/<product>/<01-category-style>.mp4 --codec=h264
     ```
4. **Extract 5–6 Visual Keyframes per Rendered MP4 (For Visual Dual-Critic Audit & PDF Deck):**
   - Extract 5–6 PNG stills across each Reel (`Frame 15 / 0.5s Hook`, `Frame 90 / 3s`, `Frame 210 / 7s`, `Frame 360 / 12s`, `Final CTA Frame`):
     ```bash
     npx remotion still src/index.ts <CompId> out/<product>/frames/<style>-f015.png --frame=15
     ```
5. **Export Landscape `11-Reels-Plan.pdf` & Upload PDF + All 3–5 `.mp4`s to Google Drive Review Hub:**
   - Write `docs/steps/11-Reels-Plan.md` embedding **all 5–6 PNG keyframes for every rendered Reel**, spoken scripts, category/style mapping, MP4 durations/byte sizes, and the Dual-Critic Round 1 -> Final diff log.
   - Render Landscape PDF and upload PDF + all 3–5 MP4s using `.studio/drive-manifest.json`:
     ```bash
     node ~/Desktop/repos/skills/scripts/export-step-pdf.mjs docs/steps/11-Reels-Plan.md docs/pdfs/11-Reels-Plan.pdf "<Product> — 11 Reels Plan & Keyframes" --landscape
     gdrive mutate upload docs/pdfs/11-Reels-Plan.pdf --parent <productFolderId>
     for mp4 in ~/Desktop/repos/reels-factory/out/<product>/*.mp4; do
       gdrive mutate upload "$mp4" --parent <reelsReviewFolderId>
     done
     gdrive mutate update <execSummaryFileId> docs/pdfs/00-Executive-Summary.pdf
     ```

## Automated Gate (Objective Pass/Fail)
- **3 to 5 non-empty `.mp4` videos** (`1080×1920`, `30fps`, H.264 + audio track, `>200KB` each) exist in `~/Desktop/repos/reels-factory/out/<product>/` across `>=3` matrix categories.
- `gdrive readonly ls <reelsReviewFolderId>` confirms **all 3–5 `.mp4` files** are uploaded in `My Drive > work > Products/<ProductName>/Reels/`.
- `gdrive readonly ls <productFolderId>` confirms Landscape `11-Reels-Plan.pdf` (with embedded rendered keyframes) exists in Google Drive.

## Dual-Critic Confidence Gate (Required: >=85% from BOTH Critics — Visual Keyframe Inspection Mandatory!)
- **Critic A (Retention, Pacing & Safe-Zone Rubric):** Visually inspects **the 5–6 extracted PNG keyframes for every rendered MP4** (`read_file` on each PNG) + composition timing code to verify: Frame-1 visual hook, `<=2.0s` visual state-change cadence (zero dead static holds), `bottom >= 440px` / `right >= 120px` caption & UI safe zones (zero clipping/overlap), `1.1x–1.2x` non-overlapping audio timing, and crisp `.com` CTA -> `Confidence: X%`.
- **Critic B (Freeform TikTok/Reels Scroller — Anti-AI-Slop Critic):** Inspects the actual rendered PNG frames + spoken voiceover lines cold: *"Would I stop scrolling in 1.5s, understand it on mute, and save/share it — or does any frame look cheap, buggy, or like faceless AI slop?"* -> `Confidence: X%`.
- Fix any composition `<85%`, re-render the `.mp4`, re-extract keyframes, and `gdrive mutate update` both the `.mp4` in `<reelsReviewFolderId>` and `11-Reels-Plan.pdf` until **both critics >=85%** (max 3 loops).

## Human Gate (REQUIRED — 2 min)
Watch the **3–5 candidate `.mp4` Reels** inside `My Drive > work > Products/<ProductName>/Reels/`, pick the winning style(s), and approve copying winners into `My Drive > work > Reels > <ProductName>` for native TikTok, Instagram Reels, and YouTube Shorts publishing.
