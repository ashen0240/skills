#!/usr/bin/env python3
"""
reel_ledger.py — Canonical Reel DNA Ledger (`reels-factory/out/reel-ledger.json`).

Single source of truth joining every built Reel's creative DNA, production/critic scores,
publishing metadata (Instagram / YouTube Shorts / TikTok / manual native posts),
age-matched performance cohort snapshots (`T+24h`, `T+72h`, `T+7d`, `T+30d`, `latest`),
audience comments, and downstream site-conversion signals.

CLI Usage:
  python3 reel_ledger.py record-build --slug <slug> --product <product> --comp-id <CompId> \
      --script <script.json> [--manifest <manifest.json>] [--tsx <Comp.tsx>] [--report <rubric-report.json>]
  python3 reel_ledger.py record-publish --slug <slug> --platform instagram --media-id <id> \
      [--mode TRIAL_REEL] [--caption "..."] [--permalink "..."] [--account-id "..."]
  python3 reel_ledger.py backfill [--products-dir <path>]
  python3 reel_ledger.py summary [--ledger <path>]
  python3 reel_ledger.py --self-test
"""

import argparse
import datetime as dt
import hashlib
import json
import os
import re
import statistics
import sys
import tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
SKILLS_REPO = HERE.parent.parent.parent
DEFAULT_REELS_ROOT = SKILLS_REPO / "reels-factory"
DEFAULT_LEDGER_PATH = DEFAULT_REELS_ROOT / "out" / "reel-ledger.json"

SCOUT_SCRIPTS = SKILLS_REPO / "skills" / "ig-reels-scout" / "scripts"
if str(SCOUT_SCRIPTS) not in sys.path:
    sys.path.insert(0, str(SCOUT_SCRIPTS))

try:
    import hookscore as _hookscore  # noqa: E402
except Exception:
    _hookscore = None


LEDGER_SCHEMA_VERSION = "1.0"

COHORT_WINDOWS = [
    ("T+24h", 18.0, 48.0),
    ("T+72h", 48.0, 120.0),
    ("T+7d", 120.0, 264.0),
    ("T+30d", 264.0, 960.0),
]

COMMENT_KEYWORD_CTA_RE = re.compile(
    r"\bcomment\s+[\"']?[a-z0-9_-]{2,20}[\"']?\b", re.IGNORECASE
)
DOMAIN_RE = re.compile(
    r"\b[a-z0-9][a-z0-9-]{1,30}\.(?:com|io|ai|dev|app|co|so|tools)\b", re.IGNORECASE
)
IMPORT_SHARED_RE = re.compile(
    r"import\s+\{([^}]+)\}\s+from\s+['\"][^'\"]*shared/[^'\"]+['\"]", re.MULTILINE
)


