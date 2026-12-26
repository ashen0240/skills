"""
ReelFactory v5.0 Multi-Reel Parallel Batch Orchestrator (`build_batch.py`).

Builds, masters (-14.0 LUFS), v5.0 machine-audits (`ttsProvider === "elevenlabs"` + canonical brand/verbal ASR gate),
and runs True Blind Side-by-Side `.mp4` Pairwise Double-Critique (`Video X` vs `Video Y` against `Golden-01-IG-DhSXCN0uq96-ReelFactory-Launch.mp4` video+audio!) across an entire batch of Reels:
  - Phase 0 (Parallel across all Reels): Conversational Story Script (`<= 18` words/clause breath gate) + 100% Real ElevenLabs `1.0x` Single-Take VO + Ordered Canonical Brand/Domain `scribe_v1` ASR Gate
  - Phase 1 (Parallel across all Reels): Fluid Kinetic Story-World Builder (`agents/world-director.md` v5.0 — chunky zero-micro-chrome vectors, `1.5-2.4s` scale cadence, live on-camera healing, progressive word blur-in captions)
  - Phase 2 (Sequential Root registration, H.264 Render, Cover PNG, -14 LUFS Master & v5.0 Machine QA)
  - Phase 3 (Parallel across ALL Reels × 2 Critics): True Blind Anonymized Side-by-Side `.mp4` Pairwise Gate vs `DhSXCN0uq96.mp4` (`RUBRIC.md` v5.0, Python-enforced hard defect caps & `<= 1.5` pt max gap per dimension)
  - Phase 4 (Parallel across flagged Reels): Targeted Voice & Kinetic Story-World Self-Healing Loop (up to 4 rounds).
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

min_pass_score = float(args.get("minPassScore", 90.0))
min_dim_floor = float(args.get("minDimensionFloor", 8.0))
max_benchmark_dim_gap = float(args.get("maxBenchmarkDimGap", 1.5))
reel_specs = args["reels"]
product_registry = json.load(open(REGISTRY_PATH, "r", encoding="utf-8")) if os.path.exists(REGISTRY_PATH) else {}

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


def unblind_and_calibrate_critic(raw_rev, cand_label, pspec):
    bench_label = "Y" if cand_label == "X" else "X"
    cand = dict(raw_rev[f"video{cand_label}"])
    bench = dict(raw_rev[f"video{bench_label}"])
    cand_dims = dict(cand["dimensions"])
    bench_dims = dict(bench["dimensions"])
    cand_defects = [d for d in raw_rev.get("defects", []) if d.get("video") == cand_label]

    for d in cand_defects:
        dim = d.get("dimension")
        if dim in cand_dims and d.get("severity") == "major":
            cand_dims[dim] = min(cand_dims[dim], 7.0)

    c_dom = pspec.get("canonicalDomain", "")
    visual_seen = cand.get("visualBrandSeen", "").lower().strip()
    spoken_heard = cand.get("spokenBrandHeard", "").lower().strip()
    brand_visual_ok = True
    brand_verbal_ok = True
    if c_dom:
        brand_visual_ok = c_dom.lower() in visual_seen
        compact_heard = "".join(ch for ch in spoken_heard if ch.isalnum())
        expected_seq = "".join(pspec.get("spokenWordSequence", []))
        expected_dom_alnum = "".join(ch for ch in c_dom.lower() if ch.isalnum())
        brand_verbal_ok = (
            ("dash" not in spoken_heard)
            and (expected_seq in compact_heard or expected_dom_alnum in compact_heard)
            and not any(
                "".join(ch for ch in bad.lower() if ch.isalnum()) in compact_heard
                for bad in pspec.get("forbiddenTokens", [])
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


jobs = []
for sp in reel_specs:
    prod = sp["product"]
    cid = sp["compId"]
    slg = sp["slug"]
    sty = sp.get("styleId", "minimalistic")
    voice = sp.get("voice", "liam")
    force = bool(sp.get("forceRebuild", False))
    pspec = product_registry.get(prod, {})
    s_path = os.path.join(REELS_ROOT, f"src/products/{prod}/{slg}-script.json")
    m_path = os.path.join(REELS_ROOT, f"src/products/{prod}/{slg}-audio-manifest.json")
    c_path = os.path.join(REELS_ROOT, f"src/products/{prod}/{cid}.tsx")
    m_valid = False
    if os.path.exists(m_path) and not force:
        try:
            em = json.load(open(m_path, "r", encoding="utf-8"))
            m_valid = em.get("ttsProvider") == "elevenlabs" and em.get("asrVerified") is True
        except Exception:
            m_valid = False
    jobs.append({
        "product": prod,
        "productSpec": pspec,
        "canonicalBrand": pspec.get("canonicalBrand", prod),
        "canonicalDomain": pspec.get("canonicalDomain", ""),
        "spokenDomainPhrase": pspec.get("spokenDomainPhrase", ""),
        "compId": cid,
        "slug": slg,
        "styleId": sty,
        "voice": voice,
        "brief": sp.get("brief", ""),
        "forceRebuild": force or not m_valid,
        "scriptPath": s_path,
        "manifestPath": m_path,
        "compPath": c_path,
        "passed": False,
        "assembled": None,
        "criticA": None,
        "criticB": None,
        "rounds": 0,
    })

# Phase 0: Parallel Conversational Scripts & 100% Real ElevenLabs 1.0x Single-Take Voices
phase("0. Parallel Conversational Scripts & 100% Real ElevenLabs 1.0x Single-Take Voices")
vo_jobs = [jb for jb in jobs if jb["forceRebuild"] or not os.path.exists(jb["manifestPath"])]
if vo_jobs:
    await parallel(
        vo_jobs,
        lambda jb: agent_retry(
            f"""Read `{SKILLS_ROOT}/agents/scripter.md`, `{RUBRIC_PATH}`, and `{REGISTRY_PATH}`.
