"""
ReelFactory v4.0 Multi-Reel Parallel Batch Orchestrator (`build_batch.py`).

Builds, masters (-14.0 LUFS), 0.5s machine-audits, and 10-dimension multimodal `.mp4` double-critique gates
an entire batch of Reels using the v4.0 "3-Act Persistent Visual Story World + Flowing 1.0x Human Voice" architecture:
  - Phase 0 (Parallel across all Reels): Flowing Plain-English Script (4-5 complete connected sentences, zero pixel jargon) + Native `1.0x` Single-Take Studio Voice + `scribe_v1` ASR Gate
  - Phase 1 (Parallel across all Reels — 1 unified Story-World Director per Reel!): Builds `<CompId>.tsx` + `<CompId>Cover` with literal self-explanatory screens (`LiteralSocialPhoneStage`, `LiteralProfileGridStage`, `LiteralColorblindStage`, `SpatialWorldCamera`) that evolve smoothly across 3 cohesive acts (ZERO 9-widget whiplash!)
  - Phase 2 (Sequential Root registration, H.264 Render, Cover PNG, -14 LUFS Master & `0.5s` QA)
  - Phase 3 (Parallel across ALL Reels × 2 Critics): 3-Turn Multimodal `.mp4` 10-Dimension `RUBRIC.md` v4.0 Double-Critic Gate (`>=90/100`, `minDimension >= 8/10`)
  - Phase 4 (Parallel across flagged Reels): Targeted Voice & Story-World Self-Healing Loop (up to 4 rounds).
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

flagship_png = f"{GOLDEN_DIR}/Golden-01-IG-DhSXCN0uq96-ReelFactory-Launch-16Frame-Grid.png"
min_pass_score = int(args.get("minPassScore", 90))
min_dim_floor = int(args.get("minDimensionFloor", 8))
reel_specs = args["reels"]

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

jobs = []
for sp in reel_specs:
    prod = sp["product"]
    cid = sp["compId"]
    slg = sp["slug"]
    sty = sp.get("styleId", "minimalistic")
    voice = sp.get("voice", "chris")
    force = bool(sp.get("forceRebuild", False))
    s_path = os.path.join(REELS_ROOT, f"src/products/{prod}/{slg}-script.json")
    m_path = os.path.join(REELS_ROOT, f"src/products/{prod}/{slg}-audio-manifest.json")
    c_path = os.path.join(REELS_ROOT, f"src/products/{prod}/{cid}.tsx")
    jobs.append({
        "product": prod,
        "compId": cid,
        "slug": slg,
        "styleId": sty,
        "voice": voice,
        "brief": sp.get("brief", ""),
        "forceRebuild": force,
        "scriptPath": s_path,
        "manifestPath": m_path,
        "compPath": c_path,
        "passed": False,
        "assembled": None,
        "criticA": None,
        "criticB": None,
        "rounds": 0,
    })

# Phase 0: Parallel Plain-English Flowing Scripts & 1.0x Single-Take Voices
phase("0. Parallel Flowing Plain-English Scripts & 1.0x Single-Take Studio Voices")
vo_jobs = [jb for jb in jobs if jb["forceRebuild"] or not os.path.exists(jb["manifestPath"])]
if vo_jobs:
    await parallel(
        vo_jobs,
        lambda jb: agent_retry(
            f"""Read `{SKILLS_ROOT}/agents/scripter.md` and `{RUBRIC_PATH}`.
Product: `{jb['product']}` | Composition: `{jb['compId']}` | Slug: `{jb['slug']}` | Style: `{jb['styleId']}` | Voice: `{jb['voice']}`
Target script path: `{jb['scriptPath']}`
Target manifest path: `{jb['manifestPath']}`
Brief: {jb['brief']}
Write 4-5 COMPLETE, FLOWING plain-English sentences (46-58 words total, ZERO choppy 2-word fragments, ZERO cryptic pixel/HUD jargon, `"playbackRate": 1.0`, `"musicBed": "none"`, `"voice": "{jb['voice']}"`, plain space-separated domain e.g. `"open safe zone crop dot com"` or `"open split hue dot com"`).
Run `cd {REELS_ROOT} && node scripts/generate-vo.mjs {jb['scriptPath']} --force --strict-asr` until `[scribe_v1 ASR Gate] PASS` (do NOT edit generate-vo.mjs!).
Return scriptPath, manifestPath, hookScore, asrTranscript, and totalFrames via finish.""",
            schema=SCRIPT_VO_SCHEMA,
            role=f"Scripter+VO ({jb['compId']})",
        ),
    )
    for jb in vo_jobs:
        jb["forceRebuild"] = True
log(f"All {len(jobs)} 1.0x single-take studio voiceovers ready.")

# Phase 1: Parallel Unified 3-Act Persistent Story-World Builders (1 unified brain per Reel!)
phase("1. Parallel Unified 3-Act Persistent Story-World Builders")
build_jobs = [jb for jb in jobs if jb["forceRebuild"] or not os.path.exists(jb["compPath"])]
if build_jobs:
    await parallel(
        build_jobs,
        lambda jb: agent_retry(
            f"""Read `{SKILLS_ROOT}/agents/world-director.md`, `{RUBRIC_PATH}`, `{REELS_ROOT}/COMPONENT_CATALOG.md`, and `{jb['manifestPath']}`.
