#!/usr/bin/env python3
"""
reel_ledger.py — Canonical Reel DNA Ledger v2.0 (`reels-factory/out/reel-ledger.json`)
& Unified Explore+Exploit Learning Loop (`active-benchmarks.json` <-> `reel-ledger.json` <-> `next-batch-recommendations.json`).

Single source of truth joining:
  1. Creative DNA & Scraper Lineage (`formatSourceId`, `formatOrigin`, `formatSourceAccount`, `narrativeSkeleton`)
  2. Visual & Audio Pacing Telemetry (`firstVisualMutationFrame`, `avgSceneChangeSec`, `maxStaticHoldSec`, `measuredLufs`, `hasContrastFlip`, `hasSfx`)
  3. Internal Production & Critic Scores (`scriptCriticA/B`, `videoCriticA/B`, `D1..D10`, `videoDeltaVsBenchmark`)
  4. Publishing Packaging & Confounders (`mediaId`, `mode`, `caption`, `hashtags`, `commentCtaKeyword`, `coverHeadlineText`, `nativeAudioUsed`, `accountFollowersAtPublish`, `accountAgeDays`, `isWarmedAccount`, `postingGapHours`)
  5. Age-Matched Performance Cohort Snapshots (`T+24h`, `T+72h`, `T+7d`, `T+30d`, `latest`) with retention/loopability (`replaysPerReach`, `nonFollowerReachPct`, `trialGraduated`, `skipRate3s`, `followsFromReel`, `profileVisits`) and comment intent (`commentCtaMatches`, `questionCommentsCount`, `topQuestions`)
  6. Downstream Business Conversions (`siteVisits`, `uniqueVisitors`, `toolUses`, `signups`, `visitRatePer1kViews`, `signupRatePer1kViews`)

CLI Usage:
  python3 reel_ledger.py record-build --slug <slug> --product <product> --comp-id <CompId> ...
  python3 reel_ledger.py record-publish --slug <slug> --platform instagram --media-id <id> ...
  python3 reel_ledger.py record-conversions --slug <slug> [--product <p>] --site-visits <n> [--unique-visitors <n>] [--tool-uses <n>] [--signups <n>]
  python3 reel_ledger.py sync-loop [--ledger <path>] [--benchmarks <path>] [--out <next-batch-recommendations.json>]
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
DEFAULT_BENCHMARKS_PATH = SKILLS_REPO / "references" / "benchmarks" / "reels" / "active-benchmarks.json"
DEFAULT_RECS_PATH = DEFAULT_REELS_ROOT / "out" / "next-batch-recommendations.json"

SCOUT_SCRIPTS = SKILLS_REPO / "skills" / "ig-reels-scout" / "scripts"
if str(SCOUT_SCRIPTS) not in sys.path:
    sys.path.insert(0, str(SCOUT_SCRIPTS))

try:
    import hookscore as _hookscore  # noqa: E402
except Exception:
    _hookscore = None


LEDGER_SCHEMA_VERSION = "2.0"

COHORT_WINDOWS = [
    ("T+24h", 18.0, 48.0),
    ("T+72h", 48.0, 120.0),
    ("T+7d", 120.0, 264.0),
    ("T+30d", 264.0, 960.0),
]

COMMENT_KEYWORD_CTA_RE = re.compile(
    r"\bcomment\s+[\"']?([a-z0-9_-]{2,20})[\"']?\b", re.IGNORECASE
)
DOMAIN_RE = re.compile(
    r"\b[a-z0-9][a-z0-9-]{1,30}\.(?:com|io|ai|dev|app|co|so|tools)\b", re.IGNORECASE
)
HASHTAG_RE = re.compile(r"#([A-Za-z0-9_]{2,40})")
IMPORT_SHARED_RE = re.compile(
    r"import\s+\{([^}]+)\}\s+from\s+['\"][^'\"]*shared/[^'\"]+['\"]", re.MULTILINE
)
QUESTION_STARTER_RE = re.compile(
    r"^(?:how|what|why|where|when|can|does|is|are|do|which|link|name|app|site|website)\b",
    re.IGNORECASE,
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


def extract_tsx_telemetry(tsx_path) -> dict:
    empty = {
        "componentsUsed": [],
        "tsxLineCount": 0,
        "hasContrastFlip": False,
        "hasSfx": False,
    }
    if not tsx_path or not os.path.exists(tsx_path):
        return empty
    try:
        text = Path(tsx_path).read_text(encoding="utf-8", errors="ignore")
    except Exception:
        return empty
    comps = []
    seen = set()
    for m in IMPORT_SHARED_RE.finditer(text):
        for raw in m.group(1).split(","):
            name = raw.strip().split(" as ")[0].strip()
            if name and name[0].isupper() and name not in seen:
                seen.add(name)
                comps.append(name)
    has_contrast_flip = bool(re.search(r"#0B0D13|contrastFlip|darkSpotlight|SpecSheetFlip", text, re.IGNORECASE))
    has_sfx = bool(re.search(r"sfx/|Audio\s+src=|playSfx|whoosh|pop\.mp3|click\.mp3", text, re.IGNORECASE))
    return {
        "componentsUsed": comps,
        "tsxLineCount": len(text.splitlines()),
        "hasContrastFlip": has_contrast_flip,
        "hasSfx": has_sfx,
    }


def lookup_format_lineage(format_source_id: str, benchmarks_path=None) -> dict:
    """Resolves formatSourceId against active-benchmarks.json (golden, weeklyRotating, selfGolden)."""
    if not format_source_id:
        return {"formatOrigin": "original", "formatSourceAccount": "", "narrativeSkeleton": {}}
    bp = Path(benchmarks_path) if benchmarks_path else DEFAULT_BENCHMARKS_PATH
    if not bp.exists():
        origin = "golden" if format_source_id.startswith("golden-") else ("selfGolden" if format_source_id.startswith("self-") else "weeklyRotating")
        return {"formatOrigin": origin, "formatSourceAccount": "", "narrativeSkeleton": {}}
    try:
        data = json.loads(bp.read_text(encoding="utf-8"))
    except Exception:
        return {"formatOrigin": "original", "formatSourceAccount": "", "narrativeSkeleton": {}}

    for bucket_key, origin_label in (
        ("goldenFormats", "golden"),
        ("weeklyRotatingFormats", "weeklyRotating"),
        ("selfGoldenFormats", "selfGolden"),
    ):
        for fmt in data.get(bucket_key) or []:
            if fmt.get("id") == format_source_id:
                return {
                    "formatOrigin": origin_label,
                    "formatSourceAccount": fmt.get("sourceAccount") or "",
                    "narrativeSkeleton": fmt.get("narrativeSkeleton") or {},
                }
    origin = "golden" if format_source_id.startswith("golden-") else ("selfGolden" if format_source_id.startswith("self-") else "weeklyRotating")
    return {"formatOrigin": origin, "formatSourceAccount": "", "narrativeSkeleton": {}}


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


def analyze_comment_intent(top_comments: list, cta_keyword: str = "") -> dict:
    cta_matches = 0
    questions = []
    kw = (cta_keyword or "").strip().lower()
    kw_re = re.compile(rf"\b{re.escape(kw)}\b", re.IGNORECASE) if kw else None

    for c in top_comments or []:
        txt = (c.get("text") if isinstance(c, dict) else str(c or "")).strip()
        if not txt:
            continue
        if kw_re and kw_re.search(txt):
            cta_matches += 1
        if "?" in txt or QUESTION_STARTER_RE.match(txt):
            if len(questions) < 8:
                questions.append(txt[:160])

    return {
        "commentCtaMatches": cta_matches,
        "questionCommentsCount": len(questions),
        "topQuestions": questions,
    }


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
    benchmarks_path=None,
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
    manifest_clips = manifest.get("clips") or []
    clip_durs = [round(float(c["rawDurationSec"]), 2) for c in manifest_clips if c.get("rawDurationSec")]
    hook_duration_sec = clip_durs[0] if clip_durs else None
    wpm = round((total_words / (duration_sec / 60.0)), 1) if (duration_sec and duration_sec > 0 and total_words) else None

    tsx_tel = extract_tsx_telemetry(tsx_path)

    # Pacing telemetry from audit-reel report (if present) + manifest fallback
    assembled = report.get("assembled") or {}
    audit_metrics = assembled.get("audit") or assembled.get("auditReport") or {}
    first_mut_frame = audit_metrics.get("firstVisualMutationFrame")
    if first_mut_frame is None and manifest_clips:
        first_mut_frame = manifest_clips[0].get("startFrame")
    avg_scene_change_sec = audit_metrics.get("avgSceneChangeSec")
    if avg_scene_change_sec is None and clip_durs:
        avg_scene_change_sec = round(statistics.mean(clip_durs), 2)
    max_static_hold_sec = audit_metrics.get("maxStaticHoldSec")
    measured_lufs = audit_metrics.get("measuredLufs") or assembled.get("measuredLufs")

    # Video & script critics
    v_ca = video_critic_a or report.get("criticA") or {}
    v_cb = video_critic_b or report.get("criticB") or {}
    s_ca = script_critic_a or {}
    s_cb = script_critic_b or {}

    v_scores = [v_ca.get("candidateTotal"), v_cb.get("candidateTotal")]
    s_scores = [s_ca.get("totalScore"), s_cb.get("totalScore")]
    bench_scores = [v_ca.get("benchmarkTotal"), v_cb.get("benchmarkTotal")]

    dim_avgs = {}
    dims_a = v_ca.get("candidateDimensions") or {}
    dims_b = v_cb.get("candidateDimensions") or {}
    for dk in sorted(set(dims_a.keys()) | set(dims_b.keys())):
        dim_avgs[dk] = _avg([dims_a.get(dk), dims_b.get(dk)])

    resolved_product = product or script.get("product") or manifest.get("product") or ""
    canonical_brand = script.get("canonicalBrand") or report.get("canonicalBrand") or ""
    canonical_domain = script.get("canonicalDomain") or report.get("canonicalDomain") or ""
    style_id = script.get("styleId") or manifest.get("styleId") or "minimalistic"
    sell_tier = script.get("sellIntensity") or "UNKNOWN"
    story_archetype = script.get("storyArchetype") or "UNKNOWN"
    format_source_id = script.get("formatSourceId") or ""
    lineage = lookup_format_lineage(format_source_id, benchmarks_path=benchmarks_path)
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
            "formatOrigin": lineage["formatOrigin"],
            "formatSourceAccount": lineage["formatSourceAccount"],
            "narrativeSkeleton": script.get("narrativeSkeleton") or lineage["narrativeSkeleton"],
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
            "componentsUsed": tsx_tel["componentsUsed"],
            "tsxLineCount": tsx_tel["tsxLineCount"],
            "storyboardBeatsCount": len(script.get("storyboardBeats") or []),
            "transcriptHash": hashlib.sha256(full_transcript.encode("utf-8")).hexdigest()[:12] if full_transcript else "",
        },
        "pacing": {
            "firstVisualMutationFrame": first_mut_frame,
            "avgSceneChangeSec": avg_scene_change_sec,
            "maxStaticHoldSec": max_static_hold_sec,
            "measuredLufs": measured_lufs,
            "hasContrastFlip": tsx_tel["hasContrastFlip"],
            "hasSfx": tsx_tel["hasSfx"],
            "clipDurationsSec": clip_durs,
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
    new_rec["posts"] = existing.get("posts") or {}
    new_rec["snapshots"] = existing.get("snapshots") or {}
    new_rec["conversions"] = existing.get("conversions") or {
        "siteVisits": 0,
        "uniqueVisitors": 0,
        "toolUses": 0,
        "signups": 0,
        "visitRatePer1kViews": None,
        "signupRatePer1kViews": None,
        "updatedAt": "",
    }
    ledger["reels"][key] = new_rec
    save_ledger(ledger, ledger_path)
    return new_rec


def _compute_posting_gap_hours(ledger: dict, platform: str, account_id: str, pub_dt, exclude_key: str):
    if not pub_dt:
        return None
    prev_dts = []
    for k, rec in (ledger.get("reels") or {}).items():
        if k == exclude_key:
            continue
        p = (rec.get("posts") or {}).get(platform) or {}
        if account_id and p.get("accountId") and p.get("accountId") != account_id:
            continue
        p_dt = parse_iso(p.get("publishedAt") or "")
        if p_dt and p_dt < pub_dt:
            prev_dts.append(p_dt)
    if not prev_dts:
        return None
    latest_prev = max(prev_dts)
    return round((pub_dt - latest_prev).total_seconds() / 3600.0, 2)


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
    cover_headline_text: str = "",
    native_audio_used: bool = False,
    account_followers: int = None,
    account_age_days: int = None,
    is_warmed_account: bool = None,
    scheduled_for: str = "",
    published_at: str = "",
    tracking_ref: str = "",
    ledger_path=None,
) -> dict:
    ledger = load_ledger(ledger_path)
    pub_iso = published_at or utc_now_iso()
    pub_dt = parse_iso(pub_iso)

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
            "pacing": {},
            "quality": {},
            "artifacts": {},
            "posts": {},
            "snapshots": {},
            "conversions": {
                "siteVisits": 0,
                "uniqueVisitors": 0,
                "toolUses": 0,
                "signups": 0,
                "visitRatePer1kViews": None,
                "signupRatePer1kViews": None,
                "updatedAt": "",
            },
            "builtAt": "",
        }

    entry = ledger["reels"][target_key]
    entry.setdefault("posts", {})

    hashtags = [f"#{h.lower()}" for h in HASHTAG_RE.findall(caption or "")]
    cta_match = COMMENT_KEYWORD_CTA_RE.search(caption or "")
    cta_keyword = cta_match.group(1).upper() if cta_match else ""
    posting_gap_hours = _compute_posting_gap_hours(ledger, platform, account_id, pub_dt, target_key)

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
        "hashtags": hashtags,
        "hashtagCount": len(hashtags),
        "hasCommentKeywordCta": bool(cta_match),
        "commentCtaKeyword": cta_keyword,
        "hasDomainInCaption": bool(DOMAIN_RE.search(caption or "")),
        "hasCustomCover": bool(has_custom_cover),
        "coverHeadlineText": cover_headline_text,
        "nativeAudioUsed": bool(native_audio_used),
        "accountFollowersAtPublish": account_followers,
        "accountAgeDays": account_age_days,
        "isWarmedAccount": is_warmed_account,
        "postingGapHours": posting_gap_hours,
        "scheduledFor": scheduled_for,
        "publishedAt": pub_iso,
        "publishedHourUtc": pub_dt.hour if pub_dt else None,
        "publishedDayOfWeek": pub_dt.strftime("%a") if pub_dt else "",
        "trackingRef": tracking_ref or f"{platform[:2]}-{slug}",
    }
    entry["posts"][platform] = post_meta
    save_ledger(ledger, ledger_path)
    return entry


def record_conversions(
    *,
    slug: str,
    product: str = "",
    site_visits: int = 0,
    unique_visitors: int = 0,
    tool_uses: int = 0,
    signups: int = 0,
    ledger_path=None,
) -> dict:
    ledger = load_ledger(ledger_path)
    target_key = None
    if product and f"{product}:{slug}" in ledger["reels"]:
        target_key = f"{product}:{slug}"
    else:
        for k, v in ledger["reels"].items():
            if v.get("slug") == slug or k == slug:
                target_key = k
                break
    if not target_key:
        raise ValueError(f"Reel not found in ledger for slug={slug!r} product={product!r}")

    entry = ledger["reels"][target_key]
    total_views = 0
    for plat_snaps in (entry.get("snapshots") or {}).values():
        latest = plat_snaps.get("latest") or {}
        total_views += int(latest.get("views", 0) or 0)

    entry["conversions"] = {
        "siteVisits": int(site_visits),
        "uniqueVisitors": int(unique_visitors),
        "toolUses": int(tool_uses),
        "signups": int(signups),
        "visitRatePer1kViews": round((site_visits / total_views) * 1000.0, 2) if total_views > 0 else None,
        "signupRatePer1kViews": round((signups / total_views) * 1000.0, 2) if total_views > 0 else None,
        "updatedAt": utc_now_iso(),
    }
    save_ledger(ledger, ledger_path)
    return entry


def find_ledger_entry_for_post(ledger: dict, platform: str, media_id: str = "", caption: str = "", permalink: str = ""):
    reels = ledger.get("reels") or {}
    if media_id:
        for key, rec in reels.items():
            post = (rec.get("posts") or {}).get(platform) or {}
            if str(post.get("mediaId", "")) == str(media_id):
                return key, rec
    if permalink:
        for key, rec in reels.items():
            post = (rec.get("posts") or {}).get(platform) or {}
            if post.get("permalink") and post["permalink"].rstrip("/") == permalink.rstrip("/"):
                return key, rec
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
    post = (rec.get("posts") or {}).get(platform) or {}
    pub_iso = published_at or post.get("publishedAt") or ""
    pub_dt = parse_iso(pub_iso)
    age_hours = round((cap_dt - pub_dt).total_seconds() / 3600.0, 2) if (cap_dt and pub_dt) else None

    views = int(metrics.get("views", 0) or 0)
    reach = int(metrics.get("reach", 0) or 0)
    replays_per_reach = metrics.get("replaysPerReach")
    if replays_per_reach is None and reach > 0 and views > 0:
        replays_per_reach = round(views / reach, 2)

    comment_intent = analyze_comment_intent(
        metrics.get("topComments") or [],
        cta_keyword=post.get("commentCtaKeyword") or "",
    )

    snap = {
        "capturedAt": cap_iso,
        "ageHours": age_hours,
        "replaysPerReach": replays_per_reach,
        "nonFollowerReachPct": metrics.get("nonFollowerReachPct"),
        "trialGraduated": metrics.get("trialGraduated"),
        "skipRate3s": metrics.get("skipRate3s"),
        "followsFromReel": metrics.get("followsFromReel"),
        "profileVisits": metrics.get("profileVisits"),
        **comment_intent,
        **metrics,
    }
    rec["snapshots"][platform]["latest"] = snap
    window = classify_cohort_window(age_hours)
    if window and window not in rec["snapshots"][platform]:
        rec["snapshots"][platform][window] = snap
    return snap


def compute_dna_breakdowns(ranked_reels: list) -> dict:
    """
    Slices ranked Reels across every creative, pacing, lineage, and publishing dimension so we know
    EXACTLY which styles, sell tiers, archetypes, scraped formats, hooks, voices, durations, and hours win.
    """
    dims = [
        ("byStyle", "styleId"),
        ("bySellTier", "sellTier"),
        ("byStoryArchetype", "storyArchetype"),
        ("byFormatOrigin", "formatOrigin"),
        ("byFormatSourceId", "formatSourceId"),
        ("byHookFormula", "hookFormula"),
        ("byVoice", "voice"),
        ("byDurationBucket", "durationBucket"),
        ("byHasContrastFlip", "hasContrastFlip"),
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
            replay_vals = [x["replaysPerReach"] for x in items if x.get("replaysPerReach") is not None]
            summary.append({
                "value": label,
                "count": len(items),
                "winners": sum(1 for x in items if x.get("tier") == "WINNER"),
                "dropoffs": sum(1 for x in items if x.get("tier") == "SKIPPED_EARLY"),
                "avgCompositeScore": round(statistics.mean(x["compositeScore"] for x in items), 1),
                "medianViews": int(statistics.median(x["views"] for x in items)),
                "avgWatchPct": round(statistics.mean(watch_vals), 1) if watch_vals else None,
                "avgReplaysPerReach": round(statistics.mean(replay_vals), 2) if replay_vals else None,
                "avgSharesPer1k": round(statistics.mean(x.get("sharesPer1k", 0.0) for x in items), 2),
                "avgSavesPer1k": round(statistics.mean(x.get("savesPer1k", 0.0) for x in items), 2),
                "avgCommentsPer1k": round(statistics.mean(x.get("commentsPer1k", 0.0) for x in items), 2),
            })
        summary.sort(key=lambda x: (x["avgCompositeScore"], x["medianViews"]), reverse=True)
        out[out_key] = summary

    win_critic = [r["videoCriticAvg"] for r in ranked_reels if r.get("tier") == "WINNER" and r.get("videoCriticAvg") is not None]
    drop_critic = [r["videoCriticAvg"] for r in ranked_reels if r.get("tier") == "SKIPPED_EARLY" and r.get("videoCriticAvg") is not None]
    out["criticCalibration"] = {
        "trackedWithCriticScores": sum(1 for r in ranked_reels if r.get("videoCriticAvg") is not None),
        "winnerAvgVideoCritic": round(statistics.mean(win_critic), 2) if win_critic else None,
        "dropoffAvgVideoCritic": round(statistics.mean(drop_critic), 2) if drop_critic else None,
    }
    return out


def sync_learning_loop(
    *,
    ledger_path=None,
    benchmarks_path=None,
    recommendations_out_path=None,
    ranked_result: dict = None,
) -> dict:
    """
    Unified Explore + Exploit Sync Engine:
      1. Stamps own-account transfer stats (`PROVEN_ON_OWN` / `UNDERPERFORMING_ON_OWN` / `UNTESTED`)
         onto every `weeklyRotatingFormats[]` entry in `active-benchmarks.json`.
      2. Auto-promotes own-account breakout Reels (`outlierMultiple >= 3.0` and `avgWatchPct >= 65%` or None)
         into `active-benchmarks.json` -> `selfGoldenFormats[]`.
      3. Builds a 70/30 Exploit+Explore `batchBlueprint` + ready-to-inject `scripterMemoryBlock`
         combining own-account winners/flops/questions AND fresh scraped formats, writing
         `next-batch-recommendations.json`.
    """
    ledger = load_ledger(ledger_path)
    bp = Path(benchmarks_path) if benchmarks_path else DEFAULT_BENCHMARKS_PATH
    benchmarks = json.loads(bp.read_text(encoding="utf-8")) if bp.exists() else {}

    # Collect latest performance rows across all ledger entries (prefer ranked_result if passed)
    perf_rows = []
    if ranked_result and ranked_result.get("ranked"):
        perf_rows = ranked_result["ranked"]
    else:
        for key, rec in (ledger.get("reels") or {}).items():
            ig_latest = ((rec.get("snapshots") or {}).get("instagram") or {}).get("latest")
            if not ig_latest:
                continue
            dna = rec.get("dna") or {}
            qual = rec.get("quality") or {}
            pacing = rec.get("pacing") or {}
            post = (rec.get("posts") or {}).get("instagram") or {}
            perf_rows.append({
                "reelId": key,
                "slug": rec.get("slug", ""),
                "product": rec.get("product", ""),
                "styleId": dna.get("styleId", ""),
                "sellTier": dna.get("sellTier", ""),
                "storyArchetype": dna.get("storyArchetype", ""),
                "formatSourceId": dna.get("formatSourceId", ""),
                "formatOrigin": dna.get("formatOrigin", ""),
                "hookFormula": dna.get("hookFormula", ""),
                "openingLine": dna.get("openingLine", ""),
                "voice": dna.get("voice", ""),
                "durationBucket": dna.get("durationBucket", ""),
                "hasContrastFlip": pacing.get("hasContrastFlip"),
                "publishMode": post.get("mode", ""),
                "publishedHourUtc": post.get("publishedHourUtc"),
                "videoCriticAvg": qual.get("videoCriticAvg"),
                **ig_latest,
            })

    breakdowns = compute_dna_breakdowns(perf_rows) if perf_rows else {}

    # 1. Stamp transfer rates onto scraped weeklyRotatingFormats in active-benchmarks.json
    by_fmt = {row["value"]: row for row in (breakdowns.get("byFormatSourceId") or [])}
    benchmarks_dirty = False
    for fmt in benchmarks.get("weeklyRotatingFormats") or []:
        fid = fmt.get("id", "")
        st = by_fmt.get(fid)
        if st:
            trials = st["count"]
            wins = st["winners"]
            drops = st["dropoffs"]
            if wins >= 1 and wins >= drops:
                status = "PROVEN_ON_OWN"
            elif drops >= 2 and wins == 0:
                status = "UNDERPERFORMING_ON_OWN"
            else:
                status = "TESTED_MIXED"
            fmt["ownAccountPerformance"] = {
                "trials": trials,
                "wins": wins,
                "dropoffs": drops,
                "avgCompositeScore": st["avgCompositeScore"],
                "medianViews": st["medianViews"],
                "avgWatchPct": st["avgWatchPct"],
                "transferStatus": status,
            }
            benchmarks_dirty = True
        else:
            fmt.setdefault("ownAccountPerformance", {"trials": 0, "transferStatus": "UNTESTED"})

    # 2. Promote own 3x breakout winners into active-benchmarks.json -> selfGoldenFormats[]
    self_goldens = benchmarks.setdefault("selfGoldenFormats", [])
    existing_sg_ids = {g.get("id") for g in self_goldens}
    promoted_ids = []
    for r in perf_rows:
        om = float(r.get("outlierMultiple") or 0.0)
        wp = r.get("avgWatchPct")
        if om >= 3.0 and (wp is None or float(wp) >= 65.0):
            sg_id = f"self-golden-{r.get('slug') or r.get('reelId')}"
            if sg_id not in existing_sg_ids:
                lrec = (ledger.get("reels") or {}).get(r.get("reelId") or "") or {}
                dna = lrec.get("dna") or {}
                arts = lrec.get("artifacts") or {}
                self_goldens.append({
                    "id": sg_id,
                    "reelId": r.get("reelId") or "",
                    "product": r.get("product") or lrec.get("product") or "",
                    "styleId": r.get("styleId") or dna.get("styleId") or "minimalistic",
                    "sellIntensity": r.get("sellTier") or dna.get("sellTier") or "MEDIUM_SELL",
                    "storyArchetype": r.get("storyArchetype") or dna.get("storyArchetype") or "",
                    "hookFormula": r.get("hookFormula") or dna.get("hookFormula") or "",
                    "openingLine": r.get("openingLine") or dna.get("openingLine") or "",
                    "narrativeSkeleton": dna.get("narrativeSkeleton") or {},
                    "outlierMultiple": om,
                    "views": r.get("views", 0),
                    "avgWatchPct": wp,
                    "sharesPer1k": r.get("sharesPer1k"),
                    "referenceMp4": arts.get("mp4Path", ""),
                    "contactSheetPng": arts.get("contactSheetPath", ""),
                    "promotedAt": utc_now_iso(),
                })
                existing_sg_ids.add(sg_id)
                promoted_ids.append(sg_id)
                benchmarks_dirty = True

    if benchmarks_dirty and bp.exists():
        benchmarks["updatedAt"] = utc_now_iso()
        bp.write_text(json.dumps(benchmarks, indent=2), encoding="utf-8")

    # 3. Build 70/30 Exploit + Explore Batch Blueprint & Scripter Memory Block
    winners = [r for r in perf_rows if r.get("tier") == "WINNER"]
    dropoffs = [r for r in perf_rows if r.get("tier") == "SKIPPED_EARLY"]
    winners.sort(key=lambda x: x.get("compositeScore", 0), reverse=True)
    dropoffs.sort(key=lambda x: x.get("compositeScore", 0))

    audience_questions = []
    for r in perf_rows:
        for q in r.get("topQuestions") or []:
            if q not in audience_questions and len(audience_questions) < 6:
                audience_questions.append(q)

    eligible_explore_formats = [
        {
            "id": f.get("id"),
            "styleId": f.get("styleId"),
            "sellIntensity": f.get("sellIntensity"),
            "storyArchetype": f.get("storyArchetype"),
            "transferStatus": (f.get("ownAccountPerformance") or {}).get("transferStatus", "UNTESTED"),
            "sourceAccount": f.get("sourceAccount", ""),
        }
        for f in (benchmarks.get("weeklyRotatingFormats") or [])
        if (f.get("ownAccountPerformance") or {}).get("transferStatus") != "UNDERPERFORMING_ON_OWN"
    ]
    retired_formats = [
        f.get("id")
        for f in (benchmarks.get("weeklyRotatingFormats") or [])
        if (f.get("ownAccountPerformance") or {}).get("transferStatus") == "UNDERPERFORMING_ON_OWN"
    ]

    top_styles = [x["value"] for x in (breakdowns.get("byStyle") or [])[:2]]
    top_hooks = [x["value"] for x in (breakdowns.get("byHookFormula") or [])[:2]]
    top_archetypes = [x["value"] for x in (breakdowns.get("byStoryArchetype") or [])[:2]]
    top_tiers = [x["value"] for x in (breakdowns.get("bySellTier") or [])[:2]]

    mem_lines = ["## Live Account Performance & Scraped Format Memory (Auto-Synced)"]
    if winners:
        mem_lines.append("- **Winning Own Hooks to Emulate (Exploit):**")
        for w in winners[:3]:
            mem_lines.append(
                f"  - \"{w.get('openingLine') or w.get('captionHeadline', '')}\" "
                f"(style={w.get('styleId')}, tier={w.get('sellTier')}, arch={w.get('storyArchetype')}, "
                f"views={w.get('views')}, watch={w.get('avgWatchPct')}%, shares/1k={w.get('sharesPer1k')})"
            )
    if dropoffs:
        mem_lines.append("- **Early-Skipped Own Hooks to Avoid:**")
        for d in dropoffs[:3]:
            mem_lines.append(
                f"  - \"{d.get('openingLine') or d.get('captionHeadline', '')}\" "
                f"(style={d.get('styleId')}, watch={d.get('avgWatchPct')}%, views={d.get('views')})"
            )
    if top_styles or top_hooks:
        mem_lines.append(
            f"- **Top Proven Dimensions:** styles={top_styles or ['n/a']} | "
            f"hooks={top_hooks or ['n/a']} | archetypes={top_archetypes or ['n/a']} | tiers={top_tiers or ['n/a']}"
        )
    if audience_questions:
        mem_lines.append("- **Real Audience Questions From Comments (High-Intent Topics):**")
        for q in audience_questions[:4]:
            mem_lines.append(f"  - \"{q}\"")
    if eligible_explore_formats:
        mem_lines.append(
            "- **Active Scraped Explore Formats (from `ig-reels-scout`):** "
            + ", ".join(f"{e['id']} ({e['transferStatus']})" for e in eligible_explore_formats[:4])
        )
    if retired_formats:
        mem_lines.append("- **Retired Scraped Formats (Underperformed on Own Account — Skip):** " + ", ".join(retired_formats))

    recs_payload = {
        "schemaVersion": LEDGER_SCHEMA_VERSION,
        "generatedAt": utc_now_iso(),
        "trackedPublishedReels": len(perf_rows),
        "selfGoldenPromoted": promoted_ids,
        "dnaBreakdowns": breakdowns,
        "batchBlueprint": {
            "policy": "70/30 Exploit+Explore",
            "exploitTargets": {
                "styles": top_styles,
                "hookFormulas": top_hooks,
                "storyArchetypes": top_archetypes,
                "sellTiers": top_tiers,
                "selfGoldenIds": [g["id"] for g in self_goldens[-3:]],
            },
            "exploreFormats": eligible_explore_formats,
            "retiredFormatIds": retired_formats,
        },
        "recommendations": (ranked_result or {}).get("recommendations") or {
            "topStylesToDoubleDown": top_styles,
            "topHookFormulas": top_hooks,
            "topSellTiers": top_tiers,
            "topStoryArchetypes": top_archetypes,
        },
        "scripterMemoryBlock": "\n".join(mem_lines),
    }

    out_p = Path(recommendations_out_path) if recommendations_out_path else DEFAULT_RECS_PATH
    out_p.parent.mkdir(parents=True, exist_ok=True)
    out_p.write_text(json.dumps(recs_payload, indent=2), encoding="utf-8")
    return recs_payload


def backfill_from_workspace(products_dir=None, ledger_path=None, benchmarks_path=None) -> list:
    p_dir = Path(products_dir) if products_dir else (DEFAULT_REELS_ROOT / "src" / "products")
    indexed = []
    if not p_dir.exists():
        return indexed

    for script_file in sorted(p_dir.glob("*/*-script.json")):
        product = script_file.parent.name
        slug = script_file.name.replace("-script.json", "")
        manifest_file = script_file.parent / f"{slug}-audio-manifest.json"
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
            benchmarks_path=benchmarks_path,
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
        tmp_bench = Path(td) / "active-benchmarks.json"
        tmp_recs = Path(td) / "next-batch-recommendations.json"
        sample_script = Path(td) / "demo-script.json"
        sample_manifest = Path(td) / "demo-manifest.json"
        sample_tsx = Path(td) / "DemoComp.tsx"

        tmp_bench.write_text(json.dumps({
            "version": "5.1",
            "goldenFormats": [],
            "weeklyRotatingFormats": [
                {
                    "id": "w52-demo-scraped",
                    "styleId": "blueprint",
                    "sellIntensity": "MEDIUM_SELL",
                    "storyArchetype": "MECHANISM_CURIOSITY",
                    "sourceAccount": "@demo_creator",
                    "narrativeSkeleton": {
                        "openingMove": "Expose hidden crop zone",
                        "escalationMove": "Count blocked pixels",
                        "pivotMove": "Dark spotlight flip",
                        "payoffMove": "Domain check",
                    },
                },
                {
                    "id": "w52-untested-scraped",
                    "styleId": "bouncy",
                    "sellIntensity": "SOFT_SELL",
                    "storyArchetype": "INTERACTIVE_EYE_TEST",
                    "sourceAccount": "@fresh_creator",
                },
            ],
        }), encoding="utf-8")

        sample_script.write_text(json.dumps({
            "product": "safezonecrop-rf",
            "canonicalBrand": "SafeZoneCrop",
            "canonicalDomain": "safezonecrop.com",
            "styleId": "blueprint",
            "sellIntensity": "MEDIUM_SELL",
            "storyArchetype": "MECHANISM_CURIOSITY",
            "formatSourceId": "w52-demo-scraped",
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
            "clips": [
                {"id": "c1", "startFrame": 2, "rawDurationSec": 2.4},
                {"id": "c2", "startFrame": 74, "rawDurationSec": 1.8},
            ],
        }), encoding="utf-8")
        sample_tsx.write_text(
            "import { EditorialCaptions, BlueprintGridStage } from '../../shared/components';\n// #0B0D13 contrast flip + sfx/pop.mp3\nexport const DemoComp = () => null;\n",
            encoding="utf-8",
        )

        rec = upsert_build_record(
            ledger_path=tmp_ledger,
            benchmarks_path=tmp_bench,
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
        assert rec["dna"]["formatOrigin"] == "weeklyRotating"
        assert rec["dna"]["formatSourceAccount"] == "@demo_creator"
        assert rec["dna"]["narrativeSkeleton"]["openingMove"] == "Expose hidden crop zone"
        assert rec["pacing"]["hasContrastFlip"] is True
        assert rec["pacing"]["hasSfx"] is True
        assert rec["pacing"]["avgSceneChangeSec"] == 2.1

        pub = record_publish(
            slug="demo-reel",
            product="safezonecrop-rf",
            platform="instagram",
            media_id="180000000001",
            account_id="acct-1",
            mode="TRIAL_REEL",
            caption="Almost half your screen is hidden. Comment CROP for safezonecrop.com #reels #saas",
            cover_headline_text="Half Your Screen Is Hidden",
            account_followers=1200,
            account_age_days=45,
            is_warmed_account=True,
            published_at="2026-12-25T17:00:00Z",
            ledger_path=tmp_ledger,
        )
        ig_post = pub["posts"]["instagram"]
        assert ig_post["commentCtaKeyword"] == "CROP"
        assert ig_post["hashtagCount"] == 2
        assert ig_post["coverHeadlineText"] == "Half Your Screen Is Hidden"
        assert ig_post["accountFollowersAtPublish"] == 1200

        loaded = load_ledger(tmp_ledger)
        key, _ = find_ledger_entry_for_post(loaded, "instagram", media_id="180000000001")
        snap = record_performance_snapshot(
            loaded,
            key,
            "instagram",
            {
                "views": 60000,
                "reach": 40000,
                "avgWatchPct": 71.0,
                "sharesPer1k": 14.0,
                "savesPer1k": 9.5,
                "commentsPer1k": 4.0,
                "outlierMultiple": 3.5,
                "compositeScore": 96.0,
                "tier": "WINNER",
                "trialGraduated": True,
                "followsFromReel": 180,
                "topComments": [
                    {"text": "CROP please!", "likes": 3},
                    {"text": "Does this work for TikTok too?", "likes": 5},
                ],
            },
            captured_at="2026-12-28T17:00:00Z",
        )
        save_ledger(loaded, tmp_ledger)
        assert snap["replaysPerReach"] == 1.5
        assert snap["commentCtaMatches"] == 1
        assert snap["questionCommentsCount"] == 1
        assert "T+72h" in loaded["reels"][key]["snapshots"]["instagram"]

        conv = record_conversions(
            slug="demo-reel",
            product="safezonecrop-rf",
            site_visits=420,
            unique_visitors=360,
            tool_uses=210,
            signups=35,
            ledger_path=tmp_ledger,
        )
        assert conv["conversions"]["visitRatePer1kViews"] == 7.0

        sync_res = sync_learning_loop(
            ledger_path=tmp_ledger,
            benchmarks_path=tmp_bench,
            recommendations_out_path=tmp_recs,
        )
        assert "self-golden-demo-reel" in sync_res["selfGoldenPromoted"]
        updated_bench = json.loads(tmp_bench.read_text(encoding="utf-8"))
        assert updated_bench["weeklyRotatingFormats"][0]["ownAccountPerformance"]["transferStatus"] == "PROVEN_ON_OWN"
        assert len(updated_bench["selfGoldenFormats"]) == 1
        assert "w52-untested-scraped" in sync_res["scripterMemoryBlock"]
        assert "Does this work for TikTok too?" in sync_res["scripterMemoryBlock"]
        print("SELF-TEST PASSED: reel_ledger.py v2.0 (all 7 gap groups + unified Explore/Exploit sync loop) verified.")


def main():
    parser = argparse.ArgumentParser(description="Canonical Reel DNA Ledger v2.0 & Unified Learning Loop CLI")
    sub = parser.add_subparsers(dest="cmd")

    parser.add_argument("--self-test", action="store_true")
    parser.add_argument("--ledger", default=str(DEFAULT_LEDGER_PATH))
    parser.add_argument("--benchmarks", default=str(DEFAULT_BENCHMARKS_PATH))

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
    p_pub.add_argument("--cover-headline", default="")
    p_pub.add_argument("--native-audio", action="store_true")
    p_pub.add_argument("--followers", type=int, default=None)
    p_pub.add_argument("--account-age-days", type=int, default=None)
    p_pub.add_argument("--warmed", action="store_true")
    p_pub.add_argument("--cold", action="store_true")
    p_pub.add_argument("--scheduled-for", default="")
    p_pub.add_argument("--published-at", default="")
    p_pub.add_argument("--tracking-ref", default="")

    p_conv = sub.add_parser("record-conversions")
    p_conv.add_argument("--slug", required=True)
    p_conv.add_argument("--product", default="")
    p_conv.add_argument("--site-visits", type=int, default=0)
    p_conv.add_argument("--unique-visitors", type=int, default=0)
    p_conv.add_argument("--tool-uses", type=int, default=0)
    p_conv.add_argument("--signups", type=int, default=0)

    p_sync = sub.add_parser("sync-loop")
    p_sync.add_argument("--out", default=str(DEFAULT_RECS_PATH))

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
            benchmarks_path=args.benchmarks,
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
        is_warmed = True if args.warmed else (False if args.cold else None)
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
            cover_headline_text=args.cover_headline,
            native_audio_used=args.native_audio,
            account_followers=args.followers,
            account_age_days=args.account_age_days,
            is_warmed_account=is_warmed,
            scheduled_for=args.scheduled_for,
            published_at=args.published_at,
            tracking_ref=args.tracking_ref,
            ledger_path=args.ledger,
        )
        print(json.dumps(rec, indent=2))
    elif args.cmd == "record-conversions":
        rec = record_conversions(
            slug=args.slug,
            product=args.product,
            site_visits=args.site_visits,
            unique_visitors=args.unique_visitors,
            tool_uses=args.tool_uses,
            signups=args.signups,
            ledger_path=args.ledger,
        )
        print(json.dumps(rec, indent=2))
    elif args.cmd == "sync-loop":
        res = sync_learning_loop(
            ledger_path=args.ledger,
            benchmarks_path=args.benchmarks,
            recommendations_out_path=args.out,
        )
        print(json.dumps(res, indent=2))
    elif args.cmd == "backfill":
        indexed = backfill_from_workspace(
            products_dir=args.products_dir,
            ledger_path=args.ledger,
            benchmarks_path=args.benchmarks,
        )
        print(json.dumps({"backfilledCount": len(indexed), "reelIds": indexed, "ledgerPath": args.ledger}, indent=2))
    elif args.cmd == "summary":
        ledger = load_ledger(args.ledger)
        reels = list(ledger.get("reels", {}).values())
        print(json.dumps({
            "schemaVersion": ledger.get("schemaVersion", LEDGER_SCHEMA_VERSION),
            "ledgerPath": args.ledger,
            "totalReels": len(reels),
            "publishedReels": sum(1 for r in reels if r.get("posts")),
            "withSnapshots": sum(1 for r in reels if r.get("snapshots")),
            "withConversions": sum(1 for r in reels if (r.get("conversions") or {}).get("siteVisits", 0) > 0),
            "products": sorted({r.get("product", "") for r in reels if r.get("product")}),
        }, indent=2))
    else:
        parser.print_help()


if __name__ == "__main__":
    main()
