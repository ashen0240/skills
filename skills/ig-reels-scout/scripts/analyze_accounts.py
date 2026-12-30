#!/usr/bin/env python3
"""
analyze_accounts.py — ReelFactory-Parity `05 · LEARN` Analytics, 5-Point Mimic-Eligibility Gate (`M1-M5`),
and Stage-2 Product-Reel Performance Ranker (`v4.0`).

Solves THREE jobs end-to-end:
  1. `own`: Pulls your Instagram Business/Creator account's published Reels + Meta Graph API Insights
     (`views`, `reach`, `saved`, `shares`, `likes`, `comments`, `ig_reels_avg_watch_time`), ranks winners vs.
     early-skip drop-offs, correlates winning hooks/styles, and writes `next-batch-recommendations.json`.
  2. `filter-candidate` / `evaluate_mimic_gate`: Runs the strict 5-Point "Are We Trying to Mimic This?" Gate
     (`M1-M5`) BEFORE caring about views/likes:
       - `M1`: 100% Faceless Designed UI / Motion Graphics (clean design-system canvas, zero talking heads / B-roll / memes)
       - `M2`: Sells or Demos a Website / Software Product (shows/says `.com`/`.ai`/`.io`/`.dev`, named software/web tool/plugin,
               or `"Comment X for the link/tool"` product CTA — rejects general trivia/news like `@voxdotcom` or airline overbooking!)
       - `M3`: Voiced Hook -> Problem -> Visual Proof -> CTA (`14s-70s`, `>=32` spoken words, `105-235 WPM`, non-greeting hook)
       - `M4`: Replicable in Our 50-Component Remotion Motion-UI Engine (vertical 9:16, crisp cut/state cadence, maps to pinned style)
       - `M5`: Craft Floor (`machineCraftScore >= 72` pre-screen + multimodal `RUBRIC.md >= 80` discovery / `>= 85` weekly rotating)
  3. `rank_mimic_survivors`: Ranks ONLY `100%` Mimic-Eligible (`M1-M5`) survivors by outlier multiple (`views / median`),
     raw cold-audience views, likes (`likes/views %`), and comment velocity (`comments/views %` + `"Comment KEYWORD"` CTA bonus).

Usage:
  python3 analyze_accounts.py own [--limit 25] [--out <json_path>]
  python3 analyze_accounts.py filter-candidate --mp4 <video.mp4> --transcript "<text>" [--caption "<text>"] --duration <sec>
  python3 analyze_accounts.py --self-test
"""

import argparse
import json
import math
import os
import re
import statistics
import subprocess
import sys
import tempfile
import urllib.parse
import urllib.request
from pathlib import Path
from PIL import Image

HERE = Path(__file__).resolve().parent
SKILL_ROOT = HERE.parent
SKILLS_REPO = SKILL_ROOT.parent.parent

sys.path.insert(0, str(HERE))
import hookscore  # noqa: E402
try:
    import detect as slop_detect  # noqa: E402
except Exception:
    slop_detect = None

REEL_SCRIPTS_DIR = SKILLS_REPO / "skills" / "viral-remotion-reels" / "scripts"
if str(REEL_SCRIPTS_DIR) not in sys.path:
    sys.path.insert(0, str(REEL_SCRIPTS_DIR))
try:
    import reel_ledger  # noqa: E402
except Exception:
    reel_ledger = None


# ── M1 / M2 / M3 Pattern Lexicons ────────────────────────────────────────────

BANNED_METADATA_TAGS_RE = re.compile(
    r"(?:#(?:talkinghead|vlog|grwm|ootd|streetinterview|podcastclip|meme|memes|dankmemes|"
    r"funnyvideos|comedy|skit|blender3d|3dcartoon|minecraft|fortnite|roblox)\b)",
    re.IGNORECASE,
)

DOMAIN_OR_URL_RE = re.compile(
    r"(?:\b(?:https?://)?(?:www\.)?[a-z0-9][a-z0-9-]{1,30}\.(?:com|io|ai|dev|app|co|so|sh|tools|xyz|org)\b"
    r"|\b[a-z0-9][a-z0-9 -]{1,24}\s+dot\s+(?:com|io|ai|dev|app|co)\b)",
    re.IGNORECASE,
)

PRODUCT_ARTIFACT_PATTERNS = [
    ("domain_or_url", DOMAIN_OR_URL_RE),
    ("named_product_intro", re.compile(
        r"\b(?:it'?s called|called [A-Z][A-Za-z0-9_-]{2,}|app called|tool called|site called|website called|plugin called)\b"
    )),
    ("builder_shipped_product", re.compile(
        r"\b(?:i|we|just)\s+(?:built|made|launched|shipped|created|coded)\s+(?:a|an|this|my|our)\s+"
        r"(?:free\s+)?(?:website|web\s*app|webapp|web\s*tool|tool|app|saas|plugin|extension|platform|dashboard)\b",
        re.IGNORECASE,
    )),
    ("software_product_category", re.compile(
        r"\b(?:web\s*app|webapp|web\s*tool|free\s+tool|online\s+tool|browser\s+tool|ai\s+tool|"
        r"saas|micro-?saas|chrome\s+extension|browser\s+extension|claude\s+plugin|figma\s+plugin|"
        r"vscode\s+extension|cursor\s+plugin|plugin|desktop\s+app|dashboard|landing\s+page|"
        r"in\s+your\s+browser|no\s+signup|free\s+tier)\b",
        re.IGNORECASE,
    )),
    ("website_reference", re.compile(
        r"\b(?:this\s+website|free\s+website|one\s+website|open\s+the\s+(?:app|site|tool)|"
        r"paste\s+one\s+prompt|drop\s+your\s+(?:file|pdf|image|video|screenshot))\b",
        re.IGNORECASE,
    )),
]

PRODUCT_CONVERSION_OR_DEMO_PATTERNS = [
    ("comment_keyword_cta", re.compile(
        r"\bcomment\s+[\"']?[a-z0-9_-]{2,16}[\"']?\b.*?\b(?:send|dm|link|prompt|tool|app|access|try|setup|install|free)\b"
        r"|\bcomment\s+[\"'][a-z0-9_-]{2,16}[\"']",
        re.IGNORECASE,
    )),
    ("direct_visit_or_bio_cta", re.compile(
        r"\b(?:link\s+in\s+(?:my\s+)?bio|try\s+it\s+(?:at|free|now|out)|check\s+it\s+out|"
        r"go\s+to\s+[a-z0-9-]+|open\s+[a-z0-9-]+(?:\s+dot\s+(?:com|io|ai|dev|app))?|"
        r"use\s+it\s+for\s+free|start\s+for\s+free|installs\s+everything|sets\s+it\s+up)\b",
        re.IGNORECASE,
    )),
    ("interactive_ui_demo_action", re.compile(
        r"\b(?:upload|drag\s+and\s+drop|paste|export|download|click|toggle|preview|convert|"
        r"crop|compress|scrub|simulate|automates?|schedules?\s+each|generates?|installs?)\b",
        re.IGNORECASE,
    )),
]

GENERAL_TRIVIA_NON_PRODUCT_RE = re.compile(
    r"\b(?:airlines?\s+(?:intentionally\s+)?overbook|overbooking\s+flights?|bumping\s+passengers|"
    r"history\s+of\s+the|geopolitics|world\s+war|ancient\s+(?:rome|egypt|greece)|"
    r"solar\s+system|black\s+holes?|dinosaurs?|presidential\s+election|"
    r"borders?\s+of\s+(?:countries|europe|africa)|why\s+countries\s+|"
    r"celebrity\s+gossip|movie\s+recap)\b",
    re.IGNORECASE,
)

CTA_CLOSE_RE = re.compile(
    r"\b(?:comment\b|link\s+in\s+(?:my\s+)?bio|dot\s+(?:com|io|ai|dev|app)|"
    r"\.(?:com|io|ai|dev|app)\b|try\s+it|open\s+|paste\s+one\s+prompt|send\s+you|"
    r"dm\s+you|check\s+it\s+out|save\s+this|free\s+at)\b",
    re.IGNORECASE,
)

STYLE_PRIMITIVE_MAP = {
    "minimalistic": [
        "EditorialCaptions",
        "SpatialWorldCamera",
        "LiteralBrowserStage",
        "BentoMetricCard",
        "CleanPromptEndCard",
    ],
    "blueprint": [
        "EditorialCaptions",
        "BlueprintGridStage",
        "SplitBeforeAfterStage",
        "SpecSheetFlipCard",
        "CleanPromptEndCard",
    ],
    "bouncy": [
        "EditorialCaptions",
        "FigmaSelectionBox",
        "TactileFloatingCard",
        "StepPillProgression",
        "CleanPromptEndCard",
    ],
    "tech": [
        "EditorialCaptions",
        "SpatialWorldCamera",
        "MultiWindowDepthStage",
        "LiveCounterMetric",
        "CleanPromptEndCard",
    ],
}


def load_env():
    env = dict(os.environ)
    for candidate in [
        SKILLS_REPO / ".env",
        SKILLS_REPO / "reels-factory" / ".env",
        Path.home() / "repos" / "reels-factory" / ".env",
    ]:
        if candidate.exists():
            for line in candidate.read_text(encoding="utf-8", errors="ignore").splitlines():
                line = line.strip()
                if not line or line.startswith("#") or "=" not in line:
                    continue
                k, v = line.split("=", 1)
                env.setdefault(k.strip(), v.strip().strip('"').strip("'"))
    return env


def _find_ffmpeg():
    wrapper = SKILLS_REPO / "bin" / "ffmpeg"
    if wrapper.exists():
        return str(wrapper), None
    remotion_base = Path.home() / "repos" / "reels-factory" / "node_modules" / "@remotion"
    if remotion_base.exists():
        for remotion_dir in sorted(remotion_base.glob("compositor-*")):
            remotion_ffmpeg = remotion_dir / "ffmpeg"
            if remotion_ffmpeg.exists():
                return str(remotion_ffmpeg), str(remotion_dir)
    return "ffmpeg", None


# ── 1. Own-Account Performance & Winner-Loop Analyzer (`05 · LEARN`) ─────────

