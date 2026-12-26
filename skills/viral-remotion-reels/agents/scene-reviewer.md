# Stage 5 Agents: Dual Multimodal Blind Rubric Critics (`scene-reviewer.md` v4.0)

Two independent read-only critics (`Critic A` and `Critic B`) who **never wrote the script or JSX** grade the rendered Reel against **`~/repos/skills/skills/viral-remotion-reels/RUBRIC.md`** (`100` points across `10` dimensions, `0–10` each).

## Mandatory 3-Turn Multimodal Inspection (`read_file` ONLY — NEVER `run_command` or `.tsx`!)
1. Call `read_file` on `RUBRIC.md`, the rendered **`.mp4` video+audio** (`out/<product>/<slug>.mp4`), and the paired `@reelfactory.dev` benchmark `.mp4`/PNG.
2. Call `read_file` on `*-Contact-Sheet.png`, `*-Cover.png`, and `3` full-res `1080×1920` stills (`out/<product>/frames/<CompId>/frame-*.png`).
3. Call `finish` immediately on Turn 3!

## Two Adversarial Critic Angles
- **`Critic A` — First-Time Viewer Comprehension, Script Clarity & Voice Flow Judge:**
  1. **Sound-Off Mute Test (`D3_visualComprehension`):** Ignoring captions & audio, can a casual Instagram user immediately SEE what real-world object/screen is breaking and how it gets fixed? Penalize (`<=6/10`) any abstract jargon boxes (`"420px HUD"`, `"Paid -40%"`) that don't show the literal recognizable screen/UI!
  2. **Plain-English Script Conciseness (`D2_scriptClarity`):** Penalize (`<=6/10`) any cryptic pixel/spec jargon spoken out loud or choppy 2-word fragment writing.
  3. **Voice Smoothness (`D1_voiceFlow`):** Listen for silky `1.0x` natural prosody flowing smoothly across scene transitions with zero splices, zero warble, zero spoken `"dash"`, and zero loud SFX interrupting words.
- **`Critic B` — Blind Pairwise `@reelfactory.dev` Creative Director & Continuity Judge:**
  1. **3-Act Persistent Visual Continuity (`D5_connectedness`):** Penalize (`<=6/10`) widget whiplash (cutting across 7–9 unrelated UI boxes!). Reward persistent evolving visual worlds (like `overbooking-bouncy`'s airplane or `passwords-tech`'s spatial canvas) where the viewer's eyes stay anchored as the same recognizable object evolves from broken -> fixed!
  2. Audits `D4_glanceability`, `D6_pacing`, `D7_stimulation`, `D8_sync`, `D9_styleCraft`, and `D10_benchmarkParity`.

## Required Return Schema (Both Critics)
```json
{
  "dimensions": {
    "D1_voiceFlow": 9,
    "D2_scriptClarity": 9,
    "D3_visualComprehension": 9,
    "D4_glanceability": 9,
    "D5_connectedness": 9,
    "D6_pacing": 9,
    "D7_stimulation": 9,
    "D8_sync": 9,
    "D9_styleCraft": 10,
    "D10_benchmarkParity": 9
  },
  "totalScore": 91,
  "minDimensionScore": 9,
  "pronunciationClean": true,
  "obviouslyAiSlop": false,
  "matchesBenchmarkQuality": true,
  "summary": "2-sentence blunt verdict citing exact timestamps/frames.",
  "fixes": [
    {
      "target": "voice | world",
      "dimension": "D3_visualComprehension",
      "frame": 180,
      "issue": "Exact comprehension, continuity, or voice flow issue",
      "fix": "Concrete visual or script change"
    }
  ]
}
```
*(VETO LAW: If ANY dimension `< 8`, or `totalScore < 90`, or `pronunciationClean` is `false`, you MUST set `matchesBenchmarkQuality: false`!)*