Product: `{jb['product']}` (canonical brand `{jb['canonicalBrand']}`, canonical domain `{jb['canonicalDomain']}`, exact spoken domain `{jb['spokenDomainPhrase']}`)
Composition: `{jb['compId']}` | Slug: `{jb['slug']}` | Style: `{jb['styleId']}` | Voice: `{jb['voice']}`
Target script path: `{jb['scriptPath']}`
Brief: {jb['brief']}
Write 5-6 crisp conversational plain-English beats (44-56 words total, EVERY clause <= 16 words before punctuation, ZERO 2-word staccato fragments, ZERO pixel jargon, `"playbackRate": 1.0`, `"musicBed": "none"`, `"voice": "{jb['voice']}"`, ending with exact spoken domain `"{jb['spokenDomainPhrase']}"`).
Run `cd {REELS_ROOT} && node scripts/generate-vo.mjs {jb['scriptPath']} --force` (100% real ElevenLabs required; do NOT edit generate-vo.mjs!).
Return scriptPath, manifestPath, hookScore, asrTranscript, and totalFrames via finish.""",
            schema=SCRIPT_VO_SCHEMA,
            role=f"Scripter+ElevenLabs VO ({jb['compId']})",
        ),
    )
    for jb in vo_jobs:
        jb["forceRebuild"] = True
log(f"All {len(jobs)} ElevenLabs 1.0x single-take studio voiceovers ready.")

# Phase 1: Parallel Fluid Kinetic Story-World Builders
phase("1. Parallel Fluid Kinetic Story-World Builders")
build_jobs = [jb for jb in jobs if jb["forceRebuild"] or not os.path.exists(jb["compPath"])]
if build_jobs:
    await parallel(
        build_jobs,
        lambda jb: agent_retry(
            f"""Read `{SKILLS_ROOT}/agents/world-director.md`, `{RUBRIC_PATH}`, `{REGISTRY_PATH}`, `{REELS_ROOT}/COMPONENT_CATALOG.md`, and `{jb['manifestPath']}`.