def rank_account_reels(reels):
    """
    Computes composite performance scores from views, watch time, saves, shares, likes, and comments,
    slices performance across creative DNA dimensions (style, sellTier, storyArchetype, hookFormula,
    voice, durationBucket, publishMode, postingHour), and generates next-batch recommendations.
    """
    if not reels:
        return {
            "medianViews": 0,
            "ranked": [],
            "winners": [],
            "dropoffs": [],
            "dnaBreakdowns": {},
            "recommendations": {},
        }

    views_list = [max(1, int(r.get("views", 0))) for r in reels]
    median_views = statistics.median(views_list)

    ranked = []
    for r in reels:
        views = max(1, int(r.get("views", 0)))
        saves = int(r.get("saved", 0))
        shares = int(r.get("shares", 0))
        comments = int(r.get("comments", 0))
        likes = int(r.get("likes", 0))
        duration_sec = max(1.0, float(r.get("durationSec") or 22.0))
        avg_watch_sec = float(r.get("avgWatchTimeSec", 0.0))

        outlier_mult = round(views / max(1.0, median_views), 2)
        watch_pct = round((avg_watch_sec / duration_sec) * 100.0, 1) if avg_watch_sec > 0 else None
        saves_per_1k = round((saves / views) * 1000.0, 2)
        shares_per_1k = round((shares / views) * 1000.0, 2)
        comments_per_1k = round((comments / views) * 1000.0, 2)
        likes_per_1k = round((likes / views) * 1000.0, 2)
        engagement_rate_pct = round(((likes + comments + saves + shares) / views) * 100.0, 2)

        watch_factor = (watch_pct / 55.0) if watch_pct is not None else 1.0
        virality_bonus = 1.0 + min(1.5, (saves_per_1k * 0.05) + (shares_per_1k * 0.08) + (comments_per_1k * 0.06))
        composite_score = round(outlier_mult * watch_factor * virality_bonus * 25.0, 1)

        if outlier_mult >= 1.75 or (watch_pct is not None and watch_pct >= 65.0 and shares_per_1k >= 4.0):
            tier = "WINNER"
        elif outlier_mult < 0.65 or (watch_pct is not None and watch_pct < 32.0):
            tier = "SKIPPED_EARLY"
        else:
            tier = "BASELINE"

        ranked.append({
            **r,
            "durationSec": round(duration_sec, 2),
            "outlierMultiple": outlier_mult,
            "avgWatchPct": watch_pct,
            "savesPer1k": saves_per_1k,
            "sharesPer1k": shares_per_1k,
            "commentsPer1k": comments_per_1k,
            "likesPer1k": likes_per_1k,
            "engagementRatePct": engagement_rate_pct,
            "likes": likes,
            "compositeScore": composite_score,
            "tier": tier,
        })

    ranked.sort(key=lambda x: x["compositeScore"], reverse=True)
    winners = [x for x in ranked if x["tier"] == "WINNER"]
    dropoffs = [x for x in ranked if x["tier"] == "SKIPPED_EARLY"]

    dna_breakdowns = reel_ledger.compute_dna_breakdowns(ranked) if reel_ledger else {}

    def _top_values(dim_key, fallback_field, default_val):
        rows = dna_breakdowns.get(dim_key) or []
        if rows:
            return [row["value"] for row in rows[:3]]
        counts = {}
        for w in winners or ranked[:2]:
            val = w.get(fallback_field, default_val)
            if val:
                counts[str(val)] = counts.get(str(val), 0) + 1
        return sorted(counts, key=counts.get, reverse=True)

    winning_hooks_memory = [
        {
            "reelId": w.get("reelId") or w.get("id"),
            "openingLine": w.get("openingLine") or w.get("captionHeadline") or "",
            "styleId": w.get("styleId", ""),
            "sellTier": w.get("sellTier", ""),
            "storyArchetype": w.get("storyArchetype", ""),
            "views": w.get("views", 0),
            "avgWatchPct": w.get("avgWatchPct"),
            "sharesPer1k": w.get("sharesPer1k"),
            "compositeScore": w.get("compositeScore"),
        }
        for w in (winners or ranked[:2])[:3]
    ]
    losing_hooks_memory = [
        {
            "reelId": d.get("reelId") or d.get("id"),
            "openingLine": d.get("openingLine") or d.get("captionHeadline") or "",
            "styleId": d.get("styleId", ""),
            "sellTier": d.get("sellTier", ""),
            "storyArchetype": d.get("storyArchetype", ""),
            "views": d.get("views", 0),
            "avgWatchPct": d.get("avgWatchPct"),
            "compositeScore": d.get("compositeScore"),
        }
        for d in dropoffs[-3:]
    ]

    recommendations = {
        "topStylesToDoubleDown": _top_values("byStyle", "styleId", "minimalistic"),
        "topHookFormulas": _top_values("byHookFormula", "hookFormula", "Loss / Hidden Flaw"),
        "topSellTiers": _top_values("bySellTier", "sellTier", ""),
        "topStoryArchetypes": _top_values("byStoryArchetype", "storyArchetype", ""),
        "topVoices": _top_values("byVoice", "voice", ""),
        "topDurationBuckets": _top_values("byDurationBucket", "durationBucket", ""),
        "winningHooksToEmulate": winning_hooks_memory,
        "losingHooksToAvoid": losing_hooks_memory,
        "diagnosis": (
            f"Identified {len(winners)} breakout winner(s) against {int(median_views):,} median views. "
            f"{len(dropoffs)} post(s) showed early 0-3s skip drop-off — tighten opening hook to <=9 words and hit first visual mutation by frame 12."
        ),
    }

    return {
        "medianViews": int(median_views),
        "ranked": ranked,
        "winners": winners,
        "dropoffs": dropoffs,
        "dnaBreakdowns": dna_breakdowns,
        "recommendations": recommendations,
    }


def fetch_own_ig_account_insights(ig_user_id, access_token, limit=25, ledger_path=None):
    base = "https://graph.facebook.com/v21.0"
    fields = "id,caption,media_type,media_product_type,permalink,timestamp,like_count,comments_count"
    media_url = (
        f"{base}/{urllib.parse.quote(ig_user_id)}/media"
        f"?fields={fields}&limit={int(limit)}&access_token={urllib.parse.quote(access_token)}"
    )
    media_resp = json.loads(urllib.request.urlopen(media_url, timeout=25).read().decode("utf-8"))
    items = [
        m for m in media_resp.get("data", [])
        if m.get("media_product_type") == "REELS" or m.get("media_type") == "VIDEO"
    ]

    ledger = reel_ledger.load_ledger(ledger_path) if reel_ledger else None
    matched_keys = {}

    enriched = []
    metric_names = "views,reach,saved,shares,ig_reels_avg_watch_time,ig_reels_video_view_total_time"
    for m in items:
        mid = m["id"]
        ins_map = {}
        try:
            ins_url = (
                f"{base}/{mid}/insights"
                f"?metric={metric_names}&access_token={urllib.parse.quote(access_token)}"
            )
            ins_data = json.loads(urllib.request.urlopen(ins_url, timeout=20).read().decode("utf-8"))
            for entry in ins_data.get("data", []):
                vals = entry.get("values") or []
                ins_map[entry["name"]] = vals[0].get("value", 0) if vals else entry.get("total_value", {}).get("value", 0)
        except Exception:
            pass

        top_comments = []
        try:
            com_url = (
                f"{base}/{mid}/comments"
                f"?fields=text,like_count,timestamp&limit=15&access_token={urllib.parse.quote(access_token)}"
            )
            com_data = json.loads(urllib.request.urlopen(com_url, timeout=15).read().decode("utf-8"))
            for c in com_data.get("data", [])[:15]:
                txt = (c.get("text") or "").strip()
                if txt:
                    top_comments.append({
                        "text": txt[:240],
                        "likes": int(c.get("like_count", 0) or 0),
                        "timestamp": c.get("timestamp", ""),
                    })
        except Exception:
            pass

        avg_watch_ms = float(ins_map.get("ig_reels_avg_watch_time", 0) or 0)
        avg_watch_sec = avg_watch_ms / 1000.0 if avg_watch_ms > 200 else avg_watch_ms
        total_watch_ms = float(ins_map.get("ig_reels_video_view_total_time", 0) or 0)
        total_watch_sec = round(total_watch_ms / 1000.0, 1) if total_watch_ms > 200 else round(total_watch_ms, 1)
        caption_text = (m.get("caption") or "").strip()
        permalink = m.get("permalink") or ""

        views_n = int(ins_map.get("views", 0) or 0)
        reach_n = int(ins_map.get("reach", 0) or 0)
        replays_per_reach = round(views_n / reach_n, 2) if (reach_n > 0 and views_n > 0) else None

        row = {
            "id": mid,
            "permalink": permalink,
            "timestamp": m.get("timestamp"),
            "captionHeadline": caption_text.splitlines()[0][:100] if caption_text else "",
            "views": views_n,
            "reach": reach_n,
            "replaysPerReach": replays_per_reach,
            "saved": int(ins_map.get("saved", 0) or 0),
            "shares": int(ins_map.get("shares", 0) or 0),
            "likes": int(m.get("like_count", 0) or 0),
            "comments": int(m.get("comments_count", 0) or 0),
            "avgWatchTimeSec": round(avg_watch_sec, 2),
            "totalWatchTimeSec": total_watch_sec,
            "topComments": top_comments,
        }

        if ledger is not None:
            lkey, lrec = reel_ledger.find_ledger_entry_for_post(
                ledger, "instagram", media_id=mid, caption=caption_text, permalink=permalink
            )
            if lkey and lrec:
                matched_keys[mid] = lkey
                dna = lrec.get("dna") or {}
                pacing = lrec.get("pacing") or {}
                qual = lrec.get("quality") or {}
                post = (lrec.get("posts") or {}).get("instagram") or {}
                row.update({
                    "reelId": lkey,
                    "slug": lrec.get("slug", ""),
                    "product": lrec.get("product", ""),
                    "styleId": dna.get("styleId", ""),
                    "sellTier": dna.get("sellTier", ""),
                    "storyArchetype": dna.get("storyArchetype", ""),
                    "formatSourceId": dna.get("formatSourceId", ""),
                    "formatOrigin": dna.get("formatOrigin", ""),
                    "hookFormula": dna.get("hookFormula", ""),
                    "openingLine": dna.get("openingLine", ""),
                    "openingWordCount": dna.get("openingWordCount"),
                    "voice": dna.get("voice", ""),
                    "durationSec": dna.get("durationSec") or 22.0,
                    "durationBucket": dna.get("durationBucket", ""),
                    "hasContrastFlip": pacing.get("hasContrastFlip"),
                    "componentsUsed": dna.get("componentsUsed") or [],
                    "scriptCriticAvg": qual.get("scriptCriticAvg"),
                    "videoCriticAvg": qual.get("videoCriticAvg"),
                    "publishMode": post.get("mode", ""),
                    "publishedHourUtc": post.get("publishedHourUtc"),
                    "ledgerMatched": True,
                })
            else:
                row["ledgerMatched"] = False

        enriched.append(row)

    result = rank_account_reels(enriched)

    # Persist age-matched cohort snapshots (T+24h / T+72h / T+7d / T+30d / latest) back into reel-ledger.json
    if ledger is not None and matched_keys:
        for r in result["ranked"]:
            mid = r.get("id")
            lkey = matched_keys.get(mid)
            if not lkey:
                continue
            reel_ledger.record_performance_snapshot(
                ledger,
                lkey,
                "instagram",
                {
                    "views": r["views"],
                    "reach": r["reach"],
                    "replaysPerReach": r.get("replaysPerReach"),
                    "likes": r["likes"],
                    "comments": r["comments"],
                    "saved": r["saved"],
                    "shares": r["shares"],
                    "avgWatchTimeSec": r["avgWatchTimeSec"],
                    "avgWatchPct": r["avgWatchPct"],
                    "totalWatchTimeSec": r.get("totalWatchTimeSec", 0.0),
                    "savesPer1k": r["savesPer1k"],
                    "sharesPer1k": r["sharesPer1k"],
                    "commentsPer1k": r["commentsPer1k"],
                    "likesPer1k": r["likesPer1k"],
                    "engagementRatePct": r["engagementRatePct"],
                    "outlierMultiple": r["outlierMultiple"],
                    "compositeScore": r["compositeScore"],
                    "tier": r["tier"],
                    "topComments": r.get("topComments") or [],
                },
                published_at=r.get("timestamp") or "",
            )
        reel_ledger.save_ledger(ledger, ledger_path)
        result["ledgerStats"] = {
            "matchedReels": len(matched_keys),
            "unmatchedReels": len(enriched) - len(matched_keys),
            "ledgerPath": str(ledger_path or reel_ledger.DEFAULT_LEDGER_PATH),
        }

    return result


