"""
ReelFactory v5.0 Single-Reel End-to-End Orchestrator (`build_reel.py`).

Fast & Hardened v5.0 Architecture:
  Phase 0: Conversational Story Scripter (`<= 18` words/clause) + 100% Real ElevenLabs `1.0x` Single-Take VO + Ordered Canonical Brand `scribe_v1` ASR Gate
  Phase 1: Fluid Kinetic Story-World Director-Builder (`300-650` lines composing `COMPONENT_CATALOG.md`, `1.5-2.3s` `1.5x+` macro camera shifts, zero `<22px` micro-chrome, instant file-verified `finish` recovery)
  Phase 2: Direct Deterministic Python Render, `3:4` Cover PNG, `-14.0 LUFS` Master & v5.0 Machine QA (`~22s`, zero LLM wrapper overhead; invokes targeted fixer agent only if `tsc` or `audit-reel.mjs` fails)
  Phase 3: True Blind Anonymized Side-by-Side `.mp4` Pairwise Double-Critic Gate (`Video X` vs `Video Y` against `Golden-01-IG-DhSXCN0uq96-ReelFactory-Launch.mp4` video+audio!)
  Phase 4: Targeted Voice or Kinetic Story-World Self-Healing Loop (up to 4 rounds) + clean `storyboards/` subfolder hygiene.
"""

import asyncio
import glob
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


def prepare_blind_pairwise_streams(cand_mp4, cid, rnd, already_720p=False):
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
    if already_720p:
        cand_stream = cand_mp4
    else:
        cand_stream = os.path.join(blind_dir, f"{cid}-r{rnd}-cand-720p.mp4")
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

product = args["product"]
comp_id = args["compId"]
slug = args["slug"]
style_id = args.get("styleId", "minimalistic")
sell_intensity = args.get("sellIntensity", "MEDIUM_SELL")
voice = args.get("voice", "liam")
brief = args.get("brief", "")
force_rebuild = bool(args.get("forceRebuild", False))
min_pass_score = float(args.get("minPassScore", 90.0))
min_script_score = float(args.get("minScriptScore", 90.0))
min_dim_floor = float(args.get("minDimensionFloor", 8.0))
max_benchmark_dim_gap = float(args.get("maxBenchmarkDimGap", 1.5))
max_script_rounds = int(args.get("maxScriptRounds", 4))
critic_model = args.get("criticModel", "Gemini Neon (Medium)")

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


def check_tsc_clean():
    p = subprocess.run(["npx", "tsc", "--noEmit"], cwd=REELS_ROOT, capture_output=True, text=True)
    return p.returncode == 0, (p.stdout + "\n" + p.stderr).strip()


async def agent_retry(
    prompt,
    *,
    retries=2,
    backoff_sec=4,
    timeout_sec=720,
    recover_tsx_path=None,
    recover_comp_id=None,
    recover_manifest_path=None,
    recover_script_path=None,
    **kwargs,
):
    role_label = kwargs.get("role", "subagent")
    last_err = None
    for attempt in range(1, retries + 1):
        t0 = time.time()
        try:
            async with AGENT_SEMAPHORE:
                return await asyncio.wait_for(agent(prompt, **kwargs), timeout=timeout_sec)
        except Exception as err:
            last_err = err
            # Instant recovery if coding/VO subagent completed file writes cleanly and simply forgot to call `finish`!
            if recover_tsx_path and os.path.exists(recover_tsx_path) and os.path.getmtime(recover_tsx_path) >= t0 - 2:
                ok_tsc, _ = await asyncio.to_thread(check_tsc_clean)
                if ok_tsc:
                    log(f"[auto-recovered] {role_label} wrote valid TypeScript to {recover_tsx_path} without calling finish.")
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


