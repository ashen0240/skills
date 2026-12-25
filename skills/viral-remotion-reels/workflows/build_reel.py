"""
ReelFactory v2.1 Multi-Agent Parallel Scene-Crew Workflow (`run_workflow` script).

Features:
- Automatic transient-network retry (`agent_retry`, 3 attempts with backoff) on every subagent call.
- Automatic on-disk checkpoint resumption (`storyboards/<compId>.storyboard.json` and `scenes/<compId>/Scene*.tsx`), overridable via `forceRebuild: True`.

Usage via `run_workflow` (resolve `~` to absolute home path when passing `ScriptPath`/`Cwd` if required by tool):
  run_workflow(
      ScriptPath=os.path.expanduser("~/repos/skills/skills/viral-remotion-reels/workflows/build_reel.py"),
      Cwd=os.path.expanduser("~/repos/reels-factory"),
      Description="Build, master, and blind-critique a ReelFactory v2 Reel in parallel",
      Args={
          "product": "safezonecrop-rf",
          "compId": "RF05KitShowcase",
          "slug": "05-kit-showcase",
          "styleId": "minimalistic",
          "manifestPath": "src/products/safezonecrop-rf/05-kit-showcase-audio-manifest.json",
          "brief": "High-level product & angle brief...",
          "forceRebuild": False
      }
  )
"""

import asyncio
import json
import os

HOME_DIR = os.path.expanduser("~")
REELS_ROOT = os.path.expanduser(args.get("reelsRoot") or "~/repos/reels-factory")
SKILLS_REPO = os.path.expanduser(args.get("skillsRepo") or "~/repos/skills")
SKILLS_ROOT = os.path.join(SKILLS_REPO, "skills", "viral-remotion-reels")
GOLDEN_DIR = os.path.join(SKILLS_REPO, "references", "benchmarks", "reels", "golden")

STYLE_BENCHMARK_MAP = {
    "minimalistic": f"{GOLDEN_DIR}/RF-Library-motion-graphics-Contact-Sheet.png",
    "blueprint": f"{GOLDEN_DIR}/RF-Library-made-twice-navy-Contact-Sheet.png",
    "bouncy": f"{GOLDEN_DIR}/RF-Library-overbooking-bouncy-Contact-Sheet.png",
    "tech": f"{GOLDEN_DIR}/RF-Library-passwords-tech-Contact-Sheet.png",
}

product = args["product"]
comp_id = args["compId"]
slug = args["slug"]
style_id = args.get("styleId", "minimalistic")
raw_manifest = os.path.expanduser(args["manifestPath"])
manifest_path = raw_manifest if os.path.isabs(raw_manifest) else os.path.join(REELS_ROOT, raw_manifest)
brief = args.get("brief", "")
force_rebuild = bool(args.get("forceRebuild", False))
style_ref_png = STYLE_BENCHMARK_MAP.get(style_id, STYLE_BENCHMARK_MAP["minimalistic"])
flagship_png = f"{GOLDEN_DIR}/Golden-01-IG-DhSXCN0uq96-ReelFactory-Launch-16Frame-Grid.png"


async def agent_retry(prompt, *, retries=3, backoff_sec=5, **kwargs):
    """Resilient wrapper around `agent()` so transient TCP / loadCodeAssist timeouts auto-retry."""
    role_label = kwargs.get("role", "subagent")
    last_err = None
    for attempt in range(1, retries + 1):
        try:
            return await agent(prompt, **kwargs)
        except Exception as err:
            last_err = err
            if attempt >= retries:
                raise
            wait_s = backoff_sec * attempt
            log(f"[retry {attempt}/{retries}] {role_label} hit transient error ({err}); retrying in {wait_s}s...")
            await asyncio.sleep(wait_s)
    raise last_err