# ── 2. Stage-1 Mimic-Eligibility Gate (`M1-M5`) ──────────────────────────────

def _is_photographic_skin_pixel(rgb):
    r, g, b = rgb
    return (
        r > 95 and g > 40 and b > 25
        and r > g and g > b
        and (r - g) > 15
        and (max(r, g, b) - min(r, g, b)) > 22
        and r < 250  # excludes flat near-white warm paper fills (#FAF9F6 / #FFFDF9)
    )


def _infer_pinned_style(bg_rgbs):
    if not bg_rgbs:
        return "minimalistic"
    avg_r = statistics.mean(p[0] for p in bg_rgbs)
    avg_g = statistics.mean(p[1] for p in bg_rgbs)
    avg_b = statistics.mean(p[2] for p in bg_rgbs)
    luma = 0.299 * avg_r + 0.587 * avg_g + 0.114 * avg_b
    if luma < 85 and (avg_b - avg_r) >= 14:
        return "blueprint"
    if luma < 55:
        return "tech"
    if luma >= 210 and (avg_r - avg_b) >= 7:
        return "bouncy"
    return "minimalistic"


def measure_canvas_grid_discipline(mp4_path, duration_sec=None):
    """
    Samples up to 6 evenly-spaced frames across the candidate MP4 and verifies:
      1. Top & bottom HUD bands exhibit a clean, structured design-system canvas
         (`#FFFFFF`, `#FAF9F6`, `#F5F4F0`, `#081E3F`, `#090A0E`, subtle grid) rather than
         chaotic camera footage, street B-roll, or meme collages.
      2. Center stage is NOT a human talking-head camera recording (photographic shaded skin-tone blob).
      3. Infers closest pinned `reels-factory` style (`minimalistic`, `blueprint`, `bouncy`, `tech`).
    """
    ffmpeg_bin, dyld_dir = _find_ffmpeg()
    run_env = dict(os.environ)
    if dyld_dir:
        run_env["DYLD_LIBRARY_PATH"] = dyld_dir

    with tempfile.TemporaryDirectory(prefix="reel_m1_probe_") as tmp_str:
        tmp_dir = Path(tmp_str)
        if duration_sec and duration_sec > 4.0:
            usable = max(3.0, duration_sec - 0.5)
            timestamps = [round(0.35 + i * ((usable - 0.35) / 5.0), 2) for i in range(6)]
            for idx, ts in enumerate(timestamps):
                subprocess.run(
                    [
                        ffmpeg_bin, "-y", "-ss", f"{ts:.2f}", "-i", str(mp4_path),
                        "-frames:v", "1", "-update", "1", "-vf", "scale=270:480",
                        str(tmp_dir / f"probe_{idx:02d}.png"),
                    ],
                    stdout=subprocess.DEVNULL,
                    stderr=subprocess.DEVNULL,
                    env=run_env,
                    timeout=12,
                    check=False,
                )
        else:
            subprocess.run(
                [
                    ffmpeg_bin, "-y", "-i", str(mp4_path),
                    "-vf", "fps=1,scale=270:480", "-frames:v", "6",
                    str(tmp_dir / "probe_%02d.png"),
                ],
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
                env=run_env,
                timeout=15,
                check=False,
            )

        frames = sorted(tmp_dir.glob("probe_*.png"))
        if not frames:
            return {
                "structuredCanvasRatio": 0.5,
                "talkingHeadFrameRatio": 0.0,
                "detectedStyleHint": "minimalistic",
                "passesCanvasGate": True,
                "facelessVerified": True,
            }

        structured_band_scores = []
        talking_head_flags = []
        bg_samples = []

        for fp in frames:
            img = Image.open(fp).convert("RGB")
            w, h = img.size

            top_band = [
                img.getpixel((x, y))
                for y in range(int(h * 0.03), int(h * 0.12), 3)
                for x in range(18, w - 18, 8)
            ]
            bot_band = [
                img.getpixel((x, y))
                for y in range(int(h * 0.88), int(h * 0.96), 3)
                for x in range(18, w - 18, 8)
            ]
            band_stds = []
            for band in (top_band, bot_band):
                if band:
                    r_std = statistics.pstdev([p[0] for p in band])
                    g_std = statistics.pstdev([p[1] for p in band])
                    b_std = statistics.pstdev([p[2] for p in band])
                    band_stds.append((r_std + g_std + b_std) / 3.0)
            best_band_std = min(band_stds) if band_stds else 0.0
            is_structured = best_band_std < 32.0
            structured_band_scores.append(1.0 if is_structured else 0.0)
            if top_band and is_structured:
                bg_samples.extend(top_band[:20])

            # Check ALL 3 vertical zones (top y=10..42%, center y=25..70%, bottom y=52..92%) so split-screen
            # bottom-half talking heads (@framer) AND 1-second bookend talking-head intros (@jitter) get caught!
            zone_skin_ratios = []
            for y_start, y_end in ((0.10, 0.42), (0.25, 0.70), (0.52, 0.92)):
                skin_shaded = 0
                zone_total = 0
                for y in range(int(h * y_start), int(h * y_end), 5):
                    prev_px = None
                    for x in range(int(w * 0.15), int(w * 0.85), 5):
                        px = img.getpixel((x, y))
                        zone_total += 1
                        if _is_photographic_skin_pixel(px) and prev_px is not None:
                            grad = (abs(px[0] - prev_px[0]) + abs(px[1] - prev_px[1]) + abs(px[2] - prev_px[2])) / 3.0
                            if 2.5 <= grad <= 26.0:
                                skin_shaded += 1
                        prev_px = px
                zone_skin_ratios.append(skin_shaded / max(1, zone_total))

            max_zone_skin = max(zone_skin_ratios) if zone_skin_ratios else 0.0
            talking_head_flags.append(1.0 if max_zone_skin > 0.12 else 0.0)

        canvas_ratio = round(sum(structured_band_scores) / max(1, len(structured_band_scores)), 2)
        th_ratio = round(sum(talking_head_flags) / max(1, len(talking_head_flags)), 2)
        # Strict 100% Faceless rule: ZERO sampled frames may contain a human talking-head camera shot!
        faceless_ok = (th_ratio == 0.0)
        style_hint = _infer_pinned_style(bg_samples)

        return {
            "structuredCanvasRatio": canvas_ratio,
            "talkingHeadFrameRatio": th_ratio,
            "detectedStyleHint": style_hint,
            "passesCanvasGate": canvas_ratio >= 0.50 and faceless_ok,
            "facelessVerified": faceless_ok,
        }


SOFTWARE_DOMAIN_TOPIC_RE = re.compile(
    r"\b(?:ui|ux|interface|website|web\s*app|browser|design\s+system|typography|landing\s+page|"
    r"conversion|prospects|clarity|friction|airdrop|bluetooth|wi-?fi|encryption|ping|latency|"
    r"online\s+games?|network|algorithm|database|pdf|color|crop|layout|animation|remotion|"
    r"claude|ai\s+agent|github|open-?source|developer|code|frontend|css|figma|rive)\b",
    re.IGNORECASE,
)

SHARE_SAVE_SOFT_CTA_RE = re.compile(
    r"\b(?:send\s+this\s+to|share\s+this\s+with|save\s+this\s+for|follow\s+for\s+more|did\s+you\s+know)\b",
    re.IGNORECASE,
)


