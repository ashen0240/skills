"""
ReelFactory v5.0 Single-Reel End-to-End Orchestrator (`build_reel.py`).

Upgraded v5.0 Architecture ("100% ElevenLabs + Progressive Word Blur-In + True Blind A/B Pairwise DhSXCN0uq96 Critic Gate"):
  Phase 0: Conversational Story Scripter (`<= 18` words/clause breath gate) + 100% Real ElevenLabs `1.0x` Single-Take VO + Ordered Canonical Brand/Domain `scribe_v1` ASR Gate
  Phase 1: Fluid Kinetic Story-World Director-Builder (`agents/world-director.md` v5.0 — chunky zero-micro-chrome vectors, `1.5-2.4s` scale cadence, live on-camera healing)
  Phase 2: Root Registration, H.264 Render, `3:4` Cover PNG, `-14.0 LUFS` Studio Master & `0.5s` Machine QA (`audit-reel.mjs` v5.0 enforces `ttsProvider === "elevenlabs"` + `product-registry.json` visual & verbal brand match)
  Phase 3: True Blind Anonymized Side-by-Side `.mp4` Pairwise Double-Critic Gate (`Video X` vs `Video Y` against `Golden-01-IG-DhSXCN0uq96-ReelFactory-Launch.mp4` video+audio!) with Python-enforced Hard Defect Caps & Relative Benchmark Gap Checks (`<= 1.5` pt max deficit per dimension!)
  Phase 4: Targeted Voice or Kinetic Story-World Self-Healing Loop (up to 4 rounds).
"""

import asyncio
import json
import os

REELS_ROOT = os.path.expanduser(args.get("reelsRoot") or "~/repos/reels-factory")
SKILLS_REPO = os.path.expanduser(args.get("skillsRepo") or "~/repos/skills")
SKILLS_ROOT = os.path.join(SKILLS_REPO, "skills", "viral-remotion-reels")
GOLDEN_DIR = os.path.join(SKILLS_REPO, "references", "benchmarks", "reels", "golden")
RUBRIC_PATH = os.path.join(SKILLS_ROOT, "RUBRIC.md")
REGISTRY_PATH = os.path.join(REELS_ROOT, "src", "products", "product-registry.json")

FLAGSHIP_MP4 = f"{GOLDEN_DIR}/Golden-01-IG-DhSXCN0uq96-ReelFactory-Launch.mp4"
FLAGSHIP_PNG = f"{GOLDEN_DIR}/Golden-01-IG-DhSXCN0uq96-ReelFactory-Launch-16Frame-Grid.png"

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
voice = args.get("voice", "liam")
brief = args.get("brief", "")
force_rebuild = bool(args.get("forceRebuild", False))
min_pass_score = float(args.get("minPassScore", 90.0))
min_dim_floor = float(args.get("minDimensionFloor", 8.0))
max_benchmark_dim_gap = float(args.get("maxBenchmarkDimGap", 1.5))

product_registry = json.load(open(REGISTRY_PATH, "r", encoding="utf-8")) if os.path.exists(REGISTRY_PATH) else {}
product_spec = product_registry.get(product, {})
canonical_brand = product_spec.get("canonicalBrand", product)
canonical_domain = product_spec.get("canonicalDomain", "")
spoken_domain_phrase = product_spec.get("spokenDomainPhrase", "")

script_path = os.path.join(REELS_ROOT, f"src/products/{product}/{slug}-script.json")
manifest_path = os.path.join(REELS_ROOT, f"src/products/{product}/{slug}-audio-manifest.json")
comp_path = os.path.join(REELS_ROOT, f"src/products/{product}/{comp_id}.tsx")
style_bench = STYLE_BENCHMARK_MAP.get(style_id, STYLE_BENCHMARK_MAP["minimalistic"])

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

VIDEO_GRADE_OBJ = {
    "type": "object",
    "required": ["dimensions", "totalScore", "spokenBrandHeard", "visualBrandSeen"],
    "properties": {
        "dimensions": {
            "type": "object",
            "required": DIM_KEYS,
            "properties": {k: {"type": "number", "minimum": 0, "maximum": 10} for k in DIM_KEYS},
        },
        "totalScore": {"type": "number", "minimum": 0, "maximum": 100},
        "spokenBrandHeard": {"type": "string"},
        "visualBrandSeen": {"type": "string"},
    },
}