def run_deterministic_render_and_qa(prod, cid, slg, sty, total_frames, *, render_cover=True, draft_720p=False):
    from concurrent.futures import ThreadPoolExecutor

    ensure_registered_in_root(prod, cid, total_frames)
    os.makedirs(os.path.join(REELS_ROOT, "out", prod), exist_ok=True)
    mp4_rel = f"out/{prod}/{slg}.mp4"
    cover_rel = f"out/{prod}/{slg}-Cover.png"
    cover_abs = os.path.join(REELS_ROOT, cover_rel)
    bundle_rel = f"out/.bundle-{cid}"
    bundle_abs = os.path.join(REELS_ROOT, bundle_rel)

    p_tsc = subprocess.run(["npx", "tsc", "--noEmit"], cwd=REELS_ROOT, capture_output=True, text=True)
    if p_tsc.returncode != 0:
        return False, f"Command `npx tsc --noEmit` failed:\n{p_tsc.stdout}\n{p_tsc.stderr}"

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

    render_cmd = [
        "npx", "remotion", "render", bundle_rel, cid, mp4_rel,
        "--codec=h264",
        f"--crf={'22' if draft_720p else '18'}",
        "--pixel-format=yuv420p",
        "--concurrency=4",
    ]
    if draft_720p:
        render_cmd.append("--scale=0.6667")
    p_ren = subprocess.run(render_cmd, cwd=REELS_ROOT, capture_output=True, text=True)
    if p_ren.returncode != 0:
        return False, f"Command `{' '.join(render_cmd)}` failed:\n{p_ren.stdout}\n{p_ren.stderr}"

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
        still_cmd = ["npx", "remotion", "still", bundle_rel, f"{cid}Cover", cover_rel, "--frame=0"]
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
    "properties": {"scriptPath": {"type": "string"}},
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
    ok = (not feels_ad) and (not ai_syntax) and tier_ok and tot >= min_script_score and mn >= min_dim_floor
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


def unblind_and_calibrate_critic(raw_rev, cand_label):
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

    active_sell = sell_intensity
    if os.path.exists(script_path):
        try:
            active_sell = json.load(open(script_path, "r", encoding="utf-8")).get("sellIntensity", sell_intensity)
        except Exception:
            active_sell = sell_intensity

    visual_seen = cand.get("visualBrandSeen", "").lower().strip()
    spoken_heard = cand.get("spokenBrandHeard", "").lower().strip()
    brand_visual_ok = True
    brand_verbal_ok = True
    if canonical_domain:
        brand_visual_ok = canonical_domain.lower() in visual_seen
        compact_heard = "".join(ch for ch in spoken_heard if ch.isalnum())
        expected_seq = "".join(product_spec.get("spokenWordSequence", []))
        expected_dom_alnum = "".join(ch for ch in canonical_domain.lower() if ch.isalnum())
        expected_brand_alnum = "".join(ch for ch in canonical_brand.lower() if ch.isalnum())
        no_forbidden = not any(
            "".join(ch for ch in bad.lower() if ch.isalnum()) in compact_heard
            for bad in product_spec.get("forbiddenTokens", [])
            if len(bad) >= 6
        )
        if active_sell == "SOFT_SELL":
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


# Phase 0: Text-First Conversational Story Scripter ($0 ElevenLabs until script passes >= 90/100!)
phase("0. Text-First Conversational Story Scripter (Pre-VO)")
manifest_valid = False
if os.path.exists(manifest_path) and not force_rebuild:
    try:
        existing_m = json.load(open(manifest_path, "r", encoding="utf-8"))
        manifest_valid = existing_m.get("ttsProvider") == "elevenlabs" and existing_m.get("modelId") == "eleven_v3" and existing_m.get("asrVerified") is True
    except Exception:
        manifest_valid = False