def evaluate_product_selling_gate(transcript, caption="", title="", source_url=""):
    """
    `M2`: Software / Web-Product Relevance & 3-Tier Sell-Intensity Classifier (`HARD_SELL` | `MEDIUM_SELL` | `SOFT_SELL`).
      - `HARD_SELL`: Direct product pitch / feature-stack ad from the opening beats.
      - `MEDIUM_SELL`: 75-85% actionable workflow, open-source stack, UX/copy teardown, or problem->fix lesson first,
                       with a natural 15-25% product/brand tie-in or resource DM CTA at the close.
      - `HARD_SELL`: Calls out the product/brand/domain early & throughout (first 65% of speech) alongside a live product demo.
      - `MEDIUM_SELL`: Entertaining story/challenge/roast first (ZERO product/domain mention in first 65% of speech), calling out the product/domain or CTA ONLY at the very end.
      - `SOFT_SELL`: 100% pure entertaining story, phenomenon, or visual game with ZERO verbal product/domain callout in speech (product only shown visually for ~1-2s or subtle caption/profile context).
    Rejects off-domain general trivia, politics, history, physical-goods e-commerce (e.g. coffee beans), or celebrity gossip.
    """
    combined = " \n ".join(part for part in [title or "", caption or "", transcript or ""] if part).strip()
    if not combined:
        return {
            "passed": False,
            "sellIntensity": "NONE",
            "artifactSignals": [],
            "conversionSignals": [],
            "domainsDetected": [],
            "hasCommentKeywordCta": False,
            "triviaSignals": [],
            "reason": "Empty transcript and caption — no software, UI, or web-product signal detected",
        }

    domains = sorted(set(m.group(0).strip().lower() for m in DOMAIN_OR_URL_RE.finditer(combined)))
    non_social_domains = [
        d for d in domains
        if not any(s in d for s in ("instagram.com", "tiktok.com", "youtube.com", "youtu.be", "facebook.com", "twitter.com", "x.com"))
    ]

    artifact_signals = []
    for label, rx in PRODUCT_ARTIFACT_PATTERNS:
        if label == "domain_or_url":
            if non_social_domains:
                artifact_signals.append(f"domain:{non_social_domains[0]}")
            continue
        m = rx.search(combined)
        if m:
            artifact_signals.append(f"{label}:{m.group(0).strip()[:36]}")

    conversion_signals = []
    has_comment_cta = False
    for label, rx in PRODUCT_CONVERSION_OR_DEMO_PATTERNS:
        m = rx.search(combined)
        if m:
            conversion_signals.append(f"{label}:{m.group(0).strip()[:36]}")
            if label == "comment_keyword_cta":
                has_comment_cta = True

    trivia_hits = [m.group(0).strip() for m in GENERAL_TRIVIA_NON_PRODUCT_RE.finditer(combined)]
    if trivia_hits and not non_social_domains and not has_comment_cta:
        return {
            "passed": False,
            "sellIntensity": "NONE",
            "artifactSignals": artifact_signals,
            "conversionSignals": conversion_signals,
            "domainsDetected": non_social_domains,
            "hasCommentKeywordCta": has_comment_cta,
            "triviaSignals": trivia_hits,
            "reason": f"Rejected GENERAL_TRIVIA_NON_PRODUCT ({', '.join(trivia_hits[:2])}) — general trivia/news outside software/web product domain",
        }

    domain_topic_hits = sorted(set(m.group(0).lower() for m in SOFTWARE_DOMAIN_TOPIC_RE.finditer(combined)))
    has_soft_share_cta = bool(SHARE_SAVE_SOFT_CTA_RE.search(combined))

    # Classify Sell Intensity (`HARD_SELL` vs `MEDIUM_SELL` vs `SOFT_SELL` — Strict v5.2 Verbal Placement Rule)
    speech_text = (transcript or "").strip()
    early_speech = speech_text[: max(1, int(len(speech_text) * 0.65))]
    late_speech = speech_text[max(0, int(len(speech_text) * 0.65)) :]
    spoken_domains = [
        d.strip().lower() for d in DOMAIN_OR_URL_RE.findall(speech_text)
        if not any(s in d.lower() for s in ("instagram.com", "tiktok.com", "youtube.com", "youtu.be"))
    ]
    early_hard_pitch = bool(re.search(
        r"\b(?:introducing|it'?s called|i built|we built|pre-?order|buy now|sign up today|try it right now|"
        r"with automated booking|your business works even when|watch\s+[A-Z]\w+\s+(?:fix|save|turn|build))\b",
        early_speech,
        re.IGNORECASE,
    )) or bool(DOMAIN_OR_URL_RE.search(early_speech))
    late_only_callout = (not early_hard_pitch) and (
        len(spoken_domains) >= 1
        or bool(re.search(r"\b(?:dot\s+com|comment\s+[a-z0-9]{2,15}|link\s+in\s+bio|try\s+yours|check\s+yours|test\s+yours)\b", late_speech, re.IGNORECASE))
    )

    direct_product_match = (
        (len(artifact_signals) >= 1 and len(conversion_signals) >= 1)
        or len(non_social_domains) >= 1
        or len(artifact_signals) >= 2
    )

    if direct_product_match and early_hard_pitch:
        sell_intensity = "HARD_SELL"
        passed = True
        reason = f"Verified HARD_SELL (product called out early/throughout + demo: {', '.join((artifact_signals + conversion_signals)[:3])})"
    elif late_only_callout and (direct_product_match or len(domain_topic_hits) >= 1):
        sell_intensity = "MEDIUM_SELL"
        passed = True
        reason = f"Verified MEDIUM_SELL (entertaining story first -> product/CTA called out at very end only: {', '.join((artifact_signals + conversion_signals + domain_topic_hits)[:3])})"
    elif len(spoken_domains) == 0 and not early_hard_pitch and (len(domain_topic_hits) >= 2 or direct_product_match):
        sell_intensity = "SOFT_SELL"
        passed = True
        reason = f"Verified SOFT_SELL (zero verbal product callout; entertaining story + brief visual cameo: {', '.join((domain_topic_hits + artifact_signals)[:4])})"
    elif direct_product_match or (len(domain_topic_hits) >= 2 and (has_comment_cta or len(conversion_signals) >= 1 or len(artifact_signals) >= 1)):
        sell_intensity = "MEDIUM_SELL"
        passed = True
        reason = f"Verified MEDIUM_SELL value-first breakdown + end tie-in ({', '.join((artifact_signals + conversion_signals + domain_topic_hits)[:3])})"
    else:
        sell_intensity = "NONE"
        passed = False
        reason = "Rejected NON_PRODUCT_REEL — neither a software/web product pitch nor a software/UI/mechanism value reel"

    return {
        "passed": passed,
        "sellIntensity": sell_intensity,
        "artifactSignals": artifact_signals,
        "conversionSignals": conversion_signals,
        "domainTopicSignals": domain_topic_hits[:6],
        "domainsDetected": non_social_domains,
        "hasCommentKeywordCta": has_comment_cta,
        "triviaSignals": trivia_hits,
        "reason": reason,
    }


STORYLINE_ARCHETYPE_PATTERNS = [
    (
        "BLIND_AB_MYSTERY",
        re.compile(
            r"\b(?:same\s+\w+\s+twice|made\s+the\s+same|version\s+a\b|ad\s+a\b|reel\s+a\b|"
            r"almost\s+identical|spot\s+the\s+difference|only\s+one\s+thing\s+(?:changed|moved)|"
            r"same\s+script|same\s+video|two\s+identical)\b",
            re.IGNORECASE,
        ),
        "Twin side-by-side mystery: hold 2 identical inputs with opposite outcomes, build suspense, then expose the 1 hidden variable.",
    ),
    (
        "INTERACTIVE_EYE_TEST",
        re.compile(
            r"\b(?:look\s+closely|can\s+you\s+(?:spot|tell|see)|stare\s+at|pause\s+and\s+check|"
            r"one\s+in\s+(?:twelve|12)|eye\s+test|which\s+(?:button|one)\s+is|try\s+reading\s+this)\b",
            re.IGNORECASE,
        ),
        "Viewer perception test: put the viewer through a 3-second visual eye-test on screen first, then reveal what their eyes missed.",
    ),
    (
        "LIVE_TEARDOWN_REWRITE",
        re.compile(
            r"\b(?:open\s+your\s+(?:profile|app|site)|check\s+your\s+top|let'?s\s+(?:fix|audit|rewrite)|"
            r"here'?s\s+why\s+your|bad\s+vs\s+good|before\s+and\s+after|if\s+yours\s+looks\s+like\s+this|"
            r"if\s+one\s+emails\s+your|audit\s+any)\b",
            re.IGNORECASE,
        ),
        "3-second live audit/teardown: challenge the viewer to inspect a real screen, expose the red flag live, and rewrite/fix it on camera.",
    ),
    (
        "VALUE_STACK_BLUEPRINT",
        re.compile(
            r"\b(?:three\s+(?:steps|tools|rules|layers)|five\s+(?:steps|agents|jobs)|step\s+one|"
            r"first\s+one\s+\w+|open[- ]source\s+stack|full\s+workflow|exact\s+stack|here'?s\s+the\s+stack)\b",
            re.IGNORECASE,
        ),
        "85% value stack / numbered blueprint: teach a 3-5 part system or checklist step-by-step, revealing the tool naturally as the final unlock.",
    ),
    (
        "MYTH_VS_REALITY_BUST",
        re.compile(
            r"\b(?:everyone\s+thinks|most\s+people\s+blame|stop\s+blaming|isn'?t\s+your\s+algorithm|"
            r"not\s+the\s+algorithm|myth|you\s+think\s+your|nobody\s+tells\s+you\s+that)\b",
            re.IGNORECASE,
        ),
        "Myth vs. reality bust: challenge what creators/devs blame by default, prove the real culprit visually, then show the clean fix.",
    ),
    (
        "MECHANISM_CURIOSITY",
        re.compile(
            r"\b(?:has\s+no\s+idea\s+what|under\s+the\s+hood|secretly\s+(?:crops|hides|throws)|"
            r"how\s+\w+\s+actually\s+works|sell\s+more\s+tickets|called\s+a\s+\w+|every\s+time\s+you\s+tap|"
            r"behind\s+the\s+scenes|hidden\s+math)\b",
            re.IGNORECASE,
        ),
        "Pure mechanism curiosity: open with a counter-intuitive platform truth or hidden math (zero founder pitch), proving it visually.",
    ),
    (
        "PAIN_TO_PRODUCT_DEMO",
        re.compile(
            r"\b(?:so\s+i\s+built|i\s+built\s+(?:a|one|this)|we\s+built|it'?s\s+called|"
            r"i\s+got\s+tired\s+of|i\s+seriously\s+hated)\b",
            re.IGNORECASE,
        ),
        "Direct builder speedrun (HARD_SELL cap <= 1 per batch): sharp workflow pain -> live product demo -> direct CTA.",
    ),
]


def _summarize_clause_move(clause, role):
    c = (clause or "").strip()
    if not c:
        return f"{role}: concise visual beat"
    low = c.lower()
    if "?" in c:
        return f"{role}: curiosity question ('{c[:56]}')"
    if re.search(r"\b\d+(?:\.\d+)?%|\$\d+|\b\d+\b", low):
        return f"{role}: concrete number/contrast proof ('{c[:56]}')"
    if re.search(r"\b(?:but|until|except|turns out|actually)\b", low):
        return f"{role}: sharp twist/contradiction ('{c[:56]}')"
    return f"{role}: '{c[:56]}'"