Build `{jb['compPath']}` exporting BOTH `{jb['compId']}` and `{jb['compId']}Cover` in pinned style `{jb['styleId']}`.
Brief: {jb['brief']}
CRITICAL CLARITY & CONTINUITY RULES:
1. Pass the Sound-Off Mute Test (`D3_visualComprehension`): show literal recognizable real-world screens (`LiteralSocialPhoneStage`, `LiteralProfileGridStage`, `LiteralColorblindStage`, or literal side-by-side phones) where a viewer on mute immediately sees what is breaking and physically watches it heal (`fixProgress: 0 -> 1`)! ZERO abstract jargon boxes!
2. 3-Act Persistent Continuity (`D5_connectedness`): keep the hero visual world anchored and evolving smoothly across Acts 1->2 (NOT 8-9 disconnected widget swaps!), then smooth whip-up/zoom-out into Act 3 `<CleanPromptEndCard />`!
3. Wire `<ReelSoundtrack fullVoAudioFile={{manifest.fullVoAudioFile}} fullVoStartFrame={{manifest.fullVoStartFrame}} fullVoPlaybackRate={{1.0}} musicBed="none" sfxEvents={{...}} />` with MAX 4-5 soft (volume 0.12) sfxEvents!
Do NOT edit Root.tsx and NEVER run `npx remotion render` or `npx remotion still` here (Phase 2 handles rendering!). Run ONLY `npx tsc --noEmit` once if needed, then call `finish` immediately returning compId and filePath.""",
            schema=WORLD_BUILD_SCHEMA,
            role=f"World Director ({jb['compId']})",
        ),
    )
log(f"Built {len(build_jobs)} unified 3-act story-world compositions in parallel.")

# Phases 2-4: Sequential Render/QA -> Parallel Multimodal Critics -> Parallel Self-Healing
for round_num in range(1, 5):
    active_jobs = [jb for jb in jobs if not jb["passed"]]
    if not active_jobs:
        break

    phase(f"2.{round_num} Sequential Root Registration, Render, -14 LUFS Master & 0.5s QA ({len(active_jobs)} Reel(s))")
    for jb in active_jobs:
        jb["rounds"] = round_num
        m = json.load(open(jb["manifestPath"], "r", encoding="utf-8"))
        tf = m["totalFrames"]
        jb["assembled"] = await agent_retry(
            f"""Register `{jb['compId']}` (`durationInFrames={tf}`, 30fps, 1080x1920) and `{jb['compId']}Cover` (`durationInFrames=1`, 30fps, 1080x1920) from `./products/{jb['product']}/{jb['compId']}` in `{REELS_ROOT}/src/Root.tsx` (preserving all other valid Compositions; remove any broken/deleted imports if tsc flags them).
