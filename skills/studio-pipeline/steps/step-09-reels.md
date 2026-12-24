# Step 09: Create & Render Benchmark-Matched Pure-AI Reels (`ReelFactory v2 Engine` · 8-Step Quality-Gated Pipeline)

## Context to Load
- **MANDATORY FIRST READ:** `~/repos/skills/skills/viral-remotion-reels/SKILL.md` (`v2.0`) + **`~/repos/skills/references/benchmarks/reels/active-benchmarks.json`** (100% AI-generated motion-UI benchmarks maintained in `My Drive > work > Reels` `1_91khPdCKDfnroVLYqxUG2vqf0Nl4WgH`).
- ONLY `.studio/drive-manifest.json` + Step 01's pre-cleared `<winning-name>.com` + live `https://<project-name>.pages.dev` URL + centralized factory `~/repos/reels-factory` (`src/shared/` & `scripts/`).
- **HARD RULES:**
  1. Writing a text plan alone **FAILS Step 09**.
  2. Legacy dark caption pill boxes (`rgba(14,14,18,0.92)`), rotated `#FACC15` yellow karaoke stickers, heavy drop shadows, neon glow blobs, or raw emoji icons **FAIL Step 09**.
  3. Infomercial "sell, sell, sell" scripts, overused `Brian`/`Adam` narrator voices, or **ANY** `"100% free / free forever / unlimited / 100% local / 0 bytes uploaded"` claim **FAIL Step 09**.
  4. Every reference benchmark and rendered output MUST be **100% AI/code-rendered motion-UI** (zero human talking-head footage).

## 1. Load & Visually Inspect Pure-AI Reference Benchmarks First
Call `read_file` on `~/repos/skills/references/benchmarks/reels/active-benchmarks.json` and inspect the **100% AI-generated Golden Contact Sheets** BEFORE writing scripts or JSX:
- **Primary Anchor:** `Golden-01-IG-DhSXCN0uq96-ReelFactory-Launch-16Frame-Grid.png` (`@reelfactory.dev` flagship Reel).
- **4 Pinned Style Systems (`src/shared/reelStyles.ts`):**
  1. **`minimalistic`** (`RF-Library-motion-graphics-Contact-Sheet.png`) — `#FFFFFF` grid, `#2563EB` royal blue + `#0F172A` slate ink, upper-third Gaussian focus-snap editorial captions, bento sparklines & ascending step bars.
  2. **`blueprint`** (`RF-Library-made-twice-navy-Contact-Sheet.png`) — `#081E3F` technical navy grid, L-crop registration ticks, `FIG. 01` `Geist Mono` callouts, `2.5px` white/cyan wireframe schematics + optional `#EDF4FC` light spec-sheet flip.
  3. **`bouncy`** (`RF-Library-overbooking-bouncy-Contact-Sheet.png`) — `#F5F4F0` warm paper grid, `#EA580C` burnt orange (or `#2563EB` cobalt), **4-handle Figma selection bounding box** on caption keywords, tactile floating UI cards + curved cursor click & spring physics.
  4. **`tech`** (`RF-Library-passwords-tech-Contact-Sheet.png`) — `#090A0E` carbon grid, **`3.5px` `#BEF264` lime underline** on caption keywords, multi-window spatial canvas (product UI + dark `Geist Mono` inspector + mobile preview) with depth-of-field background blur (`blur(5px)`).
- Plus any active `01-Weekly-Rotating` pure-AI outlier formats in `active-benchmarks.json`.

## 2. Execute the 8-Step Quality-Gated Pipeline Across All Product Reels
Build **4 to 5 distinct Reels** spanning the pinned styles and Hard / Medium / Subtle sell angles:
1. **Gates 1 & 2 — Hook Stack + Script Anti-Slop & Monetization Optionality:**
   - Draft 3 Hook Stacks per Reel (`0–3s` Hook -> `3–7s` Lock-in -> `<10s` Something to wait for) and pick the top scorer (`hookscore.py >= 70`).
   - Run `beats.py` and `detect.py` (`PASS`), enforce **1 sentence = 1 visual state mutation**, keep product reveal `<=15%` natural payoff, and verify `0` Monetization Optionality violations.
2. **Gate 3 — Expressive `eleven_v3` Word-Aligned VO:**
   - Generate via `node scripts/generate-vo.mjs` (`chris`, `will`, `laura`, `charlie`, `roger`), stripping `[sighs]`/`[deadpan]` cues from visible words.
3. **Gates 4 & 5 — Storyboard Frame Budget + Pinned-Style Motion-UI Build:**
   - Use `<ReelFontLoader>`, `<StudioGridCanvas>`, `<ChapterPillBar>`, `<EditorialCaptions>`, and `<ReelUiPrimitives>` + `2x` real product captures (`node scripts/capture-app-states.mjs` where live app screens appear).
   - Obey the `1080×1920` spatial zones (`top 245px` & `bottom 390px` clean IG margins; upper-third captions `y = 336..500px`; center stage `y = 530..1520px`; `HIT -> 15-20f hold -> build`). Verify `npx tsc --noEmit`.
4. **Gate 6 — Pre-Hit Foley (`hitFrame - 2`) & `-14 LUFS` Audio Mastering:**
   - Layer subtle `-20dB` rhythmic bed + non-game tactile foley, render `.mp4`, and master loudness via `node scripts/master-audio.mjs <out.mp4>` (`-14 LUFS`, `<= -1.0 dBTP`).
5. **Gate 7 — Deterministic `0.5s` Machine QA (`scripts/audit-reel.mjs`):**
   - Run `node scripts/audit-reel.mjs <CompId> out/<product>/<file>.mp4 <totalFrames> --style=<styleId>` on **every** `.mp4` (`0.5s` dead-spot check, thrash check, light/dark foreground-contrast check, IG safe-zone margin check, audio-tail & `-14 LUFS` check, and Monetization Optionality check).
6. **Gate 8 — Independent Blind Pairwise `scene-reviewer` Gate (`Critic A` & `Critic B`):**
   - Spawn 2 fresh read-only subagents who open each Reel's `*-Contact-Sheet.png` **side-by-side** against `Golden-01-IG-DhSXCN0uq96-ReelFactory-Launch-16Frame-Grid.png` and its paired style contact sheet.
   - **BOTH** critics must score **`>=85%`** and **`MATCHES_BENCHMARK_QUALITY: YES`** (`max 3` fix-and-rerender rounds, saving verbatim `Turn-<N>-Critic-*.pdf` reports to `QA/Step-09-Reels/`).

## 3. Deliverables
Upload Landscape `09-Reels-Plan.pdf` (`--landscape`, embedding all rendered 8-frame contact sheets) to `<productFolderId>`, upload all mastered `.mp4`s to `<reelsReviewFolderId>` (`Products/<ProductName>/Reels/`), and refresh `00-Executive-Summary.pdf`.

## Human Gate
**NONE Here — Feeds Directly Into `Step 10` (Unified Go-Live Gate)**!