def extract_storyline_dna(transcript, caption="", sell_intensity="MEDIUM_SELL"):
    """
    Extracts structured storyline archetype + evolving 4-beat narrative skeleton from any Reel transcript
    so weekly scraped winners teach `viral-remotion-reels` NEW story structures over time (not just visual styles).
    """
    text = (transcript or caption or "").strip()
    clauses = [s.strip() for s in re.split(r"(?<=[.?!])\s+", text) if s.strip()]
    matched_arch = None
    matched_desc = ""

    for arch_id, rx, desc in STORYLINE_ARCHETYPE_PATTERNS:
        # Never assign PAIN_TO_PRODUCT_DEMO to a SOFT_SELL reel
        if arch_id == "PAIN_TO_PRODUCT_DEMO" and sell_intensity == "SOFT_SELL":
            continue
        if rx.search(text):
            matched_arch = arch_id
            matched_desc = desc
            break

    if not matched_arch:
        if sell_intensity == "SOFT_SELL":
            matched_arch = "MECHANISM_CURIOSITY"
            matched_desc = "Pure mechanism curiosity: reveal a surprising hidden behavior visually with zero sales pitch."
        elif sell_intensity == "HARD_SELL":
            matched_arch = "PAIN_TO_PRODUCT_DEMO"
            matched_desc = "Direct workflow pain -> live product demo -> crisp CTA (max 1 per batch)."
        else:
            # Evolving dynamic archetype tag derived from opening rhetorical move so new IG formats surface automatically!
            first_low = (clauses[0] if clauses else "").lower()
            if "?" in first_low:
                matched_arch = "EMERGING_QUESTION_HOOK_ARC"
            elif re.match(r"^(?:stop|never|don'?t)\b", first_low):
                matched_arch = "EMERGING_PATTERN_INTERRUPT_ARC"
            elif re.search(r"\b\d+\b", first_low):
                matched_arch = "EMERGING_DATA_PROOF_ARC"
            else:
                matched_arch = "EMERGING_OBSERVATION_ARC"
            matched_desc = "Emerging scraped IG narrative structure derived directly from high-outlier transcript beats."

    opening = clauses[0] if len(clauses) >= 1 else ""
    escalation = clauses[1] if len(clauses) >= 2 else opening
    pivot = clauses[len(clauses) // 2] if len(clauses) >= 3 else escalation
    payoff = clauses[-1] if len(clauses) >= 1 else ""

    forbids_founder_pitch = sell_intensity != "HARD_SELL" and matched_arch != "PAIN_TO_PRODUCT_DEMO"

    return {
        "storyArchetype": matched_arch,
        "sellIntensity": sell_intensity,
        "archetypeSummary": matched_desc,
        "forbidsFounderBuiltPitch": forbids_founder_pitch,
        "narrativeSkeleton": {
            "openingMove": _summarize_clause_move(opening, "Beat 1 (Hook)"),
            "escalationMove": _summarize_clause_move(escalation, "Beat 2 (Tension/Setup)"),
            "pivotMove": _summarize_clause_move(pivot, "Beat 3 (Visual Twist/Mechanism)"),
            "payoffMove": _summarize_clause_move(payoff, "Beat 4 (Payoff/CTA)"),
        },
    }


NON_LATIN_SCRIPT_RE = re.compile(r"[\u0400-\u04FF\u0600-\u06FF\u0900-\u097F\u4E00-\u9FFF\u3040-\u30FF\uAC00-\uD7AF]")
ENGLISH_STOPWORDS = {
    "the", "and", "to", "you", "your", "it", "is", "for", "with", "this",
    "that", "in", "on", "of", "how", "can", "my", "we", "built", "free", "open",
}


def _is_english_copy(transcript, caption="", language_code=""):
    lang = (language_code or "").strip().lower()
    if lang and lang not in ("en", "eng", "en-us", "en-gb"):
        return False, f"Detected non-English audio language_code='{lang}'"
    sample = f"{transcript or ''} {(caption or '')[:200]}".strip()
    if not sample:
        return True, "ok"
    non_latin = len(NON_LATIN_SCRIPT_RE.findall(sample))
    alpha = sum(1 for ch in sample if ch.isalpha())
    if alpha > 15 and (non_latin / alpha) > 0.15:
        return False, "Non-English script detected (Cyrillic/Arabic/Devanagari/CJK)"
    low_words = [re.sub(r"[^a-z]", "", w.lower()) for w in (transcript or "").split()]
    low_words = [w for w in low_words if w]
    if len(low_words) >= 20:
        eng_hits = sum(1 for w in low_words if w in ENGLISH_STOPWORDS)
        if (eng_hits / len(low_words)) < 0.08:
            return False, "Spoken narration is not English (Romanized non-English speech detected)"
    return True, "ok"


def pre_screen_metadata_for_download(post):
    """
    Fast Stage-0 check on scraped post metadata (title/caption) BEFORE spending network/ffmpeg/STT budget:
      - Hard-rejects obvious vlog/meme/talking-head/gaming hashtag dumps, non-English captions, and pure trivia topics.
      - Scores `productIntentPriority` (0..3) so candidate downloads inspect high-likelihood product-selling Reels first!
    """
    text = f"{post.get('title', '')}\n{post.get('caption', '')}".strip()
    if BANNED_METADATA_TAGS_RE.search(text):
        return False, -1, "Banned off-theme hashtag (#talkinghead/#meme/#vlog/#3dcartoon)"
    eng_ok, eng_reason = _is_english_copy("", caption=text)
    if not eng_ok:
        return False, -1, eng_reason

    trivia = GENERAL_TRIVIA_NON_PRODUCT_RE.search(text)
    has_domain = bool(DOMAIN_OR_URL_RE.search(text))
    has_product_word = bool(re.search(
        r"\b(?:saas|tool|web\s*app|website|app|plugin|extension|built|dashboard|ai|automate|comment|free|link\s+in\s+bio)\b",
        text,
        re.IGNORECASE,
    ))
    if trivia and not has_domain and not has_product_word:
        return False, -1, f"Trivia/news caption ({trivia.group(0)}) with zero product signals"

    priority = (2 if has_domain else 0) + (1 if has_product_word else 0)
    return True, priority, "ok"


def evaluate_mimic_gate(
    transcript,
    duration_sec,
    mp4_path=None,
    caption="",
    title="",
    video_metrics=None,
    multimodal_rubric_score=None,
    thresholds=None,
    language_code="",
):
    """
    Full 5-Point "Are We Trying to Mimic This?" Pass/Fail Gate (`M1-M5`).
    ALL 5 checks must pass before a candidate enters Stage-2 Views/Likes/Outlier ranking!
    """
    cfg = thresholds or {}
    min_dur = float(cfg.get("minDurationSeconds", 14.0))
    max_dur = float(cfg.get("maxDurationSeconds", 96.0))
    min_words = int(cfg.get("minSpokenWords", 32))
    min_wpm = float(cfg.get("minWpm", 105.0))
    max_wpm = float(cfg.get("maxWpm", 235.0))
    min_hook = float(cfg.get("minHookScore", 45.0))
    min_craft = float(cfg.get("minMachineCraftScore", 72.0))
    min_rubric_discovery = float(cfg.get("minDiscoveryRubricScore", 80.0))
    min_rubric_weekly = float(cfg.get("minWeeklyBenchmarkRubricScore", 85.0))

    combined_meta = f"{title or ''}\n{caption or ''}"
    banned_tag_match = BANNED_METADATA_TAGS_RE.search(combined_meta)

    # ── M1: 100% Faceless Designed UI / Motion Graphics ──
    canvas_probe = {
        "structuredCanvasRatio": 1.0,
        "talkingHeadFrameRatio": 0.0,
        "detectedStyleHint": "minimalistic",
        "passesCanvasGate": True,
        "facelessVerified": True,
    }
    if mp4_path and os.path.exists(mp4_path):
        canvas_probe = measure_canvas_grid_discipline(mp4_path, duration_sec=duration_sec)

    m1_reasons = []
    if banned_tag_match:
        m1_reasons.append(f"Banned non-motion-UI tag ({banned_tag_match.group(0)})")
    if not canvas_probe["facelessVerified"]:
        m1_reasons.append(
            f"Detected human talking-head / live camera skin-shading across {int(canvas_probe['talkingHeadFrameRatio']*100)}% of frames"
        )
    if canvas_probe["structuredCanvasRatio"] < float(cfg.get("minStructuredCanvasRatio", 0.50)):
        m1_reasons.append(
            f"Rejected NON_GRID_FOOTAGE (studio canvas uniformity {canvas_probe['structuredCanvasRatio']} < 0.50 — camera/meme/B-roll footage)"
        )
    m1_pass = len(m1_reasons) == 0

    # ── M2: Sells or Demos a Website / Software Product ──
    m2 = evaluate_product_selling_gate(transcript, caption=caption, title=title)
    m2_pass = m2["passed"]

    # ── M3: Voiced Hook -> Problem -> Visual Proof -> CTA (14s-70s, English) ──
    m3_reasons = []
    eng_ok, eng_reason = _is_english_copy(transcript, caption=caption, language_code=language_code)
    if not eng_ok:
        m3_reasons.append(f"Rejected NON_ENGLISH_REEL ({eng_reason})")
    clean_words = [w for w in (transcript or "").strip().split() if not (w.startswith("[") and w.endswith("]"))]
    word_count = len(clean_words)
    wpm = round((word_count / max(1.0, duration_sec)) * 60.0, 1)

    if duration_sec < min_dur or duration_sec > max_dur:
        m3_reasons.append(f"Duration {duration_sec:.1f}s outside {min_dur:.0f}s-{max_dur:.0f}s short-form window")

    if word_count < min_words:
        m3_reasons.append(
            f"Rejected SILENT_PORTFOLIO_MONTAGE ({word_count} spoken words < {min_words} minimum; requires voiced narration)"
        )
    elif wpm < min_wpm or wpm > max_wpm:
        m3_reasons.append(f"Abnormal speech cadence ({wpm} WPM outside {min_wpm:.0f}-{max_wpm:.0f} WPM conversational range)")

    joined_speech = " ".join(clean_words)
    sentences = [s.strip() for s in re.split(r"[.!?]+", joined_speech) if s.strip()]
    hook_candidates = sentences[:3] if sentences else []
    h_score = 0.0
    hook_dealbreakers = []
    if hook_candidates:
        scored_hooks = [hookscore.run(s) for s in hook_candidates]
        best_h = max(scored_hooks, key=lambda x: x[1])
        h_score = round(best_h[1], 1)
        hook_dealbreakers = scored_hooks[0][3]
    if h_score < min_hook:
        m3_reasons.append(f"Weak/preamble opening hook ({h_score:.1f} < {min_hook:.1f})")
    if any("Greeting" in d or "stop scrolling" in d for d in hook_dealbreakers):
        m3_reasons.append(f"Hook dealbreaker ({hook_dealbreakers[0]})")
    if len(sentences) < 3 and word_count >= min_words:
        m3_reasons.append("Missing multi-step Hook -> Problem/Proof -> Payoff sentence progression (<3 clauses)")

    tail_text = " ".join(sentences[-2:]) + " " + (caption or "")
    has_payoff_close = bool(CTA_CLOSE_RE.search(tail_text)) or m2["passed"]
    if not has_payoff_close:
        m3_reasons.append("Missing clear product payoff or CTA close")
    m3_pass = len(m3_reasons) == 0

    # ── M4: Replicable in Our 50-Component Remotion Motion-UI Engine ──
    m4_reasons = []
    vm = video_metrics or {}
    res_str = vm.get("resolution", "1080x1920")
    if "x" in str(res_str):
        try:
            rw, rh = [int(x) for x in str(res_str).split("x")[:2]]
            if rw > rh:
                m4_reasons.append(f"Landscape {res_str} video — not vertical 9:16 short-form")
        except Exception:
            pass
    avg_cut = vm.get("avg_sec_per_cut")
    if avg_cut is not None and duration_sec >= 20.0:
        if float(avg_cut) < 0.65:
            m4_reasons.append(f"Hyper-strobe meme editing ({avg_cut}s/cut < 0.65s)")
    if not m1_pass:
        m4_reasons.append("Fails structured design-system canvas requirement for Remotion replication")
    style_hint = canvas_probe["detectedStyleHint"]
    recommended_primitives = STYLE_PRIMITIVE_MAP.get(style_hint, STYLE_PRIMITIVE_MAP["minimalistic"])
    m4_pass = len(m4_reasons) == 0

    # ── M5: Craft Floor (Machine Pre-Score >= 72 + Multimodal RUBRIC.md >= 80 / >= 85) ──
    slop_human_score = 82.0
    if slop_detect is not None and word_count >= 25:
        try:
            lex_path = str(SKILL_ROOT / "data" / "slop.json")
            with open(lex_path, encoding="utf-8") as lf:
                lex = json.load(lf)
            _, slop_overall, _ = slop_detect.run(joined_speech, lex, reel_mode=True)
            slop_human_score = float(slop_overall)
        except Exception:
            slop_human_score = 80.0

    wpm_sweet = 100.0 if 130 <= wpm <= 195 else (82.0 if 105 <= wpm <= 235 else 35.0)
    cut_sweet = 92.0
    if avg_cut is not None:
        cut_sweet = 100.0 if 1.4 <= float(avg_cut) <= 4.5 else (80.0 if 0.9 <= float(avg_cut) <= 9.5 else 55.0)
    pacing_score = 0.55 * wpm_sweet + 0.45 * cut_sweet

    machine_craft_score = round(
        0.30 * (canvas_probe["structuredCanvasRatio"] * 100.0)
        + 0.25 * min(100.0, max(0.0, h_score * 1.1))
        + 0.25 * slop_human_score
        + 0.20 * pacing_score,
        1,
    )

    m5_reasons = []
    if machine_craft_score < min_craft:
        m5_reasons.append(f"Machine craft score {machine_craft_score} < {min_craft} floor")
    if multimodal_rubric_score is not None and float(multimodal_rubric_score) < min_rubric_discovery:
        m5_reasons.append(
            f"Multimodal RUBRIC.md score {multimodal_rubric_score} < {min_rubric_discovery} craft floor"
        )
    m5_machine_pass = machine_craft_score >= min_craft
    m5_multimodal_status = (
        "PASSED" if (multimodal_rubric_score is not None and float(multimodal_rubric_score) >= min_rubric_discovery)
        else "FAILED" if (multimodal_rubric_score is not None)
        else "PENDING_MULTIMODAL_REVIEW"
    )
    m5_pass = m5_machine_pass and (m5_multimodal_status != "FAILED")

    all_reasons = []
    if not m1_pass:
        all_reasons.extend([f"[M1] {r}" for r in m1_reasons])
    if not m2_pass:
        all_reasons.append(f"[M2] {m2['reason']}")
    if not m3_pass:
        all_reasons.extend([f"[M3] {r}" for r in m3_reasons])
    if not m4_pass:
        all_reasons.extend([f"[M4] {r}" for r in m4_reasons])
    if not m5_pass:
        all_reasons.extend([f"[M5] {r}" for r in m5_reasons])

    eligible = m1_pass and m2_pass and m3_pass and m4_pass and m5_pass
    weekly_benchmark_ready = (
        eligible
        and multimodal_rubric_score is not None
        and float(multimodal_rubric_score) >= min_rubric_weekly
    )
    snowball_ready = (
        eligible
        and multimodal_rubric_score is not None
        and float(multimodal_rubric_score) >= min_rubric_discovery
    )

    storyline_dna = extract_storyline_dna(
        transcript=transcript,
        caption=caption,
        sell_intensity=m2.get("sellIntensity", "NONE"),
    )

    return {
        "mimicEligible": eligible,
        "eligibleForMultimodalRubric": eligible,
        "weeklyBenchmarkReady": weekly_benchmark_ready,
        "snowballAccountReady": snowball_ready,
        "sellIntensity": m2.get("sellIntensity", "NONE"),
        "storyArchetype": storyline_dna["storyArchetype"],
        "storylineDna": storyline_dna,
        "targetTheme": "DESIGNED_MOTION_UI_PRODUCT_DEMO",
        "detectedStyleHint": style_hint,
        "recommendedCatalogPrimitives": recommended_primitives,
        "gates": {
            "M1_facelessMotionUi": {
                "passed": m1_pass,
                "canvasProbe": canvas_probe,
                "reasons": m1_reasons,
            },
            "M2_sellsOrDemosProduct": m2,
            "M3_voicedHookProofCta": {
                "passed": m3_pass,
                "wordCount": word_count,
                "wpm": wpm,
                "hookScore": h_score,
                "sentenceCount": len(sentences),
                "hasPayoffClose": has_payoff_close,
                "reasons": m3_reasons,
            },
            "M4_replicableInRemotion": {
                "passed": m4_pass,
                "styleId": style_hint,
                "recommendedPrimitives": recommended_primitives,
                "reasons": m4_reasons,
            },
            "M5_craftFloor": {
                "passed": m5_pass,
                "machineCraftScore": machine_craft_score,
                "slopHumanVoiceScore": round(slop_human_score, 1),
                "multimodalRubricScore": multimodal_rubric_score,
                "multimodalStatus": m5_multimodal_status,
                "reasons": m5_reasons,
            },
        },
        "wordCount": word_count,
        "wpm": wpm,
        "hookScore": h_score,
        "machineCraftScore": machine_craft_score,
        "canvasProbe": canvas_probe,
        "rejectReasons": all_reasons,
    }


def prefilter_candidate_theme(transcript, duration_sec, mp4_path=None, caption="", title="", video_metrics=None):
    """Backwards-compatible wrapper around the v4.0 5-Point `M1-M5` Mimic-Eligibility Gate."""
    return evaluate_mimic_gate(
        transcript=transcript,
        duration_sec=duration_sec,
        mp4_path=mp4_path,
        caption=caption,
        title=title,
        video_metrics=video_metrics,
    )


# ── 3. Stage-2 Performance Ranking (ONLY Among `M1-M5` Mimic-Eligible Survivors) ──

def compute_performance_score(candidate):
    """
    Scores a Mimic-Eligible (`M1-M5`) Reel strictly on audience distribution & conversion proof:
      - `outlier_multiple` (`views / account_median_views`, up to 45 pts)
      - `views` (log10 cold reach, up to 20 pts)
      - `likes` & `like_rate_pct` (up to 15 pts)
      - `comments` & `comment_rate_pct` + `"Comment <KEYWORD>"` product-CTA bonus (up to 20 pts)
    """
    views = max(1, int(candidate.get("views") or 0))
    likes = max(0, int(candidate.get("likes") or 0))
    comments = max(0, int(candidate.get("comments") or 0))
    med_views = int(candidate.get("account_median_views") or 0)
    outlier_mult = float(candidate.get("outlier_multiple") or (round(views / med_views, 2) if med_views > 0 else 1.0))

    like_rate_pct = round((likes / views) * 100.0, 2) if likes > 0 else 0.0
    comment_rate_pct = round((comments / views) * 100.0, 3) if comments > 0 else 0.0

    mimic = candidate.get("mimic_gate") or candidate.get("theme_prefilter") or {}
    m2 = (mimic.get("gates") or {}).get("M2_sellsOrDemosProduct") or {}
    has_comment_cta = bool(m2.get("hasCommentKeywordCta"))

    outlier_pts = min(45.0, math.log2(max(1.0, outlier_mult) + 1.0) * 16.0)
    reach_pts = min(20.0, max(0.0, (math.log10(max(100, views)) - 3.0) * 6.67))
    like_pts = min(15.0, like_rate_pct * 2.5) if likes > 0 else min(7.5, outlier_pts * 0.15)
    comment_pts = (
        min(20.0, comment_rate_pct * 25.0 + (4.0 if has_comment_cta else 0.0))
        if comments > 0
        else (4.0 if has_comment_cta else 0.0)
    )

    total = round(outlier_pts + reach_pts + like_pts + comment_pts, 1)
    return {
        "performanceScore": total,
        "outlierMultiple": round(outlier_mult, 2),
        "views": views,
        "likes": likes,
        "comments": comments,
        "likeRatePct": like_rate_pct,
        "commentRatePct": comment_rate_pct,
        "hasCommentKeywordCta": has_comment_cta,
        "breakdown": {
            "outlierPoints": round(outlier_pts, 1),
            "reachPoints": round(reach_pts, 1),
            "likePoints": round(like_pts, 1),
            "commentPoints": round(comment_pts, 1),
        },
    }


def rank_mimic_survivors(candidates):
    """
    Filters strictly to `mimicEligible == True` survivors and ranks them by:
      1. Verified Multimodal `RUBRIC.md` pass (`>= 80`) over unreviewed candidates
      2. Composite `performanceScore` (`outlier_multiple` + `views` + `likes` + `comments`)
      3. `outlier_multiple` & raw `views` tie-breakers
    """
    survivors = []
    for c in candidates:
        gate = c.get("mimic_gate") or c.get("theme_prefilter") or {}
        if not gate.get("mimicEligible", gate.get("eligibleForMultimodalRubric", False)):
            continue
        perf = compute_performance_score(c)
        rubric_score = ((gate.get("gates") or {}).get("M5_craftFloor") or {}).get("multimodalRubricScore")
        enriched = {
            **c,
            "outlier_multiple": perf["outlierMultiple"],
            "like_rate_pct": perf["likeRatePct"],
            "comment_rate_pct": perf["commentRatePct"],
            "performance_ranking": perf,
        }
        survivors.append((
            1 if (rubric_score is not None and float(rubric_score) >= 80.0) else 0,
            perf["performanceScore"],
            perf["outlierMultiple"],
            perf["views"],
            enriched,
        ))

    survivors.sort(key=lambda item: (-item[0], -item[1], -item[2], -item[3]))
    ranked_list = []
    for rank_idx, (_, _, _, _, row) in enumerate(survivors, 1):
        row["mimic_rank"] = rank_idx
        gate = row.get("mimic_gate") or row.get("theme_prefilter") or {}
        row["sell_intensity"] = gate.get("sellIntensity") or ((gate.get("gates") or {}).get("M2_sellsOrDemosProduct") or {}).get("sellIntensity", "MEDIUM_SELL")
        row["story_archetype"] = gate.get("storyArchetype") or (gate.get("storylineDna") or {}).get("storyArchetype") or "EMERGING_OBSERVATION_ARC"
        ranked_list.append(row)
    return ranked_list


def _percentile_rank(value, sorted_vals):
    """Mid-rank percentile (0.0 - 100.0) of `value` inside `sorted_vals`."""
    n = len(sorted_vals)
    if n == 0:
        return None
    if n == 1:
        return 100.0
    below = sum(1 for x in sorted_vals if x < value)
    equal = sum(1 for x in sorted_vals if x == value)
    return round(((below + 0.5 * equal) / n) * 100.0, 1)


def _quantile(sorted_vals, q):
    if not sorted_vals:
        return None
    idx = min(len(sorted_vals) - 1, max(0, int(round((len(sorted_vals) - 1) * q))))
    return round(float(sorted_vals[idx]), 2)


def compute_performance_percentiles(target_items, reference_pool=None):
    """
    Computes overall AND per-category performance percentiles (0-100) for every Reel
    in `target_items` against `reference_pool` (all scraped Reels in the batch):
      - Overall composite `performanceScore` percentile (`overallPct`)
      - Per-metric category percentiles: `viewsPct`, `outlierMultiplePct`, `likesPct`,
        `likeRatePctile`, `commentsPct`, `commentRatePctile`
      - Within-group category percentiles: `withinDiscoveryCategoryPct` (`watchlist` vs
        `broad_discovery`), `withinSellTierPct` (`HARD_SELL`/`MEDIUM_SELL`/`SOFT_SELL`),
        and `withinArchetypePct` (`story_archetype`).
    Returns `(enriched_items, pool_summary)`.
    """
    pool = reference_pool if reference_pool is not None else target_items
    if not pool:
        return list(target_items), {"poolSize": 0}

    pool_perfs = []
    for item in pool:
        perf = item.get("performance_ranking") or compute_performance_score(item)
        bucket = item.get("bucket") or ("watchlist" if item.get("is_watchlist_account") else "broad_discovery")
        sell_tier = item.get("sell_intensity") or (item.get("mimic_gate") or {}).get("sellIntensity")
        arch = item.get("story_archetype") or (item.get("mimic_gate") or {}).get("storyArchetype")
        pool_perfs.append({
            "perf": perf,
            "bucket": bucket,
            "sell_tier": sell_tier,
            "arch": arch,
        })

    def _sorted_metric(key, subset=None):
        src = subset if subset is not None else pool_perfs
        return sorted(float(p["perf"].get(key) or 0.0) for p in src)

    all_overall = _sorted_metric("performanceScore")
    all_views = _sorted_metric("views")
    all_outlier = _sorted_metric("outlierMultiple")
    all_likes = _sorted_metric("likes")
    all_like_rate = _sorted_metric("likeRatePct")
    all_comments = _sorted_metric("comments")
    all_comment_rate = _sorted_metric("commentRatePct")

    by_bucket = {}
    by_sell = {}
    by_arch = {}
    for p in pool_perfs:
        by_bucket.setdefault(p["bucket"], []).append(p)
        if p["sell_tier"]:
            by_sell.setdefault(p["sell_tier"], []).append(p)
        if p["arch"]:
            by_arch.setdefault(p["arch"], []).append(p)

    enriched = []
    for item in target_items:
        perf = item.get("performance_ranking") or compute_performance_score(item)
        bucket = item.get("bucket") or ("watchlist" if item.get("is_watchlist_account") else "broad_discovery")
        sell_tier = item.get("sell_intensity") or (item.get("mimic_gate") or {}).get("sellIntensity")
        arch = item.get("story_archetype") or (item.get("mimic_gate") or {}).get("storyArchetype")

        pcts = {
            "poolSize": len(pool_perfs),
            "overallPct": _percentile_rank(float(perf.get("performanceScore") or 0.0), all_overall),
            "viewsPct": _percentile_rank(float(perf.get("views") or 0.0), all_views),
            "outlierMultiplePct": _percentile_rank(float(perf.get("outlierMultiple") or 0.0), all_outlier),
            "likesPct": _percentile_rank(float(perf.get("likes") or 0.0), all_likes),
            "likeRatePctile": _percentile_rank(float(perf.get("likeRatePct") or 0.0), all_like_rate),
            "commentsPct": _percentile_rank(float(perf.get("comments") or 0.0), all_comments),
            "commentRatePctile": _percentile_rank(float(perf.get("commentRatePct") or 0.0), all_comment_rate),
            "discoveryCategory": bucket,
            "withinDiscoveryCategoryPct": _percentile_rank(
                float(perf.get("performanceScore") or 0.0),
                _sorted_metric("performanceScore", by_bucket.get(bucket, [])),
            ),
        }
        if sell_tier and sell_tier in by_sell:
            pcts["sellTierCategory"] = sell_tier
            pcts["withinSellTierPct"] = _percentile_rank(
                float(perf.get("performanceScore") or 0.0),
                _sorted_metric("performanceScore", by_sell[sell_tier]),
            )
        if arch and arch in by_arch:
            pcts["archetypeCategory"] = arch
            pcts["withinArchetypePct"] = _percentile_rank(
                float(perf.get("performanceScore") or 0.0),
                _sorted_metric("performanceScore", by_arch[arch]),
            )

        enriched.append({**item, "performance_percentiles": pcts})

    pool_summary = {
        "poolSize": len(pool_perfs),
        "metrics": {
            "overallScore": {"p25": _quantile(all_overall, 0.25), "p50": _quantile(all_overall, 0.50), "p75": _quantile(all_overall, 0.75), "p90": _quantile(all_overall, 0.90), "max": _quantile(all_overall, 1.0)},
            "views": {"p25": _quantile(all_views, 0.25), "p50": _quantile(all_views, 0.50), "p75": _quantile(all_views, 0.75), "p90": _quantile(all_views, 0.90), "max": _quantile(all_views, 1.0)},
            "outlierMultiple": {"p25": _quantile(all_outlier, 0.25), "p50": _quantile(all_outlier, 0.50), "p75": _quantile(all_outlier, 0.75), "p90": _quantile(all_outlier, 0.90), "max": _quantile(all_outlier, 1.0)},
            "likes": {"p25": _quantile(all_likes, 0.25), "p50": _quantile(all_likes, 0.50), "p75": _quantile(all_likes, 0.75), "p90": _quantile(all_likes, 0.90), "max": _quantile(all_likes, 1.0)},
            "likeRatePct": {"p25": _quantile(all_like_rate, 0.25), "p50": _quantile(all_like_rate, 0.50), "p75": _quantile(all_like_rate, 0.75), "p90": _quantile(all_like_rate, 0.90), "max": _quantile(all_like_rate, 1.0)},
            "comments": {"p25": _quantile(all_comments, 0.25), "p50": _quantile(all_comments, 0.50), "p75": _quantile(all_comments, 0.75), "p90": _quantile(all_comments, 0.90), "max": _quantile(all_comments, 1.0)},
            "commentRatePct": {"p25": _quantile(all_comment_rate, 0.25), "p50": _quantile(all_comment_rate, 0.50), "p75": _quantile(all_comment_rate, 0.75), "p90": _quantile(all_comment_rate, 0.90), "max": _quantile(all_comment_rate, 1.0)},
        },
        "discoveryCategoryCounts": {k: len(v) for k, v in by_bucket.items()},
    }
    return enriched, pool_summary


def _normalize_channel_key(cand, fallback_id=""):
    raw = (
        cand.get("raw_handle")
        or cand.get("instagram_handle")
        or cand.get("account_label")
        or fallback_id
        or ""
    )
    return str(raw).strip().lstrip("@").lower()


def select_balanced_portfolio(ranked_survivors, portfolio_mix=None, total_limit=6, max_per_channel=1):
    """
    Selects a balanced weekly benchmark portfolio across sell-intensity tiers
    (defaulting to `1 HARD_SELL + 2 MEDIUM_SELL + 1 SOFT_SELL`), enforcing BOTH:
      - STRICT channel uniqueness (`max_per_channel=1` — never repeat the same channel twice, even in backfill)
      - Distinct `story_archetype`s first so weekly storylines never collapse into clones.
    """
    mix = portfolio_mix or {"HARD_SELL": 1, "MEDIUM_SELL": 2, "SOFT_SELL": 1}
    selected = []
    selected_ids = set()
    channel_counts = {}
    seen_archetypes = set()

    def _channel_allowed(ckey):
        return channel_counts.get(ckey, 0) < max_per_channel

    def _add(cand, cid, ckey, arch):
        selected.append(cand)
        selected_ids.add(cid)
        channel_counts[ckey] = channel_counts.get(ckey, 0) + 1
        if arch:
            seen_archetypes.add(arch)

    for tier in ("HARD_SELL", "MEDIUM_SELL", "SOFT_SELL"):
        quota = int(mix.get(tier, 0))
        if quota <= 0:
            continue
        tier_count = 0
        # Pass 1: distinct channel AND distinct storyline archetype
        for require_unique_arch in (True, False):
            if tier_count >= quota or len(selected) >= total_limit:
                break
            for cand in ranked_survivors:
                cid = cand.get("candidate_id") or cand.get("id")
                ckey = _normalize_channel_key(cand, cid)
                arch = cand.get("story_archetype") or (cand.get("mimic_gate") or {}).get("storyArchetype") or ""
                if cid in selected_ids or cand.get("sell_intensity") != tier:
                    continue
                if not _channel_allowed(ckey):
                    continue
                if require_unique_arch and arch and arch in seen_archetypes:
                    continue
                _add(cand, cid, ckey, arch)
                tier_count += 1
                if tier_count >= quota or len(selected) >= total_limit:
                    break

    # Backfill remaining slots up to total_limit from highest-ranked remaining survivors (STILL enforcing unique channels!)
    for cand in ranked_survivors:
        if len(selected) >= total_limit:
            break
        cid = cand.get("candidate_id") or cand.get("id")
        ckey = _normalize_channel_key(cand, cid)
        arch = cand.get("story_archetype") or (cand.get("mimic_gate") or {}).get("storyArchetype") or ""
        if cid in selected_ids or not _channel_allowed(ckey):
            continue
        _add(cand, cid, ckey, arch)

    return selected


# ── 4. Self-Test Suite ───────────────────────────────────────────────────────

def run_self_test():
    # 1. Own-account analytics ranking math
    sample_reels = [
        {"id": "r1", "views": 84000, "saved": 920, "shares": 610, "comments": 94, "likes": 3100, "durationSec": 21, "avgWatchTimeSec": 15.8, "styleId": "minimalistic", "hookFormula": "Concrete Loss"},
        {"id": "r2", "views": 12000, "saved": 65, "shares": 24, "comments": 8, "likes": 410, "durationSec": 22, "avgWatchTimeSec": 10.5, "styleId": "bouncy", "hookFormula": "Question"},
        {"id": "r3", "views": 11500, "saved": 50, "shares": 19, "comments": 6, "likes": 380, "durationSec": 24, "avgWatchTimeSec": 11.0, "styleId": "tech", "hookFormula": "Standard"},
        {"id": "r4", "views": 4100, "saved": 9, "shares": 3, "comments": 1, "likes": 110, "durationSec": 25, "avgWatchTimeSec": 5.9, "styleId": "blueprint", "hookFormula": "Slow Intro"},
    ]
    report = rank_account_reels(sample_reels)
    assert report["medianViews"] == 11750, f"Unexpected median {report['medianViews']}"
    assert report["ranked"][0]["id"] == "r1" and report["ranked"][0]["tier"] == "WINNER"
    assert report["ranked"][-1]["id"] == "r4" and report["ranked"][-1]["tier"] == "SKIPPED_EARLY"

    # 1b. Storyline DNA extraction across distinct narrative structures
    dna_ab = extract_storyline_dna("I made the same reel twice. Same script, same voice. And they came out almost identical. So what wasn't?", sell_intensity="MEDIUM_SELL")
    assert dna_ab["storyArchetype"] == "BLIND_AB_MYSTERY" and dna_ab["forbidsFounderBuiltPitch"] is True
    dna_mech = extract_storyline_dna("The website you log into has no idea what your password is. It only keeps a scrambled version called a hash.", sell_intensity="SOFT_SELL")
    assert dna_mech["storyArchetype"] == "MECHANISM_CURIOSITY" and dna_mech["forbidsFounderBuiltPitch"] is True
    dna_hard = extract_storyline_dna("I got tired of exporting three cuts, so I built a live tool at safezonecrop.com.", sell_intensity="HARD_SELL")
    assert dna_hard["storyArchetype"] == "PAIN_TO_PRODUCT_DEMO" and dna_hard["forbidsFounderBuiltPitch"] is False

    # 2. Silent Framer/Dribbble montage -> MUST FAIL M3
    silent_check = evaluate_mimic_gate("[instrumental music]", 34.0)
    assert not silent_check["mimicEligible"], "Silent montage must fail M3!"
    assert not silent_check["gates"]["M3_voicedHookProofCta"]["passed"]

    # 3. Airline overbooking / @voxdotcom general trivia explainer -> MUST FAIL M2 (even if voiced & well-paced!)
    overbooking_transcript = (
        "Every single day airlines intentionally sell more tickets than seats on the plane. "
        "It sounds illegal, right? Here is the exact math behind airline overbooking flights. "
        "Roughly five percent of passengers miss their flight, so bumping passengers makes airlines billions every year."
    )
    trivia_check = evaluate_mimic_gate(overbooking_transcript, 22.0)
    assert not trivia_check["mimicEligible"], f"Airline overbooking trivia must fail M2: {trivia_check}"
    assert not trivia_check["gates"]["M2_sellsOrDemosProduct"]["passed"], "M2 must reject non-product trivia!"

    vox_transcript = (
        "Why does this tiny island between France and Spain swap countries every six months? "
        "Back in 1659, the borders of Europe changed after a royal wedding treaty on Pheasant Island. "
        "Today naval commanders still hand the island back and forth twice a year."
    )
    vox_check = evaluate_mimic_gate(vox_transcript, 24.0)
    assert not vox_check["mimicEligible"] and not vox_check["gates"]["M2_sellsOrDemosProduct"]["passed"], (
        "@voxdotcom geography trivia must fail M2!"
    )

    # 4. Flagship DhSXCN0uq96 (ReelFactory product pitch + "Comment 'app'") -> MUST PASS ALL M1-M5!
    golden_mp4 = SKILLS_REPO / "references" / "benchmarks" / "reels" / "golden" / "Golden-01-IG-DhSXCN0uq96-ReelFactory-Launch.mp4"
    dh_transcript = (
        "Everyone is using Claude to run their business's Instagram and pull in millions of views. "
        "And Sonnet 5.6 just made it so much easier for half the price of Opus. But nobody's actually showing you how. "
        "So, I'll show you everything, every step you need to let Claude run your reels for you. "
        "It all started with one Claude plugin. It makes my reels, posts them, and improves them, so I never have to film or edit again. "
        "It's called ReelFactory, and it doesn't do one job, it does five, like a little team living inside Claude. "
        "The first one writes your scripts with three different openings for every reel. Another records the voice and lands every caption on its word. "
        "One builds every frame in code, so there are no AI video credits to burn, like the one you're watching right now. "
        "And one posts for you. It schedules each reel to your Instagram as a trial reel, so it reaches people who don't follow you yet. You never open the app. "
        "But here's the craziest one, the one that learns. After every post, it reads the views, the skips, and the comments. "
        "It ranks your reels, finds the winners, and makes more like them. So, no more guessing what to post. "
        "And the setup is super easy. Open Claude, paste one prompt, and it installs everything. Comment \"app,\" and I'll send you the prompt that sets it up."
    )
    dh_check = evaluate_mimic_gate(
        dh_transcript,
        65.47,
        mp4_path=str(golden_mp4) if golden_mp4.exists() else None,
        video_metrics={"duration_sec": 65.47, "resolution": "1080x1920", "avg_sec_per_cut": 2.18},
        multimodal_rubric_score=96.0,
    )
    assert dh_check["mimicEligible"], f"DhSXCN0uq96 must pass M1-M5: {json.dumps(dh_check, indent=2)}"
    assert dh_check["weeklyBenchmarkReady"] and dh_check["snowballAccountReady"]

    # 5. Direct `.com` web-tool Reel -> MUST PASS M1-M5, and Stage-2 Ranker orders higher outlier+comment-CTA winner #1!
    webtool_transcript = (
        "Stop uploading sensitive tax PDFs to sketchy converter sites that store your files. "
        "I built a free web tool that deletes messy pages right inside your browser in two seconds. "
        "Just drop your file into cleanpagepdf dot com, toggle the pages you want gone, and export a clean PDF. "
        "Try it right now at cleanpagepdf.com."
    )
    wt_check = evaluate_mimic_gate(
        webtool_transcript,
        21.0,
        video_metrics={"duration_sec": 21.0, "resolution": "1080x1920", "avg_sec_per_cut": 2.1},
    )
    assert wt_check["mimicEligible"], f"Web-tool Reel must pass M1-M5: {wt_check}"

    ranked = rank_mimic_survivors([
        {
            "id": "trivia_viral",
            "views": 2_500_000,
            "likes": 140_000,
            "comments": 2_000,
            "account_median_views": 200_000,
            "outlier_multiple": 12.5,
            "mimic_gate": trivia_check,  # NOT mimic-eligible -> must be excluded completely!
        },
        {
            "id": "quiet_big_acct",
            "views": 45_000,
            "likes": 1_200,
            "comments": 35,
            "account_median_views": 40_000,
            "outlier_multiple": 1.12,
            "mimic_gate": wt_check,
        },
        {
            "id": "breakout_product_reel",
            "views": 310_000,
            "likes": 19_500,
            "comments": 4_200,
            "account_median_views": 18_000,
            "outlier_multiple": 17.22,
            "mimic_gate": dh_check,
        },
    ])
    assert len(ranked) == 2, f"Non-mimic trivia reel must never enter Stage-2 ranking (got {len(ranked)})"
    assert ranked[0]["id"] == "breakout_product_reel" and ranked[0]["mimic_rank"] == 1
    print(
        "SELF-TEST PASSED: Own-account ranker + 5-Point M1-M5 Mimic Gate (product-selling PASS, silent/trivia/@voxdotcom REJECT) "
        "+ Stage-2 outlier/views/likes/comments ranker verified."
    )


def main():
    parser = argparse.ArgumentParser(description="IG Own-Account Insights, 5-Point M1-M5 Mimic Gate & Performance Ranker")
    parser.add_argument("mode", nargs="?", choices=["own", "filter-candidate"], help="Execution mode")
    parser.add_argument("--self-test", action="store_true", help="Run built-in verification suite")
    parser.add_argument("--limit", type=int, default=25)
    parser.add_argument("--out", type=str, default="")
    parser.add_argument("--ledger", type=str, default="", help="Optional path to reel-ledger.json")
    parser.add_argument("--mp4", type=str, default="")
    parser.add_argument("--transcript", type=str, default="")
    parser.add_argument("--caption", type=str, default="")
    parser.add_argument("--title", type=str, default="")
    parser.add_argument("--duration", type=float, default=22.0)
    parser.add_argument("--rubric-score", type=float, default=None, help="Optional multimodal RUBRIC.md score (0-100)")
    args = parser.parse_args()

    if args.self_test:
        run_self_test()
        return

    if args.mode == "filter-candidate":
        res = evaluate_mimic_gate(
            transcript=args.transcript,
            duration_sec=args.duration,
            mp4_path=args.mp4 or None,
            caption=args.caption,
            title=args.title,
            multimodal_rubric_score=args.rubric_score,
        )
        print(json.dumps(res, indent=2))
        sys.exit(0 if res["mimicEligible"] else 2)

    if args.mode == "own":
        env = load_env()
        ig_user_id = env.get("IG_USER_ID", "")
        token = env.get("IG_ACCESS_TOKEN", "")
        if not ig_user_id or not token:
            print(
                "Missing IG_USER_ID or IG_ACCESS_TOKEN in .env.\n"
                "Add your Meta Instagram Graph API Business/Creator ID & long-lived token to ~/repos/reels-factory/.env.",
                file=sys.stderr,
            )
            sys.exit(1)
        res = fetch_own_ig_account_insights(
            ig_user_id,
            token,
            limit=args.limit,
            ledger_path=args.ledger or None,
        )
        if reel_ledger is not None:
            rec_out = (Path(args.out).parent / "next-batch-recommendations.json") if args.out else None
            sync_summary = reel_ledger.sync_learning_loop(
                ledger_path=args.ledger or None,
                recommendations_out_path=rec_out,
                ranked_result=res,
            )
            res["learningLoopSync"] = {
                "selfGoldenPromoted": sync_summary.get("selfGoldenPromoted", []),
                "exploreFormatsCount": len((sync_summary.get("batchBlueprint") or {}).get("exploreFormats") or []),
                "retiredFormatIds": (sync_summary.get("batchBlueprint") or {}).get("retiredFormatIds", []),
            }
        payload = json.dumps(res, indent=2)
        if args.out:
            out_path = Path(args.out)
            out_path.parent.mkdir(parents=True, exist_ok=True)
            out_path.write_text(payload, encoding="utf-8")
        print(payload)
        return

    parser.print_help()


if __name__ == "__main__":
    main()