STORYBOARD_SCHEMA = {
    "type": "object",
    "required": ["compId", "styleId", "totalFrames", "coverSpec", "scenes"],
    "properties": {
        "compId": {"type": "string"},
        "styleId": {"type": "string"},
        "totalFrames": {"type": "integer"},
        "serifWords": {"type": "array", "items": {"type": "string"}},
        "chapters": {
            "type": "array",
            "items": {
                "type": "object",
                "required": ["num", "label"],
                "properties": {"num": {"type": "string"}, "label": {"type": "string"}},
            },
        },
        "sfxEvents": {
            "type": "array",
            "items": {
                "type": "object",
                "required": ["frame", "sfx"],
                "properties": {
                    "frame": {"type": "integer"},
                    "sfx": {
                        "type": "string",
                        "enum": [
                            "click",
                            "pop",
                            "whoosh",
                            "tick",
                            "shutter",
                            "ding",
                            "riser",
                            "notification",
                            "buzzer",
                        ],
                    },
                    "volume": {"type": "number"},
                },
            },
        },
        "coverSpec": {
            "type": "object",
            "required": ["kicker", "headline"],
            "properties": {
                "kicker": {"type": "string"},
                "headline": {"type": "string"},
                "accentWord": {"type": "string"},
            },
        },
        "scenes": {
            "type": "array",
            "items": {
                "type": "object",
                "required": ["sceneId", "startFrame", "durationInFrames", "components", "visualPlan"],
                "properties": {
                    "sceneId": {"type": "string"},
                    "startFrame": {"type": "integer"},
                    "durationInFrames": {"type": "integer"},
                    "styleOverride": {"type": "string"},
                    "chapterIndex": {"type": "integer"},
                    "components": {"type": "array", "items": {"type": "string"}},
                    "visualPlan": {"type": "string"},
                },
            },
        },
    },
}

