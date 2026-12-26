"""
ReelFactory v4.0 Single-Reel End-to-End Orchestrator (`build_reel.py`).

Upgraded Architecture ("3-Act Persistent Visual Story World + Flowing 1.0x Human Voice"):
  Phase 0: Plain-English Flowing Scripter (`4-5` connected sentences, zero staccato fragments, zero pixel jargon) + Native `1.0x` Single-Take Studio Voice + `scribe_v1` ASR Gate
  Phase 1: Unified 3-Act Persistent Story-World Director-Builder (`agents/world-director.md` — holds the entire 20s visual arc in one brain so the recognizable real-world screen evolves smoothly without 9-widget whiplash!)
  Phase 2: Root Registration, H.264 Render, `3:4` Cover PNG, `-14.0 LUFS` Studio Master & `0.5s` Machine QA
  Phase 3: Parallel 3-Turn Multimodal `.mp4` Double-Critic Gate (`Critic A` Mute Comprehension & Voice Flow + `Critic B` 3-Act Continuity & `@reelfactory.dev` Parity) against `RUBRIC.md` v4.0 (`totalScore >= 90/100` AND `minDimensionScore >= 8/10` across all 10 dimensions!)
  Phase 4: Targeted Voice or Story-World Self-Healing Loop (up to 4 rounds).
"""

import asyncio
import json
import os

REELS_ROOT = os.path.expanduser(args.get("reelsRoot") or "~/repos/reels-factory")
SKILLS_REPO = os.path.expanduser(args.get("skillsRepo") or "~/repos/skills")
SKILLS_ROOT = os.path.join(SKILLS_REPO, "skills", "viral-remotion-reels")
GOLDEN_DIR = os.path.join(SKILLS_REPO, "references", "benchmarks", "reels", "golden")
RUBRIC_PATH = os.path.join(SKILLS_ROOT, "RUBRIC.md")

STYLE_BENCHMARK_MAP = {
    "minimalistic": {
        "png": f"{GOLDEN_DIR}/RF-Library-motion-graphics-Contact-Sheet.png",
        "mp4": f"{GOLDEN_DIR}/RF-Library-motion-graphics.mp4",
    },
    "blueprint": {
        "png": f"{GOLDEN_DIR}/RF-Library-made-twice-navy-Contact-Sheet.png",
        "mp4": f"{GOLDEN_DIR}/RF-Library-made-twice-navy.mp4",
    },
    "bouncy": {
        "png": f"{GOLDEN_DIR}/RF-Library-overbooking-bouncy-Contact-Sheet.png",
        "mp4": f"{GOLDEN_DIR}/RF-Library-overbooking-bouncy.mp4",
    },
    "tech": {
        "png": f"{GOLDEN_DIR}/RF-Library-passwords-tech-Contact-Sheet.png",
        "mp4": f"{GOLDEN_DIR}/RF-Library-passwords-tech.mp4",
    },
}

product = args["product"]
comp_id = args["compId"]
slug = args["slug"]
style_id = args.get("styleId", "minimalistic")
voice = args.get("voice", "chris")
brief = args.get("brief", "")
force_rebuild = bool(args.get("forceRebuild", False))
min_pass_score = int(args.get("minPassScore", 90))
min_dim_floor = int(args.get("minDimensionFloor", 8))

script_path = os.path.join(REELS_ROOT, f"src/products/{product}/{slug}-script.json")
manifest_path = os.path.join(REELS_ROOT, f"src/products/{product}/{slug}-audio-manifest.json")
comp_path = os.path.join(REELS_ROOT, f"src/products/{product}/{comp_id}.tsx")
style_bench = STYLE_BENCHMARK_MAP.get(style_id, STYLE_BENCHMARK_MAP["minimalistic"])
flagship_png = f"{GOLDEN_DIR}/Golden-01-IG-DhSXCN0uq96-ReelFactory-Launch-16Frame-Grid.png"

AGENT_SEMAPHORE = asyncio.Semaphore(6)