Then in `{REELS_ROOT}` run:
`npx tsc --noEmit && npx remotion render src/index.ts {jb['compId']} out/{jb['product']}/{jb['slug']}.mp4 --codec=h264 && npx remotion still src/index.ts {jb['compId']}Cover out/{jb['product']}/{jb['slug']}-Cover.png --frame=0 && node scripts/master-audio.mjs out/{jb['product']}/{jb['slug']}.mp4 && node scripts/audit-reel.mjs {jb['compId']} out/{jb['product']}/{jb['slug']}.mp4 {tf} --style={jb['styleId']}`
If tsc or audit-reel.mjs reports any issue in `{jb['compPath']}`, fix `{jb['compPath']}` and re-run until exit code 0.
Return mp4Path (`{REELS_ROOT}/out/{jb['product']}/{jb['slug']}.mp4`), contactSheetPath (`{REELS_ROOT}/out/{jb['product']}/{jb['slug']}-Contact-Sheet.png`), coverPngPath (`{REELS_ROOT}/out/{jb['product']}/{jb['slug']}-Cover.png`), framesDir (`{REELS_ROOT}/out/{jb['product']}/frames/{jb['compId']}`), and integratedLufs via finish.""",
            schema=ASSEMBLE_SCHEMA,
            role=f"Render & QA ({jb['compId']} R{round_num})",
        )
        log(f"[{jb['compId']}] R{round_num} rendered & passed 0.5s QA ({jb['assembled']['integratedLufs']} LUFS).")

    phase(f"3.{round_num} Parallel Multimodal v4.0 Rubric Critics ({len(active_jobs) * 2} critics)")
    critic_calls = []
    for jb in active_jobs:
        bench = STYLE_BENCHMARK_MAP.get(jb["styleId"], STYLE_BENCHMARK_MAP["minimalistic"])
        asm = jb["assembled"]
        critic_calls.append((
            jb,
            "A",
            f"Critic A ({jb['compId']} R{round_num})",
            f"""Read `{RUBRIC_PATH}` and `{SKILLS_ROOT}/agents/scene-reviewer.md` (Critic A role).
STRICT 3-TURN BUDGET: NEVER call `run_command` and NEVER read `.tsx` files! Use ONLY `read_file` in 2-3 turns, then call `finish` immediately:
1. Watch & listen to `{asm['mp4Path']}` via `read_file` (test the Sound-Off Mute Visual Comprehension Test `D3`, Plain-English Script Clarity & Zero Jargon `D2`, and Silky 1.0x Cross-Scene Voice Flow `D1`!).
2. Inspect `{flagship_png}`, `{bench['png']}`, `{asm['contactSheetPath']}`, `{asm['coverPngPath']}`, and 3 full-res `1080x1920` stills in `{asm['framesDir']}` via `read_file`.
Grade all 10 v4.0 dimensions (`0-10` each, `totalScore` 0-100). ANY dimension < {min_dim_floor} or totalScore < {min_pass_score} MUST set `matchesBenchmarkQuality: false` with actionable fixes!""",
        ))
        critic_calls.append((
            jb,
            "B",
            f"Critic B ({jb['compId']} R{round_num})",
            f"""Read `{RUBRIC_PATH}` and `{SKILLS_ROOT}/agents/scene-reviewer.md` (Critic B role).
STRICT 3-TURN BUDGET: NEVER call `run_command` and NEVER read `.tsx` files! Use ONLY `read_file` in 2-3 turns, then call `finish` immediately:
1. Watch & listen to `{asm['mp4Path']}` and `{bench['mp4']}` via `read_file` (audit 3-Act Persistent Visual Continuity `D5` vs widget whiplash, breathing room & pacing `D6`, tactile stimulation `D7`, and `@reelfactory.dev` parity `D10`!).
2. Inspect `{flagship_png}`, `{bench['png']}`, `{asm['contactSheetPath']}`, `{asm['coverPngPath']}`, and 3 full-res `1080x1920` stills in `{asm['framesDir']}` via `read_file`.
Grade all 10 v4.0 dimensions (`0-10` each, `totalScore` 0-100). ANY dimension < {min_dim_floor} or totalScore < {min_pass_score} MUST set `matchesBenchmarkQuality: false` with actionable fixes!""",
        ))

    critic_results = await parallel(
        critic_calls,
        lambda item: agent_retry(item[3], schema=REVIEW_SCHEMA, role=item[2], type_name="research"),
    )
    for item, res in zip(critic_calls, critic_results):
        jb, which = item[0], item[1]
        if which == "A":
            jb["criticA"] = res
        else:
            jb["criticB"] = res

    voice_upgrades = []
    world_upgrades = []
    for jb in active_jobs:
        ra, rb = jb["criticA"], jb["criticB"]
        min_a = min(ra["dimensions"].values())
        min_b = min(rb["dimensions"].values())
        log(f"[{jb['compId']}] R{round_num} -> Critic A: {ra['totalScore']}/100 (min={min_a}), Critic B: {rb['totalScore']}/100 (min={min_b})")
        jb["passed"] = (
            ra["matchesBenchmarkQuality"]
            and rb["matchesBenchmarkQuality"]
            and ra["pronunciationClean"]
            and rb["pronunciationClean"]
            and not ra["obviouslyAiSlop"]
            and not rb["obviouslyAiSlop"]
            and ra["totalScore"] >= min_pass_score
            and rb["totalScore"] >= min_pass_score
            and min_a >= min_dim_floor
            and min_b >= min_dim_floor
        )
        rep_path = os.path.join(REELS_ROOT, f"out/{jb['product']}/{jb['slug']}-rubric-report.json")
        with open(rep_path, "w", encoding="utf-8") as rf:
            json.dump(
                {
                    "status": "PASSED" if jb["passed"] else f"ROUND_{round_num}_FIXING",
                    "rounds": round_num,
                    "assembled": jb["assembled"],
                    "criticA": ra,
                    "criticB": rb,
                },
                rf,
                indent=2,
            )

        if not jb["passed"] and round_num < 4:
            all_fx = ra.get("fixes", []) + rb.get("fixes", [])
            needs_vo = (
                not ra["pronunciationClean"]
                or not rb["pronunciationClean"]
                or ra["dimensions"]["D1_voiceFlow"] < min_dim_floor
                or rb["dimensions"]["D1_voiceFlow"] < min_dim_floor
                or ra["dimensions"]["D2_scriptClarity"] < min_dim_floor
                or rb["dimensions"]["D2_scriptClarity"] < min_dim_floor
            )
            if needs_vo:
                voice_upgrades.append((jb, all_fx))
            world_upgrades.append((jb, ra["summary"], rb["summary"], all_fx))

    if voice_upgrades:
        phase(f"4a.{round_num} Parallel Script & 1.0x Single-Take Voice Upgrades ({len(voice_upgrades)} Reel(s))")
        await parallel(
            voice_upgrades,
            lambda pair: agent_retry(
                f"""Read `{SKILLS_ROOT}/agents/scripter.md`, `{RUBRIC_PATH}`, and `{pair[0]['scriptPath']}`.