SCENE_SCHEMA = {
    "type": "object",
    "required": ["sceneId", "filePath"],
    "properties": {"sceneId": {"type": "string"}, "filePath": {"type": "string"}},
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

REVIEW_SCHEMA = {
    "type": "object",
    "required": ["score", "obviouslyAiSlop", "matchesBenchmarkQuality", "fixes"],
    "properties": {
        "score": {"type": "integer"},
        "obviouslyAiSlop": {"type": "boolean"},
        "matchesBenchmarkQuality": {"type": "boolean"},
        "fixes": {
            "type": "array",
            "items": {
                "type": "object",
                "required": ["sceneId", "issue", "fix"],
                "properties": {
                    "sceneId": {"type": "string"},
                    "frame": {"type": "integer"},
                    "issue": {"type": "string"},
                    "fix": {"type": "string"},
                },
            },
        },
    },
}

phase("1. Producer Storyboard")
storyboard_path = f"{REELS_ROOT}/src/products/{product}/storyboards/{comp_id}.storyboard.json"
if not force_rebuild and os.path.exists(storyboard_path):
    with open(storyboard_path, "r", encoding="utf-8") as f:
        storyboard = json.load(f)
    log(f"Checkpoint hit: loaded existing storyboard ({len(storyboard['scenes'])} scenes, {storyboard['totalFrames']} frames).")
else:
    storyboard = await agent_retry(
        f"""Read `{SKILLS_ROOT}/agents/producer.md`, `{REELS_ROOT}/COMPONENT_CATALOG.md`, and `{manifest_path}`.
Plan `{comp_id}` for product `{product}` in pinned style `{style_id}`.
Brief: {brief}
Save the complete storyboard JSON to `{storyboard_path}` and return it via finish.""",
        schema=STORYBOARD_SCHEMA,
        role=f"Producer ({comp_id})",
    )
    log(f"Planned {len(storyboard['scenes'])} isolated scenes covering {storyboard['totalFrames']} frames.")

phase("2. Parallel Scene Builders")
scenes_dir = f"{REELS_ROOT}/src/products/{product}/scenes/{comp_id}"
pending_scenes = [
    sc
    for sc in storyboard["scenes"]
    if force_rebuild or not os.path.exists(f"{scenes_dir}/{sc['sceneId']}.tsx")
]
if not pending_scenes:
    log(f"Checkpoint hit: all {len(storyboard['scenes'])} scene files already exist in {scenes_dir}.")
else:
    built_scenes = await parallel(
        pending_scenes,
        lambda sc: agent_retry(
            f"""Read `{SKILLS_ROOT}/agents/scene-builder.md` and `{REELS_ROOT}/COMPONENT_CATALOG.md`.
Build ONLY `{scenes_dir}/{sc['sceneId']}.tsx` for pinned style `{sc.get('styleOverride') or style_id}`.
Scene specification (note: useCurrentFrame() starts at 0 inside this Sequence!):
{json.dumps(sc, indent=2)}
Do NOT edit shared files or Root.tsx. Return sceneId and filePath via finish.""",
            schema=SCENE_SCHEMA,
            role=f"Scene Builder ({sc['sceneId']})",
        ),
    )
    log(f"Built {len(built_scenes)} scene file(s) in parallel.")

for round_num in range(1, 4):
    phase(f"3.{round_num} Assemble, Render, -14 LUFS Master & 0.5s QA")
    assembled = await agent_retry(
        f"""Read `{SKILLS_ROOT}/agents/assembler.md`, `{storyboard_path}`, and `{manifest_path}`.
Assemble `{REELS_ROOT}/src/products/{product}/{comp_id}.tsx` + `{comp_id}Cover` from `{scenes_dir}/Scene*.tsx`, register in `{REELS_ROOT}/src/Root.tsx`, run `npx tsc --noEmit`, render `out/{product}/{slug}.mp4` and `out/{product}/{slug}-Cover.png`, run `node scripts/master-audio.mjs out/{product}/{slug}.mp4`, and run `node scripts/audit-reel.mjs {comp_id} out/{product}/{slug}.mp4 {storyboard['totalFrames']} --style={style_id}` until exit code 0.
Return the output paths and integratedLufs via finish.""",
        schema=ASSEMBLE_SCHEMA,
        role=f"Assembler & 0.5s QA (R{round_num})",
    )
    log(f"Round {round_num} rendered & passed 0.5s QA ({assembled['integratedLufs']} LUFS).")

    phase(f"4.{round_num} Blind Pairwise Critics (Critic A & Critic B)")
    critic_prompts = [
        (
            f"Critic A Rubric (R{round_num})",
            f"""Read `{SKILLS_ROOT}/agents/scene-reviewer.md` (Critic A role).
Inspect `{flagship_png}`, `{style_ref_png}`, `{assembled['contactSheetPath']}`, `{assembled['coverPngPath']}`, and at least 6 full-res 1080x1920 stills in `{assembled['framesDir']}` via read_file.
Storyboard scene mapping: {json.dumps([{'sceneId': s['sceneId'], 'startFrame': s['startFrame'], 'durationInFrames': s['durationInFrames']} for s in storyboard['scenes']])}
Be strict. Return your JSON score, obviouslyAiSlop, matchesBenchmarkQuality, and scene-attributed fixes via finish.""",
        ),
        (
            f"Critic B Art Director (R{round_num})",
            f"""Read `{SKILLS_ROOT}/agents/scene-reviewer.md` (Critic B role).
Inspect `{flagship_png}`, `{style_ref_png}`, `{assembled['contactSheetPath']}`, `{assembled['coverPngPath']}`, and full-res stills in `{assembled['framesDir']}` via read_file.
Storyboard scene mapping: {json.dumps([{'sceneId': s['sceneId'], 'startFrame': s['startFrame'], 'durationInFrames': s['durationInFrames']} for s in storyboard['scenes']])}
Judge blind showcase parity with @reelfactory.dev. Return JSON score, obviouslyAiSlop, matchesBenchmarkQuality, and scene-attributed fixes via finish.""",
        ),
    ]
    reviews = await parallel(
        critic_prompts,
        lambda cp: agent_retry(cp[1], schema=REVIEW_SCHEMA, role=cp[0], type_name="research"),
    )
    rev_a, rev_b = reviews[0], reviews[1]
    log(
        f"Round {round_num} Blind Scores -> Critic A: {rev_a['score']}% (match={rev_a['matchesBenchmarkQuality']}), Critic B: {rev_b['score']}% (match={rev_b['matchesBenchmarkQuality']})"
    )

    passed = (
        rev_a["matchesBenchmarkQuality"]
        and rev_b["matchesBenchmarkQuality"]
        and not rev_a["obviouslyAiSlop"]
        and not rev_b["obviouslyAiSlop"]
        and rev_a["score"] >= 85
        and rev_b["score"] >= 85
    )
    if passed or round_num == 3:
        print(
            json.dumps(
                {
                    "status": "PASSED" if passed else "MAX_ROUNDS_REACHED",
                    "rounds": round_num,
                    "assembled": assembled,
                    "criticA": rev_a,
                    "criticB": rev_b,
                },
                indent=2,
            )
        )
        break

    fixes_by_scene = {}
    for fx in rev_a.get("fixes", []) + rev_b.get("fixes", []):
        sid = fx.get("sceneId", "Scene01")
        fixes_by_scene.setdefault(sid, []).append(fx)

    target_scenes = [s for s in storyboard["scenes"] if s["sceneId"] in fixes_by_scene] or storyboard["scenes"][:1]
    phase(f"5.{round_num} Parallel Scene Fixes ({len(target_scenes)} scene(s))")
    await parallel(
        target_scenes,
        lambda sc: agent_retry(
            f"""Read `{REELS_ROOT}/COMPONENT_CATALOG.md` and `{scenes_dir}/{sc['sceneId']}.tsx`.
Apply these blind-critic visual fixes cleanly to `{sc['sceneId']}.tsx` (keep scene-local 0-based frame math and zero banned slop):
{json.dumps(fixes_by_scene.get(sc['sceneId'], []), indent=2)}
Return sceneId and filePath via finish.""",
            schema=SCENE_SCHEMA,
            role=f"Fix {sc['sceneId']} (R{round_num})",
        ),
    )
