---
name: viral-remotion-reels
description: >-
  ReelFactory-grade pure-AI vertical motion-UI video engine (1080x1920 @ 30fps)
  for Remotion + ElevenLabs v3. Implements 4 pinned versioned design systems
  (Minimalistic, Blueprint, Bouncy, Tech), borderless upper-third editorial
  word-timed captions with Gaussian focus-snap, Hook Stack scripting, bespoke
  vector/UI motion primitives, -14 LUFS mastered audio, 0.5s machine QA, and
  blind pairwise DhSXCN0uq96 benchmark gating.
---

# Viral Remotion Reels v5.0 — Complete ReelFactory-Parity 6-Agent System (`100% ElevenLabs 1.0x Voice -> Progressive Word Blur-In Captions -> Fluid Zero-Micro-Chrome Vector World -> Blind Pairwise DhSXCN0uq96.mp4 Critic Gate -> Post -> Learn`)

You are engineering a **designed, pure-AI motion-graphics & interactive-UI Reel (`1080×1920`, `30fps`, `16s–45s`) + `3:4` Profile-Grid Cover PNG** at 1:1 quality and feature parity with `@reelfactory.dev` (`Golden-01-IG-DhSXCN0uq96-ReelFactory-Launch.mp4`).

> **Core Philosophy (Why v5.0 Matches `DhSXCN0uq96.mp4` Frame-for-Frame and Syllable-for-Syllable):**
> 1. **100% Real ElevenLabs Single-Take Studio Voice + Ordered Canonical Brand `scribe_v1` ASR Gate (`scripts/generate-vo.mjs` + `src/products/product-registry.json`):** Non-ElevenLabs TTS fallbacks are permanently banned (`ttsProvider === "elevenlabs"` enforced by `audit-reel.mjs`). Enforces `<= 18`-word conversational breath beats, expands compound domains with plain spaces (`"safe zone crop dot com"` -> displayed as `"safezonecrop.com"`), and verifies exact ordered spoken syllables + zero spoken `"dash"` via `scribe_v1` ASR.
> 2. **Progressive Word-by-Word Gaussian Blur-In Captions (`EditorialCaptions.tsx`):** Compact `1–4` word single-line beats in **100% pure geometric `Geist` sans** (`#64748B` gray context + `#0F172A` bold ink + max `1` `#2563EB` accent word). Unspoken words remain completely unmounted (`opacity: 0`) until `5` frames before speech, expanding smoothly and snapping from `blur(9.5px) -> 0px` right as spoken — zero pre-parked blurry ghost blocks!
> 3. **49 Zero-Micro-Chrome Vector Motion Components & Fluid Scale Choreography (`COMPONENT_CATALOG.md`):** Bold chunky vector silhouettes (`0–4` stage words `>=26–48px`, zero `<22px` fake phone text), `1.5s–2.4s` camera scale/morph cadence (zero `>2.5s` static park-and-pan holds!), and live on-camera healing with staggered follow-through physics.
> 4. **True Blind Anonymized Side-by-Side `.mp4` Pairwise Critics (`RUBRIC.md` v5.0 + `workflows/build_reel.py`):** `Critic A` and `Critic B` watch & listen to **both `Golden-01-IG-DhSXCN0uq96-ReelFactory-Launch.mp4` AND our candidate `.mp4`** anonymized as `Video X` and `Video Y`, enforcing hard `<= 6.0` / `0.0` defect score caps and `<= 1.5`-point max per-dimension gap vs `DhSXCN0uq96`.
> 5. **Closed-Loop Publishing & Analytics (`04 · POST` + `05 · LEARN`):** Automated Meta Graph API Trial-Reel / Feed publisher (`scripts/publish-ig-reel.mjs`) + own-account & theme-matched competitor performance analyzer (`skills/ig-reels-scout/scripts/analyze_accounts.py`).

---

## 1. Exact `1080 × 1920` Spatial Anatomy & IG Safe Zones

Every frame obeys a locked vertical grid so Instagram's HUD never collides with typography or UI:

| Vertical Zone (`y`) | Horizontal Safe (`x`) | Purpose & Craft Spec |
| :--- | :--- | :--- |
| **`0 – 245px`** | Full bleed grid | **Top IG HUD Clearance** — pure studio grid only (clears Reels camera, back chevron, and top gradient). |
| **`278 – 316px`** | Centered (`90 – 990px`) | **Optional `<ChapterPillBar />`** — minimalist progress strip `(01)` `[ 02 · STEP ]` `(03)` `(04)` on multi-step/structured beats (`28px` height, tracked `12px` `Geist Mono`). |
| **`336 – 500px`** | `90 – 990px` (`900px` max) | **`<EditorialCaptions />` (Upper-Third Anchor)** — borderless `2–5` word phrases (`1–2` lines, `48–56px` `Geist`, `-0.028em` tracking, `1.18` line-height). **ZERO** dark pill containers, **ZERO** `#FACC15` comic stickers, **ZERO** drop shadows! |
| **`530 – 1520px`** | `84 – 996px` (`912px` stage) | **Programmatic UI & Diagram Stage** — crisp `2–2.5px` vector cards, live sparkline grids, wireframe schematics, or `2x` product UI windows with curved cursor interactions and depth-of-field background blur. |
| **`1530 – 1920px`** | Full bleed grid | **Bottom IG HUD Clearance (`390px` clean margin)** — pure studio grid so Instagram's account handle, caption lines, and audio marquee never overlap your work. |
| **Right `955 – 1080px`** | `125px` right margin | Keep critical labels/numbers left of `x = 955px` on `y = 1050..1520px` so IG's Like/Comment/Share rail never covers data. |

---

## 2. The 4 Pinned Versioned Design Systems (`src/shared/reelStyles.ts`)

Never invent ad-hoc palettes. Pin every Reel to one of the **4 canonical ReelFactory styles** (60% canvas / 30% structural ink & surface / 10% single hero accent):

1. **`minimalistic` (Flagship `DhSXCN0uq96` Studio Sheet):**
   - **Canvas:** `#FFFFFF` pure white + `56px` hairline `#EEF2F6` square grid (`1.5px`).
   - **Palette:** `#0F172A` deep slate ink · `#7C8698` muted caption context · `#2563EB` royal blue hero accent · `#DBEAFE` / `#EFF6FF` ice-blue card fill · `#D97757` terracotta micro-accent (`<=5%` area).
    - **Caption Treatment:** Soft `#64748B` context words + bold `#0F172A` ink + max `1` `#2563EB` royal-blue accent word in **100% pure geometric `Geist` sans** (`1–4` words per single-line beat), arriving progressively word-by-word via a `5`-frame `blur(9.5px) -> 0px` Gaussian entrance right as spoken (zero pre-parked blurry ghost blocks, zero italic serif mixing).
   - **Optional Contrast Beat:** May flip **one** dramatic mid-video pivot beat ("But here's the craziest part...") to a `#0B0D13` dark spotlight grid before returning to crisp `#FFFFFF`.

2. **`blueprint` (`made-twice-navy` / `five-agents` Engineering Spec):**
   - **Canvas:** `#081E3F` deep blueprint navy + `80px` major (`rgba(96, 165, 250, 0.16)`) & `16px` minor (`rgba(96, 165, 250, 0.06)`) technical grid + corner L-crop registration ticks (`┌ ┐ └ ┘`) + `13px` `Geist Mono` headers (`FIG. 01 · SAFE ZONE · REV A 1:1`).
   - **Palette:** `#FFFFFF` `2.5px` crisp wireframe strokes · `#8DA9C4` muted context · `#38BDF8` sky-cyan & `#2563EB` cobalt active fills.
   - **Signature Reveal:** Can flip the final payoff beat to a crisp `#EDF4FC` light-blue architectural spec sheet (`REV B · VERIFIED`) with a blue vector selection marquee!

