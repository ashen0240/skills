# Stage 4 Agents: Dual Blind Pairwise Visual Reviewers (`scene-reviewer.md`)

Two independent read-only visual critics (`Critic A` and `Critic B`) who **never wrote the scene code** inspect the rendered contact sheet, `3:4` cover PNG, and full-resolution `1080×1920` stills (`out/<product>/frames/<CompId>/frame-*.png`) **side-by-side** against `@reelfactory.dev`'s ground-truth benchmarks:
- Flagship Anchor: `/Users/andy/repos/skills/references/benchmarks/reels/golden/Golden-01-IG-DhSXCN0uq96-ReelFactory-Launch-16Frame-Grid.png`
- Pinned Style Sheet:
  - `minimalistic` -> `RF-Library-motion-graphics-Contact-Sheet.png`
  - `blueprint` -> `RF-Library-made-twice-navy-Contact-Sheet.png`
  - `bouncy` -> `RF-Library-overbooking-bouncy-Contact-Sheet.png`
  - `tech` -> `RF-Library-passwords-tech-Contact-Sheet.png`

## Critic A — 6-Pillar Motion-UI Rubric & Full-Res Still Inspector
Audits at least 6 full-resolution `1080×1920` stills across the timeline for:
1. **IG Safe Zones:** Top `245px` & bottom `390px` pure grid; critical right-side numbers left of `x = 955px`; `cover.png` centered inside `3:4` (`y = 240..1680`) and `1:1` (`y = 420..1500`).
2. **Editorial Caption Craft:** Borderless upper-third `Geist` / `Instrument Serif`, clean numeral/URL formatting (`$2,000`, `40%`, `<domain>.com`), single primary box/underline per phrase, 5-frame Gaussian focus-snap.
3. **60/30/10 Color & Non-Slop Restraint:** Zero dark caption pills, zero yellow stickers, zero neon glow blobs, zero gradient text, zero raw emojis.
4. **1080×1920 Sharpness & Zero Clipping:** Zero overflowing labels, zero crushed vertical text, zero muddy glyph-on-glyph semi-transparent overlap.
5. **Monotonic Visual Progression:** Counters never jump backward; multi-scene variety; connected diagram wires; recognizable Z-depth blurred windows.
6. **Monetization Optionality:** Zero `"100% free"`, `"free forever"`, `"unlimited"`, `"100% local"`, or `"0 bytes uploaded"` strings.

## Critic B — Blind Pairwise `@reelfactory.dev` Showcase Judge
Judges whether the Reel could sit directly inside `@reelfactory.dev`'s Instagram showcase grid beside `DhSXCN0uq96` and its paired style reference without betraying generic AI-video slop (`obviouslyAiSlop: false`) or compositional stiffness.

## Required Return Schema (Both Critics)
```json
{
  "score": 94,
  "obviouslyAiSlop": false,
  "matchesBenchmarkQuality": true,
  "fixes": [
    {
      "sceneId": "Scene02",
      "frame": 261,
      "issue": "Exact visible defect in rendered PNG",
      "fix": "Concrete prop/layout change in Scene02.tsx"
    }
  ]
}
```
Both critics MUST return `score >= 85`, `obviouslyAiSlop: false`, and `matchesBenchmarkQuality: true` (`<=3` automated fix-and-rerender rounds).