PAIRWISE_REVIEW_SCHEMA = {
    "type": "object",
    "required": ["videoX", "videoY", "preferredVideo", "obviouslyAiSlopInCandidate", "summary", "defects"],
    "properties": {
        "videoX": VIDEO_GRADE_OBJ,
        "videoY": VIDEO_GRADE_OBJ,
        "preferredVideo": {"type": "string", "enum": ["X", "Y", "TIE"]},
        "obviouslyAiSlopInCandidate": {"type": "boolean"},
        "summary": {"type": "string"},
        "defects": {
            "type": "array",
            "items": {
                "type": "object",
                "required": ["video", "severity", "target", "dimension", "frame", "issue", "fix"],
                "properties": {
                    "video": {"type": "string", "enum": ["X", "Y"]},
                    "severity": {"type": "string", "enum": ["major", "minor"]},
                    "target": {"type": "string", "enum": ["voice", "world"]},
                    "dimension": {"type": "string", "enum": DIM_KEYS},
                    "frame": {"type": "integer"},
                    "issue": {"type": "string"},
                    "fix": {"type": "string"},
                },
            },
        },
    },
}


def unblind_and_calibrate_critic(raw_rev, cand_label):
    bench_label = "Y" if cand_label == "X" else "X"
    cand = dict(raw_rev[f"video{cand_label}"])
    bench = dict(raw_rev[f"video{bench_label}"])
    cand_dims = dict(cand["dimensions"])
    bench_dims = dict(bench["dimensions"])

    cand_defects = [d for d in raw_rev.get("defects", []) if d.get("video") == cand_label]

    # Python Anti-Leniency Enforcement: any logged "major" defect caps that dimension at <= 7.0!
    for d in cand_defects:
        dim = d.get("dimension")
        if dim in cand_dims and d.get("severity") == "major":
            cand_dims[dim] = min(cand_dims[dim], 7.0)

    # Zero-tolerance Brand & Verbal Name Gate check in Python:
    visual_seen = cand.get("visualBrandSeen", "").lower().strip()
    spoken_heard = cand.get("spokenBrandHeard", "").lower().strip()
    brand_visual_ok = True
    brand_verbal_ok = True
    if canonical_domain:
        brand_visual_ok = canonical_domain.lower() in visual_seen
        compact_heard = "".join(ch for ch in spoken_heard if ch.isalnum())
        expected_seq = "".join(product_spec.get("spokenWordSequence", []))
        expected_dom_alnum = "".join(ch for ch in canonical_domain.lower() if ch.isalnum())
        brand_verbal_ok = (
            ("dash" not in spoken_heard)
            and (expected_seq in compact_heard or expected_dom_alnum in compact_heard)
            and not any(
                "".join(ch for ch in bad.lower() if ch.isalnum()) in compact_heard
                for bad in product_spec.get("forbiddenTokens", [])
                if len(bad) >= 6
            )
        )
        if not (brand_visual_ok and brand_verbal_ok):
            cand_dims["D10_benchmarkParity"] = 0.0

    cand_total = round(sum(cand_dims.values()), 1)
    bench_total = round(sum(bench_dims.values()), 1)
    cand_min = min(cand_dims.values())

    dim_gaps = {k: round(bench_dims[k] - cand_dims[k], 2) for k in DIM_KEYS}
    max_gap_dim = max(dim_gaps, key=lambda k: dim_gaps[k])
    max_gap_val = dim_gaps[max_gap_dim]

    passed = (
        brand_visual_ok
        and brand_verbal_ok
        and not raw_rev.get("obviouslyAiSlopInCandidate", False)
        and cand_total >= min_pass_score
        and cand_min >= min_dim_floor
        and max_gap_val <= max_benchmark_dim_gap
        and bench_total >= 86.0
    )

    return {
        "passed": passed,
        "candidateLabel": cand_label,
        "candidateDimensions": cand_dims,
        "candidateTotal": cand_total,
        "candidateMinDim": cand_min,
        "benchmarkDimensions": bench_dims,
        "benchmarkTotal": bench_total,
        "dimensionGapsVsDhSXCN0uq96": dim_gaps,
        "maxGapDimension": max_gap_dim,
        "maxGapValue": max_gap_val,
        "brandVisualExact": brand_visual_ok,
        "brandVerbalExact": brand_verbal_ok,
        "visualBrandSeen": cand.get("visualBrandSeen", ""),
        "spokenBrandHeard": cand.get("spokenBrandHeard", ""),
        "summary": raw_rev.get("summary", ""),
        "candidateDefects": cand_defects,
    }


# Phase 0: Conversational Script & 100% Real ElevenLabs Single-Take VO
phase("0. Conversational Story Scripter + 100% ElevenLabs 1.0x Single-Take VO + Ordered Brand ASR")
manifest_valid = False
if os.path.exists(manifest_path) and not force_rebuild:
    try:
        existing_m = json.load(open(manifest_path, "r", encoding="utf-8"))
        manifest_valid = existing_m.get("ttsProvider") == "elevenlabs" and existing_m.get("asrVerified") is True
    except Exception:
        manifest_valid = False