3. **`bouncy` (`overbooking-bouncy` / `opus-56` Warm Drafting Paper):**
   - **Canvas:** `#F5F4F0` warm drafting paper + `56px` `#E5E3DC` stone grid.
   - **Palette:** `#18181B` ink · `#78756F` warm muted context · `#EA580C` burnt orange (or `#2563EB` cobalt) hero accent · `#FFFFFF` elevated crisp surface cards (`1.5px solid #E2E0D8`).
   - **Signature Caption Highlight (`figma-selection-box`):** Keyword is framed inside a **`1.5px` vector selection bounding box** (`rgba(234, 88, 12, 0.09)` fill + **four `6×6px` solid corner vertex handles**), paired with snappy tactile spring physics (`damping: 14, stiffness: 220`).

4. **`tech` (`passwords-tech` Dark Carbon Multi-Surface Camera):**
   - **Canvas:** `#090A0E` carbon obsidian + `60px` major / `15px` minor `#151821` grid.
   - **Palette:** `#F8FAFC` white ink · `#8A94A6` muted context · `#BEF264` neon-lime accent + `#22C55E` verified emerald check.
   - **Signature Caption Highlight (`lime-underline`):** Crisp white bold focus word underlined by a self-drawing **`3.5px` `#BEF264` lime bar**.
   - **Signature Camera Choreography:** Multiple UI surfaces (white product card, dark `Geist Mono` code/JSON inspector, mobile preview frame) live on one dark spatial canvas; **one calm virtual camera** pans/zooms to the active surface while inactive background surfaces depth-blur (`filter: blur(5px)`, `opacity: 0.36`).

---

## 3. Non-Negotiable Visual & Engineering Craft Bans

 synthesized from `Remocn`, `remotion-dev/skills`, `Vincentwei1021/video-shotcraft`, and `claude-remotion-skill`:
1. **BANNED Visual Slop:**
   - **ZERO** dark rounded caption pill boxes (`rgba(14,14,18,0.92)`), **ZERO** rotated yellow karaoke badges, **ZERO** heavy black text-shadows.
   - **ZERO** neon outer glow blobs (`box-shadow: 0 0 40px ...`), **ZERO** CSS gradient text (`background-clip: text`), **ZERO** decorative ALL-CAPS wide-tracked body labels, **ZERO** raw emoji (`🔥`, `🚀`, `✅`) used as UI icons (always use `2px` crisp inline vector SVGs).
2. **Sharp Text Under Zoom (`Shotcraft Q2` & `Q11`):**
   - When zooming into a UI card or screenshot, either build the hero card natively in sharp vector/DOM at target scale, use layout-level CSS `zoom`, or downscale from a `>=2x` (`deviceScaleFactor: 2+`) capture so Chromium never GPU-upscales a low-res raster layer.
   - Minimum phone-readable sizes on `1080×1920`: **captions `>=48px`** (`50–56px` preferred), **readable card stats/labels `>=26–32px`**; smaller background chrome must clearly read as decorative texture.
3. **Deterministic Frame Math & Self-Hosted Fonts:**
   - Load `Geist`, `Geist Mono`, and `Instrument Serif` via `staticFile('fonts/...')` + `delayRender()` so **frame 0 never flashes system Arial/Times**.
   - Drive **100%** of motion from `useCurrentFrame()`, `interpolate(..., { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })`, and `spring()` — **NEVER** CSS `transition`, CSS `@keyframes`, or `Math.random()`.
4. **Rhythm & State Mutation (`HIT -> 15–20f Hold -> Build`):**
   - **One focus at a time.** Mutate what is already on screen (flip a switch, draw sparklines, slide a safe-zone curtain, count a metric up) before cutting to a new scene.
   - Every major entrance lands swiftly (`8–14` frames, `damping: 18–22, stiffness: 190–240`) and **settles into a crisp `15–20` frame readable hold** while a micro-detail (sparkline, counter, cursor, waveform) stays alive.

---

## 4. The 8-Step Quality-Gated AI Reel Pipeline

