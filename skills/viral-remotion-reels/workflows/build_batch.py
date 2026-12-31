"""
ReelFactory v5.0 Multi-Reel Parallel Batch Orchestrator (`build_batch.py`).

Fast & Hardened v5.0 Batch Architecture:
  - Phase 0 (Parallel across all Reels): Conversational Story Script (`<= 18` words/clause) + 100% Real ElevenLabs `1.0x` Single-Take VO + Ordered Canonical Brand `scribe_v1` ASR Gate
  - Phase 1 (Parallel across all Reels): Fluid Kinetic Story-World Builder (`300-650` lines composing `COMPONENT_CATALOG.md`, `1.5-2.3s` `1.5x+` macro camera shifts, zero `<22px` micro-chrome, instant file-verified `finish` recovery)
  - Phase 2 (Direct Deterministic Python Render, Cover PNG, `-14.0 LUFS` Master & v5.0 Machine QA — `~22s` per Reel, zero LLM wrapper overhead)
  - Phase 3 (Parallel across ALL Reels × 2 Critics): True Blind Anonymized Side-by-Side `.mp4` Pairwise Gate vs `DhSXCN0uq96.mp4`
  - Phase 4 (Parallel across flagged Reels): Targeted Voice & Kinetic Story-World Self-Healing Loop (up to 4 rounds) + clean `storyboards/` subfolder hygiene.
"""

import asyncio
import glob
import hashlib
import json
import os
import re
import shutil
import subprocess
import time

REELS_ROOT = os.path.expanduser(args.get("reelsRoot") or "~/repos/reels-factory")
SKILLS_REPO = os.path.expanduser(args.get("skillsRepo") or "~/repos/skills")
SKILLS_ROOT = os.path.join(SKILLS_REPO, "skills", "viral-remotion-reels")
GOLDEN_DIR = os.path.join(SKILLS_REPO, "references", "benchmarks", "reels", "golden")
RUBRIC_PATH = os.path.join(SKILLS_ROOT, "RUBRIC.md")
SCRIPT_RUBRIC_PATH = os.path.join(SKILLS_ROOT, "SCRIPT_RUBRIC.md")
SCRIPT_REVIEWER_PATH = os.path.join(SKILLS_ROOT, "agents", "script-reviewer.md")
REGISTRY_PATH = os.path.join(REELS_ROOT, "src", "products", "product-registry.json")
ROOT_TSX_PATH = os.path.join(REELS_ROOT, "src", "Root.tsx")

FLAGSHIP_MP4 = f"{GOLDEN_DIR}/Golden-01-IG-DhSXCN0uq96-ReelFactory-Launch.mp4"
FLAGSHIP_PNG = f"{GOLDEN_DIR}/Golden-01-IG-DhSXCN0uq96-ReelFactory-Launch-16Frame-Grid.png"


def _find_ffmpeg():
    wrapper = os.path.join(SKILLS_REPO, "bin", "ffmpeg")
    if os.path.exists(wrapper) and os.access(wrapper, os.X_OK):
        return wrapper, dict(os.environ)
    for cand in sorted(glob.glob(os.path.join(REELS_ROOT, "node_modules", "@remotion", "compositor-*", "ffmpeg"))):
        if os.path.exists(cand):
            env = dict(os.environ)
            lib_dir = os.path.dirname(cand)
            env["DYLD_LIBRARY_PATH"] = lib_dir
            env["LD_LIBRARY_PATH"] = f"{lib_dir}:{env['LD_LIBRARY_PATH']}" if env.get("LD_LIBRARY_PATH") else lib_dir
            return cand, env
    return "ffmpeg", dict(os.environ)


def ensure_benchmark_720p_stream():
    blind_dir = os.path.join(REELS_ROOT, "out", ".blind")
    os.makedirs(blind_dir, exist_ok=True)
    bench_stream = os.path.join(blind_dir, "benchmark-720p-stream.mp4")
    ff_bin, ff_env = _find_ffmpeg()
    if not os.path.exists(bench_stream) or os.path.getsize(bench_stream) > 3_800_000:
        subprocess.run(
            [ff_bin, "-y", "-i", FLAGSHIP_MP4, "-vf", "scale=720:1280", "-c:v", "libx264", "-crf", "26", "-preset", "veryfast", "-c:a", "copy", bench_stream],
            cwd=REELS_ROOT,
            env=ff_env,
            check=True,
            capture_output=True,
        )
    return bench_stream


def prepare_blind_pairwise_streams(cand_mp4, cid, rnd, bench_stream=None, already_720p=False):
    blind_dir = os.path.join(REELS_ROOT, "out", ".blind")
    os.makedirs(blind_dir, exist_ok=True)
    if not bench_stream:
        bench_stream = ensure_benchmark_720p_stream()
    if already_720p:
        cand_stream = cand_mp4
    else:
        cand_stream = os.path.join(blind_dir, f"{cid}-r{rnd}-cand-720p.mp4")
        ff_bin, ff_env = _find_ffmpeg()
        subprocess.run(
            [ff_bin, "-y", "-i", cand_mp4, "-vf", "scale=720:1280", "-c:v", "libx264", "-crf", "25", "-preset", "veryfast", "-c:a", "copy", cand_stream],
            cwd=REELS_ROOT,
            env=ff_env,
            check=True,
            capture_output=True,
        )
    cand_a = "X" if (rnd % 2 == 1) else "Y"
    cand_b = "Y" if (rnd % 2 == 1) else "X"
    ax = os.path.join(blind_dir, f"{cid}-r{rnd}-A-Video-X.mp4")
    ay = os.path.join(blind_dir, f"{cid}-r{rnd}-A-Video-Y.mp4")
    bx = os.path.join(blind_dir, f"{cid}-r{rnd}-B-Video-X.mp4")
    by = os.path.join(blind_dir, f"{cid}-r{rnd}-B-Video-Y.mp4")
    shutil.copyfile(cand_stream if cand_a == "X" else bench_stream, ax)
    shutil.copyfile(bench_stream if cand_a == "X" else cand_stream, ay)
    shutil.copyfile(cand_stream if cand_b == "X" else bench_stream, bx)
    shutil.copyfile(bench_stream if cand_b == "X" else cand_stream, by)
    return cand_a, ax, ay, cand_b, bx, by


def pick_three_stills(frames_dir):
    pngs = sorted(glob.glob(os.path.join(frames_dir, "frame-*.png")))
    if not pngs:
        return []
    n = len(pngs)
    return [pngs[min(n - 1, int(n * 0.2))], pngs[min(n - 1, int(n * 0.55))], pngs[min(n - 1, int(n * 0.88))]]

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
min_script_score = float(args.get("minScriptScore", 90.0))
min_dim_floor = float(args.get("minDimensionFloor", 8.0))
max_benchmark_dim_gap = float(args.get("maxBenchmarkDimGap", 1.5))
max_script_rounds = int(args.get("maxScriptRounds", 4))
critic_model = args.get("criticModel", "Gemini Neon (Medium)")
storyboard_approved = bool(args.get("storyboardApproved", False))
force_world_rebuild = bool(args.get("forceWorldRebuild", False))
reel_specs = args["reels"]
product_registry = json.load(open(REGISTRY_PATH, "r", encoding="utf-8")) if os.path.exists(REGISTRY_PATH) else {}
ACTIVE_BENCHMARKS_PATH = os.path.join(SKILLS_REPO, "references", "benchmarks", "reels", "active-benchmarks.json")
active_benchmarks = json.load(open(ACTIVE_BENCHMARKS_PATH, "r", encoding="utf-8")) if os.path.exists(ACTIVE_BENCHMARKS_PATH) else {}
DISTINCT_VOICE_POOL = ["eric", "charlie", "jessica", "liam", "chris", "will", "laura", "roger"]

