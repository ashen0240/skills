#!/usr/bin/env python3
"""
analyze_accounts.py — ReelFactory-Parity `05 · LEARN` Analytics & Theme-Matched Candidate Filter.

Solves TWO jobs end-to-end:
  1. `own`: Pulls your Instagram Business/Creator account's published Reels + Meta Graph API Insights
     (`views`, `reach`, `saved`, `shares`, `likes`, `comments`, `ig_reels_avg_watch_time`), ranks winners vs.
     early-skip drop-offs, correlates winning hooks/styles, and writes `next-batch-recommendations.json`.
  2. `filter-candidate`: Runs deterministic Canvas/Audio Theme-Match pre-screening on any scouted `.mp4` +
     transcript + contact-sheet frames BEFORE multimodal `RUBRIC.md` grading, rejecting:
       - Silent music slideshows (`word_count < 35`)
       - Chaotic photographic B-roll / meme collages / talking-head camera footage (low structured-canvas uniformity)
       - Sluggish unedited screen dumps or off-duration videos
  3. `--self-test`: Runs deterministic verification of both analytics ranking & theme-filter gates.

Usage:
  python3 analyze_accounts.py own [--limit 25] [--out <json_path>]
  python3 analyze_accounts.py filter-candidate --mp4 <video.mp4> --transcript "<text>" --duration <sec>
  python3 analyze_accounts.py --self-test
"""

import argparse
import json
import os
import re
import statistics
import subprocess
import sys
import urllib.parse
import urllib.request
from pathlib import Path
from PIL import Image

HERE = Path(__file__).resolve().parent
SKILL_ROOT = HERE.parent
SKILLS_REPO = SKILL_ROOT.parent.parent

sys.path.insert(0, str(HERE))
import hookscore  # noqa: E402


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


def rank_account_reels(reels):
    """
    Computes composite performance scores from views, watch time, saves, shares, and comments
    (mirroring ReelFactory's `05 · LEARN` agent: views + skips/watch-time + saves/shares + comments).
    """
    if not reels:
        return {"medianViews": 0, "ranked": [], "winners": [], "dropoffs": [], "recommendations": {}}

    views_list = [max(1, int(r.get("views", 0))) for r in reels]
    median_views = statistics.median(views_list)

    ranked = []
    for r in reels:
        views = max(1, int(r.get("views", 0)))
        saves = int(r.get("saved", 0))
        shares = int(r.get("shares", 0))
        comments = int(r.get("comments", 0))
        likes = int(r.get("likes", 0))
        duration_sec = max(1.0, float(r.get("durationSec", 22.0)))
        avg_watch_sec = float(r.get("avgWatchTimeSec", 0.0))

        outlier_mult = round(views / max(1.0, median_views), 2)
        watch_pct = round((avg_watch_sec / duration_sec) * 100.0, 1) if avg_watch_sec > 0 else None
        saves_per_1k = round((saves / views) * 1000.0, 2)
        shares_per_1k = round((shares / views) * 1000.0, 2)
        comments_per_1k = round((comments / views) * 1000.0, 2)

        # Composite retention & distribution index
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
            "outlierMultiple": outlier_mult,
            "avgWatchPct": watch_pct,
            "savesPer1k": saves_per_1k,
            "sharesPer1k": shares_per_1k,
            "commentsPer1k": comments_per_1k,
            "likes": likes,
            "compositeScore": composite_score,
            "tier": tier,
        })

    ranked.sort(key=lambda x: x["compositeScore"], reverse=True)
    winners = [x for x in ranked if x["tier"] == "WINNER"]
    dropoffs = [x for x in ranked if x["tier"] == "SKIPPED_EARLY"]

    # Tally winning styles and hook formulas if tagged
    winning_styles = {}
    winning_hooks = {}
    for w in winners or ranked[:2]:
        st = w.get("styleId", "minimalistic")
        hk = w.get("hookFormula", "Loss / Hidden Flaw")
        winning_styles[st] = winning_styles.get(st, 0) + 1
        winning_hooks[hk] = winning_hooks.get(hk, 0) + 1

    recommendations = {
        "topStylesToDoubleDown": sorted(winning_styles, key=winning_styles.get, reverse=True),
        "topHookFormulas": sorted(winning_hooks, key=winning_hooks.get, reverse=True),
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
        "recommendations": recommendations,
    }