Execute every step in sequence; **do not advance past a failed gate**:

### Step 1 — Audience Angle & 3-Formula Hook Stack (`60%` of Performance)
Write **3 candidate Hook Stacks** using distinct proven formulas (`Pain + Identity`, `Everyone, but nobody`, `Self-proof`, `Don't X until Y`, `The Reason`, `Loss in money`, `Visual Experiment`), then pick the strongest:
1. **`0 – 3s` The Hook:** Power word + active doing verb in the first clause + foreshadows the payoff. Never open with *"This is..."*, *"Today..."*, or product feature lists.
2. **`3 – 7s` The Lock-In Zone:** Narrow who it is for (*"If you run paid TikTok ads..."*, *"If you edit vertical video..."*) and twist the concrete pain.
3. **`<10s` Something to Wait For:** Name a count, milestone, or final payoff (*"Three numbers decide whether your CTA survives..."*, *"Watch what happens to the bottom badge..."*), plus one midway **Rehook** (*"Now look at the right edge."*).
- **Gate 1:** `python3 ~/repos/skills/skills/ig-reels-scout/scripts/hookscore.py --hook "<first line>"` scores **`>= 70`**.

### Step 2 — Script Anti-Slop, Sentence-Per-Picture & Monetization Optionality Gate
- Keep utility/product Reels tight (`45–95` words / `16–32s`) or 5-step deep dives (`95–150` words / `32–50s`).
- **One visual idea per sentence** — every sentence maps to one concrete drawing or UI state transformation. End on the final visual action/URL or comment trigger with zero summary fluff.
- **Anti-Pitch Rule (`85%` problem/insight/proof · `<=15%` tool reveal):** Teach or prove something visually undeniable first; reveal `<domain>.com` naturally in the final beat as the instrument doing the work.
- **Monetization Optionality Hard Ban (`v7.4+`):** **NEVER** say or display `"100% free"`, `"free forever"`, `"unlimited"`, `"100% local"`, `"0 bytes uploaded"`, or `"never leaves your browser"`.
- **Gate 2:** Run `beats.py` (`hook <= 3.0s`, zero static beats `>4.0s`), `detect.py` (`PASS`), and regex-verify zero Monetization Optionality violations.

### Step 3 — 100% Real ElevenLabs Single-Take Voice & Ordered Brand `scribe_v1` ASR Gate
- Run `node scripts/generate-vo.mjs <script.json> --force` (strictly ElevenLabs-only — non-ElevenLabs fallbacks are disabled; auto-negotiates `mp3_44100_192` on Creator+ or `mp3_44100_128` on Starter).
- Rotate expressive creator voices (`liam`, `chris`, `will`, `jessica`, `charlie`, `laura`, `roger` — **never** `Adam` or `Brian`), keep every clause `<= 18` words so the narrator breathes naturally, and end with the exact plain space-separated `spokenDomainPhrase` from `src/products/product-registry.json`.
- **Gate 3:** Manifest stamped `ttsProvider: "elevenlabs"` and `asrVerified: true` (`scribe_v1` confirms exact ordered product/domain syllables and zero spoken `"dash"`).

### Step 4 — Automated End-to-End Orchestration (`workflows/build_reel.py` & `workflows/build_batch.py`)
Invoke `run_workflow` on `workflows/build_reel.py` (single Reel) or `workflows/build_batch.py` (parallel 4–5 Reel product batch):

```python
run_workflow(
    ScriptPath="~/repos/skills/skills/viral-remotion-reels/workflows/build_reel.py",
    Cwd="~/repos/reels-factory",
    Description="Build, master, and blind-pairwise critique a ReelFactory v5.0 Reel against DhSXCN0uq96.mp4",
    Args={
        "product": "<product-slug>",
        "compId": "<CompId>",
        "slug": "<reel-slug>",
        "styleId": "<minimalistic|blueprint|bouncy|tech>",
        "voice": "liam",
        "brief": "<story hook, zero-micro-chrome visual stage arc, and canonical domain payoff>"
    }
)
```