Build `{jb['compPath']}` exporting BOTH `{jb['compId']}` and `{jb['compId']}Cover` in pinned style `{jb['styleId']}` for `{jb['canonicalBrand']}` (`{jb['canonicalDomain']}`).
Brief: {jb['brief']}
CRITICAL DhSXCN0uq96 PARITY RULES:
1. Zero Micro-Chrome (`D4`): bold chunky vector silhouettes & 0-4 stage words (>=26-48px). ZERO <22px labels inside mockups!
2. Fluid Kinetic Scale Choreography (`D5/D6/D7`): shift camera scale, zoom-through, or primary state every 1.5s-2.4s (NEVER hold an outer silhouette static >2.5s!), and animate broken -> fixed healing LIVE ON-CAMERA with staggered follow-through physics.
3. Progressive Blur-In Captions (`D8`): mount `<EditorialCaptions clips={{manifest.clips}} styleId="{jb['styleId']}" maxWordsPerPhrase={{3}} />` (no serifWords).
4. Exact Canonical Brand (`D10`): every visual URL must be `{jb['canonicalDomain']}` character-for-character.
Do NOT edit Root.tsx and NEVER run `npx remotion render` here. Run `npx tsc --noEmit` once, then call `finish`.""",
            schema=WORLD_BUILD_SCHEMA,
            role=f"World Director ({jb['compId']})",
        ),
    )
log(f"Built {len(build_jobs)} fluid kinetic story-world compositions in parallel.")

# Phases 2-4: Sequential Render/QA -> Parallel Blind Pairwise DhSXCN0uq96 Critics -> Parallel Self-Healing
for round_num in range(1, 5):
    active_jobs = [jb for jb in jobs if not jb["passed"]]
    if not active_jobs:
        break

    phase(f"2.{round_num} Sequential Root Registration, Render, -14 LUFS Master & v5.0 Machine QA ({len(active_jobs)} Reel(s))")
    for jb in active_jobs:
        jb["rounds"] = round_num
        m = json.load(open(jb["manifestPath"], "r", encoding="utf-8"))
        tf = m["totalFrames"]
        jb["assembled"] = await agent_retry(
            f"""Register `{jb['compId']}` (`durationInFrames={tf}`, 30fps, 1080x1920) and `{jb['compId']}Cover` (`durationInFrames=1`, 30fps, 1080x1920) from `./products/{jb['product']}/{jb['compId']}` in `{REELS_ROOT}/src/Root.tsx` (preserving all other valid Compositions).
Then in `{REELS_ROOT}` run:
`npx tsc --noEmit && npx remotion render src/index.ts {jb['compId']} out/{jb['product']}/{jb['slug']}.mp4 --codec=h264 && npx remotion still src/index.ts {jb['compId']}Cover out/{jb['product']}/{jb['slug']}-Cover.png --frame=0 && node scripts/master-audio.mjs out/{jb['product']}/{jb['slug']}.mp4 && node scripts/audit-reel.mjs {jb['compId']} out/{jb['product']}/{jb['slug']}.mp4 {tf} --style={jb['styleId']}`
If tsc or audit-reel.mjs reports any issue in `{jb['compPath']}`, fix `{jb['compPath']}` and re-run until exit code 0.
Return mp4Path, contactSheetPath, coverPngPath, framesDir, and integratedLufs via finish.""",
            schema=ASSEMBLE_SCHEMA,
            role=f"Render & v5.0 QA ({jb['compId']} R{round_num})",
        )
        log(f"[{jb['compId']}] R{round_num} rendered & passed ElevenLabs + Brand + 0.5s QA ({jb['assembled']['integratedLufs']} LUFS).")

    phase(f"3.{round_num} Parallel Blind Side-by-Side Pairwise Critics vs DhSXCN0uq96.mp4 ({len(active_jobs) * 2} critics)")
    critic_calls = []
    for jb in active_jobs:
        bench = STYLE_BENCHMARK_MAP.get(jb["styleId"], STYLE_BENCHMARK_MAP["minimalistic"])
        asm = jb["assembled"]
        cand_label_a = "X" if (round_num % 2 == 1) else "Y"
        vx_a = asm["mp4Path"] if cand_label_a == "X" else FLAGSHIP_MP4
        vy_a = FLAGSHIP_MP4 if cand_label_a == "X" else asm["mp4Path"]

        cand_label_b = "Y" if (round_num % 2 == 1) else "X"
        vx_b = asm["mp4Path"] if cand_label_b == "X" else FLAGSHIP_MP4
        vy_b = FLAGSHIP_MP4 if cand_label_b == "X" else asm["mp4Path"]

        critic_calls.append((
            jb,
            "A",
            cand_label_a,
            f"Critic A ({jb['compId']} R{round_num})",
            f"""Read `{RUBRIC_PATH}` and `{SKILLS_ROOT}/agents/scene-reviewer.md` (Critic A lens).