if force_rebuild or not os.path.exists(script_path):
    await agent_retry(
        f"""Read `{SKILLS_ROOT}/agents/scripter.md`, `{SCRIPT_RUBRIC_PATH}`, and `{REGISTRY_PATH}`.
Create `{script_path}` for product `{product}` (canonical brand `{canonical_brand}`, canonical domain `{canonical_domain}`, exact spoken domain `{spoken_domain_phrase}`) in style `{style_id}` (`sellIntensity`: `{sell_intensity}`):
Brief: {brief}
STRICT RULES:
1. Write 5-7 crisp 4th-6th grade spoken beats (`38-54` words total, `3-11` words/beat, ZERO AI participial chains, `"modelId": "eleven_v3"`, `"stability": 0.50`, `"voiceSpeed": 1.07`, `"targetBreathGapSec": 0.135`, `"outroTailFrames": 28`, `"playbackRate": 1.0`, `"musicBed": "none"`, `"voice": "{voice}"`).
2. UNIVERSAL HOOK RULE: NEVER mention the product name or website in `clips[0]` Hook — even for `HARD_SELL` or `MEDIUM_SELL`!
3. DO NOT run `generate-vo.mjs` yet (ElevenLabs synthesizes ONCE after text passes `>= 90/100`!).
MANDATORY FINAL ACTION: Call the `finish` tool with `{{"scriptPath": "{script_path}"}}` — NEVER end with plain text!""",
        schema=SCRIPT_ONLY_SCHEMA,
        role=f"Scripter ({comp_id})",
        recover_script_path=script_path,
    )
    force_rebuild = True

# Phase 0.3: Enforced `Gemini Neon (Medium)` Text-First Double-Critic Script Gate (`SCRIPT_RUBRIC.md` >= 90/100, $0 ElevenLabs!)
for s_rnd in range(1, max_script_rounds + 1):
    phase(f"0.3.{s_rnd} Enforced {critic_model} Text-First Double-Critic Script Gate ($0 ElevenLabs)")
    cur_sell = json.load(open(script_path, "r", encoding="utf-8")).get("sellIntensity", sell_intensity)
    s_raw = await parallel(
        [
            (
                f"Script Critic A [{critic_model}] ({comp_id} R{s_rnd})",
                f"""Read `{SCRIPT_RUBRIC_PATH}`, `{SCRIPT_REVIEWER_PATH}`, and `{script_path}` via `read_file`!
TEXT-FIRST PRE-VO GATE (ElevenLabs synthesizes ONCE after text passes >= 90/100): grade `S1..S7, S9..S10` ruthlessly from text and score `S8_elevenV3VoiceFlow` provisionally at `9.0` unless the text has awkward tongue-twisters or >18-word breathless clauses!
STRICT 2-TURN READ-ONLY PROTOCOL: NEVER call `run_command`!
You are **Script Critic A** (Viral Curiosity Gap `S1`, Not-An-Ad Entertainment Smell `S2`, Mid-Reel Twist `S4`, Friend-Share Payoff Snap `S6`, `@reelfactory.dev` Parity `S10`).
Enforce EVERY `<= 6.0` and `0.0` Hard Cap in `SCRIPT_RUBRIC.md` ruthlessly and call `finish` with your `S1..S10` scorecard + 95/100 `suggestedRewrite`.""",
            ),
            (
                f"Script Critic B [{critic_model}] ({comp_id} R{s_rnd})",
                f"""Read `{SCRIPT_RUBRIC_PATH}`, `{SCRIPT_REVIEWER_PATH}`, and `{script_path}` via `read_file`!
TEXT-FIRST PRE-VO GATE (ElevenLabs synthesizes ONCE after text passes >= 90/100): grade `S1..S7, S9..S10` ruthlessly from text and score `S8_elevenV3VoiceFlow` provisionally at `9.0` unless the text has awkward tongue-twisters or >18-word breathless clauses!
STRICT 2-TURN READ-ONLY PROTOCOL: NEVER call `run_command`!
You are **Script Critic B** (4th-6th Grade Spoken Ear-Test & Zero AI Participial Chains `S3`, Picture-Per-Beat Show-ability `S5`, Strict `{cur_sell}` Placement Contract `S7`, Spoken Breathability `S8`, Word Economy & Rhythm `S9`).
Enforce EVERY `<= 6.0` and `0.0` Hard Cap in `SCRIPT_RUBRIC.md` ruthlessly (including ZERO product/website in `clips[0]` Hook!) and call `finish` with your `S1..S10` scorecard + 95/100 `suggestedRewrite`.""",
            ),
        ],
        lambda sp: agent_retry(sp[1], schema=SCRIPT_REVIEW_SCHEMA, role=sp[0], type_name="research", model=critic_model),
    )
    sca = calibrate_script_critic(s_raw[0])
    scb = calibrate_script_critic(s_raw[1])
    log(
        f"[Script R{s_rnd} {comp_id}] Critic A ({critic_model})={sca['totalScore']}/100 (min={sca['minDim']}) | "
        f"Critic B ({critic_model})={scb['totalScore']}/100 (min={scb['minDim']})"
    )
    if sca["passed"] and scb["passed"]:
        break
    if s_rnd >= max_script_rounds:
        raise RuntimeError(f"Script Rubric Gate failed after {max_script_rounds} rounds on {comp_id}!")
    await agent_retry(
        f"""Read `{SKILLS_ROOT}/agents/scripter.md`, `{SCRIPT_RUBRIC_PATH}`, `{REGISTRY_PATH}`, and `{script_path}`.
Upgrade ONLY `{script_path}` (`38-54` words, `3-11`w spoken beats + mid-reel open-loop twist, ZERO AI participial chains, ZERO product/website in `clips[0]` Hook, strict `{cur_sell}` placement!) to resolve EVERY defect flagged by `{critic_model}`:
Critic A ({sca['totalScore']}/100): {sca['summary']} | defects={json.dumps(sca['defects'])} | rewrite="{sca['suggestedRewrite']}"
Critic B ({scb['totalScore']}/100): {scb['summary']} | defects={json.dumps(scb['defects'])} | rewrite="{scb['suggestedRewrite']}"
DO NOT run `generate-vo.mjs` yet (ElevenLabs synthesizes ONCE after text passes!). Edit `{script_path}` and IMMEDIATELY call `finish({{"scriptPath": "{script_path}"}})`!""",
        schema=SCRIPT_ONLY_SCHEMA,
        role=f"ScriptSurgeon ({comp_id} R{s_rnd})",
        model=critic_model,
        recover_script_path=script_path,
    )
    force_rebuild = True