def utc_now_iso() -> str:
    return dt.datetime.now(dt.timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")


def parse_iso(ts: str):
    if not ts:
        return None
    try:
        cleaned = ts.strip()
        if cleaned.endswith("Z"):
            cleaned = cleaned[:-1] + "+00:00"
        parsed = dt.datetime.fromisoformat(cleaned)
        if parsed.tzinfo is None:
            parsed = parsed.replace(tzinfo=dt.timezone.utc)
        return parsed.astimezone(dt.timezone.utc)
    except Exception:
        return None


def infer_hook_formula(opening_line: str) -> str:
    low = (opening_line or "").strip().lower()
    if not low:
        return "Unknown"
    if re.match(r"^(?:don'?t|never|stop)\b", low):
        return "Don't X Until Y / Warning"
    if re.search(r"\b(?:everyone|nobody|most people|99%|almost half|half the)\b", low):
        return "Everyone / Hidden Truth"
    if re.search(r"\b(?:cost|costs|losing|lost|wasting|wasted|\$\d+|money|hours?|seconds?)\b", low):
        return "Loss in Time or Money"
    if re.search(r"\b(?:why|how|secret|reason|lie|broken|hidden|silently|ruin|ruining|killing|crop|cut|cover)\b", low):
        return "Pain / Hidden Flaw"
    if re.search(r"\b(?:if you|when you|your )\b", low):
        return "Pain + Identity"
    if "?" in low:
        return "Curiosity Question"
    return "Direct Visual Experiment"


def duration_bucket(duration_sec) -> str:
    if duration_sec is None or duration_sec <= 0:
        return "unknown"
    d = float(duration_sec)
    if d < 18.0:
        return "<18s"
    if d <= 25.0:
        return "18-25s"
    if d <= 35.0:
        return "26-35s"
    return ">35s"


def extract_components_from_tsx(tsx_path) -> tuple:
    if not tsx_path or not os.path.exists(tsx_path):
        return [], 0
    try:
        text = Path(tsx_path).read_text(encoding="utf-8", errors="ignore")
    except Exception:
        return [], 0
    comps = []
    seen = set()
    for m in IMPORT_SHARED_RE.finditer(text):
        for raw in m.group(1).split(","):
            name = raw.strip().split(" as ")[0].strip()
            if name and name[0].isupper() and name not in seen:
                seen.add(name)
                comps.append(name)
    return comps, len(text.splitlines())


def compute_hook_score(opening_line: str):
    if not opening_line or _hookscore is None:
        return None
    try:
        if hasattr(_hookscore, "score_hook"):
            res = _hookscore.score_hook(opening_line)
            if isinstance(res, dict):
                return res.get("score") or res.get("total")
            if isinstance(res, (int, float)):
                return float(res)
    except Exception:
        return None
    return None


def load_ledger(ledger_path=None) -> dict:
    p = Path(ledger_path) if ledger_path else DEFAULT_LEDGER_PATH
    if p.exists():
        try:
            data = json.loads(p.read_text(encoding="utf-8"))
            if isinstance(data, dict) and isinstance(data.get("reels"), dict):
                data.setdefault("schemaVersion", LEDGER_SCHEMA_VERSION)
                return data
        except Exception:
            pass
    return {
        "schemaVersion": LEDGER_SCHEMA_VERSION,
        "updatedAt": utc_now_iso(),
        "reels": {},
    }


def save_ledger(ledger: dict, ledger_path=None) -> Path:
    p = Path(ledger_path) if ledger_path else DEFAULT_LEDGER_PATH
    p.parent.mkdir(parents=True, exist_ok=True)
    ledger["schemaVersion"] = LEDGER_SCHEMA_VERSION
    ledger["updatedAt"] = utc_now_iso()
    tmp = p.with_suffix(".json.tmp")
    tmp.write_text(json.dumps(ledger, indent=2), encoding="utf-8")
    os.replace(tmp, p)
    return p


def _avg(vals):
    clean = [float(v) for v in vals if v is not None]
    return round(sum(clean) / len(clean), 2) if clean else None


def extract_build_dna(
    *,
    slug: str,
    product: str = "",
    comp_id: str = "",
    script_path=None,
    manifest_path=None,
    tsx_path=None,
    report_path=None,
    script_critic_a=None,
    script_critic_b=None,
    video_critic_a=None,
    video_critic_b=None,
    rounds=None,
    passed=None,
    mp4_path=None,
    cover_png_path=None,
    contact_sheet_path=None,
    extra=None,
) -> dict:
    script = {}
    if script_path and os.path.exists(script_path):
        script = json.loads(Path(script_path).read_text(encoding="utf-8"))

    manifest = {}
    if manifest_path and os.path.exists(manifest_path):
        manifest = json.loads(Path(manifest_path).read_text(encoding="utf-8"))

    report = {}
    if report_path and os.path.exists(report_path):
        report = json.loads(Path(report_path).read_text(encoding="utf-8"))

    clips = script.get("clips") or manifest.get("clips") or []
    clip_texts = [(c.get("text") or "").strip() for c in clips if (c.get("text") or "").strip()]
    opening_line = clip_texts[0] if clip_texts else ""
    closing_line = clip_texts[-1] if clip_texts else ""
    full_transcript = " ".join(clip_texts)

    opening_words = len(re.findall(r"[A-Za-z0-9'’-]+", opening_line))
    total_words = len(re.findall(r"[A-Za-z0-9'’-]+", full_transcript))
    clip_count = len(clip_texts)
    avg_words_per_clip = round(total_words / clip_count, 1) if clip_count else 0.0
    has_mid_question = any("?" in t for t in clip_texts[1:-1]) if len(clip_texts) > 2 else False
    has_hook_question = "?" in opening_line

    fps = float(manifest.get("fps") or script.get("fps") or 30)
    total_frames = manifest.get("totalFrames")
    duration_sec = round(float(total_frames) / fps, 2) if total_frames else None
    hook_duration_sec = None
    manifest_clips = manifest.get("clips") or []
    if manifest_clips and manifest_clips[0].get("rawDurationSec"):
        hook_duration_sec = round(float(manifest_clips[0]["rawDurationSec"]), 2)
    wpm = round((total_words / (duration_sec / 60.0)), 1) if (duration_sec and duration_sec > 0 and total_words) else None

    components_used, tsx_lines = extract_components_from_tsx(tsx_path)

    # Video critics (direct args take precedence, else fallback to rubric report)
    v_ca = video_critic_a or report.get("criticA") or {}
    v_cb = video_critic_b or report.get("criticB") or {}
    s_ca = script_critic_a or {}
    s_cb = script_critic_b or {}

    v_scores = [v_ca.get("candidateTotal"), v_cb.get("candidateTotal")]
    s_scores = [s_ca.get("totalScore"), s_cb.get("totalScore")]
    bench_scores = [v_ca.get("benchmarkTotal"), v_cb.get("benchmarkTotal")]

    # Per-dimension averages across Critic A & Critic B (D1..D10)
    dim_avgs = {}
    dims_a = v_ca.get("candidateDimensions") or {}
    dims_b = v_cb.get("candidateDimensions") or {}
    for dk in sorted(set(dims_a.keys()) | set(dims_b.keys())):
        dim_avgs[dk] = _avg([dims_a.get(dk), dims_b.get(dk)])

    assembled = report.get("assembled") or {}
    resolved_product = product or script.get("product") or manifest.get("product") or ""
    canonical_brand = script.get("canonicalBrand") or report.get("canonicalBrand") or ""
    canonical_domain = script.get("canonicalDomain") or report.get("canonicalDomain") or ""
    style_id = script.get("styleId") or manifest.get("styleId") or "minimalistic"
    sell_tier = script.get("sellIntensity") or "UNKNOWN"
    story_archetype = script.get("storyArchetype") or "UNKNOWN"
    format_source_id = script.get("formatSourceId") or ""
    hook_formula = script.get("hookFormula") or infer_hook_formula(opening_line)
    voice = manifest.get("voice") or script.get("voice") or ""
    voice_id = manifest.get("voiceId") or ""
    tts_model = manifest.get("modelId") or script.get("modelId") or ""
    music_bed = manifest.get("musicBed") or script.get("musicBed") or "none"

    record = {
        "reelId": f"{resolved_product}:{slug}" if resolved_product else slug,
        "slug": slug,
        "product": resolved_product,
        "compId": comp_id,
        "canonicalBrand": canonical_brand,
        "canonicalDomain": canonical_domain,
        "dna": {
            "styleId": style_id,
            "sellTier": sell_tier,
            "storyArchetype": story_archetype,
            "formatSourceId": format_source_id,
            "hookFormula": hook_formula,
            "hookScore": compute_hook_score(opening_line),
            "openingLine": opening_line,
            "closingLine": closing_line,
            "openingWordCount": opening_words,
            "totalWordCount": total_words,
            "clipCount": clip_count,
            "avgWordsPerClip": avg_words_per_clip,
            "hasHookQuestion": has_hook_question,
            "hasMidReelQuestion": has_mid_question,
            "voice": voice,
            "voiceId": voice_id,
            "ttsModel": tts_model,
            "musicBed": music_bed,
            "durationSec": duration_sec,
            "durationBucket": duration_bucket(duration_sec),
            "hookDurationSec": hook_duration_sec,
            "wpm": wpm,
            "asrVerified": bool(manifest.get("asrVerified", False)),
            "componentsUsed": components_used,
            "tsxLineCount": tsx_lines,
            "storyboardBeatsCount": len(script.get("storyboardBeats") or []),
            "transcriptHash": hashlib.sha256(full_transcript.encode("utf-8")).hexdigest()[:12] if full_transcript else "",
        },
        "quality": {
            "passed": passed if passed is not None else (report.get("status") == "PASSED" if report else None),
            "rounds": rounds if rounds is not None else report.get("rounds"),
            "scriptCriticA": s_ca.get("totalScore"),
            "scriptCriticB": s_cb.get("totalScore"),
            "scriptCriticAvg": _avg(s_scores),
            "videoCriticA": v_ca.get("candidateTotal"),
            "videoCriticB": v_cb.get("candidateTotal"),
            "videoCriticAvg": _avg(v_scores),
            "benchmarkAnchorAvg": _avg(bench_scores),
            "videoDeltaVsBenchmark": (
                round(_avg(v_scores) - _avg(bench_scores), 2)
                if (_avg(v_scores) is not None and _avg(bench_scores) is not None)
                else None
            ),
            "videoDimensionsAvg": dim_avgs,
        },
        "artifacts": {
            "scriptPath": str(script_path) if script_path else "",
            "manifestPath": str(manifest_path) if manifest_path else "",
            "tsxPath": str(tsx_path) if tsx_path else "",
            "reportPath": str(report_path) if report_path else "",
            "mp4Path": str(mp4_path or assembled.get("mp4Path") or ""),
            "coverPngPath": str(cover_png_path or assembled.get("coverPngPath") or ""),
            "contactSheetPath": str(contact_sheet_path or assembled.get("contactSheetPath") or ""),
        },
        "builtAt": utc_now_iso(),
    }
    if extra and isinstance(extra, dict):
        record["extra"] = extra
    return record


def upsert_build_record(ledger_path=None, **kwargs) -> dict:
    ledger = load_ledger(ledger_path)
    new_rec = extract_build_dna(**kwargs)
    key = new_rec["reelId"]
    existing = ledger["reels"].get(key) or {}
    # Preserve existing publish records, snapshots, and conversion stats across rebuilds
    new_rec["posts"] = existing.get("posts") or {}
    new_rec["snapshots"] = existing.get("snapshots") or {}
    new_rec["conversions"] = existing.get("conversions") or {}
    ledger["reels"][key] = new_rec
    save_ledger(ledger, ledger_path)
    return new_rec


def record_publish(
    *,
    slug: str,
    platform: str = "instagram",
    media_id: str,
    product: str = "",
    account_id: str = "",
    container_id: str = "",
    mode: str = "STANDARD_REEL",
    graduation_strategy: str = "",
    caption: str = "",
    permalink: str = "",
    has_custom_cover: bool = False,
    scheduled_for: str = "",
    published_at: str = "",
    tracking_ref: str = "",
    ledger_path=None,
) -> dict:
    ledger = load_ledger(ledger_path)
    pub_iso = published_at or utc_now_iso()
    pub_dt = parse_iso(pub_iso)

    # Locate matching reel entry by exact reelId or slug
    target_key = None
    if product and f"{product}:{slug}" in ledger["reels"]:
        target_key = f"{product}:{slug}"
    else:
        for k, v in ledger["reels"].items():
            if v.get("slug") == slug or k == slug:
                target_key = k
                break

    if not target_key:
        target_key = f"{product}:{slug}" if product else slug
        ledger["reels"][target_key] = {
            "reelId": target_key,
            "slug": slug,
            "product": product,
            "compId": "",
            "canonicalBrand": "",
            "canonicalDomain": "",
            "dna": {},
            "quality": {},
            "artifacts": {},
            "posts": {},
            "snapshots": {},
            "conversions": {},
            "builtAt": "",
        }

    entry = ledger["reels"][target_key]
    entry.setdefault("posts", {})
    post_meta = {
        "platform": platform,
        "accountId": account_id,
        "mediaId": str(media_id),
        "containerId": str(container_id) if container_id else "",
        "permalink": permalink,
        "mode": mode,
        "graduationStrategy": graduation_strategy,
        "caption": caption,
        "captionLength": len(caption or ""),
        "captionHeadline": (caption or "").strip().splitlines()[0][:120] if (caption or "").strip() else "",
        "hasCommentKeywordCta": bool(COMMENT_KEYWORD_CTA_RE.search(caption or "")),
        "hasDomainInCaption": bool(DOMAIN_RE.search(caption or "")),
        "hasCustomCover": bool(has_custom_cover),
        "scheduledFor": scheduled_for,
        "publishedAt": pub_iso,
        "publishedHourUtc": pub_dt.hour if pub_dt else None,
        "publishedDayOfWeek": pub_dt.strftime("%a") if pub_dt else "",
        "trackingRef": tracking_ref or f"{platform[:2]}-{slug}",
    }
    entry["posts"][platform] = post_meta
    save_ledger(ledger, ledger_path)
    return entry


def find_ledger_entry_for_post(ledger: dict, platform: str, media_id: str = "", caption: str = "", permalink: str = ""):
    reels = ledger.get("reels") or {}
    # 1. Exact mediaId match
    if media_id:
        for key, rec in reels.items():
            post = (rec.get("posts") or {}).get(platform) or {}
            if str(post.get("mediaId", "")) == str(media_id):
                return key, rec
    # 2. Exact permalink match
    if permalink:
        for key, rec in reels.items():
            post = (rec.get("posts") or {}).get(platform) or {}
            if post.get("permalink") and post["permalink"].rstrip("/") == permalink.rstrip("/"):
                return key, rec
    # 3. Caption headline match fallback
    cap_head = (caption or "").strip().splitlines()[0][:100].lower() if (caption or "").strip() else ""
    if cap_head and len(cap_head) >= 18:
        for key, rec in reels.items():
            post = (rec.get("posts") or {}).get(platform) or {}
            if (post.get("captionHeadline") or "").strip().lower()[:100] == cap_head:
                return key, rec
    return None, None


def classify_cohort_window(age_hours):
    if age_hours is None:
        return None
    for label, lo, hi in COHORT_WINDOWS:
        if lo <= age_hours < hi:
            return label
    return None


def record_performance_snapshot(
    ledger: dict,
    reel_key: str,
    platform: str,
    metrics: dict,
    published_at: str = "",
    captured_at: str = "",
) -> dict:
    rec = ledger["reels"][reel_key]
    rec.setdefault("snapshots", {})
    rec["snapshots"].setdefault(platform, {})

    cap_iso = captured_at or utc_now_iso()
    cap_dt = parse_iso(cap_iso)
    pub_iso = published_at or ((rec.get("posts") or {}).get(platform) or {}).get("publishedAt") or ""
    pub_dt = parse_iso(pub_iso)
    age_hours = round((cap_dt - pub_dt).total_seconds() / 3600.0, 2) if (cap_dt and pub_dt) else None

    snap = {
        "capturedAt": cap_iso,
        "ageHours": age_hours,
        **metrics,
    }
    rec["snapshots"][platform]["latest"] = snap
    window = classify_cohort_window(age_hours)
    if window and window not in rec["snapshots"][platform]:
        # Freeze first capture inside each canonical cohort window for apples-to-apples age comparisons
        rec["snapshots"][platform][window] = snap
    return snap


def compute_dna_breakdowns(ranked_reels: list) -> dict:
    """
    Slices ranked Reels across every creative & publishing dimension so we know
    EXACTLY which styles, sell tiers, archetypes, hooks, voices, durations, and hours win.
    """
    dims = [
        ("byStyle", "styleId"),
        ("bySellTier", "sellTier"),
        ("byStoryArchetype", "storyArchetype"),
        ("byHookFormula", "hookFormula"),
        ("byVoice", "voice"),
        ("byDurationBucket", "durationBucket"),
        ("byPublishMode", "publishMode"),
        ("byPostingHourUtc", "publishedHourUtc"),
    ]
    out = {}
    for out_key, field in dims:
        buckets = {}
        for r in ranked_reels:
            val = r.get(field)
            if val is None or val == "" or val == "UNKNOWN":
                continue
            b = buckets.setdefault(str(val), [])
            b.append(r)
        summary = []
        for label, items in buckets.items():
            watch_vals = [x["avgWatchPct"] for x in items if x.get("avgWatchPct") is not None]
            summary.append({
                "value": label,
                "count": len(items),
                "winners": sum(1 for x in items if x.get("tier") == "WINNER"),
                "dropoffs": sum(1 for x in items if x.get("tier") == "SKIPPED_EARLY"),
                "avgCompositeScore": round(statistics.mean(x["compositeScore"] for x in items), 1),
                "medianViews": int(statistics.median(x["views"] for x in items)),
                "avgWatchPct": round(statistics.mean(watch_vals), 1) if watch_vals else None,
                "avgSharesPer1k": round(statistics.mean(x.get("sharesPer1k", 0.0) for x in items), 2),
                "avgSavesPer1k": round(statistics.mean(x.get("savesPer1k", 0.0) for x in items), 2),
                "avgCommentsPer1k": round(statistics.mean(x.get("commentsPer1k", 0.0) for x in items), 2),
            })
        summary.sort(key=lambda x: (x["avgCompositeScore"], x["medianViews"]), reverse=True)
        out[out_key] = summary

    # Critic calibration: compare internal critic scores on WINNER vs SKIPPED_EARLY
    win_critic = [r["videoCriticAvg"] for r in ranked_reels if r.get("tier") == "WINNER" and r.get("videoCriticAvg") is not None]
    drop_critic = [r["videoCriticAvg"] for r in ranked_reels if r.get("tier") == "SKIPPED_EARLY" and r.get("videoCriticAvg") is not None]
    out["criticCalibration"] = {
        "trackedWithCriticScores": sum(1 for r in ranked_reels if r.get("videoCriticAvg") is not None),
        "winnerAvgVideoCritic": round(statistics.mean(win_critic), 2) if win_critic else None,
        "dropoffAvgVideoCritic": round(statistics.mean(drop_critic), 2) if drop_critic else None,
    }
    return out


def backfill_from_workspace(products_dir=None, ledger_path=None) -> list:
    p_dir = Path(products_dir) if products_dir else (DEFAULT_REELS_ROOT / "src" / "products")
    indexed = []
    if not p_dir.exists():
        return indexed

    for script_file in sorted(p_dir.glob("*/*-script.json")):
        product = script_file.parent.name
        slug = script_file.name.replace("-script.json", "")
        manifest_file = script_file.parent / f"{slug}-audio-manifest.json"
        # Match TSX file if present (by slug token or manifest reference)
        tsx_file = None
        for cand in sorted(script_file.parent.glob("*.tsx")):
            txt = cand.read_text(encoding="utf-8", errors="ignore")
            if manifest_file.name in txt or slug in txt:
                tsx_file = cand
                break
        comp_id = tsx_file.stem if tsx_file else ""
        report_file = DEFAULT_REELS_ROOT / "out" / product / "storyboards" / f"{slug}-rubric-report.json"
        mp4_file = DEFAULT_REELS_ROOT / "out" / product / f"{slug}.mp4"
        rec = upsert_build_record(
            ledger_path=ledger_path,
            slug=slug,
            product=product,
            comp_id=comp_id,
            script_path=str(script_file),
            manifest_path=str(manifest_file) if manifest_file.exists() else None,
            tsx_path=str(tsx_file) if tsx_file else None,
            report_path=str(report_file) if report_file.exists() else None,
            mp4_path=str(mp4_file) if mp4_file.exists() else None,
        )
        indexed.append(rec["reelId"])
    return indexed


def run_self_test():
    with tempfile.TemporaryDirectory() as td:
        tmp_ledger = Path(td) / "reel-ledger.json"
        sample_script = Path(td) / "demo-script.json"
        sample_manifest = Path(td) / "demo-manifest.json"
        sample_tsx = Path(td) / "DemoComp.tsx"

        sample_script.write_text(json.dumps({
            "product": "safezonecrop-rf",
            "canonicalBrand": "SafeZoneCrop",
            "canonicalDomain": "safezonecrop.com",
            "styleId": "blueprint",
            "sellIntensity": "MEDIUM_SELL",
            "storyArchetype": "MECHANISM_CURIOSITY",
            "formatSourceId": "w52-demo",
            "modelId": "eleven_v3",
            "voice": "eric",
            "clips": [
                {"id": "c1", "text": "Almost half the screen you're watching is a lie."},
                {"id": "c2", "text": "Think the top is safe?"},
                {"id": "c3", "text": "Check safe zone crop dot com."},
            ],
        }), encoding="utf-8")
        sample_manifest.write_text(json.dumps({
            "product": "safezonecrop-rf",
            "styleId": "blueprint",
            "voice": "eric",
            "fps": 30,
            "totalFrames": 600,
            "asrVerified": True,
            "clips": [{"id": "c1", "rawDurationSec": 2.4}],
        }), encoding="utf-8")
        sample_tsx.write_text(
            "import { EditorialCaptions, BlueprintGridStage } from '../../shared/components';\nexport const DemoComp = () => null;\n",
            encoding="utf-8",
        )

        rec = upsert_build_record(
            ledger_path=tmp_ledger,
            slug="demo-reel",
            product="safezonecrop-rf",
            comp_id="DemoComp",
            script_path=str(sample_script),
            manifest_path=str(sample_manifest),
            tsx_path=str(sample_tsx),
            video_critic_a={"candidateTotal": 92.5, "benchmarkTotal": 93.0, "candidateDimensions": {"D1_voiceFlow": 9.2}},
            video_critic_b={"candidateTotal": 91.5, "benchmarkTotal": 92.0, "candidateDimensions": {"D1_voiceFlow": 9.0}},
            passed=True,
            rounds=1,
        )
        assert rec["dna"]["styleId"] == "blueprint"
        assert rec["dna"]["sellTier"] == "MEDIUM_SELL"
        assert rec["dna"]["durationSec"] == 20.0
        assert rec["dna"]["durationBucket"] == "18-25s"
        assert rec["dna"]["hasMidReelQuestion"] is True
        assert "BlueprintGridStage" in rec["dna"]["componentsUsed"]
        assert rec["quality"]["videoCriticAvg"] == 92.0

        pub = record_publish(
            slug="demo-reel",
            product="safezonecrop-rf",
            platform="instagram",
            media_id="180000000001",
            mode="TRIAL_REEL",
            caption="Almost half your screen is hidden. Comment CROP for safezonecrop.com",
            published_at="2026-12-25T17:00:00Z",
            ledger_path=tmp_ledger,
        )
        assert pub["posts"]["instagram"]["mediaId"] == "180000000001"
        assert pub["posts"]["instagram"]["hasCommentKeywordCta"] is True
        assert pub["posts"]["instagram"]["hasDomainInCaption"] is True

        loaded = load_ledger(tmp_ledger)
        key, matched = find_ledger_entry_for_post(loaded, "instagram", media_id="180000000001")
        assert key == "safezonecrop-rf:demo-reel" and matched is not None

        snap = record_performance_snapshot(
            loaded,
            key,
            "instagram",
            {"views": 42000, "avgWatchPct": 68.5, "sharesPer1k": 11.2},
            captured_at="2026-12-28T17:00:00Z",
        )
        assert snap["ageHours"] == 72.0
        assert "T+72h" in loaded["reels"][key]["snapshots"]["instagram"]
        assert "latest" in loaded["reels"][key]["snapshots"]["instagram"]

        bd = compute_dna_breakdowns([{
            "styleId": "blueprint",
            "sellTier": "MEDIUM_SELL",
            "storyArchetype": "MECHANISM_CURIOSITY",
            "hookFormula": "Everyone / Hidden Truth",
            "voice": "eric",
            "durationBucket": "18-25s",
            "publishMode": "TRIAL_REEL",
            "publishedHourUtc": 17,
            "views": 42000,
            "avgWatchPct": 68.5,
            "sharesPer1k": 11.2,
            "savesPer1k": 8.0,
            "commentsPer1k": 3.4,
            "compositeScore": 84.0,
            "tier": "WINNER",
            "videoCriticAvg": 92.0,
        }])
        assert bd["byStyle"][0]["value"] == "blueprint"
        assert bd["criticCalibration"]["winnerAvgVideoCritic"] == 92.0
        print("SELF-TEST PASSED: reel_ledger.py DNA extraction, publish stamping, cohort snapshots & breakdowns verified.")


def main():
    parser = argparse.ArgumentParser(description="Canonical Reel DNA Ledger CLI")
    sub = parser.add_subparsers(dest="cmd")

    parser.add_argument("--self-test", action="store_true")
    parser.add_argument("--ledger", default=str(DEFAULT_LEDGER_PATH))

    p_build = sub.add_parser("record-build")
    p_build.add_argument("--slug", required=True)
    p_build.add_argument("--product", default="")
    p_build.add_argument("--comp-id", default="")
    p_build.add_argument("--script", default="")
    p_build.add_argument("--manifest", default="")
    p_build.add_argument("--tsx", default="")
    p_build.add_argument("--report", default="")
    p_build.add_argument("--mp4", default="")
    p_build.add_argument("--cover", default="")
    p_build.add_argument("--contact-sheet", default="")

    p_pub = sub.add_parser("record-publish")
    p_pub.add_argument("--slug", required=True)
    p_pub.add_argument("--product", default="")
    p_pub.add_argument("--platform", default="instagram")
    p_pub.add_argument("--media-id", required=True)
    p_pub.add_argument("--account-id", default="")
    p_pub.add_argument("--container-id", default="")
    p_pub.add_argument("--mode", default="STANDARD_REEL")
    p_pub.add_argument("--graduation", default="")
    p_pub.add_argument("--caption", default="")
    p_pub.add_argument("--permalink", default="")
    p_pub.add_argument("--has-custom-cover", action="store_true")
    p_pub.add_argument("--scheduled-for", default="")
    p_pub.add_argument("--published-at", default="")
    p_pub.add_argument("--tracking-ref", default="")

    p_bf = sub.add_parser("backfill")
    p_bf.add_argument("--products-dir", default=str(DEFAULT_REELS_ROOT / "src" / "products"))

    sub.add_parser("summary")

    args = parser.parse_args()
    if args.self_test:
        run_self_test()
        return

    if args.cmd == "record-build":
        rec = upsert_build_record(
            ledger_path=args.ledger,
            slug=args.slug,
            product=args.product,
            comp_id=args.comp_id,
            script_path=args.script or None,
            manifest_path=args.manifest or None,
            tsx_path=args.tsx or None,
            report_path=args.report or None,
            mp4_path=args.mp4 or None,
            cover_png_path=args.cover or None,
            contact_sheet_path=args.contact_sheet or None,
        )
        print(json.dumps(rec, indent=2))
    elif args.cmd == "record-publish":
        rec = record_publish(
            slug=args.slug,
            product=args.product,
            platform=args.platform,
            media_id=args.media_id,
            account_id=args.account_id,
            container_id=args.container_id,
            mode=args.mode,
            graduation_strategy=args.graduation,
            caption=args.caption,
            permalink=args.permalink,
            has_custom_cover=args.has_custom_cover,
            scheduled_for=args.scheduled_for,
            published_at=args.published_at,
            tracking_ref=args.tracking_ref,
            ledger_path=args.ledger,
        )
        print(json.dumps(rec, indent=2))
    elif args.cmd == "backfill":
        indexed = backfill_from_workspace(products_dir=args.products_dir, ledger_path=args.ledger)
        print(json.dumps({"backfilledCount": len(indexed), "reelIds": indexed, "ledgerPath": args.ledger}, indent=2))
    elif args.cmd == "summary":
        ledger = load_ledger(args.ledger)
        reels = list(ledger.get("reels", {}).values())
        print(json.dumps({
            "ledgerPath": args.ledger,
            "totalReels": len(reels),
            "publishedReels": sum(1 for r in reels if r.get("posts")),
            "withSnapshots": sum(1 for r in reels if r.get("snapshots")),
            "products": sorted({r.get("product", "") for r in reels if r.get("product")}),
        }, indent=2))
    else:
        parser.print_help()


if __name__ == "__main__":
    main()
