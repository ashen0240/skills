# Step 13: Create, Render & Publish Pure-AI Reels (`ReelFactory v5.0` · Live `.com` · ElevenLabs-Only `1.0x` VO · 3-Act Persistent Worlds · 49-Component Catalog)

## Context to Load
- **MANDATORY FIRST READ:** `~/repos/skills/skills/viral-remotion-reels/SKILL.md` (`v5.0`), **`~/repos/skills/skills/viral-remotion-reels/RUBRIC.md`** (`100`-pt 10-dimension rubric), **`~/repos/reels-factory/COMPONENT_CATALOG.md`** (49 theme-aware motion & literal real-world stage primitives), and **`~/repos/skills/references/benchmarks/reels/active-benchmarks.json`**.
- ONLY `.studio/drive-manifest.json` + **live `https://<domain>.com`** (locked in Step 09!) + Step 12's social UTM tags + centralized factory `~/repos/reels-factory`.
- **Why Reels Run Here in Grow (`Step 13`):** Because `https://<domain>.com` is already purchased, live, and indexed in GSC (`Steps 09–11`), every ElevenLabs single-take voiceover (`"open <domain> dot com"`), `<CleanPromptEndCard domain="<domain>.com" />`, and `2x` Playwright capture (`scripts/capture-app-states.mjs`) targets the **real production `.com`** with zero wasted ElevenLabs credits!
- **HARD RULES:**
  1. Writing a text plan alone **FAILS Step 13**.
  2. Legacy dark caption pill boxes (`rgba(14,14,18,0.92)`), rotated `#FACC15` yellow karaoke stickers, heavy drop shadows, neon glow blobs, or raw emoji icons **FAIL Step 13**.
  3. Non-ElevenLabs TTS (`edge-tts` is banned!), overused `Adam` narrator voice, choppy 2-word fragment scripts, cryptic pixel jargon, or **ANY** `"100% free / free forever / unlimited / 100% local / 0 bytes uploaded"` claim **FAIL Step 13**.
  4. Every reference benchmark and rendered output MUST be **100% AI/code-rendered motion-UI** (zero human talking-head footage).

## 1. Load Pure-AI Reference Benchmarks & Auto-Register Canonical `.com` Brand
1. Call `read_file` on `~/repos/skills/references/benchmarks/reels/active-benchmarks.json` and inspect the **Golden Contact Sheets** (`Golden-01-IG-DhSXCN0uq96-ReelFactory-Launch-16Frame-Grid.png` + the 4 pinned style sheets `minimalistic`, `blueprint`, `bouncy`, `tech` + active `01-Weekly-Rotating` formats) BEFORE writing scripts or JSX.
2. Pass `canonicalBrand` (e.g. `"FrameCut"`), `canonicalDomain` (e.g. `"framecut.com"`), and `spokenDomainPhrase` (e.g. `"frame cut dot com"`) in `build_batch.py` / `<slug>-script.json` so `generate-vo.mjs` & `audit-reel.mjs` auto-upsert `src/products/product-registry.json` and enforce exact ordered `scribe_v1` verbal & visual domain accuracy!
3. If `2x` live app screenshots are needed on stage, run `node scripts/capture-app-states.mjs <product> https://<domain>.com` inside `~/repos/reels-factory`.

## 2. Build & Gate 4–5 Distinct Starter Reels (`workflows/build_batch.py` via `run_workflow`)
Build **4 to 5 distinct Reels** spanning all 4 pinned styles (`minimalistic`, `blueprint`, `bouncy`, `tech`) and Hard / Medium / Subtle angles:
1. **Pre-Flight Script Gates (`hookscore.py` + `beats.py --reel` + `detect.py --reel`):**
   - Draft 3 Hook Stacks per Reel (`0–3s` Hook -> `3–7s` Lock-in -> `<10s` Something to wait for) and pick the top scorer (`hookscore.py >= 70`).
   - Write `4–5` complete, flowing plain-English sentences (`46–60` words, `<=18` words/clause, `0` choppy 2-word fragments, `0` cryptic pixel jargon, `<=15–20%` natural `.com` payoff), passing `beats.py --reel` and `detect.py --reel` (`PASS`) + `0` Monetization Optionality violations.