async def agent_retry(prompt, *, retries=3, backoff_sec=5, timeout_sec=600, **kwargs):
    role_label = kwargs.get("role", "subagent")
    last_err = None
    for attempt in range(1, retries + 1):
        try:
            async with AGENT_SEMAPHORE:
                return await asyncio.wait_for(agent(prompt, **kwargs), timeout=timeout_sec)
        except Exception as err:
            last_err = err
            if attempt >= retries:
                raise
            wait_s = backoff_sec * attempt
            log(f"[retry {attempt}/{retries}] {role_label} transient/timeout ({err}); retrying in {wait_s}s...")
            await asyncio.sleep(wait_s)
    raise last_err


SCRIPT_VO_SCHEMA = {
    "type": "object",
    "required": ["scriptPath", "manifestPath", "hookScore", "asrTranscript", "totalFrames"],
    "properties": {
        "scriptPath": {"type": "string"},
        "manifestPath": {"type": "string"},
        "hookScore": {"type": "number"},
        "asrTranscript": {"type": "string"},
        "totalFrames": {"type": "integer"},
    },
}

WORLD_BUILD_SCHEMA = {
    "type": "object",
    "required": ["compId", "filePath"],
    "properties": {"compId": {"type": "string"}, "filePath": {"type": "string"}},
}

ASSEMBLE_SCHEMA = {
    "type": "object",
    "required": ["mp4Path", "contactSheetPath", "coverPngPath", "framesDir", "integratedLufs"],
    "properties": {
        "mp4Path": {"type": "string"},
        "contactSheetPath": {"type": "string"},
        "coverPngPath": {"type": "string"},
        "framesDir": {"type": "string"},
        "integratedLufs": {"type": "number"},
    },
}

DIM_KEYS = [
    "D1_voiceFlow",
    "D2_scriptClarity",
    "D3_visualComprehension",
    "D4_glanceability",
    "D5_connectedness",
    "D6_pacing",
    "D7_stimulation",
    "D8_sync",
    "D9_styleCraft",
    "D10_benchmarkParity",
]

REVIEW_SCHEMA = {
    "type": "object",
    "required": [
        "dimensions",
        "totalScore",
        "minDimensionScore",
        "pronunciationClean",
        "obviouslyAiSlop",
        "matchesBenchmarkQuality",
        "summary",
        "fixes",
    ],
    "properties": {
        "dimensions": {
            "type": "object",
            "required": DIM_KEYS,
            "properties": {k: {"type": "integer"} for k in DIM_KEYS},
        },
        "totalScore": {"type": "integer"},
        "minDimensionScore": {"type": "integer"},
        "pronunciationClean": {"type": "boolean"},
        "obviouslyAiSlop": {"type": "boolean"},
        "matchesBenchmarkQuality": {"type": "boolean"},
        "summary": {"type": "string"},
        "fixes": {
            "type": "array",
            "items": {
                "type": "object",
                "required": ["target", "dimension", "issue", "fix"],
                "properties": {
                    "target": {"type": "string"},
                    "dimension": {"type": "string"},
                    "frame": {"type": "integer"},
                    "issue": {"type": "string"},
                    "fix": {"type": "string"},
                },
            },
        },
    },
}