# Phase 0.4: Synthesize ElevenLabs eleven_v3 + scribe_v1 ASR ONCE!
if force_rebuild or not manifest_valid:
    phase("0.4 ElevenLabs eleven_v3 Single-Take Synthesis + scribe_v1 ASR")
    ok_vo, vo_out = await asyncio.to_thread(synthesize_vo_deterministic, script_path)
    if not ok_vo:
        raise RuntimeError(f"ElevenLabs synthesis failed on {comp_id}:\n{vo_out}")
    log(f"[{comp_id}] Synthesized ElevenLabs eleven_v3 VO + passed scribe_v1 ASR gate.")

manifest = json.load(open(manifest_path, "r", encoding="utf-8"))

# Phase 1: Fluid Kinetic Story-World Director-Builder
phase("1. Fluid Kinetic Story-World Director-Builder")
if force_rebuild or not os.path.exists(comp_path):
    await agent_retry(
        f"""Read `{SKILLS_ROOT}/agents/world-director.md`, `{REGISTRY_PATH}`, `{REELS_ROOT}/COMPONENT_CATALOG.md`, and `{manifest_path}` (NEVER read `src/shared/*.tsx`, `Root.tsx`, or `package.json`!).
Build `{comp_path}` (`300-520` lines MAX — compose shared `COMPONENT_CATALOG.md` primitives!) exporting BOTH `{comp_id}` and `{comp_id}Cover` in pinned style `{style_id}` for `{canonical_brand}` (`{canonical_domain}`).
Brief: {brief}
CRITICAL DhSXCN0uq96 PARITY RULES:
1. Zero Micro-Chrome (`D4`): bold chunky vector silhouettes & 0-3 stage words (>=30-56px). ZERO <26px text labels inside wide shots, 3-column grid thumbnails, or browser headers!
2. 8-10 Manifest-Anchored Kinetic Beats (`D5/D6/D7`): anchor EVERY beat boundary dynamically to `manifest.clips[i].startFrame` / `words` so EVERY outer camera framing lasts `44-62` frames (`1.47s-2.07s`, NEVER >68f!), connect acts with `1100px` full-opacity directional velocity whip-pans (`whipPulse * 8px` motion blur, ZERO 20% opacity ghost dissolves!) or zoom-through portals, keep all rounded bezels 100% unclipped inside `y = 515..1515`, and animate BOTH breaking AND healing LIVE ON-CAMERA right on the spoken trigger word!
3. Pinned 60/30/10 Palette & Progressive Blur-In Captions (`D8/D9`): mount `<EditorialCaptions clips={{manifest.clips}} styleId="{style_id}" maxWordsPerPhrase={{4}} />` (no serifWords; NEVER introduce `#10B981` SaaS green into minimalistic/blueprint!).
4. Exact Canonical Brand (`D10`): every visual URL must be `{canonical_domain}` character-for-character.
FAST 3-TURN RULE: Write `{comp_path}`, run `npx tsc --noEmit` ONCE (NEVER run `npx remotion render`!), then IMMEDIATELY call `finish({{"compId": "{comp_id}", "filePath": "{comp_path}"}})`!""",
        schema=WORLD_BUILD_SCHEMA,
        role=f"World Director ({comp_id})",
        recover_tsx_path=comp_path,
        recover_comp_id=comp_id,
    )

