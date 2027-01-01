# Step 03B: Impeccable Non-AI UI Design, Swiss Typography & Brand System (3 Distinct Worlds)

## Context to Load
- **MANDATORY FIRST READ:** `~/repos/skills/skills/impeccable-ui/SKILL.md` (`v7.6` Non-AI Typography Discipline, `Operate`-mode rules, Cowan's `<=4` rule, Figma/Notion Pairwise Benchmark, and Blind `OBVIOUSLY_AI_UI: NO` Turing Veto Gate).
- ONLY Step 02's `SPEC.md` + Step 03A's SEO Route Map + `.studio/drive-manifest.json`.

## Mandatory Craft Standards (*Impeccable*, *Anthropic `frontend-design`*, *Subframe*, *Mobbin*)
1. **Non-AI Typography First (NO `Plus Jakarta Sans`, NO `Space Grotesk`, NO Bare `Inter`, NO `JetBrains Mono` on Buttons!):**
   - Select authentic human-studio Swiss/Neo-Grotesque or modern humanist typefaces (`Geist`, `Switzer`, `Satoshi`, `General Sans`, `Manrope`, `Figtree`, `Bricolage Grotesque`) using **one cohesive sans-serif family with native `font-variant-numeric: tabular-nums`** for all UI buttons, dimensions, sliders, and tables (`Geist Mono` / `IBM Plex Mono` strictly for literal `<code>` or `#HEX` fields).
2. **3 Structurally Different `Operate` UIs — NOT Just Color Reskins (`ui-candidates.html`):**
   - **HARD ANTI-RESKIN LAW:** The 3 options MUST differ fundamentally in **spatial topology, primary interaction model, component architecture, and information hierarchy** — NEVER reuse the same layout/table/sidebar structure with swapped light/dark/paper colors! If a reviewer could turn Option A into Option B by only changing CSS color variables, **it fails automatically.**
   - **World A — Daylight Swiss Workbench (`Geist` or `Switzer`):** Warm zinc/stone canvas well (`#F4F4F5`), `#FFFFFF` panels, `1px` `#E4E4E7` hairlines, `#18181B` ink — **3-pane precision studio** (left queue rail + center dense inspector/stage + right docked properties panel + 1-click Darkroom toggle).
   - **World B — True Achromatic Cinema Darkroom (`Satoshi` or `Manrope`):** Pure neutral `#0A0A0A` / `#141414` zinc (zero blue-navy `#0B0F19`!) — **full-bleed top strip + split loupe/inspector + floating bottom HUD command dock** (zero sidebars).
   - **World C — Tactile Editorial / Guided Utility (`General Sans` or `Figtree` + subtle `Instrument Serif` editorial header):** Warm paper `#F8F8F5`, crisp `6px` radii, single signal accent CTA — **radically different interaction topology** (e.g., centered single-column step-by-step / split-comparison card flow, Bento visual-diff dashboard, or command-driven checklist sheet — NOT another 3-pane table copy of World A).
3. **Hard Anti-AI-Slop & Dual-Shell Rules:**
   - Cowan's `<=4` grouping via recessed segmented tracks + `<details>` progressive disclosure; crisp `1.75px`-stroke inline `<svg>` icons; sentence-case labels; dedicated Desktop (`1440×900`) vs. Mobile/WebView (`390×844`) shells; authoritative below-the-fold specification table + FAQ.

## Mandatory Landscape Screenshot PDF & Blind `OBVIOUSLY_AI_UI: NO` Veto Gate
1. **Pre-Critic Deterministic Layout Gate (`<5s`):** Before capturing screenshots or spawning critics, verify `ui-candidates.html` in headless Chromium across all 3 options at Desktop (`1280×800`) and Mobile (`390×780`): `0px` horizontal overflow (`scrollWidth <= innerWidth`), zero header/nav text wrapping or clipping, zero overlapping sticky docks over content, `>= 4.5:1` text contrast, and only 1 primary solid CTA per world.
2. Capture **6 unclipped `2x` PNG screenshots** via CDP (`1280×800@2x` Desktop + `390×780@2x` Mobile).
2. Spawn Blind Critic A & **Blind Critic B (Turing & Benchmark Veto Judge)**: Critic A MUST verify **true structural/layout divergence** across all 3 options (vetoing color-only reskins); Critic B MUST score each option AND output **`OBVIOUSLY_AI_UI_OPT1: NO`, `OBVIOUSLY_AI_UI_OPT2: NO`, `OBVIOUSLY_AI_UI_OPT3: NO`** plus **`MATCHES_BENCHMARK_QUALITY_OPT1: YES`, `MATCHES_BENCHMARK_QUALITY_OPT2: YES`, `MATCHES_BENCHMARK_QUALITY_OPT3: YES`**. Any `OBVIOUSLY_AI_UI: YES`, `MATCHES_BENCHMARK_QUALITY: NO`, or color-only reskin caps that option at `<=65%` and forces a redesign until **ALL 3 options pass both vetoes and score `>=85%` from BOTH critics**!
3. Upload `Turn-<N>-Critic-*.pdf` to `QA/Step-03B-UI-Design/` and Landscape `03B-Design-System.pdf` (`--landscape`) to `<productFolderId>`.

## Human Gate (REQUIRED — 60 sec)
Review `03B-Design-System.pdf` in Google Drive (or `ui-candidates.html`) and pick your 1 winning Visual World.