if force_rebuild or not os.path.exists(script_path) or not manifest_valid:
    vo_res = await agent_retry(
        f"""Read `{SKILLS_ROOT}/agents/scripter.md`, `{RUBRIC_PATH}`, and `{REGISTRY_PATH}`.
Create `{script_path}` for product `{product}` (canonical brand `{canonical_brand}`, canonical domain `{canonical_domain}`, exact spoken domain `{spoken_domain_phrase}`) in style `{style_id}`:
Brief: {brief}
STRICT RULES:
1. Write 5-6 crisp conversational plain-English beats (44-56 words total, EVERY clause <= 16 words before punctuation so the voice breathes naturally, ZERO 2-word staccato fragments, ZERO pixel jargon, `"playbackRate": 1.0`, `"musicBed": "none"`, `"voice": "{voice}"`).
2. End naturally with exact spoken domain `"{spoken_domain_phrase}"` (ZERO hyphens, ZERO transposed words!).
3. Run `cd {REELS_ROOT} && node scripts/generate-vo.mjs {script_path} --force` (100% real ElevenLabs required; do NOT edit generate-vo.mjs!).
Return scriptPath, manifestPath, hookScore, asrTranscript, and totalFrames via finish.""",
        schema=SCRIPT_VO_SCHEMA,
        role=f"Scripter+ElevenLabs VO ({comp_id})",
    )
    log(f"ElevenLabs 1.0x Single-Take VO ready ({vo_res['totalFrames']}f): \"{vo_res['asrTranscript']}\"")
    force_rebuild = True

manifest = json.load(open(manifest_path, "r", encoding="utf-8"))

# Phase 1: Fluid Kinetic Story-World Director-Builder
phase("1. Fluid Kinetic Story-World Director-Builder")
if force_rebuild or not os.path.exists(comp_path):
    await agent_retry(
        f"""Read `{SKILLS_ROOT}/agents/world-director.md`, `{RUBRIC_PATH}`, `{REGISTRY_PATH}`, `{REELS_ROOT}/COMPONENT_CATALOG.md`, and `{manifest_path}`.
Build `{comp_path}` exporting BOTH `{comp_id}` and `{comp_id}Cover` in pinned style `{style_id}` for `{canonical_brand}` (`{canonical_domain}`).
Brief: {brief}
CRITICAL DhSXCN0uq96 PARITY RULES:
1. Zero Micro-Chrome (`D4`): bold chunky vector silhouettes & 0-4 stage words (>=26-48px). ZERO <22px labels inside mockups!
2. Fluid Kinetic Scale Choreography (`D5/D6/D7`): shift camera scale, zoom-through, or primary state every 1.5s-2.4s (NEVER hold an outer silhouette static >2.5s!), and animate broken -> fixed healing LIVE ON-CAMERA (NEVER teleport a fix during a pan!) with staggered secondary follow-through physics.
3. Progressive Blur-In Captions (`D8`): mount `<EditorialCaptions clips={{manifest.clips}} styleId="{style_id}" maxWordsPerPhrase={{3}} />` (no serifWords).
4. Exact Canonical Brand (`D10`): every visual URL must be `{canonical_domain}` character-for-character.
Do NOT edit Root.tsx and NEVER run `npx remotion render` here. Run `npx tsc --noEmit` once, then call `finish`.""",
        schema=WORLD_BUILD_SCHEMA,
        role=f"World Director ({comp_id})",
    )