STRICT 3-TURN BUDGET: NEVER call `run_command` and NEVER read `.tsx` files! Use ONLY `read_file` in 2-3 turns, then call `finish`:
1. Watch & listen to BOTH `.mp4` videos via `read_file`:
   - `Video X`: `{vx_a}`
   - `Video Y`: `{vy_a}`
2. Inspect `{FLAGSHIP_PNG}`, `{bench['png']}`, `{asm['contactSheetPath']}`, `{asm['coverPngPath']}`, and 3 stills in `{asm['framesDir']}` via `read_file`.
Grade BOTH `videoX` and `videoY` side-by-side across all 10 `RUBRIC.md` v5.0 dimensions enforcing EVERY `<= 6.0` and `0.0` Hard Score Cap honestly!""",
        ))
        critic_calls.append((
            jb,
            "B",
            cand_label_b,
            f"Critic B ({jb['compId']} R{round_num})",
            f"""Read `{RUBRIC_PATH}` and `{SKILLS_ROOT}/agents/scene-reviewer.md` (Critic B lens).
STRICT 3-TURN BUDGET: NEVER call `run_command` and NEVER read `.tsx` files! Use ONLY `read_file` in 2-3 turns, then call `finish`:
1. Watch & listen to BOTH `.mp4` videos AND `{bench['mp4']}` via `read_file`:
   - `Video X`: `{vx_b}`
   - `Video Y`: `{vy_b}`
2. Inspect `{FLAGSHIP_PNG}`, `{bench['png']}`, `{asm['contactSheetPath']}`, `{asm['coverPngPath']}`, and 3 stills in `{asm['framesDir']}` via `read_file`.
Grade BOTH `videoX` and `videoY` side-by-side across all 10 `RUBRIC.md` v5.0 dimensions enforcing EVERY `<= 6.0` and `0.0` Hard Score Cap honestly!""",
        ))

    critic_results = await parallel(
        critic_calls,
        lambda item: agent_retry(item[4], schema=PAIRWISE_REVIEW_SCHEMA, role=item[3], type_name="research"),
    )
    for item, raw_res in zip(critic_calls, critic_results):
        jb, which, cand_lbl = item[0], item[1], item[2]
        cal = unblind_and_calibrate_critic(raw_res, cand_lbl, jb["productSpec"])
        if which == "A":
            jb["criticA"] = cal
        else:
            jb["criticB"] = cal

    voice_upgrades = []
    world_upgrades = []
    for jb in active_jobs:
        ca, cb = jb["criticA"], jb["criticB"]
        log(
            f"[{jb['compId']}] R{round_num} vs DhSXCN0uq96 -> "
            f"Critic A: {ca['candidateTotal']}/100 vs {ca['benchmarkTotal']}/100 (min={ca['candidateMinDim']}, maxGap={ca['maxGapDimension']}:{ca['maxGapValue']}) | "
            f"Critic B: {cb['candidateTotal']}/100 vs {cb['benchmarkTotal']}/100 (min={cb['candidateMinDim']}, maxGap={cb['maxGapDimension']}:{cb['maxGapValue']})"
        )
        jb["passed"] = ca["passed"] and cb["passed"]
        sb_dir = os.path.join(REELS_ROOT, "out", jb["product"], "storyboards")
        os.makedirs(sb_dir, exist_ok=True)
        rep_path = os.path.join(sb_dir, f"{jb['slug']}-rubric-report.json")
        with open(rep_path, "w", encoding="utf-8") as rf:
            json.dump(
                {
                    "status": "PASSED" if jb["passed"] else f"ROUND_{round_num}_FIXING",
                    "rounds": round_num,
                    "canonicalBrand": jb["canonicalBrand"],
                    "canonicalDomain": jb["canonicalDomain"],
                    "assembled": jb["assembled"],
                    "criticA": ca,
                    "criticB": cb,
                },
                rf,
                indent=2,
            )

        if not jb["passed"] and round_num < 4:
            all_defects = ca["candidateDefects"] + cb["candidateDefects"]
            needs_vo = (
                not ca["brandVerbalExact"]
                or not cb["brandVerbalExact"]
                or ca["candidateDimensions"]["D1_voiceFlow"] < min_dim_floor
                or cb["candidateDimensions"]["D1_voiceFlow"] < min_dim_floor
                or ca["candidateDimensions"]["D2_scriptClarity"] < min_dim_floor
                or cb["candidateDimensions"]["D2_scriptClarity"] < min_dim_floor
                or any(d.get("target") == "voice" for d in all_defects)
            )
            if needs_vo:
                voice_upgrades.append((jb, all_defects))
            world_upgrades.append((jb, ca, cb, all_defects))

    if voice_upgrades:
        phase(f"4a.{round_num} Parallel Conversational Script & ElevenLabs 1.0x Voice Upgrades ({len(voice_upgrades)} Reel(s))")
        await parallel(
            voice_upgrades,
            lambda pair: agent_retry(
                f"""Read `{SKILLS_ROOT}/agents/scripter.md`, `{RUBRIC_PATH}`, `{REGISTRY_PATH}`, and `{pair[0]['scriptPath']}`.