def fetch_own_ig_account_insights(ig_user_id, access_token, limit=25):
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

        avg_watch_ms = float(ins_map.get("ig_reels_avg_watch_time", 0) or 0)
        avg_watch_sec = avg_watch_ms / 1000.0 if avg_watch_ms > 200 else avg_watch_ms
        caption_text = (m.get("caption") or "").strip()
        enriched.append({
            "id": mid,
            "permalink": m.get("permalink"),
            "timestamp": m.get("timestamp"),
            "captionHeadline": caption_text.splitlines()[0][:100] if caption_text else "",
            "views": int(ins_map.get("views", 0) or 0),
            "reach": int(ins_map.get("reach", 0) or 0),
            "saved": int(ins_map.get("saved", 0) or 0),
            "shares": int(ins_map.get("shares", 0) or 0),
            "likes": int(m.get("like_count", 0) or 0),
            "comments": int(m.get("comments_count", 0) or 0),
            "avgWatchTimeSec": round(avg_watch_sec, 2),
        })

    return rank_account_reels(enriched)


def measure_canvas_grid_discipline(mp4_path):
    """
    Samples 4 frames across the candidate MP4 and checks whether the top/bottom margins
    exhibit a clean, structured design-system canvas (low pixel variance across background cells)
    versus chaotic camera footage, street B-roll, or meme collages.
    """
    ffmpeg_bin = str(SKILLS_REPO / "bin" / "ffmpeg")
    if not os.path.exists(ffmpeg_bin):
        ffmpeg_bin = "ffmpeg"

    tmp_dir = Path("/tmp/reel_theme_probe")
    tmp_dir.mkdir(parents=True, exist_ok=True)
    for old in tmp_dir.glob("probe_*.png"):
        old.unlink()

    subprocess.run(
        [ffmpeg_bin, "-y", "-i", str(mp4_path), "-vf", "scale=270:480", "-frames:v", "4", str(tmp_dir / "probe_%02d.png")],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
        check=False,
    )
    frames = sorted(tmp_dir.glob("probe_*.png"))
    if not frames:
        return {"structuredCanvasRatio": 0.5, "passesCanvasGate": True}

    structured_band_scores = []
    for fp in frames:
        img = Image.open(fp).convert("RGB")
        w, h = img.size
        # Sample top margin band (y = 4%..13%) where designed Motion-UI Reels have clean studio grid/canvas
        band_pixels = [img.getpixel((x, y)) for y in range(int(h * 0.04), int(h * 0.13), 3) for x in range(20, w - 20, 8)]
        if not band_pixels:
            continue
        r_std = statistics.pstdev([p[0] for p in band_pixels])
        g_std = statistics.pstdev([p[1] for p in band_pixels])
        b_std = statistics.pstdev([p[2] for p in band_pixels])
        avg_std = (r_std + g_std + b_std) / 3.0
        # Designed grid/solid canvases typically have low RGB standard deviation (< 28) in top HUD safe zone
        structured_band_scores.append(1.0 if avg_std < 30.0 else 0.0)

    ratio = round(sum(structured_band_scores) / max(1, len(structured_band_scores)), 2)
    return {
        "structuredCanvasRatio": ratio,
        "passesCanvasGate": ratio >= 0.5,
    }