# Phases 2-4: Render, Master, 0.5s QA & Blind Pairwise DhSXCN0uq96 `.mp4` Double-Critic Loop
for round_num in range(1, 5):
    phase(f"2.{round_num} Register Root, Render MP4 + Cover, -14 LUFS Master & v5.0 Machine QA")
    manifest = json.load(open(manifest_path, "r", encoding="utf-8"))
    total_frames = manifest["totalFrames"]
    assembled = await agent_retry(
        f"""Register `{comp_id}` (`durationInFrames={total_frames}`, 30fps, 1080x1920) and `{comp_id}Cover` (`durationInFrames=1`, 30fps, 1080x1920) from `./products/{product}/{comp_id}` in `{REELS_ROOT}/src/Root.tsx` (preserving existing Compositions).
Then in `{REELS_ROOT}` run:
`npx tsc --noEmit && npx remotion render src/index.ts {comp_id} out/{product}/{slug}.mp4 --codec=h264 && npx remotion still src/index.ts {comp_id}Cover out/{product}/{slug}-Cover.png --frame=0 && node scripts/master-audio.mjs out/{product}/{slug}.mp4 && node scripts/audit-reel.mjs {comp_id} out/{product}/{slug}.mp4 {total_frames} --style={style_id}`
If tsc or audit-reel.mjs reports any issue in `{comp_path}`, fix `{comp_path}` and re-run until exit code 0.
Return mp4Path, contactSheetPath, coverPngPath, framesDir, and integratedLufs via finish.""",
        schema=ASSEMBLE_SCHEMA,
        role=f"Render & v5.0 QA ({comp_id} R{round_num})",
    )
    log(f"Round {round_num} rendered & passed ElevenLabs + Brand + 0.5s Machine QA ({assembled['integratedLufs']} LUFS).")

    phase(f"3.{round_num} Blind Side-by-Side Pairwise Critics vs Golden-01-IG-DhSXCN0uq96.mp4")
    # Opposite X/Y assignments across Critic A and Critic B eliminate positional bias!
    cand_label_a = "X" if (round_num % 2 == 1) else "Y"
    video_x_a = assembled["mp4Path"] if cand_label_a == "X" else FLAGSHIP_MP4
    video_y_a = FLAGSHIP_MP4 if cand_label_a == "X" else assembled["mp4Path"]

    cand_label_b = "Y" if (round_num % 2 == 1) else "X"
    video_x_b = assembled["mp4Path"] if cand_label_b == "X" else FLAGSHIP_MP4
    video_y_b = FLAGSHIP_MP4 if cand_label_b == "X" else assembled["mp4Path"]

    critic_specs = [
        (
            f"Critic A Voice, Captions & Brand (R{round_num})",
            cand_label_a,
            f"""Read `{RUBRIC_PATH}` and `{SKILLS_ROOT}/agents/scene-reviewer.md` (Critic A lens).
STRICT 3-TURN BUDGET: NEVER call `run_command` and NEVER read `.tsx` files! Use ONLY `read_file` in 2-3 turns, then call `finish`:
1. Watch & listen to BOTH `.mp4` videos via `read_file`:
   - `Video X`: `{video_x_a}`
   - `Video Y`: `{video_y_a}`
2. Inspect `{FLAGSHIP_PNG}`, `{style_bench['png']}`, `{assembled['contactSheetPath']}`, `{assembled['coverPngPath']}`, and 3 stills in `{assembled['framesDir']}` via `read_file`.
Grade BOTH `videoX` and `videoY` side-by-side across all 10 `RUBRIC.md` v5.0 dimensions enforcing EVERY `<= 6.0` and `0.0` Hard Score Cap honestly (voice warmth & breath beats `D1`, story character `D2`, mute test `D3`, progressive word-by-word blur-in captions vs pre-parked blurry ghost blocks `D8`, and exact visual + spoken product/domain name `D10`!).""",
        ),
        (
            f"Critic B Fluidity, Physics & Clutter (R{round_num})",
            cand_label_b,
            f"""Read `{RUBRIC_PATH}` and `{SKILLS_ROOT}/agents/scene-reviewer.md` (Critic B lens).
STRICT 3-TURN BUDGET: NEVER call `run_command` and NEVER read `.tsx` files! Use ONLY `read_file` in 2-3 turns, then call `finish`:
1. Watch & listen to BOTH `.mp4` videos AND `{style_bench['mp4']}` via `read_file`:
   - `Video X`: `{video_x_b}`
   - `Video Y`: `{video_y_b}`
2. Inspect `{FLAGSHIP_PNG}`, `{style_bench['png']}`, `{assembled['contactSheetPath']}`, `{assembled['coverPngPath']}`, and 3 stills in `{assembled['framesDir']}` via `read_file`.
Grade BOTH `videoX` and `videoY` side-by-side across all 10 `RUBRIC.md` v5.0 dimensions enforcing EVERY `<= 6.0` and `0.0` Hard Score Cap honestly (zero `<22px` phone micro-chrome `D4`, continuous scale morphs/whip-pans vs stiff park-and-pan `D5`, zero `>2.5s` static outer holds `D6`, live on-camera healing vs off-camera teleportation `D7`, progressive word blur-in `D8`, `60/30/10` palette `D9`, and exact brand/domain `D10`!).""",
        ),
    ]

    raw_reviews = await parallel(
        critic_specs,
        lambda cs: agent_retry(cs[2], schema=PAIRWISE_REVIEW_SCHEMA, role=cs[0], type_name="research"),
    )
    cal_a = unblind_and_calibrate_critic(raw_reviews[0], cand_label_a)
    cal_b = unblind_and_calibrate_critic(raw_reviews[1], cand_label_b)

    log(
        f"Round {round_num} Blind Pairwise vs DhSXCN0uq96 -> "
        f"Critic A: Candidate={cal_a['candidateTotal']}/100 vs DhSXCN0uq96={cal_a['benchmarkTotal']}/100 "
        f"(min={cal_a['candidateMinDim']}, maxGap={cal_a['maxGapDimension']}:{cal_a['maxGapValue']}) | "
        f"Critic B: Candidate={cal_b['candidateTotal']}/100 vs DhSXCN0uq96={cal_b['benchmarkTotal']}/100 "
        f"(min={cal_b['candidateMinDim']}, maxGap={cal_b['maxGapDimension']}:{cal_b['maxGapValue']})"
    )

    passed = cal_a["passed"] and cal_b["passed"]
    storyboards_dir = os.path.join(REELS_ROOT, "out", product, "storyboards")
    os.makedirs(storyboards_dir, exist_ok=True)
    report_path = os.path.join(storyboards_dir, f"{slug}-rubric-report.json")
    result_payload = {
        "status": "PASSED" if passed else ("MAX_ROUNDS_REACHED" if round_num == 4 else f"ROUND_{round_num}_FIXING"),
        "rounds": round_num,
        "canonicalBrand": canonical_brand,
        "canonicalDomain": canonical_domain,
        "assembled": assembled,
        "criticA": cal_a,
        "criticB": cal_b,
    }
    with open(report_path, "w", encoding="utf-8") as rf:
        json.dump(result_payload, rf, indent=2)

    if passed or round_num == 4:
        print(json.dumps(result_payload, indent=2))
        break

    all_defects = cal_a["candidateDefects"] + cal_b["candidateDefects"]
    needs_voice_fix = (
        not cal_a["brandVerbalExact"]
        or not cal_b["brandVerbalExact"]
        or cal_a["candidateDimensions"]["D1_voiceFlow"] < min_dim_floor
        or cal_b["candidateDimensions"]["D1_voiceFlow"] < min_dim_floor
        or cal_a["candidateDimensions"]["D2_scriptClarity"] < min_dim_floor
        or cal_b["candidateDimensions"]["D2_scriptClarity"] < min_dim_floor
        or any(d.get("target") == "voice" for d in all_defects)
    )

    if needs_voice_fix:
        phase(f"4a.{round_num} Conversational Script & ElevenLabs 1.0x Voice Upgrade")
        await agent_retry(
            f"""Read `{SKILLS_ROOT}/agents/scripter.md`, `{RUBRIC_PATH}`, `{REGISTRY_PATH}`, and `{script_path}`.
Edit ONLY `{script_path}` (NEVER edit `scripts/generate-vo.mjs`!) to resolve every voice/script/brand pronunciation defect below (`<= 16` words per clause, conversational human character, exact spoken domain `"{spoken_domain_phrase}"`, `"playbackRate": 1.0`):
{json.dumps(all_defects, indent=2)}
Then run `cd {REELS_ROOT} && node scripts/generate-vo.mjs {script_path} --force` and call finish.""",
            schema=SCRIPT_VO_SCHEMA,
            role=f"Upgrade Script+VO ({comp_id} R{round_num})",
        )

    phase(f"4b.{round_num} Fluid Kinetic Story-World Upgrade")
    await agent_retry(
        f"""Read `{SKILLS_ROOT}/agents/world-director.md`, `{RUBRIC_PATH}`, `{REGISTRY_PATH}`, `{REELS_ROOT}/COMPONENT_CATALOG.md`, `{manifest_path}`, and `{comp_path}`.
Upgrade `{comp_path}` so it closes EVERY gap vs `DhSXCN0uq96.mp4` flagged by Critic A and Critic B (and syncs to `{manifest_path}`):
Critic A summary & gaps: {cal_a['summary']} | gaps={json.dumps(cal_a['dimensionGapsVsDhSXCN0uq96'])}
Critic B summary & gaps: {cal_b['summary']} | gaps={json.dumps(cal_b['dimensionGapsVsDhSXCN0uq96'])}
Defects to fix:
{json.dumps(all_defects, indent=2)}
Edit `{comp_path}`, run `cd {REELS_ROOT} && npx tsc --noEmit` ONCE (NEVER run `npx remotion render` here!), and call `finish`.""",
        schema=WORLD_BUILD_SCHEMA,
        role=f"Upgrade World ({comp_id} R{round_num})",
    )