Under the hood, the v5.0 orchestrator coordinates 3 specialized agent roles using the **49-component catalog** (`~/repos/reels-factory/COMPONENT_CATALOG.md`):
- **Phase 0 — Conversational Scripter & ElevenLabs Director (`agents/scripter.md`):** Writes `5–6` crisp `<= 16`-word plain-English beats, synthesizes 100% real ElevenLabs `1.0x` single-take VO, and passes the ordered `product-registry.json` `scribe_v1` ASR gate.
- **Phase 1 — Fluid Kinetic Story-World Director (`agents/world-director.md`):** Builds `<CompId>.tsx` + `<CompId>Cover` in one unified brain — bold chunky vector silhouettes (`0–4` stage words `>= 26–48px`, zero `< 22px` phone micro-chrome), `1.5s–2.4s` camera scale/morph cadence (zero `> 2.5s` static outer holds), live on-camera healing with staggered follow-through physics, and progressive word-by-word `<EditorialCaptions />`.
- **Phase 2 — H.264 Render, `3:4` Grid Cover, `-14.0 LUFS` Master & v5.0 Machine QA (`scripts/master-audio.mjs` + `scripts/audit-reel.mjs`):**
  1. **ElevenLabs-Only & Canonical Brand Gate:** Hard-fails if `ttsProvider !== "elevenlabs"`, if `<CompId>.tsx` omits `canonicalDomain` or contains any forbidden/transposed brand, or if `asrTranscript` fails ordered domain syllables.
  2. **0.5s Motion, Contrast & IG Safe-Zone Gates:** Extracts `0.5s` (`15`-frame) stills + `*-Contact-Sheet.png`, rejecting `> 1.0s` frozen spots, full-frame thrash, blank frames, top/bottom IG HUD collisions, loudness drift outside `-14.0 LUFS`, and any `"100% free / unlimited / 100% local / 0 bytes uploaded"` claim.
- **Phases 3 & 4 — True Blind `Video X vs. Video Y` `.mp4` Pairwise Double-Critic Loop (`agents/scene-reviewer.md` + `RUBRIC.md` v5.0):**
  - `Critic A` and `Critic B` watch & listen to **BOTH `Golden-01-IG-DhSXCN0uq96-ReelFactory-Launch.mp4` AND the candidate `.mp4`** shuffled anonymously as `Video X` and `Video Y` (with pass cutoffs hidden).
  - Python unblinds the scores, enforces hard `<= 7.0` caps on any dimension with a logged `"major"` defect, requires `0/10` veto on any visual/verbal brand mismatch, and loops targeted voice/world fixes (`<= 4` rounds) until **BOTH** critics score `>= 90/100`, `minDimension >= 8/10`, and `<= 1.5`-pt max deficit per category vs `DhSXCN0uq96`.

### Step 5 — Clean Folder Hygiene, Trial-Reel Publishing (`04 · POST`) & Winner-Loop Analytics (`05 · LEARN`)
- **Clean Folder Rule:** Keep **ONLY final `.mp4` files** at the top level of `out/<product>/` and `Products/<Product>/Reels/`; place all Contact Sheets, Cover PNGs, and Rubric JSON/PDF reports inside `storyboards/` (`Storyboards/` on Drive).
- **Publish / Schedule (`scripts/publish-ig-reel.mjs`):**
  ```bash
  node ~/repos/skills/skills/viral-remotion-reels/scripts/publish-ig-reel.mjs \
    --mp4 ~/repos/reels-factory/out/<product>/<slug>.mp4 \
    --cover ~/repos/reels-factory/out/<product>/storyboards/<slug>-Cover.png \
    --caption "<hook + value + CTA>" --trial --dry-run
  ```
- **Own-Account & Theme-Matched Competitor Analysis (`analyze_accounts.py`):**
  ```bash
  python3 ~/repos/skills/skills/ig-reels-scout/scripts/analyze_accounts.py own --limit 25
  ```