# Phases 2-4: Direct Render/Master/QA -> Blind Pairwise DhSXCN0uq96 `.mp4` Critics -> Best-Checkpoint Surgical Self-Healing
best_ckpt = {"minTotal": -1.0, "tsx": None, "calA": None, "calB": None}

for round_num in range(1, 5):
    phase(f"2.{round_num} Direct H.264 Render, Cover PNG, -14 LUFS Master & v5.0 Machine QA")
    manifest = json.load(open(manifest_path, "r", encoding="utf-8"))
    total_frames = manifest["totalFrames"]
    ok_qa, qa_res = await asyncio.to_thread(
        run_deterministic_render_and_qa, product, comp_id, slug, style_id, total_frames, render_cover=(round_num == 1), draft_720p=True
    )
    if not ok_qa:
        log(f"Direct QA flagged issue in R{round_num}; invoking targeted QA fixer...")
        await agent_retry(
            f"""Fix `{comp_path}` using `edit_file` so the following TypeScript / `audit-reel.mjs` error resolves cleanly (TIP: if `minForegroundContrastPct < 2.2%`, NEVER put CSS `filter: blur(...)` on a `width: 0, height: 0` div and keep whip-pan shifts `<= 520px`!):
{qa_res}
Run `cd {REELS_ROOT} && npx tsc --noEmit` once, then IMMEDIATELY call `finish({{"compId": "{comp_id}", "filePath": "{comp_path}"}})` — NEVER end with plain text!""",
            schema=WORLD_BUILD_SCHEMA,
            role=f"QA Fixer ({comp_id} R{round_num})",
            recover_tsx_path=comp_path,
            recover_comp_id=comp_id,
        )
        ok_qa, qa_res = await asyncio.to_thread(
            run_deterministic_render_and_qa, product, comp_id, slug, style_id, total_frames, render_cover=(round_num == 1), draft_720p=True
        )
        if not ok_qa:
            raise RuntimeError(f"QA still failing after fix on {comp_id}: {qa_res}")

    assembled = qa_res
    log(f"Round {round_num} 720p draft rendered & passed ElevenLabs + Brand + 0.5s Machine QA ({assembled['integratedLufs']} LUFS).")

    phase(f"3.{round_num} Blind Side-by-Side Pairwise Critics vs Golden-01-IG-DhSXCN0uq96.mp4")
    cand_label_a, video_x_a, video_y_a, cand_label_b, video_x_b, video_y_b = await asyncio.to_thread(
        prepare_blind_pairwise_streams, assembled["mp4Path"], comp_id, round_num, True
    )
    still_list = pick_three_stills(assembled["framesDir"])
    stills_str = ", ".join(f"`{p}`" for p in still_list)

    spec_a = (
        f"Critic A Voice, Captions & Brand (R{round_num})",
        cand_label_a,
        f"""Read `{RUBRIC_PATH}` and `{SKILLS_ROOT}/agents/scene-reviewer.md` (Critic A lens).
STRICT 3-TURN BUDGET: NEVER call `run_command` and NEVER read `.tsx` files! Use ONLY `read_file` in 2-3 turns, then call `finish`:
1. Turn 1: Watch & listen to BOTH `.mp4` videos via `read_file`:
   - `Video X`: `{video_x_a}`
   - `Video Y`: `{video_y_a}`
2. Turn 2: Inspect `{FLAGSHIP_PNG}`, `{style_bench['png']}`, `{assembled['contactSheetPath']}`, `{assembled['coverPngPath']}`, and these exact stills: {stills_str}.
Grade BOTH `videoX` and `videoY` side-by-side across all 10 `RUBRIC.md` v5.0 dimensions enforcing EVERY `<= 6.0` and `0.0` Hard Score Cap honestly!""",
    )
    spec_b = (
        f"Critic B Fluidity, Physics & Clutter (R{round_num})",
        cand_label_b,
        f"""Read `{RUBRIC_PATH}` and `{SKILLS_ROOT}/agents/scene-reviewer.md` (Critic B lens).
STRICT 3-TURN BUDGET: NEVER call `run_command` and NEVER read `.tsx` files! Use ONLY `read_file` in 2-3 turns, then call `finish`:
1. Turn 1: Watch & listen to BOTH `.mp4` videos via `read_file`:
   - `Video X`: `{video_x_b}`
   - `Video Y`: `{video_y_b}`
2. Turn 2: Inspect `{FLAGSHIP_PNG}`, `{style_bench['png']}`, `{assembled['contactSheetPath']}`, `{assembled['coverPngPath']}`, and these exact stills: {stills_str}.
Grade BOTH `videoX` and `videoY` side-by-side across all 10 `RUBRIC.md` v5.0 dimensions enforcing EVERY `<= 6.0` and `0.0` Hard Score Cap honestly!""",
    )

    # Round 1 Triage: skip Critic B if Critic A < 85/100; otherwise (and on all R2+) run BOTH A & B!
    if round_num == 1:
        raw_a = await agent_retry(spec_a[2], schema=PAIRWISE_REVIEW_SCHEMA, role=spec_a[0], type_name="research", model=critic_model)
        cal_a = unblind_and_calibrate_critic(raw_a, cand_label_a)
        if cal_a["candidateTotal"] >= 85.0:
            raw_b = await agent_retry(spec_b[2], schema=PAIRWISE_REVIEW_SCHEMA, role=spec_b[0], type_name="research", model=critic_model)
            cal_b = unblind_and_calibrate_critic(raw_b, cand_label_b)
        else:
            log(f"R1 Triage: Critic A={cal_a['candidateTotal']}/100 (< 85); skipping Critic B and going straight to polish.")
            cal_b = None
    else:
        raw_reviews = await parallel(
            [spec_a, spec_b],
            lambda cs: agent_retry(cs[2], schema=PAIRWISE_REVIEW_SCHEMA, role=cs[0], type_name="research", model=critic_model),
        )
        cal_a = unblind_and_calibrate_critic(raw_reviews[0], cand_label_a)
        cal_b = unblind_and_calibrate_critic(raw_reviews[1], cand_label_b)

    cal_b_eff = cal_b or cal_a
    if cal_b:
        log(
            f"Round {round_num} Blind Pairwise vs DhSXCN0uq96 -> "
            f"Critic A: Candidate={cal_a['candidateTotal']}/100 vs DhSXCN0uq96={cal_a['benchmarkTotal']}/100 "
            f"(min={cal_a['candidateMinDim']}, maxGap={cal_a['maxGapDimension']}:{cal_a['maxGapValue']}) | "
            f"Critic B: Candidate={cal_b['candidateTotal']}/100 vs DhSXCN0uq96={cal_b['benchmarkTotal']}/100 "
            f"(min={cal_b['candidateMinDim']}, maxGap={cal_b['maxGapDimension']}:{cal_b['maxGapValue']})"
        )
        passed = cal_a["passed"] and cal_b["passed"]
    else:
        log(
            f"Round {round_num} Triage vs DhSXCN0uq96 -> "
            f"Critic A: Candidate={cal_a['candidateTotal']}/100 vs DhSXCN0uq96={cal_a['benchmarkTotal']}/100 "
            f"(min={cal_a['candidateMinDim']}) | Critic B: skipped (<85 triage)"
        )
        passed = False

    cur_min_total = min(cal_a["candidateTotal"], cal_b_eff["candidateTotal"])
    if cur_min_total >= best_ckpt["minTotal"]:
        best_ckpt = {
            "minTotal": cur_min_total,
            "tsx": open(comp_path, "r", encoding="utf-8").read(),
            "calA": cal_a,
            "calB": cal_b,
        }
    elif best_ckpt["tsx"] and cur_min_total < best_ckpt["minTotal"] - 1.2:
        log(f"Round {round_num} regressed ({cur_min_total} < best {best_ckpt['minTotal']}); restoring best TSX checkpoint!")
        open(comp_path, "w", encoding="utf-8").write(best_ckpt["tsx"])
        cal_a = best_ckpt["calA"]
        cal_b = best_ckpt["calB"]
        cal_b_eff = cal_b or cal_a

    storyboards_dir = os.path.join(REELS_ROOT, "out", product, "storyboards")
    os.makedirs(storyboards_dir, exist_ok=True)
    report_path = os.path.join(storyboards_dir, f"{slug}-rubric-report.json")

    if passed or round_num == 4:
        # Final crisp 1080x1920 crf=18 master render + -14 LUFS master + 0.5s QA!
        phase("5. Final 1080x1920 crf=18 Master Render, -14 LUFS Master & 0.5s QA")
        ok_fin, fin_res = await asyncio.to_thread(
            run_deterministic_render_and_qa, product, comp_id, slug, style_id, total_frames, render_cover=False, draft_720p=False
        )
        if not ok_fin:
            raise RuntimeError(f"Final 1080p master render failed on {comp_id}: {fin_res}")
        assembled = fin_res
        # Clean top-level folder hygiene: keep ONLY .mp4 at top level; move Contact Sheet, Cover & frames into storyboards/
        for aux_key in ("contactSheetPath", "coverPngPath"):
            src_aux = assembled[aux_key]
            if os.path.exists(src_aux):
                dst_aux = os.path.join(storyboards_dir, os.path.basename(src_aux))
                shutil.move(src_aux, dst_aux)
                assembled[aux_key] = dst_aux
        if os.path.exists(assembled["framesDir"]):
            dst_frames = os.path.join(storyboards_dir, "frames", comp_id)
            if os.path.exists(dst_frames):
                shutil.rmtree(dst_frames)
            os.makedirs(os.path.dirname(dst_frames), exist_ok=True)
            shutil.move(assembled["framesDir"], dst_frames)
            assembled["framesDir"] = dst_frames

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
        try:
            import sys as _sys
            _scripts_dir = os.path.join(SKILLS_ROOT, "scripts")
            if _scripts_dir not in _sys.path:
                _sys.path.insert(0, _scripts_dir)
            import reel_ledger as _reel_ledger
            _reel_ledger.upsert_build_record(
                ledger_path=os.path.join(REELS_ROOT, "out", "reel-ledger.json"),
                slug=slug,
                product=product,
                comp_id=comp_id,
                script_path=script_path,
                manifest_path=manifest_path,
                tsx_path=comp_path,
                report_path=report_path,
                video_critic_a=cal_a,
                video_critic_b=cal_b,
                rounds=round_num,
                passed=passed,
                mp4_path=assembled.get("mp4Path"),
                cover_png_path=assembled.get("coverPngPath"),
                contact_sheet_path=assembled.get("contactSheetPath"),
            )
        except Exception as _ledger_err:
            log(f"Warning: reel-ledger update skipped: {_ledger_err}")
        print(json.dumps(result_payload, indent=2))
        break

    all_defects = cal_a["candidateDefects"] + (cal_b["candidateDefects"] if cal_b else [])
    needs_voice_fix = (
        not cal_a["brandVerbalExact"]
        or not cal_b_eff["brandVerbalExact"]
        or cal_a["candidateDimensions"]["D1_voiceFlow"] < min_dim_floor
        or cal_b_eff["candidateDimensions"]["D1_voiceFlow"] < min_dim_floor
        or cal_a["candidateDimensions"]["D2_scriptClarity"] < min_dim_floor
        or cal_b_eff["candidateDimensions"]["D2_scriptClarity"] < min_dim_floor
        or any(d.get("target") == "voice" for d in all_defects)
    )

    if needs_voice_fix:
        phase(f"4a.{round_num} Conversational Script & ElevenLabs 1.0x Voice Upgrade")
        await agent_retry(
            f"""Read `{SKILLS_ROOT}/agents/scripter.md`, `{RUBRIC_PATH}`, `{REGISTRY_PATH}`, and `{script_path}`.
Edit ONLY `{script_path}` (NEVER edit `scripts/generate-vo.mjs`!) to resolve every voice/script/brand pronunciation defect below (`<= 16` words per clause, conversational human character, exact spoken domain `"{spoken_domain_phrase}"`, `"voiceSpeed": 1.07`, `"targetBreathGapSec": 0.135`, `"playbackRate": 1.0`):
{json.dumps(all_defects, indent=2)}
Then run `cd {REELS_ROOT} && node scripts/generate-vo.mjs {script_path} --force` and IMMEDIATELY call `finish`!""",
            schema=SCRIPT_VO_SCHEMA,
            role=f"Upgrade Script+VO ({comp_id} R{round_num})",
            recover_manifest_path=manifest_path,
            recover_script_path=script_path,
        )

    phase(f"4b.{round_num} Fluid Kinetic Story-World Upgrade")
    surgical_note = (
        "SURGICAL PATCH MODE (`minScore >= 83`): Do NOT call `write_file` and do NOT rewrite unaffected acts! Use `edit_file` ONLY on the specific lines/frames flagged below, keep strict 60/30/10 palette discipline (NEVER introduce `#10B981` emerald/mint green into minimalistic/blueprint styles!), and preserve existing multi-beat camera zooms and live healing!"
        if best_ckpt["minTotal"] >= 83.0
        else "Keep `comp_path` <= 540 lines, enforce strict 60/30/10 palette discipline (NO `#10B981` green traffic-light SaaS fills in minimalistic/blueprint!), shift camera scale >=1.45x every 1.3s-2.0s, and never clip rounded phone bezels in mid-air."
    )
    await agent_retry(
        f"""Read `{SKILLS_ROOT}/agents/world-director.md`, `{REELS_ROOT}/COMPONENT_CATALOG.md`, `{manifest_path}`, and `{comp_path}` ONLY (NEVER read `src/shared/*.tsx`, `Root.tsx`, or `package.json`!).
{surgical_note}
Close EVERY gap vs `DhSXCN0uq96.mp4` flagged by Critic A and Critic B:
Critic A summary & gaps: {cal_a['summary']} | gaps={json.dumps(cal_a['dimensionGapsVsDhSXCN0uq96'])}
Critic B summary & gaps: {cal_b_eff['summary']} | gaps={json.dumps(cal_b_eff['dimensionGapsVsDhSXCN0uq96'])}
Defects to fix:
{json.dumps(all_defects, indent=2)}
FAST 3-TURN RULE: Patch `{comp_path}`, run `cd {REELS_ROOT} && npx tsc --noEmit` ONCE (NEVER run `npx remotion render`!), and IMMEDIATELY call `finish({{"compId": "{comp_id}", "filePath": "{comp_path}"}})`!""",
        schema=WORLD_BUILD_SCHEMA,
        role=f"Upgrade World ({comp_id} R{round_num})",
        recover_tsx_path=comp_path,
        recover_comp_id=comp_id,
    )