BUILD_SEMAPHORE = asyncio.Semaphore(int(args.get("buildConcurrency", 5)))
CRITIC_SEMAPHORE = asyncio.Semaphore(int(args.get("criticConcurrency", 10)))
RENDER_WORKERS = int(args.get("renderConcurrency", max(1, min(3, (os.cpu_count() or 4) // 2))))
RENDER_SEMAPHORE = asyncio.Semaphore(RENDER_WORKERS)
REMOTION_PER_RENDER_CONCURRENCY = max(2, (os.cpu_count() or 4) // RENDER_WORKERS)


def check_file_syntax_clean(tsx_path):
    p = subprocess.run(["npx", "tsc", "--noEmit"], cwd=REELS_ROOT, capture_output=True, text=True)
    if p.returncode == 0:
        return True
    rel = os.path.relpath(tsx_path, REELS_ROOT)
    return rel not in (p.stdout + "\n" + p.stderr)


async def agent_retry(
    prompt,
    *,
    retries=3,
    backoff_sec=8,
    timeout_sec=720,
    recover_tsx_path=None,
    recover_comp_id=None,
    recover_manifest_path=None,
    recover_script_path=None,
    **kwargs,
):
    role_label = kwargs.get("role", "subagent")
    sem = CRITIC_SEMAPHORE if kwargs.get("type_name") == "research" else BUILD_SEMAPHORE
    last_err = None
    for attempt in range(1, retries + 1):
        t0 = time.time()
        try:
            async with sem:
                return await asyncio.wait_for(agent(prompt, **kwargs), timeout=timeout_sec)
        except Exception as err:
            last_err = err
            if recover_tsx_path and os.path.exists(recover_tsx_path) and os.path.getmtime(recover_tsx_path) >= t0 - 2:
                ok_file = await asyncio.to_thread(check_file_syntax_clean, recover_tsx_path)
                if ok_file:
                    log(f"[auto-recovered] {role_label} wrote clean TypeScript to {recover_tsx_path} without calling finish.")
                    return {"compId": recover_comp_id, "filePath": recover_tsx_path}
            if recover_manifest_path and os.path.exists(recover_manifest_path) and os.path.getmtime(recover_manifest_path) >= t0 - 2:
                m = json.load(open(recover_manifest_path, "r", encoding="utf-8"))
                if m.get("ttsProvider") == "elevenlabs" and m.get("asrVerified"):
                    log(f"[auto-recovered] {role_label} synthesized verified ElevenLabs manifest without calling finish.")
                    return {
                        "scriptPath": recover_script_path,
                        "manifestPath": recover_manifest_path,
                        "hookScore": 80,
                        "asrTranscript": m.get("asrTranscript", ""),
                        "totalFrames": m.get("totalFrames", 540),
                    }
            if attempt >= retries:
                raise
            wait_s = backoff_sec * attempt
            log(f"[retry {attempt}/{retries}] {role_label} transient/timeout ({err}); retrying in {wait_s}s...")
            await asyncio.sleep(wait_s)
    raise last_err


def ensure_registered_in_root(prod, cid, total_frames):
    txt = open(ROOT_TSX_PATH, "r", encoding="utf-8").read()
    imp_stmt = f"import {{ {cid}, {cid}Cover }} from './products/{prod}/{cid}';"
    if f"./products/{prod}/{cid}" not in txt:
        first_comp = txt.find("\nexport const RemotionRoot")
        txt = txt[:first_comp] + "\n" + imp_stmt + txt[first_comp:]

    comp_pattern = re.compile(
        rf'(<Composition\s+id="{re.escape(cid)}"[\s\S]*?durationInFrames=\{{)\d+(\}}[\s\S]*?/>)'
    )
    if comp_pattern.search(txt):
        txt = comp_pattern.sub(rf"\g<1>{total_frames}\2", txt)
    else:
        block = f"""      <Composition
        id="{cid}"
        component={{{cid}}}
        durationInFrames={{{total_frames}}}
        fps={{30}}
        width={{1080}}
        height={{1920}}
      />
      <Composition
        id="{cid}Cover"
        component={{{cid}Cover}}
        durationInFrames={{1}}
        fps={{30}}
        width={{1080}}
        height={{1920}}
      />
"""
        anchor = "    <>\n"
        idx = txt.find(anchor)
        if idx != -1:
            txt = txt[: idx + len(anchor)] + block + txt[idx + len(anchor) :]
    open(ROOT_TSX_PATH, "w", encoding="utf-8").write(txt)


def build_shared_bundle(bundle_rel="out/.bundle"):
    """Run tsc once and pre-bundle Remotion once per round so parallel renders/stills skip redundant Webpack builds."""
    p_tsc = subprocess.run(["npx", "tsc", "--noEmit"], cwd=REELS_ROOT, capture_output=True, text=True)
    if p_tsc.returncode != 0:
        return False, f"Command `npx tsc --noEmit` failed:\n{p_tsc.stdout}\n{p_tsc.stderr}"
    bundle_abs = os.path.join(REELS_ROOT, bundle_rel)
    if os.path.exists(bundle_abs):
        shutil.rmtree(bundle_abs, ignore_errors=True)
    p_bnd = subprocess.run(
        ["npx", "remotion", "bundle", "src/index.ts", f"--out-dir={bundle_rel}"],
        cwd=REELS_ROOT,
        capture_output=True,
        text=True,
    )
    if p_bnd.returncode != 0:
        return False, f"Command `npx remotion bundle` failed:\n{p_bnd.stdout}\n{p_bnd.stderr}"
    return True, bundle_rel


def run_deterministic_render_and_qa(
    prod,
    cid,
    slg,
    sty,
    total_frames,
    *,
    bundle_dir=None,
    render_cover=True,
    skip_root_and_tsc=False,
    draft_720p=False,
):
    from concurrent.futures import ThreadPoolExecutor

    if not skip_root_and_tsc:
        ensure_registered_in_root(prod, cid, total_frames)
        p_tsc = subprocess.run(["npx", "tsc", "--noEmit"], cwd=REELS_ROOT, capture_output=True, text=True)
        if p_tsc.returncode != 0:
            return False, f"Command `npx tsc --noEmit` failed:\n{p_tsc.stdout}\n{p_tsc.stderr}"

    os.makedirs(os.path.join(REELS_ROOT, "out", prod), exist_ok=True)
    mp4_rel = f"out/{prod}/{slg}.mp4"
    cover_rel = f"out/{prod}/{slg}-Cover.png"
    cover_abs = os.path.join(REELS_ROOT, cover_rel)
    entry = bundle_dir or "src/index.ts"

    # 1) Render H.264 MP4 from pre-built bundle (720x1280 fast draft during critic rounds; full 1080x1920 crf=18 on final master!)
    render_cmd = [
        "npx", "remotion", "render", entry, cid, mp4_rel,
        "--codec=h264",
        f"--crf={'22' if draft_720p else '18'}",
        "--pixel-format=yuv420p",
        f"--concurrency={REMOTION_PER_RENDER_CONCURRENCY}",
    ]
    if draft_720p:
        render_cmd.append("--scale=0.6667")
    p_ren = subprocess.run(render_cmd, cwd=REELS_ROOT, capture_output=True, text=True)
    if p_ren.returncode != 0:
        return False, f"Command `{' '.join(render_cmd)}` failed:\n{p_ren.stdout}\n{p_ren.stderr}"

    # 2) Run Cover PNG still (R1 or if missing) IN PARALLEL with -14 LUFS audio mastering + 0.5s audit!
    def _master_and_audit():
        p_m = subprocess.run(["node", "scripts/master-audio.mjs", mp4_rel], cwd=REELS_ROOT, capture_output=True, text=True)
        if p_m.returncode != 0:
            return False, f"Command `node scripts/master-audio.mjs {mp4_rel}` failed:\n{p_m.stdout}\n{p_m.stderr}"
        p_a = subprocess.run(
            ["node", "scripts/audit-reel.mjs", cid, mp4_rel, str(total_frames), f"--style={sty}"],
            cwd=REELS_ROOT,
            capture_output=True,
            text=True,
        )
        if p_a.returncode != 0:
            return False, f"Command `node scripts/audit-reel.mjs {cid}` failed:\n{p_a.stdout}\n{p_a.stderr}"
        return True, p_a.stdout

    def _render_cover():
        if not render_cover and os.path.exists(cover_abs):
            return True, ""
        still_cmd = ["npx", "remotion", "still", entry, f"{cid}Cover", cover_rel, "--frame=0"]
        p_s = subprocess.run(still_cmd, cwd=REELS_ROOT, capture_output=True, text=True)
        if p_s.returncode != 0:
            return False, f"Command `{' '.join(still_cmd)}` failed:\n{p_s.stdout}\n{p_s.stderr}"
        return True, p_s.stdout

    with ThreadPoolExecutor(max_workers=2) as pool:
        f_qa = pool.submit(_master_and_audit)
        f_cov = pool.submit(_render_cover)
        ok_qa, qa_out = f_qa.result()
        ok_cov, cov_out = f_cov.result()

    if not ok_cov:
        return False, cov_out
    if not ok_qa:
        return False, qa_out

    lufs = -14.0
    m = re.search(r'"integratedLufs":\s*(-?[0-9.]+)', qa_out)
    if m:
        lufs = float(m.group(1))
    return True, {
        "mp4Path": os.path.join(REELS_ROOT, mp4_rel),
        "contactSheetPath": os.path.join(REELS_ROOT, f"out/{prod}/{slg}-Contact-Sheet.png"),
        "coverPngPath": cover_abs,
        "framesDir": os.path.join(REELS_ROOT, f"out/{prod}/frames/{cid}"),
        "integratedLufs": lufs,
        "isDraft720p": draft_720p,
    }


def synthesize_vo_deterministic(script_path):
    """Synthesize ElevenLabs eleven_v3 VO + scribe_v1 ASR directly in Python (zero LLM overhead, called ONLY after text passes >= 90/100!)."""
    p = subprocess.run(
        ["node", "scripts/generate-vo.mjs", script_path, "--force"],
        cwd=REELS_ROOT,
        capture_output=True,
        text=True,
    )
    if p.returncode != 0:
        return False, f"Command `node scripts/generate-vo.mjs {script_path} --force` failed:\n{p.stdout}\n{p.stderr}"
    return True, p.stdout


SCRIPT_ONLY_SCHEMA = {
    "type": "object",
    "required": ["scriptPath"],
    "properties": {
        "scriptPath": {"type": "string"},
    },
}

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

SCRIPT_DIM_KEYS = [
    "S1_curiosityHook",
    "S2_notAnAdSmellTest",
    "S3_spokenEarSyntax",
    "S4_midReelTwist",
    "S5_visualShowability",
    "S6_payoffShareSnap",
    "S7_tierPlacementContract",
    "S8_elevenV3VoiceFlow",
    "S9_wordEconomyRhythm",
    "S10_batchDistinctiveness",
]

SCRIPT_REVIEW_SCHEMA = {
    "type": "object",
    "required": [
        "dimensions",
        "totalScore",
        "feelsLikeAd",
        "hasAiCopywriterSyntax",
        "tierContractFollowed",
        "summary",
        "defects",
        "suggestedRewrite",
    ],
    "properties": {
        "dimensions": {
            "type": "object",
            "required": SCRIPT_DIM_KEYS,
            "properties": {k: {"type": "number", "minimum": 0, "maximum": 10} for k in SCRIPT_DIM_KEYS},
        },
        "totalScore": {"type": "number", "minimum": 0, "maximum": 100},
        "feelsLikeAd": {"type": "boolean"},
        "hasAiCopywriterSyntax": {"type": "boolean"},
        "tierContractFollowed": {"type": "boolean"},
        "summary": {"type": "string"},
        "defects": {
            "type": "array",
            "items": {
                "type": "object",
                "required": ["severity", "dimension", "clipId", "issue", "fix"],
                "properties": {
                    "severity": {"type": "string", "enum": ["major", "minor"]},
                    "dimension": {"type": "string", "enum": SCRIPT_DIM_KEYS},
                    "clipId": {"type": "string"},
                    "issue": {"type": "string"},
                    "fix": {"type": "string"},
                },
            },
        },
        "suggestedRewrite": {"type": "string"},
    },
}


def calibrate_script_critic(raw_rev):
    dims = {k: float(raw_rev["dimensions"][k]) for k in SCRIPT_DIM_KEYS}
    for d in raw_rev.get("defects", []):
        dk = d.get("dimension")
        if dk in dims and d.get("severity") == "major":
            dims[dk] = min(dims[dk], 6.0)
    feels_ad = bool(raw_rev.get("feelsLikeAd", False))
    ai_syntax = bool(raw_rev.get("hasAiCopywriterSyntax", False))
    tier_ok = bool(raw_rev.get("tierContractFollowed", True))
    if feels_ad:
        dims["S2_notAnAdSmellTest"] = min(dims["S2_notAnAdSmellTest"], 6.0)
    if ai_syntax:
        dims["S3_spokenEarSyntax"] = min(dims["S3_spokenEarSyntax"], 6.0)
    if not tier_ok:
        dims["S7_tierPlacementContract"] = 0.0
    tot = round(sum(dims.values()), 1)
    mn = round(min(dims.values()), 2)
    ok = (
        (not feels_ad)
        and (not ai_syntax)
        and tier_ok
        and tot >= min_script_score
        and mn >= min_dim_floor
    )
    return {
        "passed": ok,
        "totalScore": tot,
        "minDim": mn,
        "dimensions": dims,
        "feelsLikeAd": feels_ad,
        "hasAiCopywriterSyntax": ai_syntax,
        "tierContractFollowed": tier_ok,
        "summary": raw_rev.get("summary", ""),
        "defects": raw_rev.get("defects", []),
        "suggestedRewrite": raw_rev.get("suggestedRewrite", ""),
    }


def compute_scripts_fingerprint(job_list):
    h = hashlib.sha256()
    for jb in job_list:
        for p in (jb["scriptPath"], jb["manifestPath"]):
            if os.path.exists(p):
                h.update(open(p, "rb").read())
    return h.hexdigest()


WORLD_BUILD_SCHEMA = {
    "type": "object",
    "required": ["compId", "filePath"],
    "properties": {"compId": {"type": "string"}, "filePath": {"type": "string"}},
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


def unblind_and_calibrate_critic(raw_rev, cand_label, pspec, sell_tier="MEDIUM_SELL"):
    bench_label = "Y" if cand_label == "X" else "X"
    cand = dict(raw_rev[f"video{cand_label}"])
    bench = dict(raw_rev[f"video{bench_label}"])
    cand_dims = dict(cand["dimensions"])
    bench_dims = dict(bench["dimensions"])
    cand_defects = [d for d in raw_rev.get("defects", []) if d.get("video") == cand_label]

    for d in cand_defects:
        dim = d.get("dimension")
        if dim in cand_dims and d.get("severity") == "major":
            cand_dims[dim] = min(cand_dims[dim], 6.0)

    c_dom = (pspec or {}).get("canonicalDomain", "")
    c_brand = (pspec or {}).get("canonicalBrand", "")
    visual_seen = cand.get("visualBrandSeen", "").lower().strip()
    spoken_heard = cand.get("spokenBrandHeard", "").lower().strip()
    brand_visual_ok = True
    brand_verbal_ok = True
    if c_dom:
        brand_visual_ok = c_dom.lower() in visual_seen
        compact_heard = "".join(ch for ch in spoken_heard if ch.isalnum())
        expected_seq = "".join((pspec or {}).get("spokenWordSequence", []))
        expected_dom_alnum = "".join(ch for ch in c_dom.lower() if ch.isalnum())
        expected_brand_alnum = "".join(ch for ch in c_brand.lower() if ch.isalnum())
        no_forbidden = not any(
            "".join(ch for ch in bad.lower() if ch.isalnum()) in compact_heard
            for bad in (pspec or {}).get("forbiddenTokens", [])
            if len(bad) >= 6
        )
        if sell_tier == "SOFT_SELL":
            spoke_brand = (
                (expected_seq and expected_seq in compact_heard)
                or (expected_dom_alnum and expected_dom_alnum in compact_heard)
                or (expected_brand_alnum and expected_brand_alnum in compact_heard)
                or "dotcom" in compact_heard
            )
            brand_verbal_ok = (not spoke_brand) and no_forbidden
        else:
            brand_verbal_ok = (
                ("dash" not in spoken_heard)
                and (expected_seq in compact_heard or expected_dom_alnum in compact_heard)
                and no_forbidden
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


# Auto-assign distinct voices + evolving Golden/Weekly-Rotating storyline formats if omitted
# Combines external scraped formats (Explore) with own-account performance memory (Exploit)
RECS_PATH = os.path.join(REELS_ROOT, "out", "next-batch-recommendations.json")
next_batch_recs = json.load(open(RECS_PATH, "r", encoding="utf-8")) if os.path.exists(RECS_PATH) else {}
scripter_memory_block = (next_batch_recs.get("scripterMemoryBlock") or "").strip()
retired_fmt_ids = set((next_batch_recs.get("batchBlueprint") or {}).get("retiredFormatIds") or [])

all_rotating_fmts = active_benchmarks.get("weeklyRotatingFormats", [])
rotating_fmts = [
    f for f in all_rotating_fmts
    if f.get("id") not in retired_fmt_ids
    and (f.get("ownAccountPerformance") or {}).get("transferStatus") != "UNDERPERFORMING_ON_OWN"
] or all_rotating_fmts
golden_fmts = active_benchmarks.get("goldenFormats", [])
self_golden_fmts = active_benchmarks.get("selfGoldenFormats", [])

# True 70/30 Exploit + Explore dynamic slot allocator (100% Explore on Day-1 cold start)
tracked_published = int(next_batch_recs.get("trackedPublishedReels", 0) or 0)
exploit_targets = (next_batch_recs.get("batchBlueprint") or {}).get("exploitTargets") or {}
exploit_styles = exploit_targets.get("styles") or []
exploit_archs = exploit_targets.get("storyArchetypes") or []
exploit_tiers = exploit_targets.get("sellTiers") or []

fallback_explore_slots = [
    ("SOFT_SELL", "MECHANISM_CURIOSITY", rotating_fmts[3]["id"] if len(rotating_fmts) > 3 else "w52-soft-ig-DegBX3qB-FP-app-engineering-mechanism-curiosity", "minimalistic"),
    ("MEDIUM_SELL", "BLIND_AB_MYSTERY", golden_fmts[1]["id"] if len(golden_fmts) > 1 else "golden-02-reelfactory-blueprint-schematic", "blueprint"),
    ("MEDIUM_SELL", "LIVE_TEARDOWN_REWRITE", rotating_fmts[2]["id"] if len(rotating_fmts) > 2 else "w52-medium-b-ig-DhVXhMmqV9E-post2all-live-rewrite-lesson", "bouncy"),
    ("HARD_SELL", "PAIN_TO_PRODUCT_DEMO", rotating_fmts[0]["id"] if len(rotating_fmts) > 0 else "w52-hard-ig-DYSC48Xo9Dy-noahmgfx-saas-pain-to-feature", "tech"),
    ("MEDIUM_SELL", "INTERACTIVE_EYE_TEST", rotating_fmts[1]["id"] if len(rotating_fmts) > 1 else "w52-medium-a-ig-DfrvfEtHP8j-post2all-85pct-value-15pct-saas", "minimalistic"),
]

n_reels = len(reel_specs)
exploit_quota = int(round(n_reels * 0.65)) if (tracked_published >= 3 and (self_golden_fmts or exploit_archs)) else 0
default_slots = []
for slot_i in range(n_reels):
    if slot_i < exploit_quota:
        if slot_i < len(self_golden_fmts):
            sg = self_golden_fmts[-(slot_i + 1)]
            default_slots.append((
                sg.get("sellIntensity") or "MEDIUM_SELL",
                sg.get("storyArchetype") or "MECHANISM_CURIOSITY",
                sg.get("id"),
                sg.get("styleId") or "minimalistic",
            ))
        else:
            fb = fallback_explore_slots[slot_i % len(fallback_explore_slots)]
            default_slots.append((
                exploit_tiers[slot_i % len(exploit_tiers)] if exploit_tiers else fb[0],
                exploit_archs[slot_i % len(exploit_archs)] if exploit_archs else fb[1],
                fb[2],
                exploit_styles[slot_i % len(exploit_styles)] if exploit_styles else fb[3],
            ))
    else:
        exp_idx = slot_i - exploit_quota
        if exp_idx < len(rotating_fmts):
            rf = rotating_fmts[exp_idx]
            default_slots.append((
                rf.get("sellIntensity") or "MEDIUM_SELL",
                rf.get("storyArchetype") or "INTERACTIVE_EYE_TEST",
                rf.get("id"),
                rf.get("styleId") or "minimalistic",
            ))
        else:
            default_slots.append(fallback_explore_slots[slot_i % len(fallback_explore_slots)])

used_voices = set()

jobs = []
for idx, sp in enumerate(reel_specs):
    prod = sp["product"]
    cid = sp["compId"]
    slg = sp["slug"]
    def_sell, def_arch, def_fmt, def_style = default_slots[idx % len(default_slots)]
    sty = sp.get("styleId") or def_style
    raw_voice = sp.get("voice", "").lower()
    if not raw_voice or raw_voice in used_voices:
        raw_voice = next((v for v in DISTINCT_VOICE_POOL if v not in used_voices), DISTINCT_VOICE_POOL[idx % len(DISTINCT_VOICE_POOL)])
    used_voices.add(raw_voice)
    voice = raw_voice
    sell_tier = sp.get("sellIntensity") or def_sell
    story_arch = sp.get("storyArchetype") or def_arch
    fmt_src = sp.get("formatSourceId") or def_fmt
    force = bool(sp.get("forceRebuild", False))
    pspec = product_registry.get(prod, {})
    s_path = os.path.join(REELS_ROOT, f"src/products/{prod}/{slg}-script.json")
    m_path = os.path.join(REELS_ROOT, f"src/products/{prod}/{slg}-audio-manifest.json")
    c_path = os.path.join(REELS_ROOT, f"src/products/{prod}/{cid}.tsx")
    m_valid = False
    if os.path.exists(m_path) and not force:
        try:
            em = json.load(open(m_path, "r", encoding="utf-8"))
            m_valid = em.get("ttsProvider") == "elevenlabs" and em.get("modelId") == "eleven_v3" and em.get("asrVerified") is True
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
        "sellIntensity": sell_tier,
        "storyArchetype": story_arch,
        "formatSourceId": fmt_src,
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
        "scriptCriticA": None,
        "scriptCriticB": None,
        "scriptPassed": False,
        "bestMinTotal": -1.0,
        "bestTsx": None,
        "bestScript": None,
        "bestManifest": None,
        "bestMp3Backup": None,
        "bestCriticA": None,
        "bestCriticB": None,
    })

# Phase 0: Parallel Evolving-Archetype Story Scripts (Text-First — ZERO ElevenLabs spend until scripts pass >= 90/100!)
phase("0. Parallel Evolving-Archetype Story Scripts (Text-First, Pre-VO)")
draft_jobs = [jb for jb in jobs if jb["forceRebuild"] or not os.path.exists(jb["scriptPath"])]
if draft_jobs:
    await parallel(
        draft_jobs,
        lambda jb: agent_retry(
            f"""Read `{SKILLS_ROOT}/agents/scripter.md`, `{SCRIPT_RUBRIC_PATH}`, `{ACTIVE_BENCHMARKS_PATH}`, and `{REGISTRY_PATH}`.
Product: `{jb['product']}` (canonical brand `{jb['canonicalBrand']}`, canonical domain `{jb['canonicalDomain']}`, exact spoken domain `{jb['spokenDomainPhrase']}`)
Composition: `{jb['compId']}` | Slug: `{jb['slug']}` | Style: `{jb['styleId']}` | Assigned Unique Voice: `{jb['voice']}`
MANDATORY STORYLINE DIVERSITY ASSIGNMENT:
  - `"sellIntensity": "{jb['sellIntensity']}"`
  - `"storyArchetype": "{jb['storyArchetype']}"`
  - `"formatSourceId": "{jb['formatSourceId']}"`
  - `"modelId": "eleven_v3"`, `"stability": 0.50`, `"voiceSpeed": 1.07`, `"targetBreathGapSec": 0.135`, `"outroTailFrames": 28`, `"playbackRate": 1.0`, `"musicBed": "none"`
Target script path: `{jb['scriptPath']}`
Brief: {jb['brief']}
{scripter_memory_block}
Write 5-7 crisp 4th-6th grade spoken beats (`38-54` words total, `3-11` words/beat, mixing setups with 2-5w punches + a mid-reel open-loop twist/question, ZERO AI participial `", while... / , turning... until..."` chains!) matching `@reelfactory.dev` (`overbooking-bouncy` / `passwords-tech` / `made-twice-navy`) — NEVER mention the product name or website in `clips[0]` Hook (even in `HARD_SELL`!) — and strictly honoring `{jb['storyArchetype']}` AND `{jb['sellIntensity']}` (`{'SOFT_SELL: 100% entertaining Reel with ZERO verbal callout of product name, domain, or CTA anywhere in audio, plus subtle visible product mark on screen!' if jb['sellIntensity'] == 'SOFT_SELL' else ('MEDIUM_SELL: entertaining Reel FIRST with ZERO product/domain/founder-pitch before the final sentence, calling out \"' + jb['spokenDomainPhrase'] + '\" ONLY in the final sentence!' if jb['sellIntensity'] == 'MEDIUM_SELL' else 'HARD_SELL: keep clips[0] Hook brand-free, then call out \"' + jb['canonicalBrand'] + '\" right after the hook (clips 2-3) AND throughout (>= 2 clips) with a live visual product demo + final \"' + jb['spokenDomainPhrase'] + '\"!')}`), plus a 4-item `"storyboardBeats"` visual plan in `{jb['scriptPath']}`.
DO NOT run `generate-vo.mjs` yet (ElevenLabs synthesis runs automatically ONCE after all scripts pass the `>= 90/100` Text-First Script Gate + Batch Diversity Linter!).
MANDATORY FINAL ACTION: Call the `finish` tool with `{{"scriptPath": "{jb['scriptPath']}"}}` — NEVER end with plain text!""",
            schema=SCRIPT_ONLY_SCHEMA,
            role=f"Scripter ({jb['compId']})",
            recover_script_path=jb["scriptPath"],
        ),
    )
    for jb in draft_jobs:
        jb["forceRebuild"] = True

# Phase 0.3: Pre-VO Deterministic Diversity Linter + Text-First Double-Critic Script Rubric Loop (`SCRIPT_RUBRIC.md` >= 90/100, $0 ElevenLabs!)
os.makedirs(os.path.join(REELS_ROOT, "out"), exist_ok=True)
script_rep_path = os.path.join(REELS_ROOT, "out", "script-rubric-report.json")
cur_fp = compute_scripts_fingerprint(jobs)
cached_script_gate_ok = False
if storyboard_approved and os.path.exists(script_rep_path):
    try:
        prev_rep = json.load(open(script_rep_path, "r", encoding="utf-8"))
        if prev_rep.get("fingerprint") == cur_fp and prev_rep.get("allPassed") is True:
            by_cid = {r["compId"]: r for r in prev_rep.get("results", [])}
            for jb in jobs:
                if jb["compId"] in by_cid:
                    jb["scriptCriticA"] = by_cid[jb["compId"]]["criticA"]
                    jb["scriptCriticB"] = by_cid[jb["compId"]]["criticB"]
                    jb["scriptPassed"] = True
            cached_script_gate_ok = all(jb["scriptPassed"] for jb in jobs)
    except Exception:
        cached_script_gate_ok = False

if cached_script_gate_ok:
    log(f"Verified cached {critic_model} Script Rubric pass for unchanged approved scripts ({cur_fp[:10]}).")
else:
    for s_rnd in range(1, max_script_rounds + 1):
        div_cmd = ["node", "scripts/audit-batch-diversity.mjs", "--benchmarks", ACTIVE_BENCHMARKS_PATH] + [jb["scriptPath"] for jb in jobs]
        div_proc = subprocess.run(div_cmd, cwd=REELS_ROOT, capture_output=True, text=True)
        div_errors = []
        if div_proc.returncode != 0:
            try:
                div_errors = json.loads(div_proc.stdout).get("errors", [])
            except Exception:
                div_errors = [(div_proc.stdout + "\n" + div_proc.stderr).strip()]
            log(f"[Script Round {s_rnd}] Deterministic linter flagged {len(div_errors)} issue(s): {div_errors}")

        for jb in jobs:
            base_s = os.path.basename(jb["scriptPath"])
            if any(base_s in err or "Hook Formula Clone" in err or "Portfolio Mix" in err or "Similarity" in err for err in div_errors):
                jb["scriptPassed"] = False
        unpassed_scripts = [jb for jb in jobs if not jb["scriptPassed"]]

        if unpassed_scripts:
            phase(f"0.3.{s_rnd} Enforced {critic_model} Text-First Double-Critic Script Gate ({len(unpassed_scripts) * 2} critics, $0 ElevenLabs)")
            batch_overview_lines = []
            for jb in jobs:
                sd = json.load(open(jb["scriptPath"], "r", encoding="utf-8"))
                txt = " ".join(c.get("text", "") for c in sd.get("clips", []))
                batch_overview_lines.append(
                    f"- {jb['compId']} ({jb['slug']} | tier={sd.get('sellIntensity')} | arch={sd.get('storyArchetype')} | voice={sd.get('voice')}): \"{txt}\""
                )
            batch_overview_str = "\n".join(batch_overview_lines)

            s_critic_calls = []
            for jb in unpassed_scripts:
                s_critic_calls.append((
                    jb,
                    "A",
                    f"Script Critic A [{critic_model}] ({jb['compId']} R{s_rnd})",
                    f"""Read `{SCRIPT_RUBRIC_PATH}`, `{SCRIPT_REVIEWER_PATH}`, and `{jb['scriptPath']}` via `read_file`!
TEXT-FIRST PRE-VO GATE (ElevenLabs audio synthesizes ONCE after text passes >= 90/100): grade `S1..S7, S9..S10` ruthlessly from text and score `S8_elevenV3VoiceFlow` provisionally at `9.0` unless the text contains awkward tongue-twisters, unpronounceable acronyms, or >18-word breathless clauses!
STRICT 2-TURN READ-ONLY PROTOCOL: NEVER call `run_command`!
Batch Sibling Context (for `S10_batchDistinctiveness`):
{batch_overview_str}
Deterministic Linter Warnings (if any): {json.dumps(div_errors)}
You are **Script Critic A** (Viral Curiosity Gap `S1`, Not-An-Ad Entertainment Smell `S2`, Mid-Reel Open-Loop Twist `S4`, Friend-Share Payoff Snap `S6`, `@reelfactory.dev` Parity `S10`).
Enforce EVERY `<= 6.0` and `0.0` Hard Cap in `SCRIPT_RUBRIC.md` ruthlessly — NEVER pass an "ok" or ad-smelling script! Call `finish` with your full `S1..S10` JSON scorecard and a 95/100 `@reelfactory.dev`-grade `suggestedRewrite`.""",
                ))
                s_critic_calls.append((
                    jb,
                    "B",
                    f"Script Critic B [{critic_model}] ({jb['compId']} R{s_rnd})",
                    f"""Read `{SCRIPT_RUBRIC_PATH}`, `{SCRIPT_REVIEWER_PATH}`, and `{jb['scriptPath']}` via `read_file`!
TEXT-FIRST PRE-VO GATE (ElevenLabs audio synthesizes ONCE after text passes >= 90/100): grade `S1..S7, S9..S10` ruthlessly from text and score `S8_elevenV3VoiceFlow` provisionally at `9.0` unless the text contains awkward tongue-twisters, unpronounceable acronyms, or >18-word breathless clauses!
STRICT 2-TURN READ-ONLY PROTOCOL: NEVER call `run_command`!
Batch Sibling Context (for `S10_batchDistinctiveness`):
{batch_overview_str}
Deterministic Linter Warnings (if any): {json.dumps(div_errors)}
You are **Script Critic B** (4th-6th Grade Spoken Ear-Test & Zero AI Participial Chains `S3`, Picture-Per-Beat Show-ability `S5`, Strict `{jb['sellIntensity']}` Placement Contract `S7`, Spoken Breathability `S8`, Word Economy & Rhythm Variety `S9`).
Enforce EVERY `<= 6.0` and `0.0` Hard Cap in `SCRIPT_RUBRIC.md` ruthlessly — flag ANY product/website in `clips[0]` Hook, `", while... / , turning... until..."` AI chain, corporate case-study phrase, or formulaic scolding hook! Call `finish` with your full `S1..S10` JSON scorecard and a 95/100 `@reelfactory.dev`-grade `suggestedRewrite`.""",
                ))

            s_raw_results = await parallel(
                s_critic_calls,
                lambda item: agent_retry(
                    item[3],
                    schema=SCRIPT_REVIEW_SCHEMA,
                    role=item[2],
                    type_name="research",
                    model=critic_model,
                ),
            )
            for item, raw_s in zip(s_critic_calls, s_raw_results):
                jb, which = item[0], item[1]
                cal_s = calibrate_script_critic(raw_s)
                if which == "A":
                    jb["scriptCriticA"] = cal_s
                else:
                    jb["scriptCriticB"] = cal_s

        to_rewrite = []
        for jb in jobs:
            sca, scb = jb["scriptCriticA"], jb["scriptCriticB"]
            base_s = os.path.basename(jb["scriptPath"])
            my_lint = [e for e in div_errors if base_s in e or "Hook Formula Clone" in e or "Similarity" in e]
            both_ok = bool(sca and scb and sca["passed"] and scb["passed"] and not my_lint)
            jb["scriptPassed"] = both_ok
            if sca and scb:
                log(
                    f"[Script R{s_rnd} {jb['compId']} · {jb['sellIntensity']}] "
                    f"Critic A ({critic_model})={sca['totalScore']}/100 (min={sca['minDim']}, ad={sca['feelsLikeAd']}, aiSyn={sca['hasAiCopywriterSyntax']}) | "
                    f"Critic B ({critic_model})={scb['totalScore']}/100 (min={scb['minDim']}, ad={scb['feelsLikeAd']}, aiSyn={scb['hasAiCopywriterSyntax']}) | "
                    f"lintErrs={len(my_lint)} -> {'PASS' if both_ok else 'UPGRADE'}"
                )
            if not both_ok:
                to_rewrite.append((jb, my_lint))

        if not to_rewrite and not div_errors:
            break

        if s_rnd >= max_script_rounds:
            raise RuntimeError(
                f"Script Rubric Gate (`SCRIPT_RUBRIC.md` via {critic_model}) failed after {max_script_rounds} rounds! "
                f"Remaining failures: {[p[0]['compId'] for p in to_rewrite]} | div_errors={div_errors}"
            )

        phase(f"0.3b.{s_rnd} Parallel Text-First Script Surgeon ({len(to_rewrite)} Reel(s), $0 ElevenLabs)")
        sibling_hooks = "\n".join(
            f"- {other['compId']} ({other['sellIntensity']}, {other['storyArchetype']}): "
            + json.load(open(other["scriptPath"], "r", encoding="utf-8"))["clips"][0]["text"]
            for other in jobs
        )
        await parallel(
            to_rewrite,
            lambda pair: agent_retry(
                f"""Read `{SKILLS_ROOT}/agents/scripter.md`, `{SCRIPT_RUBRIC_PATH}`, `{REGISTRY_PATH}`, and `{pair[0]['scriptPath']}`.
Upgrade ONLY `{pair[0]['scriptPath']}` so it scores `>= 93/100` (`min >= 8.5`, `feelsLikeAd=false`, `hasAiCopywriterSyntax=false`) from BOTH `{critic_model}` Script Critics AND clears all batch linter warnings!
KEEP LOCKED: `"product": "{pair[0]['product']}"`, `"sellIntensity": "{pair[0]['sellIntensity']}"`, `"storyArchetype": "{pair[0]['storyArchetype']}"`, `"formatSourceId": "{pair[0]['formatSourceId']}"`, `"voice": "{pair[0]['voice']}"`, `"modelId": "eleven_v3"`, `"stability": 0.50`, `"voiceSpeed": 1.07`, `"targetBreathGapSec": 0.135`, `"outroTailFrames": 28`.
UNIVERSAL RULE: NEVER mention the product name or website in `clips[0]` Hook — even in `HARD_SELL` or `MEDIUM_SELL`!
STRICT `{pair[0]['sellIntensity']}` CONTRACT:
  - {'SOFT_SELL: 100% entertaining story/paradox with ZERO verbal product name, ZERO .com domain, ZERO \"I built\", and ZERO CTA anywhere in clips[] or mustHearWords[]! Update storyboardBeats so ' + pair[0]['canonicalBrand'] + ' / ' + pair[0]['canonicalDomain'] + ' appears subtly on screen post-hook with zero ad end-card!' if pair[0]['sellIntensity'] == 'SOFT_SELL' else ('MEDIUM_SELL: 85-90% pure entertaining story/fail/game with ZERO product/domain/\"I built\" in clips[0..N-2]; call out exact \"' + pair[0]['spokenDomainPhrase'] + '\" ONLY in the very final sentence (`<= 8` breezy words)!' if pair[0]['sellIntensity'] == 'MEDIUM_SELL' else 'HARD_SELL: keep clips[0] Hook brand-free, then call out \"' + pair[0]['canonicalBrand'] + '\" right after the hook (clips 2-3) AND mid-demo (`>= 2` clips), walk through concrete live demo actions, and close on exact \"' + pair[0]['spokenDomainPhrase'] + '\"!')}
STRICT ANTI-AD & SPOKEN RHYTHM RULES (`@reelfactory.dev` `overbooking-bouncy` / `passwords-tech` / `made-twice-navy` bar):
  - `38-54` words total across `5-7` crisp 4th-6th grade spoken beats (`3-11` words each; mix medium setups with 2-5w punches + a mid-reel open-loop question/twist around Clip 3!).
  - Do NOT open with `"Stop..." / "Never..." / "Don't..."` (use a counter-intuitive paradox, funny micro-story, or live 2-second viewer game so zero batch hooks clone scolding imperatives!).
  - ZERO AI participial chains (`", while..."`, `", turning... into..., until..."`, `", leaving..."`) and ZERO corporate case-study phrasing (`"more than doubled the clicks"`, `"keeps all six tiles clean"`).
  - Update `"mustHearWords"` to ONLY contain words actually spoken in your new `clips[]`!
Current Batch Hooks (ensure yours has a totally distinct opening word & grammar):
{sibling_hooks}
Deterministic Linter Issues to Fix: {json.dumps(pair[1])}
Script Critic A ({pair[0]['scriptCriticA']['totalScore']}/100): {pair[0]['scriptCriticA']['summary']}
  - Critic A Defects: {json.dumps(pair[0]['scriptCriticA']['defects'])}
  - Critic A Suggested Rewrite: "{pair[0]['scriptCriticA']['suggestedRewrite']}"
Script Critic B ({pair[0]['scriptCriticB']['totalScore']}/100): {pair[0]['scriptCriticB']['summary']}
  - Critic B Defects: {json.dumps(pair[0]['scriptCriticB']['defects'])}
  - Critic B Suggested Rewrite: "{pair[0]['scriptCriticB']['suggestedRewrite']}"
DO NOT run `generate-vo.mjs` yet (ElevenLabs synthesizes ONCE after text passes!). Edit `{pair[0]['scriptPath']}` and IMMEDIATELY call `finish({{"scriptPath": "{pair[0]['scriptPath']}"}})`!""",
                schema=SCRIPT_ONLY_SCHEMA,
                role=f"ScriptSurgeon ({pair[0]['compId']} R{s_rnd})",
                model=critic_model,
                recover_script_path=pair[0]["scriptPath"],
            ),
        )
        for pair in to_rewrite:
            pair[0]["forceRebuild"] = True

    final_div = subprocess.run(
        ["node", "scripts/audit-batch-diversity.mjs", "--benchmarks", ACTIVE_BENCHMARKS_PATH] + [jb["scriptPath"] for jb in jobs],
        cwd=REELS_ROOT,
        capture_output=True,
        text=True,
    )
    if final_div.returncode != 0:
        raise RuntimeError(f"Final Batch Script Diversity Gate FAILED (`audit-batch-diversity.mjs`):\n{final_div.stdout}\n{final_div.stderr}")

    cur_fp = compute_scripts_fingerprint(jobs)
    open(script_rep_path, "w", encoding="utf-8").write(
        json.dumps(
            {
                "criticModel": critic_model,
                "minScriptScore": min_script_score,
                "fingerprint": cur_fp,
                "allPassed": all(jb["scriptPassed"] for jb in jobs),
                "results": [
                    {
                        "compId": jb["compId"],
                        "slug": jb["slug"],
                        "sellIntensity": jb["sellIntensity"],
                        "storyArchetype": jb["storyArchetype"],
                        "voice": jb["voice"],
                        "criticA": jb["scriptCriticA"],
                        "criticB": jb["scriptCriticB"],
                    }
                    for jb in jobs
                ],
            },
            indent=2,
        )
        + "\n"
    )
    log(f"All {len(jobs)} scripts passed BOTH {critic_model} Script Critics (>={min_script_score}/100) + Batch Diversity Gate!")

# Phase 0.4: Synthesize ElevenLabs eleven_v3 + scribe_v1 ASR ONCE in Parallel (only for new/changed scripts!)
vo_synth_jobs = [jb for jb in jobs if jb["forceRebuild"] or not os.path.exists(jb["manifestPath"])]
if vo_synth_jobs:
    phase(f"0.4 Parallel ElevenLabs eleven_v3 Synthesis + scribe_v1 ASR ({len(vo_synth_jobs)} Reel(s))")
    vo_results = await asyncio.gather(
        *(asyncio.to_thread(synthesize_vo_deterministic, jb["scriptPath"]) for jb in vo_synth_jobs)
    )
    for jb, (ok_vo, vo_out) in zip(vo_synth_jobs, vo_results):
        if not ok_vo:
            raise RuntimeError(f"ElevenLabs synthesis failed on {jb['compId']}:\n{vo_out}")
        log(f"[{jb['compId']}] Synthesized ElevenLabs eleven_v3 VO + passed scribe_v1 ASR gate.")

# Phase 0.5: Mandatory Pre-Build Human Storyboard & Voice Review Gate (`storyboardApproved` default False!)
storyboard_deck = []
for jb in jobs:
    s_data = json.load(open(jb["scriptPath"], "r", encoding="utf-8"))
    m_data = json.load(open(jb["manifestPath"], "r", encoding="utf-8"))
    storyboard_deck.append({
        "compId": jb["compId"],
        "slug": jb["slug"],
        "product": jb["product"],
        "styleId": jb["styleId"],
        "sellIntensity": s_data.get("sellIntensity", jb["sellIntensity"]),
        "storyArchetype": s_data.get("storyArchetype", jb["storyArchetype"]),
        "formatSourceId": s_data.get("formatSourceId", jb["formatSourceId"]),
        "voice": m_data.get("voice", jb["voice"]),
        "modelId": m_data.get("modelId", "eleven_v3"),
        "durationSec": round(m_data.get("totalFrames", 0) / 30.0, 1),
        "voMp3Path": os.path.join(REELS_ROOT, "public", m_data.get("fullVoAudioFile", "")),
        "fullScript": " ".join(c.get("text", "") for c in m_data.get("clips", [])),
        "storyboardBeats": s_data.get("storyboardBeats", []),
        "scriptCriticModel": critic_model,
        "scriptCriticAScore": jb["scriptCriticA"]["totalScore"] if jb["scriptCriticA"] else None,
        "scriptCriticBScore": jb["scriptCriticB"]["totalScore"] if jb["scriptCriticB"] else None,
        "scriptCriticASummary": jb["scriptCriticA"]["summary"] if jb["scriptCriticA"] else None,
        "scriptCriticBSummary": jb["scriptCriticB"]["summary"] if jb["scriptCriticB"] else None,
    })
os.makedirs(os.path.join(REELS_ROOT, "out"), exist_ok=True)
sb_json_path = os.path.join(REELS_ROOT, "out", "storyboard-review.json")
open(sb_json_path, "w", encoding="utf-8").write(json.dumps({"storyboardDeck": storyboard_deck}, indent=2) + "\n")

if not storyboard_approved:
    log("PAUSED AT PHASE 0.5 HUMAN STORYBOARD & VOICE REVIEW GATE (`storyboardApproved=False`). Present `storyboardDeck` to user before building Remotion worlds!")
    print(json.dumps({"status": "AWAITING_HUMAN_STORYBOARD_APPROVAL", "storyboardReviewJson": sb_json_path, "storyboardDeck": storyboard_deck}, indent=2))
else:

    # Phase 1: Parallel Fluid Kinetic Story-World Builders
    phase("1. Parallel Fluid Kinetic Story-World Builders")
    build_jobs = [jb for jb in jobs if force_world_rebuild or jb["forceRebuild"] or not os.path.exists(jb["compPath"])]
    if build_jobs:
        await parallel(
            build_jobs,
            lambda jb: agent_retry(
                f"""Read `{SKILLS_ROOT}/agents/world-director.md`, `{REGISTRY_PATH}`, `{REELS_ROOT}/COMPONENT_CATALOG.md`, `{jb['scriptPath']}`, and `{jb['manifestPath']}` ONLY (NEVER read `src/shared/*.tsx`, `Root.tsx`, or `package.json`!).
    Build `{jb['compPath']}` (`300-520` lines MAX — compose shared `COMPONENT_CATALOG.md` primitives!) exporting BOTH `{jb['compId']}` and `{jb['compId']}Cover` in pinned style `{jb['styleId']}` for `{jb['canonicalBrand']}` (`{jb['canonicalDomain']}`).
    Brief: {jb['brief']}
    Follow the exact 4-act `storyboardBeats` and spoken `clips[]` in `{jb['scriptPath']}` / `{jb['manifestPath']}`!
    CRITICAL DhSXCN0uq96 PARITY RULES:
    1. Zero Micro-Chrome (`D4`): bold chunky vector silhouettes & 0-3 stage words (>=30-56px). ZERO <26px text labels inside wide shots, 3-column grid thumbnails, or browser headers (use solid vector bars in wide grids and only show >=36px text in zoomed single-item views)!
    2. 8-10 Manifest-Anchored Kinetic Beats (`D5/D6/D7`): anchor EVERY beat boundary dynamically to `manifest.clips[i].startFrame` / `words` so EVERY outer camera framing lasts `44-62` frames (`1.47s-2.07s`, NEVER >68f!), connect acts with `1100px` full-opacity directional velocity whip-pans (`whipPulse * 8px` motion blur, ZERO 20% opacity ghost dissolves!) or zoom-through portals, keep all rounded bezels 100% unclipped inside `y = 515..1515`, and animate BOTH breaking AND healing LIVE ON-CAMERA right on the spoken trigger word with tactile collision/cascade physics!
    3. Pinned 60/30/10 Palette & Progressive Blur-In Captions (`D8/D9`): mount `<EditorialCaptions clips={{manifest.clips}} styleId="{jb['styleId']}" maxWordsPerPhrase={{4}} />` (no serifWords; NEVER introduce `#10B981` SaaS green into minimalistic/blueprint!).
    4. Exact Canonical Brand & 3-Tier Visual Placement (`D10` · `{jb['sellIntensity']}`): every visual URL must be `{jb['canonicalDomain']}` character-for-character (`{'SOFT_SELL: show ' + jb['canonicalDomain'] + ' ONLY as a subtle ~1-2s (30-65f) cameo on a browser bar or instrument frame mid-to-late Reel and end on the entertaining visual punchline — NO 4-second CTA billboard end-card!' if jb['sellIntensity'] == 'SOFT_SELL' else ('MEDIUM_SELL: zero product branding in Acts 1-3; reveal ' + jb['canonicalDomain'] + ' ONLY in the final ~2-3s!' if jb['sellIntensity'] == 'MEDIUM_SELL' else 'HARD_SELL: show branded ' + jb['canonicalBrand'] + ' UI header early & walk through a live step-by-step product demo throughout, closing on ' + jb['canonicalDomain'] + '!')}`).
    FAST 3-TURN RULE: Write `{jb['compPath']}`, run `npx tsc --noEmit` ONCE (NEVER run `npx remotion render`!), then IMMEDIATELY call `finish({{"compId": "{jb['compId']}", "filePath": "{jb['compPath']}"}})`!""",
                schema=WORLD_BUILD_SCHEMA,
                role=f"World Director ({jb['compId']})",
                recover_tsx_path=jb["compPath"],
                recover_comp_id=jb["compId"],
            ),
        )
    log(f"Built {len(build_jobs)} fluid kinetic story-world compositions in parallel.")

    # Phases 2-4: Direct Render/QA -> Parallel Blind Pairwise DhSXCN0uq96 Critics -> Parallel Self-Healing
    max_rounds = int(args.get("maxRounds", 4))
    for round_num in range(1, max_rounds + 1):
        active_jobs = [jb for jb in jobs if not jb["passed"]]
        if not active_jobs:
            break

        phase(f"2.{round_num} Parallel H.264 Render, Cover PNG, -14 LUFS Master & v5.0 Machine QA ({len(active_jobs)} Reel(s), {RENDER_WORKERS} workers)")
        # 1) Register all active_jobs in Root.tsx once (thread-safe), then run tsc + Remotion bundle ONCE per round!
        for jb in active_jobs:
            jb["rounds"] = round_num
            m = json.load(open(jb["manifestPath"], "r", encoding="utf-8"))
            jb["_tf"] = m["totalFrames"]
            ensure_registered_in_root(jb["product"], jb["compId"], jb["_tf"])

        ok_bnd, bnd_res = await asyncio.to_thread(build_shared_bundle, f"out/.bundle-r{round_num}")
        if not ok_bnd:
            log(f"[Round {round_num}] Shared tsc/bundle failed; invoking parallel QA fixers on failing compositions...")
            failing_tsc = [jb for jb in active_jobs if os.path.relpath(jb["compPath"], REELS_ROOT) in bnd_res] or active_jobs
            await parallel(
                failing_tsc,
                lambda jb: agent_retry(
                    f"""Fix `{jb['compPath']}` so TypeScript / Remotion bundle succeeds cleanly:
    {bnd_res}
    Run `cd {REELS_ROOT} && npx tsc --noEmit` once, then IMMEDIATELY call `finish({{"compId": "{jb['compId']}", "filePath": "{jb['compPath']}"}})` — NEVER end with plain text!""",
                    schema=WORLD_BUILD_SCHEMA,
                    role=f"BuildFixer ({jb['compId']} R{round_num})",
                    recover_tsx_path=jb["compPath"],
                    recover_comp_id=jb["compId"],
                ),
            )
            ok_bnd, bnd_res = await asyncio.to_thread(build_shared_bundle, f"out/.bundle-r{round_num}")
            if not ok_bnd:
                raise RuntimeError(f"Shared bundle still failing in R{round_num}:\n{bnd_res}")

        async def _render_one(jb, bundle_path, *, draft_720p=True, render_cover=False):
            async with RENDER_SEMAPHORE:
                return await asyncio.to_thread(
                    run_deterministic_render_and_qa,
                    jb["product"],
                    jb["compId"],
                    jb["slug"],
                    jb["styleId"],
                    jb["_tf"],
                    bundle_dir=bundle_path,
                    render_cover=render_cover,
                    skip_root_and_tsc=True,
                    draft_720p=draft_720p,
                )

        qa_outcomes = await asyncio.gather(
            *(_render_one(jb, bnd_res, draft_720p=True, render_cover=(round_num == 1)) for jb in active_jobs)
        )
        failed_qa = []
        for jb, (ok_qa, qa_res) in zip(active_jobs, qa_outcomes):
            if ok_qa:
                jb["assembled"] = qa_res
                log(f"[{jb['compId']}] R{round_num} 720p draft rendered & passed ElevenLabs + Brand + 0.5s QA ({jb['assembled']['integratedLufs']} LUFS).")
            else:
                failed_qa.append((jb, qa_res))

        if failed_qa:
            log(f"[Round {round_num}] Direct QA flagged {len(failed_qa)} Reel(s); invoking parallel QA fixers...")
            await parallel(
                failed_qa,
                lambda pair: agent_retry(
                    f"""Fix `{pair[0]['compPath']}` so the following TypeScript / `audit-reel.mjs` error resolves cleanly (TIP: if `minForegroundContrastPct < 2.2%`, NEVER put CSS `filter: blur(...)` on a `width: 0, height: 0` div and keep whip-pan shifts `<= 520px`!):
    {pair[1]}
    Run `cd {REELS_ROOT} && npx tsc --noEmit` once, then IMMEDIATELY call `finish({{"compId": "{pair[0]['compId']}", "filePath": "{pair[0]['compPath']}"}})` — NEVER end with plain text!""",
                    schema=WORLD_BUILD_SCHEMA,
                    role=f"QA Fixer ({pair[0]['compId']} R{round_num})",
                    recover_tsx_path=pair[0]["compPath"],
                    recover_comp_id=pair[0]["compId"],
                ),
            )
            ok_bnd2, bnd_res2 = await asyncio.to_thread(build_shared_bundle, f"out/.bundle-r{round_num}-fix")
            if not ok_bnd2:
                raise RuntimeError(f"Re-bundle after QA fix failed in R{round_num}:\n{bnd_res2}")
            fixed_jobs = [p[0] for p in failed_qa]
            qa_recheck = await asyncio.gather(
                *(_render_one(jb, bnd_res2, draft_720p=True, render_cover=(round_num == 1)) for jb in fixed_jobs)
            )
            for jb, (ok_qa, qa_res) in zip(fixed_jobs, qa_recheck):
                if not ok_qa:
                    raise RuntimeError(f"QA still failing after fix on {jb['compId']}: {qa_res}")
                jb["assembled"] = qa_res
                log(f"[{jb['compId']}] R{round_num} QA-fixed & passed ({jb['assembled']['integratedLufs']} LUFS).")

        phase(f"3.{round_num} Parallel Blind Side-by-Side Pairwise Critics vs DhSXCN0uq96.mp4 ({len(active_jobs)} Reel(s))")
        bench_720p = await asyncio.to_thread(ensure_benchmark_720p_stream)
        blind_streams = await asyncio.gather(
            *(
                asyncio.to_thread(
                    prepare_blind_pairwise_streams,
                    jb["assembled"]["mp4Path"],
                    jb["compId"],
                    round_num,
                    bench_720p,
                    bool(jb["assembled"].get("isDraft720p")),
                )
                for jb in active_jobs
            )
        )

        def _make_critic_a_call(jb, cand_label_a, vx_a, vy_a):
            bench = STYLE_BENCHMARK_MAP.get(jb["styleId"], STYLE_BENCHMARK_MAP["minimalistic"])
            asm = jb["assembled"]
            stills_str = ", ".join(f"`{p}`" for p in pick_three_stills(asm["framesDir"]))
            return (
                jb,
                "A",
                cand_label_a,
                f"Critic A ({jb['compId']} R{round_num})",
                f"""Read `{RUBRIC_PATH}` and `{SKILLS_ROOT}/agents/scene-reviewer.md` (Critic A lens).
    STRICT 3-TURN BUDGET: NEVER call `run_command` and NEVER read `.tsx` files! Use ONLY `read_file` in 2-3 turns, then call `finish`:
    1. Turn 1: Watch & listen to BOTH `.mp4` videos via `read_file`:
       - `Video X`: `{vx_a}`
       - `Video Y`: `{vy_a}`
    2. Turn 2: Inspect `{FLAGSHIP_PNG}`, `{bench['png']}`, `{asm['contactSheetPath']}`, `{asm['coverPngPath']}`, and these exact stills: {stills_str}.
    Grade BOTH `videoX` and `videoY` side-by-side across all 10 `RUBRIC.md` v5.0 dimensions enforcing EVERY `<= 6.0` and `0.0` Hard Score Cap honestly!""",
            )

        def _make_critic_b_call(jb, cand_label_b, vx_b, vy_b):
            bench = STYLE_BENCHMARK_MAP.get(jb["styleId"], STYLE_BENCHMARK_MAP["minimalistic"])
            asm = jb["assembled"]
            stills_str = ", ".join(f"`{p}`" for p in pick_three_stills(asm["framesDir"]))
            return (
                jb,
                "B",
                cand_label_b,
                f"Critic B ({jb['compId']} R{round_num})",
                f"""Read `{RUBRIC_PATH}` and `{SKILLS_ROOT}/agents/scene-reviewer.md` (Critic B lens).
    STRICT 3-TURN BUDGET: NEVER call `run_command` and NEVER read `.tsx` files! Use ONLY `read_file` in 2-3 turns, then call `finish`:
    1. Turn 1: Watch & listen to BOTH `.mp4` videos via `read_file`:
       - `Video X`: `{vx_b}`
       - `Video Y`: `{vy_b}`
    2. Turn 2: Inspect `{FLAGSHIP_PNG}`, `{bench['png']}`, `{asm['contactSheetPath']}`, `{asm['coverPngPath']}`, and these exact stills: {stills_str}.
    Grade BOTH `videoX` and `videoY` side-by-side across all 10 `RUBRIC.md` v5.0 dimensions enforcing EVERY `<= 6.0` and `0.0` Hard Score Cap honestly!""",
            )

        # Round 1 Draft Triage: run Critic A first; skip Critic B on obvious rough drafts (< 85/100) to cut R1 critic tokens by up to 50%!
        # Any Reel >= 85/100 on R1 (and ALL Reels on R2+) MUST pass BOTH Critic A and Critic B with reversed X/Y positions.
        if round_num == 1 and max_rounds > 1:
            calls_a = [_make_critic_a_call(jb, bs[0], bs[1], bs[2]) for jb, bs in zip(active_jobs, blind_streams)]
            res_a = await parallel(
                calls_a,
                lambda item: agent_retry(item[4], schema=PAIRWISE_REVIEW_SCHEMA, role=item[3], type_name="research", model=critic_model),
            )
            for item, raw_res in zip(calls_a, res_a):
                item[0]["criticA"] = unblind_and_calibrate_critic(raw_res, item[2], item[0]["productSpec"], item[0]["sellIntensity"])
                item[0]["criticB"] = None

            calls_b = []
            for jb, bs in zip(active_jobs, blind_streams):
                if jb["criticA"]["candidateTotal"] >= 85.0:
                    calls_b.append(_make_critic_b_call(jb, bs[3], bs[4], bs[5]))
                else:
                    log(f"[{jb['compId']}] R1 Triage: Critic A={jb['criticA']['candidateTotal']}/100 (< 85); skipping Critic B and going straight to polish.")
            if calls_b:
                res_b = await parallel(
                    calls_b,
                    lambda item: agent_retry(item[4], schema=PAIRWISE_REVIEW_SCHEMA, role=item[3], type_name="research", model=critic_model),
                )
                for item, raw_res in zip(calls_b, res_b):
                    item[0]["criticB"] = unblind_and_calibrate_critic(raw_res, item[2], item[0]["productSpec"], item[0]["sellIntensity"])
        else:
            critic_calls = []
            for jb, bs in zip(active_jobs, blind_streams):
                critic_calls.append(_make_critic_a_call(jb, bs[0], bs[1], bs[2]))
                critic_calls.append(_make_critic_b_call(jb, bs[3], bs[4], bs[5]))
            critic_results = await parallel(
                critic_calls,
                lambda item: agent_retry(item[4], schema=PAIRWISE_REVIEW_SCHEMA, role=item[3], type_name="research", model=critic_model),
            )
            for item, raw_res in zip(critic_calls, critic_results):
                jb, which, cand_lbl = item[0], item[1], item[2]
                cal = unblind_and_calibrate_critic(raw_res, cand_lbl, jb["productSpec"], jb["sellIntensity"])
                if which == "A":
                    jb["criticA"] = cal
                else:
                    jb["criticB"] = cal

        voice_upgrades = []
        world_upgrades = []
        for jb in active_jobs:
            ca = jb["criticA"]
            cb = jb["criticB"] or ca  # R1 triage (< 85) uses Critic A defects directly; passed requires BOTH A & B!
            if jb["criticB"]:
                log(
                    f"[{jb['compId']}] R{round_num} vs DhSXCN0uq96 -> "
                    f"Critic A: {ca['candidateTotal']}/100 vs {ca['benchmarkTotal']}/100 (min={ca['candidateMinDim']}, maxGap={ca['maxGapDimension']}:{ca['maxGapValue']}) | "
                    f"Critic B: {cb['candidateTotal']}/100 vs {cb['benchmarkTotal']}/100 (min={cb['candidateMinDim']}, maxGap={cb['maxGapDimension']}:{cb['maxGapValue']})"
                )
                jb["passed"] = ca["passed"] and cb["passed"]
            else:
                log(
                    f"[{jb['compId']}] R{round_num} Triage vs DhSXCN0uq96 -> "
                    f"Critic A: {ca['candidateTotal']}/100 vs {ca['benchmarkTotal']}/100 (min={ca['candidateMinDim']}, maxGap={ca['maxGapDimension']}:{ca['maxGapValue']}) | Critic B: skipped (<85 triage)"
                )
                jb["passed"] = False
            cur_min = min(ca["candidateTotal"], cb["candidateTotal"])
            if cur_min >= jb["bestMinTotal"]:
                jb["bestMinTotal"] = cur_min
                jb["bestTsx"] = open(jb["compPath"], "r", encoding="utf-8").read()
                jb["bestScript"] = open(jb["scriptPath"], "r", encoding="utf-8").read() if os.path.exists(jb["scriptPath"]) else None
                jb["bestManifest"] = open(jb["manifestPath"], "r", encoding="utf-8").read()
                m_cur = json.loads(jb["bestManifest"])
                vo_src = os.path.join(REELS_ROOT, "public", m_cur.get("fullVoAudioFile", ""))
                if os.path.isfile(vo_src):
                    bk_mp3 = os.path.join(REELS_ROOT, "out", ".blind", f"{jb['compId']}-best-vo.mp3")
                    shutil.copyfile(vo_src, bk_mp3)
                    jb["bestMp3Backup"] = (bk_mp3, vo_src)
                jb["bestCriticA"] = ca
                jb["bestCriticB"] = jb["criticB"]
            elif jb["bestTsx"] and cur_min < jb["bestMinTotal"] - 1.2:
                log(f"[{jb['compId']}] R{round_num} regressed ({cur_min} < best {jb['bestMinTotal']}); restoring full best checkpoint (TSX + VO)!")
                open(jb["compPath"], "w", encoding="utf-8").write(jb["bestTsx"])
                if jb["bestScript"]:
                    open(jb["scriptPath"], "w", encoding="utf-8").write(jb["bestScript"])
                if jb["bestManifest"]:
                    open(jb["manifestPath"], "w", encoding="utf-8").write(jb["bestManifest"])
                if jb["bestMp3Backup"] and os.path.isfile(jb["bestMp3Backup"][0]):
                    shutil.copyfile(jb["bestMp3Backup"][0], jb["bestMp3Backup"][1])
                ca = jb["bestCriticA"]
                cb = jb["bestCriticB"] or ca
                jb["criticA"] = ca
                jb["criticB"] = jb["bestCriticB"]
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
                        "criticB": jb["criticB"],
                    },
                    rf,
                    indent=2,
                )

            if not jb["passed"] and round_num < max_rounds:
                all_defects = ca["candidateDefects"] + (jb["criticB"]["candidateDefects"] if jb["criticB"] else [])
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

        vo_comp_ids = {pair[0]["compId"] for pair in voice_upgrades}
        independent_world_upgrades = [q for q in world_upgrades if q[0]["compId"] not in vo_comp_ids]
        post_vo_world_upgrades = [q for q in world_upgrades if q[0]["compId"] in vo_comp_ids]

        def _make_world_upgrade_coro(quad):
            return agent_retry(
                f"""Read `{SKILLS_ROOT}/agents/world-director.md`, `{REELS_ROOT}/COMPONENT_CATALOG.md`, `{quad[0]['manifestPath']}`, and `{quad[0]['compPath']}` ONLY (NEVER read `src/shared/*.tsx`, `Root.tsx`, or `package.json`!).
    {'SURGICAL PATCH MODE (`minScore >= 83`): Do NOT call `write_file` and do NOT rewrite unaffected acts! Use `edit_file` ONLY on the specific lines/frames flagged below, keep strict 60/30/10 palette discipline (NEVER introduce `#10B981` emerald/mint green into minimalistic/blueprint styles!), and preserve existing multi-beat camera zooms and live healing!' if quad[0]['bestMinTotal'] >= 83.0 else 'Keep file <= 540 lines, enforce strict 60/30/10 palette discipline (NO `#10B981` green SaaS fills in minimalistic/blueprint!), shift camera scale >=1.45x every 1.3s-2.0s, and never clip rounded phone bezels in mid-air.'}
    Close EVERY gap vs `DhSXCN0uq96.mp4` flagged by Critic A and Critic B:
    Critic A: {quad[1]['summary']} | gaps={json.dumps(quad[1]['dimensionGapsVsDhSXCN0uq96'])}
    Critic B: {quad[2]['summary']} | gaps={json.dumps(quad[2]['dimensionGapsVsDhSXCN0uq96'])}
    Defects to fix:
    {json.dumps(quad[3], indent=2)}
    FAST 3-TURN RULE: Patch `{quad[0]['compPath']}`, run `cd {REELS_ROOT} && npx tsc --noEmit` ONCE (NEVER run `npx remotion render`!), and IMMEDIATELY call `finish({{"compId": "{quad[0]['compId']}", "filePath": "{quad[0]['compPath']}"}})`!""",
                schema=WORLD_BUILD_SCHEMA,
                role=f"UpgradeWorld ({quad[0]['compId']} R{round_num})",
                recover_tsx_path=quad[0]["compPath"],
                recover_comp_id=quad[0]["compId"],
            )

        # Overlap Voice Upgrades (4a) with independent World-Only Upgrades (4b) so unaffected Reels never stall!
        wave_tasks = []
        if voice_upgrades:
            phase(f"4a.{round_num} Parallel Voice ({len(voice_upgrades)}) + Independent World ({len(independent_world_upgrades)}) Upgrades")
            wave_tasks.append(
                parallel(
                    voice_upgrades,
                    lambda pair: agent_retry(
                        f"""Read `{SKILLS_ROOT}/agents/scripter.md`, `{RUBRIC_PATH}`, `{REGISTRY_PATH}`, and `{pair[0]['scriptPath']}`.
    Edit ONLY `{pair[0]['scriptPath']}` (NEVER edit `scripts/generate-vo.mjs`!) to resolve every voice/script/brand pronunciation defect below (`<= 16` words/clause, exact spoken domain `"{pair[0]['spokenDomainPhrase']}"`, `"voiceSpeed": 1.07`, `"targetBreathGapSec": 0.135`, `"playbackRate": 1.0`):
    {json.dumps(pair[1], indent=2)}
    Then run `cd {REELS_ROOT} && node scripts/generate-vo.mjs {pair[0]['scriptPath']} --force` and IMMEDIATELY call `finish`!""",
                        schema=SCRIPT_VO_SCHEMA,
                        role=f"UpgradeVO ({pair[0]['compId']} R{round_num})",
                        recover_manifest_path=pair[0]["manifestPath"],
                        recover_script_path=pair[0]["scriptPath"],
                    ),
                )
            )
        elif independent_world_upgrades:
            phase(f"4b.{round_num} Parallel Fluid Kinetic Story-World Upgrades ({len(independent_world_upgrades)} Reel(s))")

        if independent_world_upgrades:
            wave_tasks.append(parallel(independent_world_upgrades, _make_world_upgrade_coro))

        if wave_tasks:
            await asyncio.gather(*wave_tasks)

        if post_vo_world_upgrades:
            phase(f"4b.{round_num} Post-VO World Sync Upgrades ({len(post_vo_world_upgrades)} Reel(s))")
            await parallel(post_vo_world_upgrades, _make_world_upgrade_coro)

    # Final 1080x1920 crf=18 Master Render Pass (parallel across all jobs that finished on 720p draft renders!)
    final_master_jobs = [jb for jb in jobs if jb["assembled"] and jb["assembled"].get("isDraft720p")]
    if final_master_jobs:
        phase(f"5. Final 1080x1920 crf=18 Master Render, -14 LUFS Master & 0.5s QA ({len(final_master_jobs)} Reel(s))")
        for jb in final_master_jobs:
            m_fin = json.load(open(jb["manifestPath"], "r", encoding="utf-8"))
            jb["_tf"] = m_fin["totalFrames"]
            ensure_registered_in_root(jb["product"], jb["compId"], jb["_tf"])
        ok_fb, fb_res = await asyncio.to_thread(build_shared_bundle, "out/.bundle-final")
        if not ok_fb:
            raise RuntimeError(f"Final 1080p master bundle failed:\n{fb_res}")

        async def _render_final_1080p(jb):
            async with RENDER_SEMAPHORE:
                return await asyncio.to_thread(
                    run_deterministic_render_and_qa,
                    jb["product"],
                    jb["compId"],
                    jb["slug"],
                    jb["styleId"],
                    jb["_tf"],
                    bundle_dir=fb_res,
                    render_cover=False,
                    skip_root_and_tsc=True,
                    draft_720p=False,
                )

        final_outcomes = await asyncio.gather(*(_render_final_1080p(jb) for jb in final_master_jobs))
        for jb, (ok_f, f_res) in zip(final_master_jobs, final_outcomes):
            if not ok_f:
                raise RuntimeError(f"Final 1080p master render failed on {jb['compId']}: {f_res}")
            jb["assembled"] = f_res
            log(f"[{jb['compId']}] Final 1080x1920 crf=18 master ready ({jb['assembled']['integratedLufs']} LUFS).")

    # Move auxiliary storyboards/covers/frames into clean storyboards/ subfolder so top-level out/<product>/ holds ONLY final MP4s!
    for jb in jobs:
        if not jb["assembled"]:
            continue
        sb_dir = os.path.join(REELS_ROOT, "out", jb["product"], "storyboards")
        os.makedirs(sb_dir, exist_ok=True)
        asm = jb["assembled"]
        for aux_key in ("contactSheetPath", "coverPngPath"):
            src_aux = asm[aux_key]
            if os.path.exists(src_aux) and os.path.dirname(src_aux) != sb_dir:
                dst_aux = os.path.join(sb_dir, os.path.basename(src_aux))
                shutil.move(src_aux, dst_aux)
                asm[aux_key] = dst_aux
        if os.path.exists(asm["framesDir"]) and os.path.dirname(os.path.dirname(asm["framesDir"])) != sb_dir:
            dst_frames = os.path.join(sb_dir, "frames", jb["compId"])
            if os.path.exists(dst_frames):
                shutil.rmtree(dst_frames)
            os.makedirs(os.path.dirname(dst_frames), exist_ok=True)
            shutil.move(asm["framesDir"], dst_frames)
            asm["framesDir"] = dst_frames

    # Record every built Reel's full creative DNA, critic scores & final 1080p artifacts into reel-ledger.json
    try:
        import sys as _sys
        _scripts_dir = os.path.join(SKILLS_ROOT, "scripts")
        if _scripts_dir not in _sys.path:
            _sys.path.insert(0, _scripts_dir)
        import reel_ledger as _reel_ledger
        _ledger_path = os.path.join(REELS_ROOT, "out", "reel-ledger.json")
        for jb in jobs:
            _asm = jb.get("assembled") or {}
            _sb_rep = os.path.join(REELS_ROOT, "out", jb["product"], "storyboards", f"{jb['slug']}-rubric-report.json")
            _reel_ledger.upsert_build_record(
                ledger_path=_ledger_path,
                slug=jb["slug"],
                product=jb["product"],
                comp_id=jb["compId"],
                script_path=jb.get("scriptPath"),
                manifest_path=jb.get("manifestPath"),
                tsx_path=jb.get("compPath"),
                report_path=_sb_rep if os.path.exists(_sb_rep) else None,
                script_critic_a=jb.get("scriptCriticA"),
                script_critic_b=jb.get("scriptCriticB"),
                video_critic_a=jb.get("criticA"),
                video_critic_b=jb.get("criticB"),
                rounds=jb.get("rounds"),
                passed=jb.get("passed"),
                mp4_path=_asm.get("mp4Path"),
                cover_png_path=_asm.get("coverPngPath"),
                contact_sheet_path=_asm.get("contactSheetPath"),
            )
    except Exception as _ledger_err:
        log(f"Warning: reel-ledger update skipped: {_ledger_err}")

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