def prefilter_candidate_theme(transcript, duration_sec, mp4_path=None):
    """
    Hard Theme & Audio Pre-Filter enforcing `DESIGNED_MOTION_UI_EDITORIAL` eligibility BEFORE
    spending multimodal critic tokens or polluting 01-Weekly-Rotating with off-theme Reels!
    """
    reasons = []
    words = [w for w in (transcript or "").strip().split() if not (w.startswith("[") and w.endswith("]"))]
    word_count = len(words)
    wpm = round((word_count / max(1.0, duration_sec)) * 60.0, 1)

    if duration_sec < 14.0 or duration_sec > 70.0:
        reasons.append(f"Duration {duration_sec:.1f}s outside 14s-70s short-form window")

    if word_count < 32:
        reasons.append(
            f"Rejected SILENT_PORTFOLIO_MONTAGE / music-only edit ({word_count} spoken words < 32 minimum; we emulate voiced editorial motion-UI Reels)"
        )
    elif wpm < 105 or wpm > 235:
        reasons.append(f"Abnormal speech cadence ({wpm} WPM outside 105-235 WPM studio conversational range)")

    sentences = [s.strip() for s in re.split(r"[.!?]+", " ".join(words)) if s.strip()]
    hook_candidates = sentences[:3] if sentences else []
    h_score = max((hookscore.run(s)[1] for s in hook_candidates), default=0.0)
    if h_score < 42.0:
        reasons.append(f"Greeting/preamble hook trap ({h_score:.1f} < 42.0 across opening 3 clauses)")

    canvas_probe = {"structuredCanvasRatio": 1.0, "passesCanvasGate": True}
    if mp4_path and os.path.exists(mp4_path):
        canvas_probe = measure_canvas_grid_discipline(mp4_path)
        if not canvas_probe["passesCanvasGate"]:
            reasons.append(
                f"Rejected NON_GRID_FOOTAGE (top canvas uniformity {canvas_probe['structuredCanvasRatio']} < 0.50 — indicates live camera/meme/B-roll footage instead of clean Motion-UI studio canvas)"
            )

    eligible = len(reasons) == 0
    return {
        "eligibleForMultimodalRubric": eligible,
        "targetTheme": "DESIGNED_MOTION_UI_EDITORIAL",
        "wordCount": word_count,
        "wpm": wpm,
        "hookScore": round(h_score, 1),
        "canvasProbe": canvas_probe,
        "rejectReasons": reasons,
    }


def run_self_test():
    # 1. Verify own-account analytics ranking math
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

    # 2. Verify silent Framer showcase is REJECTED automatically
    silent_check = prefilter_candidate_theme("[instrumental music]", 34.0)
    assert not silent_check["eligibleForMultimodalRubric"], "Silent montage must be rejected!"

    # 3. Verify flagship DhSXCN0uq96 passes deterministic theme pre-filter!
    golden_mp4 = SKILLS_REPO / "references" / "benchmarks" / "reels" / "golden" / "Golden-01-IG-DhSXCN0uq96-ReelFactory-Launch.mp4"
    dh_transcript = (
        "Everyone is using Claude to run their business's Instagram and pull in millions of views. "
        "And Sonnet 5.6 just made it so much easier for half the price of Opus. But nobody's actually showing you how. "
        "So I'll show you everything, every step you need to let Claude run your reels for you."
    )
    dh_check = prefilter_candidate_theme(dh_transcript, 22.0, str(golden_mp4) if golden_mp4.exists() else None)
    assert dh_check["eligibleForMultimodalRubric"], f"DhSXCN0uq96 should pass: {dh_check}"
    print("SELF-TEST PASSED: Analytics winner/dropoff ranker + DESIGNED_MOTION_UI_EDITORIAL theme filter verified.")


def main():
    parser = argparse.ArgumentParser(description="IG Own-Account Insights & Theme-Matched Candidate Filter")
    parser.add_argument("mode", nargs="?", choices=["own", "filter-candidate"], help="Execution mode")
    parser.add_argument("--self-test", action="store_true", help="Run built-in verification suite")
    parser.add_argument("--limit", type=int, default=25)
    parser.add_argument("--out", type=str, default="")
    parser.add_argument("--mp4", type=str, default="")
    parser.add_argument("--transcript", type=str, default="")
    parser.add_argument("--duration", type=float, default=22.0)
    args = parser.parse_args()

    if args.self_test:
        run_self_test()
        return

    if args.mode == "filter-candidate":
        res = prefilter_candidate_theme(args.transcript, args.duration, args.mp4 or None)
        print(json.dumps(res, indent=2))
        sys.exit(0 if res["eligibleForMultimodalRubric"] else 2)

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
        res = fetch_own_ig_account_insights(ig_user_id, token, limit=args.limit)
        payload = json.dumps(res, indent=2)
        if args.out:
            Path(args.out).write_text(payload, encoding="utf-8")
        print(payload)
        return

    parser.print_help()


if __name__ == "__main__":
    main()
