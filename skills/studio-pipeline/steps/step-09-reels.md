# Step 09: Create & Render Benchmark-Matched Pure-AI Reels (`ReelFactory v5.0` · 100% ElevenLabs · Progressive Word Blur-In · Blind Pairwise `DhSXCN0uq96.mp4` Gate)

## Context to Load
- **MANDATORY FIRST READ:** `~/repos/skills/skills/viral-remotion-reels/SKILL.md` (`v5.0`), **`~/repos/skills/skills/viral-remotion-reels/RUBRIC.md`** (`v5.0` calibrated pairwise rubric with hard `<= 6.0` / `0.0` defect score caps), **`~/repos/reels-factory/src/products/product-registry.json`** (canonical brand & ordered verbal domain sequence), **`~/repos/reels-factory/COMPONENT_CATALOG.md`** (49 zero-micro-chrome motion & stage primitives), and **`~/repos/skills/references/benchmarks/reels/active-benchmarks.json`**.
- ONLY `.studio/drive-manifest.json` + Step 01's pre-cleared `<winning-name>.com` (register it in `src/products/product-registry.json` BEFORE generating VO!) + live `https://<project-name>.pages.dev` URL + centralized factory `~/repos/reels-factory`.
- **HARD RULES:**
  1. Writing a text plan alone **FAILS Step 09**.
  2. **100% Real ElevenLabs Required (`ttsProvider === "elevenlabs"`):** Any non-ElevenLabs TTS fallback, `> 18`-word breathless run-on sentence, or **any** visual spelling / spoken syllable-order mismatch against `product-registry.json` (`D10 = 0/10`) **FAILS Step 09**.
  3. Legacy dark caption pill boxes, pre-parked blurry ghost caption blocks, mixed italic serif caption clutter, `< 22px` phone micro-chrome, `> 2.5s` static outer framing holds, off-camera "teleported" fixes, rainbow wireframe pastel boxes, or raw emoji icons **FAIL Step 09**.
  4. Infomercial "sell, sell, sell" scripts, overused `Brian`/`Adam` narrator voices, or **ANY** `"100% free / free forever / unlimited / 100% local / 0 bytes uploaded"` claim **FAIL Step 09**.
  5. Every reference benchmark and rendered output MUST be **100% AI/code-rendered motion-UI** (zero human talking-head footage).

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
3. **Gates 4–8 — Automated Multi-Reel Parallel Batch (`workflows/build_batch.py` or `workflows/build_reel.py` via `run_workflow`):**
   - Invoke **`run_workflow`** on `~/repos/skills/skills/viral-remotion-reels/workflows/build_batch.py` (`Cwd="~/repos/reels-factory"`), which orchestrates all 5 product Reels in parallel across:
     - **Phase 0 (`agents/scripter.md` v5.0):** Writes `5–6` crisp `<= 16`-word conversational beats, synthesizes **100% real ElevenLabs `1.0x` continuous single-take studio VO**, and verifies exact ordered spoken brand/domain syllables via `scribe_v1` ASR against `product-registry.json`.
     - **Phase 1 (`agents/world-director.md` v5.0 in `parallel()`):** Builds fluid zero-micro-chrome vector story worlds (`1.5s–2.4s` scale/morph cadence, live on-camera healing with staggered physics, and `<EditorialCaptions />` progressive word-by-word Gaussian blur-in pure `Geist` sans).
     - **Phase 2:** Registers in `src/Root.tsx`, renders `.mp4` + `3:4` `-Cover.png`, masters audio to **`-14.0 LUFS`**, and passes **v5.0 Machine QA** (`scripts/audit-reel.mjs` enforcing `ttsProvider === "elevenlabs"` + canonical brand/verbal match + `0.5s` motion gates).
     - **Phases 3 & 4 (`agents/scene-reviewer.md` + `RUBRIC.md` v5.0 in `parallel()`):** Spawns **2 true blind side-by-side `.mp4` pairwise critics per Reel** (`Video X` vs. `Video Y` against `Golden-01-IG-DhSXCN0uq96-ReelFactory-Launch.mp4` video+audio!), enforcing hard `<= 6.0` / `0.0` defect caps and `<= 1.5`-pt max gap per category vs `DhSXCN0uq96` until **BOTH** pass (`>= 90/100`, `min >= 8/10`, exact visual & verbal brand match).

## 3. Deliverables & Clean Folder Hygiene (`ONLY Final MP4s at Top Level`)
- Trash/remove any non-final draft renders so **only** final `>=90/100` passing versions remain.
- Inside `<reelsReviewFolderId>` (`Products/<ProductName>/Reels/`), keep **ONLY the final mastered `.mp4` files at the top level**; put all 8-frame Contact Sheets (`*-Contact-Sheet.png`), `3:4` Cover PNGs (`*-Cover.png`), and Storyboard/Rubric artifacts inside a `Storyboards/` subfolder (`Products/<ProductName>/Reels/Storyboards/`).
- Upload Landscape `09-Reels-Plan.pdf` (`--landscape`) to `<productFolderId>` and refresh `00-Executive-Summary.pdf`.

## Human Gate
**NONE Here — Feeds Directly Into `Step 10` (Unified Go-Live Gate)**!