# Phase 0: Plain-English Flowing Script + 1.0x Single-Take Studio Voice
phase("0. Plain-English Flowing Script & 1.0x Single-Take Studio Voice")
if force_rebuild or not os.path.exists(manifest_path):
    vo_res = await agent_retry(
        f"""Read `{SKILLS_ROOT}/agents/scripter.md` and `{RUBRIC_PATH}`.
Product: `{product}` | Composition: `{comp_id}` | Slug: `{slug}` | Style: `{style_id}` | Voice: `{voice}`
Target script path: `{script_path}`
Target manifest path: `{manifest_path}`
Brief: {brief}
Write 4-5 COMPLETE, FLOWING plain-English sentences (46-58 words total, ZERO choppy 2-word fragments, ZERO pixel/HUD jargon like '420px HUD' or '720px box', `"playbackRate": 1.0`, `"musicBed": "none"`, `"voice": "{voice}"`, plain space-separated domain e.g. `"open safe zone crop dot com"`).
Run `cd {REELS_ROOT} && node scripts/generate-vo.mjs {script_path} --force --strict-asr` until `[scribe_v1 ASR Gate] PASS` (do NOT edit generate-vo.mjs!).
Return scriptPath, manifestPath, hookScore, asrTranscript, and totalFrames via finish.""",
        schema=SCRIPT_VO_SCHEMA,
        role=f"Scripter+VO ({comp_id})",
    )
    log(f"1.0x Single-Take VO ready ({vo_res['totalFrames']}f): \"{vo_res['asrTranscript']}\"")
    force_rebuild = True

manifest = json.load(open(manifest_path, "r", encoding="utf-8"))

# Phase 1: Unified 3-Act Persistent Story-World Build
phase("1. Unified 3-Act Persistent Story-World Director-Builder")
if force_rebuild or not os.path.exists(comp_path):
    await agent_retry(
        f"""Read `{SKILLS_ROOT}/agents/world-director.md`, `{RUBRIC_PATH}`, `{REELS_ROOT}/COMPONENT_CATALOG.md`, and `{manifest_path}`.
Build `{comp_path}` exporting BOTH `{comp_id}` and `{comp_id}Cover` in pinned style `{style_id}`.
Brief: {brief}
CRITICAL CLARITY & CONTINUITY RULES:
1. Pass the Sound-Off Mute Test (`D3_visualComprehension`): show literal recognizable real-world screens (`LiteralSocialPhoneStage`, `LiteralProfileGridStage`, `LiteralColorblindStage`, or literal side-by-side phones) where a viewer on mute immediately sees what is breaking and physically watches it heal (`fixProgress: 0 -> 1`)! ZERO abstract jargon boxes!
2. 3-Act Persistent Continuity (`D5_connectedness`): keep the hero visual world anchored and evolving smoothly across Acts 1->2 (NOT 8-9 disconnected widget swaps!), then smooth whip-up/zoom-out into Act 3 `<CleanPromptEndCard />`!
3. Wire `<ReelSoundtrack fullVoAudioFile={{manifest.fullVoAudioFile}} fullVoStartFrame={{manifest.fullVoStartFrame}} fullVoPlaybackRate={{1.0}} musicBed="none" sfxEvents={{...}} />` with MAX 4-5 soft (volume 0.12) sfxEvents!
Do NOT edit Root.tsx and NEVER run `npx remotion render` or `npx remotion still` here (Phase 2 handles rendering!). Run ONLY `npx tsc --noEmit` once if needed, then call `finish` immediately returning compId and filePath.""",
        schema=WORLD_BUILD_SCHEMA,
        role=f"World Director ({comp_id})",
    )