Edit ONLY `{pair[0]['scriptPath']}` (NEVER edit `scripts/generate-vo.mjs`!) to resolve every voice/script/brand pronunciation defect below (`<= 16` words/clause, exact spoken domain `"{pair[0]['spokenDomainPhrase']}"`, `"playbackRate": 1.0`):
{json.dumps(pair[1], indent=2)}
Then run `cd {REELS_ROOT} && node scripts/generate-vo.mjs {pair[0]['scriptPath']} --force` and call finish.""",
                schema=SCRIPT_VO_SCHEMA,
                role=f"UpgradeVO ({pair[0]['compId']} R{round_num})",
            ),
        )

    if world_upgrades:
        phase(f"4b.{round_num} Parallel Fluid Kinetic Story-World Upgrades ({len(world_upgrades)} Reel(s))")
        await parallel(
            world_upgrades,
            lambda quad: agent_retry(
                f"""Read `{SKILLS_ROOT}/agents/world-director.md`, `{RUBRIC_PATH}`, `{REGISTRY_PATH}`, `{REELS_ROOT}/COMPONENT_CATALOG.md`, `{quad[0]['manifestPath']}`, and `{quad[0]['compPath']}`.
Upgrade `{quad[0]['compPath']}` so it closes EVERY gap vs `DhSXCN0uq96.mp4` flagged by Critic A and Critic B (and syncs to `{quad[0]['manifestPath']}`):
Critic A: {quad[1]['summary']} | gaps={json.dumps(quad[1]['dimensionGapsVsDhSXCN0uq96'])}
Critic B: {quad[2]['summary']} | gaps={json.dumps(quad[2]['dimensionGapsVsDhSXCN0uq96'])}
Defects to fix:
{json.dumps(quad[3], indent=2)}
Edit `{quad[0]['compPath']}`, run `cd {REELS_ROOT} && npx tsc --noEmit` ONCE (NEVER run `npx remotion render` here!), and call `finish`.""",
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
        "criticAScore": jb["criticA"]["candidateTotal"] if jb["criticA"] else None,
        "criticBScore": jb["criticB"]["candidateTotal"] if jb["criticB"] else None,
        "dhSXCN0uq96AnchorScoreA": jb["criticA"]["benchmarkTotal"] if jb["criticA"] else None,
        "dhSXCN0uq96AnchorScoreB": jb["criticB"]["benchmarkTotal"] if jb["criticB"] else None,
        "mp4Path": jb["assembled"]["mp4Path"] if jb["assembled"] else None,
        "coverPngPath": jb["assembled"]["coverPngPath"] if jb["assembled"] else None,
        "contactSheetPath": jb["assembled"]["contactSheetPath"] if jb["assembled"] else None,
    }
    for jb in jobs
]
print(json.dumps({"batchSummary": summary}, indent=2))