Edit ONLY `{pair[0]['scriptPath']}` (NEVER edit `scripts/generate-vo.mjs`!) to resolve these script-clarity / voice-flow / pronunciation critiques (keep 4-5 smooth flowing plain-English sentences, zero choppy fragments, zero pixel jargon, plain space-separated domain, `"playbackRate": 1.0`):
{json.dumps(pair[1], indent=2)}
Then run `cd {REELS_ROOT} && node scripts/generate-vo.mjs {pair[0]['scriptPath']} --force --strict-asr` and call finish.""",
                schema=SCRIPT_VO_SCHEMA,
                role=f"UpgradeVO ({pair[0]['compId']} R{round_num})",
            ),
        )

    if world_upgrades:
        phase(f"4b.{round_num} Parallel Unified 3-Act Story-World Upgrades ({len(world_upgrades)} Reel(s))")
        await parallel(
            world_upgrades,
            lambda quad: agent_retry(
                f"""Read `{SKILLS_ROOT}/agents/world-director.md`, `{RUBRIC_PATH}`, `{REELS_ROOT}/COMPONENT_CATALOG.md`, `{quad[0]['manifestPath']}`, and `{quad[0]['compPath']}`.
Upgrade `{quad[0]['compPath']}` so it resolves EVERY visual comprehension (`D3`), continuity (`D5`), glanceability (`D4`), sync (`D8`), and pacing (`D6`) critique (and syncs to any updated frame timings in `{quad[0]['manifestPath']}`!):
Critic A: {quad[1]}
Critic B: {quad[2]}
Fixes:
{json.dumps(quad[3], indent=2)}
STRICT SPEED RULE: Edit `{quad[0]['compPath']}`, run `cd {REELS_ROOT} && npx tsc --noEmit` ONCE (NEVER run `npx remotion render` or `npx remotion still` inside this step — Phase 2 renders immediately next!), and call `finish` right away returning compId and filePath.""",
                schema=WORLD_BUILD_SCHEMA,
                role=f"UpgradeWorld ({quad[0]['compId']} R{round_num})",
            ),
        )

summary = [
    {
        "compId": jb["compId"],
        "slug": jb["slug"],
        "styleId": jb["styleId"],
        "passed": jb["passed"],
        "rounds": jb["rounds"],
        "criticAScore": jb["criticA"]["totalScore"] if jb["criticA"] else None,
        "criticBScore": jb["criticB"]["totalScore"] if jb["criticB"] else None,
        "criticADims": jb["criticA"]["dimensions"] if jb["criticA"] else None,
        "criticBDims": jb["criticB"]["dimensions"] if jb["criticB"] else None,
        "mp4Path": jb["assembled"]["mp4Path"] if jb["assembled"] else None,
        "coverPngPath": jb["assembled"]["coverPngPath"] if jb["assembled"] else None,
        "contactSheetPath": jb["assembled"]["contactSheetPath"] if jb["assembled"] else None,
    }
    for jb in jobs
]
print(json.dumps({"batchSummary": summary}, indent=2))