# Phases 2-4: Render, Master, 0.5s QA & Multimodal `.mp4` 10-Dimension Double-Critic Loop
for round_num in range(1, 5):
    phase(f"2.{round_num} Register Root, Render MP4 + Cover, -14 LUFS Master & 0.5s QA")
    manifest = json.load(open(manifest_path, "r", encoding="utf-8"))
    total_frames = manifest["totalFrames"]
    assembled = await agent_retry(
        f"""Register `{comp_id}` (`durationInFrames={total_frames}`, 30fps, 1080x1920) and `{comp_id}Cover` (`durationInFrames=1`, 30fps, 1080x1920) from `./products/{product}/{comp_id}` in `{REELS_ROOT}/src/Root.tsx` (preserving existing Compositions).
Then in `{REELS_ROOT}` run:
`npx tsc --noEmit && npx remotion render src/index.ts {comp_id} out/{product}/{slug}.mp4 --codec=h264 && npx remotion still src/index.ts {comp_id}Cover out/{product}/{slug}-Cover.png --frame=0 && node scripts/master-audio.mjs out/{product}/{slug}.mp4 && node scripts/audit-reel.mjs {comp_id} out/{product}/{slug}.mp4 {total_frames} --style={style_id}`
If tsc or audit-reel.mjs reports any issue in `{comp_path}`, fix `{comp_path}` and re-run until exit code 0.
Return mp4Path (`{REELS_ROOT}/out/{product}/{slug}.mp4`), contactSheetPath (`{REELS_ROOT}/out/{product}/{slug}-Contact-Sheet.png`), coverPngPath (`{REELS_ROOT}/out/{product}/{slug}-Cover.png`), framesDir (`{REELS_ROOT}/out/{product}/frames/{comp_id}`), and integratedLufs via finish.""",
        schema=ASSEMBLE_SCHEMA,
        role=f"Render & QA ({comp_id} R{round_num})",
    )
    log(f"Round {round_num} rendered & passed 0.5s QA ({assembled['integratedLufs']} LUFS).")

    phase(f"3.{round_num} Double Multimodal Rubric Critics (Mute Test + Voice Flow + 3-Act Continuity)")
    critic_prompts = [
        (
            f"Critic A Comprehension & Voice (R{round_num})",
            f"""Read `{RUBRIC_PATH}` and `{SKILLS_ROOT}/agents/scene-reviewer.md` (Critic A role).
STRICT 3-TURN BUDGET: NEVER call `run_command` and NEVER read `.tsx` files! Use ONLY `read_file` in 2-3 turns, then call `finish` immediately:
1. Watch & listen to `{assembled['mp4Path']}` via `read_file` (test the Sound-Off Mute Visual Comprehension Test `D3`, Plain-English Script Clarity & Zero Jargon `D2`, and Silky 1.0x Cross-Scene Voice Flow `D1`!).
2. Inspect `{flagship_png}`, `{style_bench['png']}`, `{assembled['contactSheetPath']}`, `{assembled['coverPngPath']}`, and 3 full-res `1080x1920` stills in `{assembled['framesDir']}` via `read_file`.
Grade all 10 v4.0 dimensions (`0-10` each, `totalScore` 0-100). ANY dimension < {min_dim_floor} or totalScore < {min_pass_score} MUST set `matchesBenchmarkQuality: false` with actionable fixes!""",
        ),
        (
            f"Critic B Continuity & Parity (R{round_num})",
            f"""Read `{RUBRIC_PATH}` and `{SKILLS_ROOT}/agents/scene-reviewer.md` (Critic B role).
STRICT 3-TURN BUDGET: NEVER call `run_command` and NEVER read `.tsx` files! Use ONLY `read_file` in 2-3 turns, then call `finish` immediately:
1. Watch & listen to `{assembled['mp4Path']}` and `{style_bench['mp4']}` via `read_file` (audit 3-Act Persistent Visual Continuity `D5` vs widget whiplash, breathing room & pacing `D6`, tactile stimulation `D7`, and `@reelfactory.dev` parity `D10`!).
2. Inspect `{flagship_png}`, `{style_bench['png']}`, `{assembled['contactSheetPath']}`, `{assembled['coverPngPath']}`, and 3 full-res `1080x1920` stills in `{assembled['framesDir']}` via `read_file`.
Grade all 10 v4.0 dimensions (`0-10` each, `totalScore` 0-100). ANY dimension < {min_dim_floor} or totalScore < {min_pass_score} MUST set `matchesBenchmarkQuality: false` with actionable fixes!""",
        ),
    ]
    reviews = await parallel(
        critic_prompts,
        lambda cp: agent_retry(cp[1], schema=REVIEW_SCHEMA, role=cp[0], type_name="research"),
    )
    rev_a, rev_b = reviews[0], reviews[1]
    min_a = min(rev_a["dimensions"].values())
    min_b = min(rev_b["dimensions"].values())
    log(
        f"Round {round_num} v4.0 Rubric -> Critic A: {rev_a['totalScore']}/100 (min={min_a}), Critic B: {rev_b['totalScore']}/100 (min={min_b})"
    )

    passed = (
        rev_a["matchesBenchmarkQuality"]
        and rev_b["matchesBenchmarkQuality"]
        and rev_a["pronunciationClean"]
        and rev_b["pronunciationClean"]
        and not rev_a["obviouslyAiSlop"]
        and not rev_b["obviouslyAiSlop"]
        and rev_a["totalScore"] >= min_pass_score
        and rev_b["totalScore"] >= min_pass_score
        and min_a >= min_dim_floor
        and min_b >= min_dim_floor
    )
    report_path = f"{REELS_ROOT}/out/{product}/{slug}-rubric-report.json"
    result_payload = {
        "status": "PASSED" if passed else ("MAX_ROUNDS_REACHED" if round_num == 4 else f"ROUND_{round_num}_FIXING"),
        "rounds": round_num,
        "assembled": assembled,
        "criticA": rev_a,
        "criticB": rev_b,
    }
    with open(report_path, "w", encoding="utf-8") as rf:
        json.dump(result_payload, rf, indent=2)

    if passed or round_num == 4:
        print(json.dumps(result_payload, indent=2))
        break

    all_fixes = rev_a.get("fixes", []) + rev_b.get("fixes", [])
    needs_voice_fix = (
        not rev_a["pronunciationClean"]
        or not rev_b["pronunciationClean"]
        or rev_a["dimensions"]["D1_voiceFlow"] < min_dim_floor
        or rev_b["dimensions"]["D1_voiceFlow"] < min_dim_floor
        or rev_a["dimensions"]["D2_scriptClarity"] < min_dim_floor
        or rev_b["dimensions"]["D2_scriptClarity"] < min_dim_floor
    )

    if needs_voice_fix:
        phase(f"4a.{round_num} Flowing Script & 1.0x Single-Take Voice Upgrade")
        await agent_retry(
            f"""Read `{SKILLS_ROOT}/agents/scripter.md`, `{RUBRIC_PATH}`, and `{script_path}`.
Edit ONLY `{script_path}` (NEVER edit `scripts/generate-vo.mjs`!) to resolve these script-clarity / voice-flow / pronunciation critiques (keep 4-5 smooth flowing plain-English sentences, zero choppy fragments, zero pixel jargon, plain space-separated domain, `"playbackRate": 1.0`):
{json.dumps(all_fixes, indent=2)}
Then run `cd {REELS_ROOT} && node scripts/generate-vo.mjs {script_path} --force --strict-asr` and call finish.""",
            schema=SCRIPT_VO_SCHEMA,
            role=f"Upgrade Script+VO ({comp_id} R{round_num})",
        )

    phase(f"4b.{round_num} Unified 3-Act Story-World Visual Upgrade")
    await agent_retry(
        f"""Read `{SKILLS_ROOT}/agents/world-director.md`, `{RUBRIC_PATH}`, `{REELS_ROOT}/COMPONENT_CATALOG.md`, `{manifest_path}`, and `{comp_path}`.
Upgrade `{comp_path}` so it resolves EVERY visual comprehension (`D3`), continuity (`D5`), glanceability (`D4`), sync (`D8`), and pacing (`D6`) critique from Critic A and Critic B (and syncs to any updated frame timings in `{manifest_path}`!):
Critic A summary: {rev_a['summary']}
Critic B summary: {rev_b['summary']}
Detailed fixes:
{json.dumps(all_fixes, indent=2)}
STRICT SPEED RULE: Edit `{comp_path}`, run `cd {REELS_ROOT} && npx tsc --noEmit` ONCE (NEVER run `npx remotion render` or `npx remotion still` inside this step — Phase 2 renders immediately next!), and call `finish` right away returning compId and filePath.""",
        schema=WORLD_BUILD_SCHEMA,
        role=f"Upgrade World ({comp_id} R{round_num})",
    )
