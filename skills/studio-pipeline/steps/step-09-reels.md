# Step 09: Create & Render Benchmark-Matched Pure-AI Reels (`ReelFactory v2.1 Parallel Scene-Crew` · 43-Component Catalog)

## Context to Load
- **MANDATORY FIRST READ:** `~/repos/skills/skills/viral-remotion-reels/SKILL.md` (`v2.1`), **`~/repos/reels-factory/COMPONENT_CATALOG.md`** (43 theme-aware motion primitives), and **`~/repos/skills/references/benchmarks/reels/active-benchmarks.json`** (100% AI-generated motion-UI benchmarks maintained in `My Drive > work > Reels` `1_91khPdCKDfnroVLYqxUG2vqf0Nl4WgH`).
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
3. **Gates 4–8 — Automated Multi-Agent Parallel Scene-Crew (`workflows/build_reel.py` via `run_workflow`):**
   - First capture sharp `2x` real product states (`node scripts/capture-app-states.mjs`) where live web app screens appear.
   - For each Reel, invoke **`run_workflow`** on `/Users/andy/repos/skills/skills/viral-remotion-reels/workflows/build_reel.py` (`Cwd="/Users/andy/repos/reels-factory"`), which automatically orchestrates:
     - **Phase 1 (`agents/producer.md`):** Plans `storyboards/<CompId>.storyboard.json` using the **43-component catalog** (`COMPONENT_CATALOG.md`) with scene-local `0`-based frame triggers and `coverSpec`.
     - **Phase 2 (`agents/scene-builder.md` in `parallel()`):** Builds isolated `scenes/<CompId>/Scene01..Scene0N.tsx` concurrently with zero merge conflicts.
     - **Phase 3 (`agents/assembler.md`):** Stitches `<CompId>.tsx` + `<CompId>Cover` (`3:4` & `1:1` profile-grid safe `<GridCoverFrame />`), verifies `npx tsc --noEmit`, renders `.mp4` + `-Cover.png`, masters audio to **`-14.0 LUFS`** (`node scripts/master-audio.mjs`), and passes deterministic **`0.5s` Machine QA** (`node scripts/audit-reel.mjs`).
     - **Phases 4 & 5 (`agents/scene-reviewer.md` in `parallel()`):** Spawns **2 fresh blind read-only critics** (`Critic A` Rubric & Full-Res Still Inspector + `Critic B` Pairwise `@reelfactory.dev` Showcase Judge) side-by-side against `Golden-01-IG-DhSXCN0uq96-ReelFactory-Launch-16Frame-Grid.png` and the paired style reference, looping targeted parallel scene fixers (`<=3` rounds) until **BOTH** score **`>=85%`** (`matchesBenchmarkQuality: true`, `obviouslyAiSlop: false`). Save verbatim `Turn-<N>-Critic-*.pdf` reports to `QA/Step-09-Reels/`.

## 3. Deliverables
Upload Landscape `09-Reels-Plan.pdf` (`--landscape`, embedding all rendered 8-frame contact sheets and `3:4` cover PNGs) to `<productFolderId>`, upload all mastered `.mp4`s and `-Cover.png`s to `<reelsReviewFolderId>` (`Products/<ProductName>/Reels/`), and refresh `00-Executive-Summary.pdf`.

## Human Gate
**NONE Here — Feeds Directly Into `Step 10` (Unified Go-Live Gate)**!