2. **Stage A — Evolving Storyline Diversity Gate + `eleven_v3` Voice Preview -> MANDATORY HUMAN STORYBOARD GATE (`storyboardApproved: false`):**
   - Pull `>= 40%` of the batch's `formatSourceId` + `storyArchetype` from `active-benchmarks.json` -> `weeklyRotatingFormats[]` alongside `goldenFormats[]`, enforcing **Entertaining Reels First, Ads Second** (`hookscore.py >= 75`, zero dry tutorial openers, **NEVER** putting the product or website in the opening Hook `clips[0]` across ANY tier) and the **Strict 3-Tier Product Callout Contract**:
     - **`1 SOFT_SELL`:** `100%` pure entertaining story/phenomenon — **ZERO verbal product/domain mention in audio**; product name (`canonicalBrand` / `<domain>.com`) MUST still appear **subtly placed on screen**.
     - **`2–3 MEDIUM_SELL`:** `85–90%` entertaining game, `$200` `0-click` mystery, or design roast first (`0` product/domain/`"I built"` before the final clip) — **calls out `<domain>.com` ONLY in the final sentence**.
     - **`<= 1 HARD_SELL`:** Opens with a **brand-free Hook (`clips[0]`)**, then **calls out the product right after the hook (`clips[1..2]`) & throughout (`>= 2` verbal callouts) while demoing the tool step-by-step**.
   - Use **100% distinct `eleven_v3` voices** (`eric`, `charlie`, `jessica`, `will`, `chris`) at brisk `@reelfactory.dev` pacing (`voiceSpeed: 1.07`, auto-tightened `~135ms` natural breaths, `outroTailFrames: 28`).
   - Pass **`node scripts/audit-batch-diversity.mjs`** (zero brand/website in `clips[0]`, zero duplicate archetypes, zero `"So I built..."` outside the single `HARD_SELL`, `< 30%` lexical overlap) and pause at **`Phase 0.5`** (`storyboardApproved: false`) to present the **4–5 Reel Storyboard & Playable `eleven_v3` Voice Deck** to the user for approval BEFORE rendering Remotion TSX worlds!
3. **Stage B — Parallel Multi-Agent Remotion Build, `-14 LUFS` Master, `0.5s` QA & `>=90/100` Blind Pairwise Double-Critic Loop (`storyboardApproved: true`):**
   - Once the user approves (or tweaks) the Storyboard Deck, re-invoke **`run_workflow`** on `~/repos/skills/skills/viral-remotion-reels/workflows/build_batch.py` (`storyboardApproved: true`, `Cwd="~/repos/reels-factory"`):
     - **Phase 1 (`agents/world-director.md` in `parallel()`):** Builds unified **3-Act Persistent Visual Story Worlds** passing the **Sound-Off Mute Test** with zero `<22px` micro-chrome.
     - **Phase 2:** Registers in `src/Root.tsx`, renders `.mp4` + `3:4` `-Cover.png`, masters audio to **`-14.0 LUFS`**, and passes **`0.5s` Machine QA** (`scripts/audit-reel.mjs`).
     - **Phases 3 & 4 (`agents/scene-reviewer.md` + `RUBRIC.md` v5.1 in `parallel()`):** Spawns **2 blind side-by-side `Video X vs. Video Y` `.mp4` pairwise critics per Reel** against `Golden-01-IG-DhSXCN0uq96-ReelFactory-Launch.mp4` until **BOTH** score **`totalScore >= 90/100`**, **`minDimensionScore >= 8/10`**, and `<= 1.5`-pt max dimension gap.

## 3. Clean Drive Folder Hygiene & Dual-Mode Publishing Packet
1. **Clean Folder Hygiene (`ONLY Final MP4s at Top Level`):**
   - Inside `<reelsReviewFolderId>` (`Products/<ProductName>/Reels/`), keep **ONLY the final mastered `>=90/100` `.mp4` files at the top level**; put `*-Contact-Sheet.png`, `*-Cover.png`, and storyboard/rubric JSONs inside `Products/<ProductName>/Reels/Storyboards/`. Also copy final `.mp4`s to `My Drive > work > Reels > <ProductName>` (parent `1_91khPdCKDfnroVLYqxUG2vqf0Nl4WgH`).
2. **Dual-Mode Publishing Guide (Inside `13-Reels-Plan.pdf`):**
   - **Mode A — Brand-New Accounts, TikTok & YouTube Shorts (Native iPhone Rule — Avoid `200-View Jail`):** Warm up 3–5 days in-niche, save `.mp4` from Drive to iPhone Photos, attach a trending native sound at `3–6%` volume in-app, and post natively with Social SEO captions + Step 12 bio UTMs.
   - **Mode B — Warmed Instagram Creator/Business Accounts (`publish-ig-reel.mjs`):** Run `--dry-run` preflight or schedule/post non-follower **Trial Reels** (`node ~/repos/skills/skills/viral-remotion-reels/scripts/publish-ig-reel.mjs --mp4 ... --cover ... --caption "..." --trial`).
3. Upload per-reel rubric audit receipts to `QA/Step-13-Reels/` and Landscape `13-Reels-Plan.pdf` (`--landscape`) to `<productFolderId>`.

## Human Gate
**PRE-BUILD STORYBOARD & VOICE REVIEW GATE (`Phase 0.5` — Fast ~45s Sign-Off Before Rendering):** Present the `4–5` Reel Storyboard Table (Sell Tier, Evolving Archetype & Weekly Benchmark Source, Visual Style, Distinct `eleven_v3` Voice + playable `.mp3` preview, Full Word-for-Word Script, and 4-Act Visual Beats) for human approval before executing the ~25–45 min Remotion render & blind pairwise critic loop; once MP4s land in `Products/<ProductName>/Reels/`, advance to `Step 14` Day-7 / Day-30 Triage.
