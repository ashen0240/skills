# Step 03B: Impeccable UI Design, Visual Worlds & Brand System (3 Distinct Options)

## Context to Load
- **MANDATORY FIRST READ:** `~/repos/skills/skills/impeccable-ui/SKILL.md` (Paul Bakaus's *Impeccable* `Operate`-mode + *Anthropic `frontend-design`* + *Subframe* + *Mobbin `taste.md`* anti-AI-slop craft floor).
- ONLY Step 02's `SPEC.md` + Step 03A's SEO Route Map + `.studio/drive-manifest.json`.
- **Strict Scope Boundary:** Visual UI worlds, layout topology, brand mark/OG template design, intentional typography, CSS tokens, motion, and SEO editorial specification layout ONLY — zero backend/schema creep.

## Mandatory Craft Standards (*Impeccable*, *Anthropic `frontend-design`*, *Subframe*, *Mobbin*)
1. **3 Genuinely Distinct `Operate` Visual Worlds & Layout Topologies (Zero 3-Shades-of-Slate!):**
   - Each of the 3 options in `ui-candidates.html` MUST look recognizably different at thumbnail size by varying **both** its committed palette/typography world **AND** its workspace topology:
     - **World A — Daylight Precision Workbench (Figma / Linear Light / CleanShot X):** Warm alabaster or zinc-100 canvas well (`#F4F4F5` / `#F6F6F3`), crisp `#FFFFFF` elevated panels, `1px` `#E4E4E7` hairlines, `#18181B` primary ink, single high-contrast accent CTA, 2-pane canvas-first workbench (`78%+` stage) with recessed segmented tracks; intentional grotesque (`Plus Jakarta Sans` or `DM Sans`) + tabular `JetBrains Mono` strictly on numbers.
     - **World B — True Achromatic Darkroom (DaVinci / Frame.io / Raycast):** Pure neutral obsidian/zinc (`#0C0C0E` stage, `#161618` panels, `#27272A` hairlines, `#F4F4F5` ink — **ZERO blue-navy `#0B0F19`/`#0F172A` wash!**), compact top command bar + contextual bottom/side inspector, crisp `#F4F4F5` high-contrast primary action ("spend boldness once").
     - **World C — Swiss Drafting / Architectural Utility (Excalidraw / Teenage Engineering / Read.cv):** Tactile warm paper (`#F8F8F5`) with subtle domain-earned ruler/dot-grid stage, sharp `6px` radii, left preset rail + floating canvas transport dock, distinctive geometric grotesk (`Space Grotesk` or `Instrument Sans`) + `IBM Plex Mono` measurements, single signal accent (`#D9381E` vermilion or `#0F766E` drafting teal).
2. **Hard Anti-AI-Slop Rules (Enforced by Critics & `verify-repo-gates.mjs`):**
   - **Cowan's `<=4` Working-Memory Rule:** Never render 15–30 individually bordered pill buttons! Group 2–4 mutually exclusive choices inside **recessed segmented tracks** (zero `1px` borders around inactive segments, zero `"✓ "` prepended to active button labels) and tuck secondary modifiers into clean popovers, `<select>`s, or a `<details>` `More options` disclosure.
   - **Zero Template Tells:** Ban ALL-CAPS eyebrows/kickers, numbered headers (`1 · RATIO`), glowing green `"✓ 100% Local"` header pills, Unicode faux-icons (`✓`, `✦`, `⏳`, `★`, `↺`), 3-stat-box hero rows, gradient text, and nested cards. Use crisp `1.75px`-stroke inline `<svg>` icons and calm sentence-case labels.
3. **Dedicated Desktop Web (`1440×900`) vs. Mobile / iOS In-App WebView (`390×844`) Shells:**
   - **Desktop:** Unobstructed hero canvas (`75–82%` width), quiet `48px` header with plain-English sentence-case tool subtitle, keyboard shortcuts (`⌘V`, `⌘Z`, `Space`), `@media (hover: hover)` states.
   - **Mobile / iOS WebView (`100dvh`):** Full-bleed stage, thumb-first bottom dock (`env(safe-area-inset-bottom)`), `>=44px` hitboxes, `>=16px` inputs, bottom-sheet controls, **zero desktop keyboard hints**, concise visible 1-line tool subtitle.
4. **Integrated Editorial Specification Layout & Brand Mark:**
   - Design the below-the-fold `#seo-editorial` section as an authoritative **Specification Table + Worked Examples + Structured FAQ** (zero marketing fluff or 3-metric-card clichés) alongside a crisp geometric SVG brand mark for `favicon.svg` and `1200×630` `og-image.png`.

## Mandatory Landscape Screenshot PDF & `QA/Step-03B-UI-Design/Turn-N` Bot Reports
1. Capture **6 unclipped `2x` PNG screenshots** of `ui-candidates.html` via CDP `Emulation.setDeviceMetricsOverride` (`1280×800@2x` Desktop + `390×780@2x` Mobile — never raw `--window-size=390,844` on macOS).
2. On **every critic turn (`Turn 1..3`)**, both Blind Critics inspect `ui-candidates.html` **AND all 6 PNG screenshots** via `read_file` against `impeccable-ui/SKILL.md`, and upload verbatim `Turn-<N>-Critic-A-Rubric.pdf` and `Turn-<N>-Critic-B-Freeform.pdf` to `QA/Step-03B-UI-Design/`.
3. Embed all 6 PNGs + Light/Dark WCAG AA token tables + 3-world comparison matrix in `docs/steps/03B-Design-System.md`, render Landscape `03B-Design-System.pdf` (`--landscape`), upload to `<productFolderId>`, and refresh `00-Executive-Summary.pdf`.

## Blind Adversarial Dual-Critic Gate (`>=85%` from BOTH Critics on ALL 3 Options)
- **Critic A (Impeccable Ergonomics, Cowan's `<=4` & WCAG AA Rubric)** + **Critic B (Freeform Design-Studio Creative Director — hunts ruthlessly for ANY AI-slop tell)** score each option separately (`Option 1: X%`, `Option 2: Y%`, `Option 3: Z%`). Revise and re-screenshot until **ALL 3 pass `>=85%`**.

## Human Gate (REQUIRED — 60 sec)
Review `03B-Design-System.pdf` in Google Drive (or `ui-candidates.html`) and pick your 1 winning Visual World.
