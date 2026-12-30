#!/usr/bin/env python3
"""
scout_outliers.py — Broad IG Product-Reel Discovery, 5-Point Mimic-Eligibility Gate (`M1-M5`),
Stage-2 Outlier/Views/Likes/Comments Ranker & Auto-Snowball Watchlist Manager (`v4.0`).

Pipeline Order (Mimic-Eligibility FIRST -> Performance Ranking SECOND):
  1. Dual-Source Discovery:
       a) Curated + Snowballed Watchlist (`data/watchlist.json` `accounts[]`)
       b) Broad Instagram Keyword & Hashtag Reels Search (`saas`, `ai tool`, `web app`, `free tool`,
          `built a website`, `.com comment`, `comment link tool`, `#saas`, `#aitools`, `#webapp`, `#microsaas`, ...)
          via ScrapeCreators (`SCRAPECREATORS_API_KEY`), Apify (`APIFY_API_TOKEN`), or zero-key live
          cross-posted vertical Shorts discovery (`yt-dlp` `ytsearch`).
  2. Creator Baseline Enrichment:
       Fetches recent profile Reels for newly discovered handles (cached) so every candidate gets a real
       statistical `outlier_multiple = views / account_median_views` alongside raw `views`, `likes`, and `comments`.
  3. Stage-1 Hard 5-Point Mimic Gate (`M1-M5` via `analyze_accounts.evaluate_mimic_gate`):
       Downloads `.mp4`, renders 8-frame `4x2` timestamped Contact Sheet, transcribes audio via ElevenLabs
       `scribe_v1`, and enforces:
         - `M1`: 100% Faceless Designed UI / Motion Graphics
         - `M2`: Sells or Demos a Website / Software Product (rejects `@voxdotcom` / airline-overbooking trivia!)
         - `M3`: Voiced Hook -> Problem -> Visual Proof -> CTA (`14s-70s`, `>=32` words, `105-235 WPM`)
         - `M4`: Replicable in Our 50-Component Remotion Engine (maps pinned style & catalog primitives)
         - `M5`: Craft Floor (`machineCraftScore >= 72` + multimodal `RUBRIC.md >= 80` discovery / `>= 85` weekly)
  4. Stage-2 Performance Ranking (`analyze_accounts.rank_mimic_survivors`):
       Ranks ONLY `100%` Mimic-Eligible survivors by `outlier_multiple`, `views`, `likes` (`likes/views %`),
       and `comments` (`comments/views %` + `"Comment KEYWORD"` product-CTA bonus).
  5. Auto-Snowball Watchlist (`record-rubric` / `--auto-snowball` / `snowball`):
       Any newly discovered account that produces a verified `M1-M5` winner (`RUBRIC.md >= 80`) is automatically
       added to `data/watchlist.json` for future weekly sweeps.

Subcommands:
  python3 scout_outliers.py scout [--top 8] [--max-inspect 20] [--week YYYY-Www] [--watchlist-only] [--auto-snowball]
  python3 scout_outliers.py record-rubric --manifest <scout-manifest.json> --candidate-id <id> --rubric-score <0-100>
  python3 scout_outliers.py snowball --handle <ig_handle> [--label "<Label>"] [--sample-url "<url>"] [--rubric-score 88]
  python3 scout_outliers.py import-golden <mp4_path> --name "<Format Name>" [--slug <slug>]
  python3 scout_outliers.py --self-test
"""

import argparse
import copy
import datetime
import json
import os
import re
import statistics
import subprocess
import sys
import tempfile
import urllib.parse
import urllib.request
from pathlib import Path
from PIL import Image, ImageDraw

SPONSORED_PROMO_RE = re.compile(
    r"\b(?:sponsored by|partnered with|thanks to [A-Z]\w+ for sponsoring|"
    r"discover the science behind .{0,60}\.com/|use code [A-Z0-9]{3,15} at checkout)\b",
    re.IGNORECASE,
)

HERE = Path(__file__).resolve().parent
SKILL_ROOT = HERE.parent
SKILLS_REPO = SKILL_ROOT.parent.parent
DATA_DIR = SKILL_ROOT / "data"
WATCHLIST_PATH = DATA_DIR / "watchlist.json"
HOOKS_PATH = DATA_DIR / "hooks.json"
BENCHMARKS_ROOT = SKILLS_REPO / "references" / "benchmarks" / "reels"

sys.path.insert(0, str(HERE))
import hookscore  # noqa: E402
import beats      # noqa: E402
import swipe      # noqa: E402
import analyze_accounts  # noqa: E402


def load_env_keys():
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


def find_ffmpeg(env):
    wrapper_dir = SKILLS_REPO / "bin"
    wrapper_ffmpeg = wrapper_dir / "ffmpeg"
    if wrapper_ffmpeg.exists():
        run_env = dict(env)
        run_env["PATH"] = f"{wrapper_dir}:/usr/local/bin:/opt/homebrew/bin:" + run_env.get("PATH", "/usr/bin:/bin")
        return str(wrapper_ffmpeg), str(wrapper_dir), run_env
    remotion_base = Path.home() / "repos" / "reels-factory" / "node_modules" / "@remotion"
    if remotion_base.exists():
        for remotion_dir in sorted(remotion_base.glob("compositor-*")):
            remotion_ffmpeg = remotion_dir / "ffmpeg"
            if remotion_ffmpeg.exists():
                run_env = dict(env)
                run_env["DYLD_LIBRARY_PATH"] = str(remotion_dir)
                run_env["LD_LIBRARY_PATH"] = f"{remotion_dir}:{run_env['LD_LIBRARY_PATH']}" if run_env.get("LD_LIBRARY_PATH") else str(remotion_dir)
                return str(remotion_ffmpeg), str(remotion_dir), run_env
    return "ffmpeg", None, dict(env)


def find_ytdlp():
    local_bin = SKILLS_REPO / "bin" / "yt-dlp"
    if local_bin.exists():
        return str(local_bin)
    return "yt-dlp"


def clean_handle(h):
    return re.sub(r"^@+", "", (h or "").strip()).strip("/")


def parse_human_views(text):
    """Parse '1.4 million views', '109 thousand views', '482K views', '9,412 views'."""
    m = re.search(
        r"([\d,.]+)\s*(million|thousand|billion|m|k|b)?\s*views",
        text or "",
        re.IGNORECASE,
    )
    if not m:
        return None
    raw_num = float(m.group(1).replace(",", ""))
    unit = (m.group(2) or "").lower()
    mult = {
        "billion": 1_000_000_000,
        "b": 1_000_000_000,
        "million": 1_000_000,
        "m": 1_000_000,
        "thousand": 1_000,
        "k": 1_000,
        "": 1,
    }.get(unit, 1)
    return int(round(raw_num * mult))


# ── Normalizers & API Adapters (ScrapeCreators / Apify / Zero-Key Vertical) ──

def _extract_int(*vals):
    for v in vals:
        if isinstance(v, (int, float)) and v >= 0:
            return int(v)
        if isinstance(v, dict) and isinstance(v.get("count"), (int, float)):
            return int(v["count"])
        if isinstance(v, str) and v.strip().isdigit():
            return int(v.strip())
    return 0


def parse_scrapecreators_items(data, fallback_handle="", discovered_via="watchlist"):
    items = (
        data.get("items")
        or data.get("reels")
        or data.get("posts")
        or data.get("results")
        or data.get("data")
        or []
    )
    if isinstance(items, dict):
        items = items.get("items") or items.get("reels") or items.get("edges") or []

    posts = []
    for it in items:
        node = it.get("node") if isinstance(it, dict) and "node" in it else it
        media = (node.get("media") if isinstance(node, dict) else None) or node
        if not isinstance(media, dict):
            continue

        views = _extract_int(
            media.get("play_count"),
            media.get("view_count"),
            media.get("ig_play_count"),
            media.get("video_view_count"),
            media.get("video_play_count"),
        )
        likes = _extract_int(
            media.get("like_count"),
            media.get("likes_count"),
            media.get("edge_media_preview_like"),
            media.get("edge_liked_by"),
        )
        comments = _extract_int(
            media.get("comment_count"),
            media.get("comments_count"),
            media.get("edge_media_to_comment"),
            media.get("edge_media_preview_comment"),
        )
        code = media.get("code") or media.get("shortcode") or media.get("shortCode") or media.get("id")
        if not code:
            url_cand = media.get("url") or media.get("permalink") or ""
            m_code = re.search(r"/(?:reel|reels|p)/([A-Za-z0-9_-]{6,})", str(url_cand))
            if m_code:
                code = m_code.group(1)

        owner_obj = media.get("user") or media.get("owner") or {}
        handle = clean_handle(
            (owner_obj.get("username") if isinstance(owner_obj, dict) else "")
            or media.get("username")
            or media.get("ownerUsername")
            or fallback_handle
        )

        cap_obj = media.get("caption")
        if isinstance(cap_obj, dict):
            caption = cap_obj.get("text") or ""
        elif isinstance(cap_obj, str):
            caption = cap_obj
        else:
            edges = ((media.get("edge_media_to_caption") or {}).get("edges") or [])
            caption = ((edges[0].get("node") or {}).get("text") or "") if edges else (media.get("title") or media.get("description") or "")
        caption = str(caption or "").strip()

        video_versions = media.get("video_versions") or []
        video_url = (
            (video_versions[0].get("url") if video_versions and isinstance(video_versions[0], dict) else None)
            or media.get("video_url")
            or media.get("videoUrl")
        )
        dw = _extract_int(media.get("original_width"), media.get("dimensions", {}).get("width") if isinstance(media.get("dimensions"), dict) else None)
        dh = _extract_int(media.get("original_height"), media.get("dimensions", {}).get("height") if isinstance(media.get("dimensions"), dict) else None)
        if dw > 0 and dh > 0 and dw > dh:
            continue
        audio_url = media.get("audio_url") or media.get("audioUrl")
        permalink = media.get("url") or media.get("permalink") or (f"https://www.instagram.com/reel/{code}/" if code else "")

        if code and (views > 0 or likes > 0 or discovered_via != "watchlist"):
            posts.append({
                "id": str(code),
                "platform": "instagram",
                "url": permalink,
                "download_url": video_url or permalink,
                "audio_url": audio_url or "",
                "title": (caption.splitlines()[0][:120] if caption else f"Reel {code}"),
                "caption": caption[:1200],
                "views": max(views, likes * 12 if views == 0 and likes > 0 else 0),
                "views_estimated": (views == 0 and likes > 0),
                "likes": likes,
                "comments": comments,
                "instagram_handle": f"@{handle}" if handle else "",
                "raw_handle": handle,
                "discovered_via": discovered_via,
            })
    return posts


def parse_apify_items(items, fallback_handle="", discovered_via="watchlist"):
    if not isinstance(items, list):
        return []
    posts = []
    for it in items:
        if not isinstance(it, dict):
            continue
        item_type = str(it.get("type") or "")
        prod_type = str(it.get("productType") or "")
        # Skip static Image/Carousel posts AND horizontal 16:9 posts before downloading
        if item_type in ("Image", "Sidecar") and prod_type != "clips" and not it.get("videoUrl"):
            continue
        dw = _extract_int(it.get("dimensionsWidth"))
        dh = _extract_int(it.get("dimensionsHeight"))
        if dw > 0 and dh > 0 and dw > dh:
            continue
        vdur = float(it.get("videoDuration") or 0.0)
        if vdur > 98.0 or (0.0 < vdur < 13.0):
            continue
        views = _extract_int(
            it.get("videoPlayCount"),
            it.get("videoViewCount"),
            it.get("playCount"),
            it.get("viewCount"),
        )
        likes = _extract_int(it.get("likesCount"), it.get("likeCount"), it.get("likes"))
        comments = _extract_int(it.get("commentsCount"), it.get("commentCount"), it.get("comments"))
        code = it.get("shortCode") or it.get("shortcode") or it.get("code") or it.get("id")
        if not code and it.get("url"):
            m_code = re.search(r"/(?:reel|reels|p)/([A-Za-z0-9_-]{6,})", str(it["url"]))
            if m_code:
                code = m_code.group(1)

        handle = clean_handle(
            it.get("ownerUsername")
            or ((it.get("owner") or {}).get("username") if isinstance(it.get("owner"), dict) else "")
            or fallback_handle
        )
        caption = str(it.get("caption") or "").strip()
        permalink = it.get("url") or (f"https://www.instagram.com/reel/{code}/" if code else "")
        video_url = it.get("videoUrl") or it.get("video_url") or permalink
        audio_url = it.get("audioUrl") or it.get("audio_url") or ""

        if code and (views > 0 or likes > 0):
            posts.append({
                "id": str(code),
                "platform": "instagram",
                "url": permalink,
                "download_url": video_url,
                "audio_url": audio_url,
                "title": (caption.splitlines()[0][:120] if caption else f"Reel {code}"),
                "caption": caption[:1200],
                "views": max(views, likes * 12 if views == 0 and likes > 0 else 0),
                "views_estimated": (views == 0 and likes > 0),
                "likes": likes,
                "comments": comments,
                "instagram_handle": f"@{handle}" if handle else "",
                "raw_handle": handle,
                "discovered_via": discovered_via,
            })
    return posts


def fetch_scrapecreators_ig(handle, api_key):
    handle = clean_handle(handle)
    url = f"https://api.scrapecreators.com/v1/instagram/user/reels?handle={urllib.parse.quote(handle)}"
    req = urllib.request.Request(url, headers={"x-api-key": api_key, "User-Agent": "Mozilla/5.0"})
    data = json.loads(urllib.request.urlopen(req, timeout=22).read().decode("utf-8", "ignore"))
    return parse_scrapecreators_items(data, fallback_handle=handle, discovered_via=f"watchlist:@{handle}")


def fetch_scrapecreators_search_reels(query, api_key, date_posted="last-month"):
    qs = urllib.parse.urlencode({"query": query, "date_posted": date_posted})
    url = f"https://api.scrapecreators.com/v2/instagram/reels/search?{qs}"
    req = urllib.request.Request(url, headers={"x-api-key": api_key, "User-Agent": "Mozilla/5.0"})
    data = json.loads(urllib.request.urlopen(req, timeout=25).read().decode("utf-8", "ignore"))
    return parse_scrapecreators_items(data, discovered_via=f"ig-query:{query}")


def fetch_scrapecreators_hashtag_reels(hashtag, api_key):
    tag = hashtag.lstrip("#").strip()
    qs = urllib.parse.urlencode({"hashtag": tag, "media_type": "reels"})
    url = f"https://api.scrapecreators.com/v1/instagram/search/hashtag?{qs}"
    req = urllib.request.Request(url, headers={"x-api-key": api_key, "User-Agent": "Mozilla/5.0"})
    data = json.loads(urllib.request.urlopen(req, timeout=25).read().decode("utf-8", "ignore"))
    return parse_scrapecreators_items(data, discovered_via=f"ig-hashtag:#{tag}")


def check_apify_free_tier_budget(token):
    """Checks live Apify monthly credit usage and reminds the user when approaching the $5 free-tier cap."""
    try:
        url = f"https://api.apify.com/v2/users/me/limits?token={urllib.parse.quote(token)}"
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
        data = json.loads(urllib.request.urlopen(req, timeout=12).read().decode("utf-8", "ignore")).get("data") or {}
        used = float((data.get("current") or {}).get("monthlyUsageUsd") or 0.0)
        limit = float((data.get("limits") or {}).get("maxMonthlyUsageUsd") or 5.0)
        remaining = round(max(0.0, limit - used), 3)
        pct = round((used / max(0.01, limit)) * 100.0, 1)
        info = {"usedUsd": round(used, 3), "limitUsd": round(limit, 2), "remainingUsd": remaining, "usedPct": pct}
        print(f"  [Apify Budget] ${info['usedUsd']:.3f} / ${info['limitUsd']:.2f} used ({pct}% — ${remaining:.2f} free remaining)")
        if remaining <= 1.0 or pct >= 80.0:
            print(
                "  ⚠️ [SWAP REMINDER] Apify free monthly credits are >=80% used (<$1.00 left)! "
                "Time to swap to SCRAPECREATORS_API_KEY in ~/repos/reels-factory/.env (or wait for monthly reset).",
                file=sys.stderr,
            )
            info["swapReminderTriggered"] = True
        else:
            info["swapReminderTriggered"] = False
        return info
    except Exception as e:
        return {"error": str(e), "swapReminderTriggered": False}


def fetch_apify_ig_batch(handles, token, limit_per_handle=12):
    clean_handles = [clean_handle(h) for h in handles if clean_handle(h)]
    if not clean_handles:
        return {}
    endpoint = (
        "https://api.apify.com/v2/acts/apify~instagram-reel-scraper/"
        f"run-sync-get-dataset-items?token={urllib.parse.quote(token)}"
    )
    payload = json.dumps({"username": clean_handles, "resultsLimit": int(limit_per_handle)}).encode("utf-8")
    req = urllib.request.Request(
        endpoint,
        data=payload,
        headers={"Content-Type": "application/json", "User-Agent": "Mozilla/5.0"},
        method="POST",
    )
    items = json.loads(urllib.request.urlopen(req, timeout=140).read().decode("utf-8", "ignore"))
    grouped = {h.lower(): [] for h in clean_handles}
    for post in parse_apify_items(items, discovered_via="apify-reel-batch"):
        rh = clean_handle(post.get("raw_handle") or "").lower()
        if rh:
            post["discovered_via"] = f"watchlist:@{rh}"
            grouped.setdefault(rh, []).append(post)
    return grouped


def fetch_apify_ig(handle, token, limit=16):
    handle = clean_handle(handle)
    grouped = fetch_apify_ig_batch([handle], token, limit_per_handle=limit)
    return grouped.get(handle.lower(), [])


def sanitize_apify_search_term(term):
    """Apify instagram-hashtag-scraper rejects punctuation like '.', '/', '?', '-' inside hashtags[]."""
    cleaned = re.sub(r"[!?.,:;\-+=*&%$#@/~^|<>()\[\]{}\"'`]+", " ", (term or "")).strip()
    return re.sub(r"\s+", " ", cleaned)


def fetch_apify_broad_discovery(terms, token, keyword_search=True, results_limit=15):
    endpoint = (
        "https://api.apify.com/v2/acts/apify~instagram-hashtag-scraper/"
        f"run-sync-get-dataset-items?token={urllib.parse.quote(token)}"
    )
    clean_terms = list(dict.fromkeys(sanitize_apify_search_term(t) for t in terms if sanitize_apify_search_term(t)))
    if not clean_terms:
        return []
    payload = json.dumps({
        "hashtags": clean_terms,
        "keywordSearch": bool(keyword_search),
        "resultsType": "reels",
        "resultsLimit": int(results_limit),
    }).encode("utf-8")
    req = urllib.request.Request(
        endpoint,
        data=payload,
        headers={"Content-Type": "application/json", "User-Agent": "Mozilla/5.0"},
        method="POST",
    )
    items = json.loads(urllib.request.urlopen(req, timeout=110).read().decode("utf-8", "ignore"))
    tag_label = "ig-query" if keyword_search else "ig-hashtag"
    return parse_apify_items(items, discovered_via=f"{tag_label}:{','.join(clean_terms[:3])}")


def fetch_public_vertical_shorts(yt_handle):
    if not yt_handle:
        return []
    handle = clean_handle(yt_handle)
    url = f"https://www.youtube.com/@{handle}/shorts"
    req = urllib.request.Request(
        url,
        headers={"User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/537.36"},
    )
    html = urllib.request.urlopen(req, timeout=12).read().decode("utf-8", "ignore")
    matches = re.findall(
        r'"entityId":"shorts-shelf-item-([A-Za-z0-9_-]{11})","accessibilityText":"([^"]+)"',
        html,
    )
    seen = set()
    posts = []
    for vid, acc in matches:
        if vid in seen:
            continue
        seen.add(vid)
        views = parse_human_views(acc)
        if not views:
            continue
        title = re.sub(r",\s*[\d,.]+\s*(?:million|thousand|billion|m|k|b)?\s*views.*$", "", acc, flags=re.I).strip()
        posts.append({
            "id": vid,
            "platform": "vertical-short (cross-posted)",
            "url": f"https://www.youtube.com/shorts/{vid}",
            "download_url": f"https://www.youtube.com/shorts/{vid}",
            "title": title,
            "caption": title,
            "views": views,
            "likes": 0,
            "comments": 0,
            "instagram_handle": "",
            "youtube_handle": f"@{handle}",
            "raw_handle": handle,
            "discovered_via": f"watchlist-shorts:@{handle}",
        })
    return posts


class _NoRedirectHandler(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def _is_true_vertical_short(vid):
    """True 9:16 Shorts return HTTP 200 on HEAD /shorts/<id>; 16:9 videos return 303 -> /watch?v=<id>."""
    opener = urllib.request.build_opener(_NoRedirectHandler)
    req = urllib.request.Request(
        f"https://www.youtube.com/shorts/{vid}",
        method="HEAD",
        headers={"User-Agent": "Mozilla/5.0"},
    )
    try:
        resp = opener.open(req, timeout=5)
        return resp.status == 200
    except Exception:
        return False


def fetch_zerokey_vertical_search(query, limit=12):
    ytdlp = find_ytdlp()
    res = subprocess.run(
        [ytdlp, "--flat-playlist", "--dump-single-json", f"ytsearch{int(limit)}:{query}"],
        capture_output=True,
        text=True,
        timeout=25,
    )
    if res.returncode != 0 or not res.stdout.strip():
        return []
    try:
        data = json.loads(res.stdout)
    except Exception:
        return []
    posts = []
    for e in data.get("entries") or []:
        if not isinstance(e, dict):
            continue
        vid = e.get("id")
        views = int(e.get("view_count") or 0)
        dur = float(e.get("duration") or 0)
        if not vid or views <= 0:
            continue
        if dur > 0 and (dur < 13 or dur > 72):
            continue
        if not _is_true_vertical_short(vid):
            continue
        up_id = clean_handle(e.get("uploader_id") or e.get("channel") or "")
        title = (e.get("title") or "").strip()
        desc = (e.get("description") or title).strip()
        posts.append({
            "id": str(vid),
            "platform": "vertical-short (cross-posted)",
            "url": f"https://www.youtube.com/shorts/{vid}",
            "download_url": f"https://www.youtube.com/shorts/{vid}",
            "title": title[:120],
            "caption": desc[:1200],
            "views": views,
            "likes": int(e.get("like_count") or 0),
            "comments": int(e.get("comment_count") or 0),
            "instagram_handle": "",
            "youtube_handle": f"@{up_id}" if up_id else "",
            "raw_handle": up_id,
            "account_label": e.get("channel") or (f"@{up_id}" if up_id else "Discovered Creator"),
            "discovered_via": f"broad-vertical-query:{query}",
        })
    return posts


# ── Video Download, Frame Contact Sheet & Scribe v1 Transcription ────────────

def _mux_dash_audio_if_missing(dest_mp4, audio_url, ffmpeg_bin, run_env):
    """Instagram DASH CDN sometimes serves video-only `videoUrl` + separate `audioUrl`. Auto-muxes when needed."""
    if not audio_url or not str(audio_url).startswith("http"):
        return
    probe = subprocess.run(
        [ffmpeg_bin, "-i", str(dest_mp4)],
        capture_output=True,
        text=True,
        timeout=12,
        env=run_env,
    )
    if "Audio:" in ((probe.stdout or "") + (probe.stderr or "")):
        return
    try:
        req = urllib.request.Request(audio_url, headers={"User-Agent": "Mozilla/5.0"})
        adata = urllib.request.urlopen(req, timeout=25).read()
        if len(adata) < 4_000:
            return
        with tempfile.TemporaryDirectory(prefix="ig_dash_mux_") as tmpd:
            aud_path = Path(tmpd) / "audio.m4a"
            mux_path = Path(tmpd) / "muxed.mp4"
            aud_path.write_bytes(adata)
            mux = subprocess.run(
                [
                    ffmpeg_bin, "-y",
                    "-i", str(dest_mp4),
                    "-i", str(aud_path),
                    "-c:v", "copy",
                    "-c:a", "aac",
                    "-shortest",
                    str(mux_path),
                ],
                capture_output=True,
                timeout=25,
                env=run_env,
            )
            if mux.returncode == 0 and mux_path.exists() and mux_path.stat().st_size > 80_000:
                dest_mp4.write_bytes(mux_path.read_bytes())
    except Exception:
        pass


def download_mp4(item, dest_mp4, ffmpeg_dir, run_env, ffmpeg_bin="ffmpeg"):
    dest_mp4 = Path(dest_mp4)
    if dest_mp4.exists() and dest_mp4.stat().st_size > 80_000:
        _mux_dash_audio_if_missing(dest_mp4, item.get("audio_url"), ffmpeg_bin, run_env)
        return True
    dl_url = item.get("download_url") or item["url"]
    if dl_url.startswith("http") and (".mp4" in dl_url or "cdninstagram" in dl_url):
        try:
            req = urllib.request.Request(dl_url, headers={"User-Agent": "Mozilla/5.0"})
            data = urllib.request.urlopen(req, timeout=30).read()
            if len(data) > 80_000:
                dest_mp4.write_bytes(data)
                _mux_dash_audio_if_missing(dest_mp4, item.get("audio_url"), ffmpeg_bin, run_env)
                return True
        except Exception:
            pass

    ytdlp = find_ytdlp()
    cmd = [
        ytdlp,
        "--js-runtimes", "node",
        "-f", "bv*[vcodec^=avc1][height<=1080]+ba[acodec^=mp4a]/bv*[height<=1080]+ba/b[ext=mp4]/b",
        "--merge-output-format", "mp4",
        "--no-playlist",
        "-o", str(dest_mp4),
        item["url"],
    ]
    if ffmpeg_dir:
        cmd[1:1] = ["--ffmpeg-location", ffmpeg_dir]
    res = subprocess.run(cmd, capture_output=True, text=True, timeout=75, env=run_env)
    return res.returncode == 0 and dest_mp4.exists() and dest_mp4.stat().st_size > 80_000


def probe_duration_and_cuts(mp4_path, ffmpeg_bin, run_env):
    probe = subprocess.run(
        [ffmpeg_bin, "-i", str(mp4_path)],
        capture_output=True,
        text=True,
        timeout=15,
        env=run_env,
    )
    combined = (probe.stdout or "") + "\n" + (probe.stderr or "")
    dur = 25.0
    m = re.search(r"Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)", combined)
    if m:
        dur = int(m.group(1)) * 3600 + int(m.group(2)) * 60 + float(m.group(3))

    res_m = re.search(r"Video:.*?,\s*(\d{3,4})x(\d{3,4})", combined)
    resolution = f"{res_m.group(1)}x{res_m.group(2)}" if res_m else "1080x1920"

    cut_times = []
    sample_fps = 2.5
    with tempfile.TemporaryDirectory() as tmpd:
        subprocess.run(
            [
                ffmpeg_bin, "-y",
                "-i", str(mp4_path),
                "-vf", "scale=64:114",
                "-r", str(sample_fps),
                "-an",
                os.path.join(tmpd, "s_%04d.png"),
            ],
            capture_output=True,
            timeout=35,
            env=run_env,
        )
        frames = sorted(Path(tmpd).glob("s_*.png"))
        prev_bytes = None
        last_cut_t = -1.0
        for idx, fp in enumerate(frames):
            try:
                rgb = Image.open(fp).convert("RGB").tobytes()
            except Exception:
                continue
            if prev_bytes is not None and len(rgb) == len(prev_bytes):
                diff = sum(abs(rgb[k] - prev_bytes[k]) for k in range(0, len(rgb), 9)) / (len(rgb) // 9)
                t = idx / sample_fps
                if diff >= 28.0 and (t - last_cut_t) >= 0.7:
                    cut_times.append(round(t, 2))
                    last_cut_t = t
            prev_bytes = rgb

    cut_count = len(cut_times)
    avg_sec_per_cut = round(dur / max(1, cut_count + 1), 2)
    return {
        "duration_sec": round(dur, 2),
        "resolution": resolution,
        "scene_cuts": cut_count,
        "avg_sec_per_cut": avg_sec_per_cut,
        "cut_timestamps": cut_times[:24],
    }


def build_contact_sheet(mp4_path, duration_sec, out_png, ffmpeg_bin, run_env):
    """Extract 8 evenly spaced frames (starting at 0.25s hook frame) into a clean 4x2 contact sheet."""
    usable = max(3.0, duration_sec - 0.35)
    timestamps = [round(0.25 + i * ((usable - 0.25) / 7.0), 2) for i in range(8)]
    tile_w, tile_h = 360, 640

    with tempfile.TemporaryDirectory(prefix="reel_sheet_") as tmp_frames:
        extracted = []
        for idx, ts in enumerate(timestamps):
            fp = Path(tmp_frames) / f"frame_{idx}.png"
            subprocess.run(
                [
                    ffmpeg_bin, "-y",
                    "-ss", f"{ts:.2f}",
                    "-i", str(mp4_path),
                    "-frames:v", "1",
                    "-update", "1",
                    "-vf", f"scale={tile_w}:{tile_h}",
                    str(fp),
                ],
                capture_output=True,
                timeout=15,
                env=run_env,
            )
            if fp.exists():
                extracted.append((ts, Image.open(fp).convert("RGB").resize((tile_w, tile_h))))

        if extracted:
            pad = 14
            cols, rows = 4, 2
            sheet_w = pad + cols * (tile_w + pad)
            sheet_h = pad + rows * (tile_h + pad)
            canvas = Image.new("RGB", (sheet_w, sheet_h), (18, 18, 20))
            draw = ImageDraw.Draw(canvas)
            for idx, (ts, im) in enumerate(extracted[:8]):
                col = idx % cols
                row = idx // cols
                x = pad + col * (tile_w + pad)
                y = pad + row * (tile_h + pad)
                canvas.paste(im, (x, y))
                role = "HOOK" if idx == 0 else ("CTA/LOOP" if idx == 7 else f"BEAT {idx}")
                label = f"#{idx+1}  {ts:.1f}s  {role}"
                draw.rectangle([x + 10, y + 10, x + 175, y + 36], fill=(15, 15, 18))
                draw.text((x + 18, y + 17), label, fill=(244, 244, 245))
            canvas.save(str(out_png), format="PNG", optimize=True)
    return timestamps


def transcribe_scribe_v1(mp4_path, env):
    key = env.get("ELEVENLABS_API_KEY")
    if not key:
        return {"text": "", "words": [], "timeline_lines": [], "hook_0_3s": ""}
    res = subprocess.run(
        [
            "curl", "-s", "-X", "POST",
            "https://api.elevenlabs.io/v1/speech-to-text",
            "-H", f"xi-api-key: {key}",
            "-F", "model_id=scribe_v1",
            "-F", f"file=@{mp4_path}",
        ],
        capture_output=True,
        text=True,
        timeout=45,
    )
    try:
        d = json.loads(res.stdout)
    except Exception:
        return {"text": "", "words": [], "timeline_lines": [], "hook_0_3s": ""}

    words = d.get("words") or []
    timeline = []
    cur_tokens = []
    cur_start = 0.0
    hook_tokens = []
    for w in words:
        wtype = w.get("type")
        txt = (w.get("text") or "").strip()
        if not txt or wtype == "spacing":
            continue
        st = float(w.get("start") or 0.0)
        if st <= 3.2 and wtype == "word":
            hook_tokens.append(txt)
        if not cur_tokens:
            cur_start = st
        cur_tokens.append(txt)
        if (st - cur_start >= 3.0 and txt.endswith((".", "?", "!", ","))) or (st - cur_start >= 4.2):
            timeline.append(f"[{cur_start:4.1f}s] {' '.join(cur_tokens)}")
            cur_tokens = []
    if cur_tokens:
        timeline.append(f"[{cur_start:4.1f}s] {' '.join(cur_tokens)}")

    return {
        "text": (d.get("text") or "").strip(),
        "language_code": (d.get("language_code") or "").strip(),
        "audio_duration_secs": d.get("audio_duration_secs"),
        "timeline_lines": timeline,
        "hook_0_3s": " ".join(hook_tokens).strip(),
    }


def slugify(s):
    return re.sub(r"[^a-z0-9]+", "-", (s or "").lower()).strip("-")[:42] or "reel-format"


def analyze_single_video(meta, mp4_path, out_dir, prefix, formulas, ffmpeg_bin, run_env, env, thresholds=None, vinfo=None):
    vinfo = vinfo or probe_duration_and_cuts(mp4_path, ffmpeg_bin, run_env)
    sheet_png = Path(out_dir) / f"{prefix}-Contact-Sheet.png"
    timestamps = build_contact_sheet(mp4_path, vinfo["duration_sec"], sheet_png, ffmpeg_bin, run_env)
    stt = transcribe_scribe_v1(mp4_path, env)

    hook_line = stt["hook_0_3s"] or meta.get("title", "")
    fid, fname = swipe.classify(hook_line, formulas)
    _, h_score, h_verdict, h_flags = hookscore.run(hook_line)
    beat_report = (
        beats.analyse("\n".join(re.sub(r"^\[\s*[\d.]+s\]\s*", "", l) for l in stt["timeline_lines"]), reel_mode=True)
        if stt["timeline_lines"]
        else None
    )

    mimic_gate = analyze_accounts.evaluate_mimic_gate(
        transcript=stt.get("text", ""),
        duration_sec=vinfo["duration_sec"],
        mp4_path=str(mp4_path),
        caption=meta.get("caption", ""),
        title=meta.get("title", ""),
        video_metrics=vinfo,
        thresholds=thresholds,
        language_code=stt.get("language_code", ""),
    )

    return {
        **meta,
        "candidate_id": prefix,
        "mp4_path": str(mp4_path),
        "contact_sheet_png": str(sheet_png),
        "frame_timestamps_sec": timestamps,
        "video_metrics": vinfo,
        "transcript": stt,
        "hook_analysis": {
            "hook_text": hook_line,
            "formula_id": fid,
            "formula_name": fname,
            "hook_score": round(h_score, 1),
            "verdict": h_verdict,
            "flags": h_flags,
        },
        "beat_summary": {
            "total_words": beat_report["total_words"] if beat_report else 0,
            "notes": beat_report["notes"] if beat_report else [],
            "hard_failures": beat_report.get("hard_failures", []) if beat_report else [],
        },
        "mimic_gate": mimic_gate,
        "theme_prefilter": mimic_gate,
    }


# ── Auto-Snowball Watchlist Upsert ───────────────────────────────────────────

def auto_snowball_watchlist(
    handle,
    watchlist_path=WATCHLIST_PATH,
    label="",
    discovered_via="broad_discovery",
    sample_url="",
    rubric_score=None,
    youtube_shorts=None,
):
    """
    Idempotently adds a newly discovered product-selling Motion-UI account into `watchlist.json`
    so future weekly sweeps track its median baseline and outlier Reels automatically.
    """
    clean_h = clean_handle(handle)
    if not clean_h:
        return {"added": False, "reason": "empty_handle"}

    wl_path = Path(watchlist_path)
    cfg = json.loads(wl_path.read_text(encoding="utf-8"))
    existing = {clean_handle(a.get("instagram", "")).lower() for a in cfg.get("accounts", []) if a.get("instagram")}
    existing_yt = {clean_handle(a.get("youtubeShorts", "")).lower() for a in cfg.get("accounts", []) if a.get("youtubeShorts")}

    if clean_h.lower() in existing or (youtube_shorts and clean_handle(youtube_shorts).lower() in existing_yt):
        return {"added": False, "handle": f"@{clean_h}", "reason": "already_in_watchlist"}

    today = datetime.date.today().isoformat()
    score_note = f", RUBRIC {rubric_score}/100" if rubric_score is not None else ""
    entry = {
        "bucket": "snowballed_product_motion",
        "label": label or f"@{clean_h} (Snowballed Product Motion-UI)",
        "instagram": clean_h,
        "youtubeShorts": clean_handle(youtube_shorts) if youtube_shorts else None,
        "expectedTheme": "DESIGNED_MOTION_UI_PRODUCT_DEMO",
        "discoveredVia": discovered_via,
        "discoveredAt": today,
        "sampleReelUrl": sample_url,
        "notes": f"Auto-snowballed on {today} via {discovered_via}{score_note} after passing M1-M5 Product Motion-UI Gate",
    }
    cfg.setdefault("accounts", []).append(entry)
    wl_path.write_text(json.dumps(cfg, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    return {"added": True, "handle": f"@{clean_h}", "entry": entry}


# ── Creator Median Baseline Lookup for Newly Discovered Handles ──────────────

def resolve_creator_median(handle, adapter, env, baseline_cache):
    clean_h = clean_handle(handle)
    if not clean_h:
        return None
    key = f"{adapter}:{clean_h.lower()}"
    if key in baseline_cache:
        return baseline_cache[key]

    med = None
    try:
        if adapter == "scrapecreators":
            p_list = fetch_scrapecreators_ig(clean_h, env["SCRAPECREATORS_API_KEY"])
        elif adapter == "apify":
            p_list = fetch_apify_ig(clean_h, env["APIFY_API_TOKEN"], limit=16)
        else:
            p_list = fetch_public_vertical_shorts(clean_h)
        views = [p["views"] for p in p_list if p.get("views", 0) > 0]
        if len(views) >= 3:
            med = int(statistics.median(views))
    except Exception:
        med = None

    baseline_cache[key] = med
    return med


# ── Main `scout` Command (Broad Discovery + M1-M5 FIRST -> Performance Ranker) ──

def cmd_scout(args):
    env = load_env_keys()
    ffmpeg_bin, ffmpeg_dir, run_env = find_ffmpeg(env)
    cfg = json.loads(WATCHLIST_PATH.read_text(encoding="utf-8"))
    formulas = swipe.load_formulas(str(HOOKS_PATH))
    mimic_thresholds = cfg.get("mimicGateThresholds") or {}

    week_tag = args.week or datetime.date.today().strftime("%G-W%V")
    out_dir = Path(args.out_dir) if args.out_dir else (BENCHMARKS_ROOT / "weekly" / week_tag)
    out_dir.mkdir(parents=True, exist_ok=True)

    adapter = (
        "scrapecreators" if env.get("SCRAPECREATORS_API_KEY")
        else "apify" if env.get("APIFY_API_TOKEN")
        else "public-crossposted-vertical"
    )
    print(f"[ig-reels-scout v4.0] Adapter={adapter} | Week={week_tag} | Out={out_dir}")
    if adapter == "public-crossposted-vertical":
        print(
            "  [note] No SCRAPECREATORS_API_KEY or APIFY_API_TOKEN found in ~/repos/reels-factory/.env — "
            "using zero-key cross-posted vertical Shorts discovery. Add either key for native instagram.com/reel/* scraping."
        )

    apify_budget_start = None
    if adapter == "apify":
        apify_budget_start = check_apify_free_tier_budget(env["APIFY_API_TOKEN"])

    baseline_cache = {}
    watchlist_handles = {clean_handle(a.get("instagram", "")).lower() for a in cfg.get("accounts", []) if a.get("instagram")}
    raw_pool_by_id = {}
    account_summaries = []

    # ── 1A. Sweep Curated + Snowballed Watchlist Accounts (Batched in 1 call on Apify!) ──
    apify_watchlist_grouped = {}
    if adapter == "apify":
        wl_ig_list = [clean_handle(a.get("instagram") or "") for a in cfg.get("accounts", []) if a.get("instagram")]
        try:
            apify_watchlist_grouped = fetch_apify_ig_batch(wl_ig_list, env["APIFY_API_TOKEN"], limit_per_handle=12)
        except Exception as e:
            print(f"  [warn] Apify batch watchlist fetch error (check free-tier credits): {e}", file=sys.stderr)

    for acct in cfg.get("accounts", []):
        ig_handle = clean_handle(acct.get("instagram") or "")
        yt_handle = clean_handle(acct.get("youtubeShorts") or "")
        posts = []
        try:
            if adapter == "scrapecreators" and ig_handle:
                posts = fetch_scrapecreators_ig(ig_handle, env["SCRAPECREATORS_API_KEY"])
            elif adapter == "apify" and ig_handle:
                posts = apify_watchlist_grouped.get(ig_handle.lower(), [])
            elif yt_handle:
                posts = fetch_public_vertical_shorts(yt_handle)
            else:
                continue
        except Exception as e:
            print(f"  [warn] Watchlist {acct['label']} fetch error: {e}", file=sys.stderr)
            continue

        valid_views = [p["views"] for p in posts if p.get("views", 0) > 0]
        if len(valid_views) < 3:
            continue
        med_views = int(statistics.median(valid_views))
        if med_views <= 0:
            continue

        cache_handle = ig_handle if adapter in ("scrapecreators", "apify") else yt_handle
        if cache_handle:
            baseline_cache[f"{adapter}:{cache_handle.lower()}"] = med_views

        for p in posts:
            mult = round(p["views"] / med_views, 2)
            row = {
                **p,
                "account_label": acct["label"],
                "instagram_handle": f"@{ig_handle}" if ig_handle else p.get("instagram_handle", ""),
                "youtube_handle": f"@{yt_handle}" if yt_handle else p.get("youtube_handle", ""),
                "bucket": acct["bucket"],
                "is_watchlist_account": True,
                "account_median_views": med_views,
                "outlier_multiple": mult,
            }
            raw_pool_by_id[f"{row['platform']}:{row['id']}"] = row

        top_post = max(posts, key=lambda x: x["views"])
        account_summaries.append({
            "account": acct["label"],
            "handle": f"@{ig_handle}" if ig_handle else f"@{yt_handle}",
            "bucket": acct["bucket"],
            "posts_scanned": len(posts),
            "median_views": med_views,
            "max_views": top_post["views"],
            "max_outlier": round(top_post["views"] / med_views, 2),
        })
        print(
            f"  ✓ [Watchlist] {acct['label']:<36} scanned={len(posts):2d} | median={med_views:>9,} | best={top_post['views']:>10,} ({top_post['views']/med_views:.1f}x)"
        )

    # ── 1B. Broad IG Keyword & Hashtag Discovery (Beyond the Watchlist!) ──
    broad_cfg = cfg.get("broadDiscovery") or {}
    broad_hits = 0
    if not args.watchlist_only and broad_cfg.get("enabled", True):
        queries = (
            [q.strip() for q in args.queries.split(",") if q.strip()]
            if args.queries
            else list(broad_cfg.get("queries") or [])
        )
        hashtags = (
            [h.strip().lstrip("#") for h in args.hashtags.split(",") if h.strip()]
            if args.hashtags
            else list(broad_cfg.get("hashtags") or [])
        )
        date_win = broad_cfg.get("dateWindow", "last-month")
        per_q = int(broad_cfg.get("resultsPerQuery", 15))

        discovered_posts = []
        if adapter == "scrapecreators":
            for q in queries:
                try:
                    found = fetch_scrapecreators_search_reels(q, env["SCRAPECREATORS_API_KEY"], date_posted=date_win)
                    discovered_posts.extend(found)
                    print(f"  ✓ [Broad IG Query]   '{q}' -> {len(found)} reels")
                except Exception as e:
                    print(f"  [warn] Broad query '{q}' error: {e}", file=sys.stderr)
            for tag in hashtags:
                try:
                    found = fetch_scrapecreators_hashtag_reels(tag, env["SCRAPECREATORS_API_KEY"])
                    discovered_posts.extend(found)
                    print(f"  ✓ [Broad IG Hashtag] '#{tag}' -> {len(found)} reels")
                except Exception as e:
                    print(f"  [warn] Broad hashtag '#{tag}' error: {e}", file=sys.stderr)
        elif adapter == "apify":
            combined_apify_queries = list(dict.fromkeys(queries + [f"{t} reel" for t in hashtags[:4]]))
            if combined_apify_queries:
                try:
                    found = fetch_apify_broad_discovery(
                        combined_apify_queries,
                        env["APIFY_API_TOKEN"],
                        keyword_search=True,
                        results_limit=min(8, per_q),
                    )
                    discovered_posts.extend(found)
                    print(f"  ✓ [Broad Apify IG Search] {len(combined_apify_queries)} product/motion queries -> {len(found)} reels")
                except Exception as e:
                    print(f"  [warn] Apify broad IG search error: {e}", file=sys.stderr)
        else:
            zk_queries = (
                [f"{q} #shorts" for q in queries]
                if args.queries
                else list(broad_cfg.get("zeroKeyVerticalQueries") or [])
            )
            for zq in zk_queries:
                try:
                    found = fetch_zerokey_vertical_search(zq, limit=min(12, per_q))
                    discovered_posts.extend(found)
                    print(f"  ✓ [Broad Vertical Search] '{zq}' -> {len(found)} shorts")
                except Exception as e:
                    print(f"  [warn] Vertical search '{zq}' error: {e}", file=sys.stderr)

        for p in discovered_posts:
            uid = f"{p['platform']}:{p['id']}"
            if uid in raw_pool_by_id:
                continue
            raw_h = clean_handle(p.get("raw_handle") or "")
            in_wl = raw_h.lower() in watchlist_handles if raw_h else False
            raw_pool_by_id[uid] = {
                **p,
                "account_label": p.get("account_label") or (f"@{raw_h}" if raw_h else "Discovered Creator"),
                "bucket": "watchlist" if in_wl else "broad_discovery",
                "is_watchlist_account": in_wl,
                "account_median_views": None,
                "outlier_multiple": None,
            }
            broad_hits += 1

    raw_pool = list(raw_pool_by_id.values())
    print(f"\n[Stage 0] Collected {len(raw_pool)} unique reels ({broad_hits} from broad discovery).")

    # ── 2. Stage-0 Metadata Product-Intent Pre-Screen & Inspection Queue ──
    min_views = int(cfg.get("outlierThresholds", {}).get("minColdAudienceViews", 2500))
    stage0_candidates = []
    stage0_rejected = 0

    for r in raw_pool:
        if r.get("views", 0) < min_views:
            continue
        ok_meta, intent_prio, reason = analyze_accounts.pre_screen_metadata_for_download(r)
        if not ok_meta:
            stage0_rejected += 1
            continue
        fid, fname = swipe.classify(r.get("title", ""), formulas)
        _, h_score, _, _ = hookscore.run(r.get("title", ""))
        r["title_formula"] = fname
        r["title_hook_score"] = round(h_score, 1)
        r["product_intent_priority"] = intent_prio
        stage0_candidates.append(r)

    # Enrich creator median baseline for top promising broad-discovery handles (batched in 1 call on Apify!)
    stage0_candidates.sort(
        key=lambda r: (
            -r["product_intent_priority"],
            -(r["outlier_multiple"] or 1.5),
            -r["views"],
        )
    )
    if adapter == "apify":
        apify_handles_to_enrich = []
        for r in stage0_candidates:
            if r.get("account_median_views"):
                continue
            raw_h = clean_handle(r.get("raw_handle") or "")
            if raw_h and f"apify:{raw_h.lower()}" not in baseline_cache and raw_h.lower() not in [x.lower() for x in apify_handles_to_enrich]:
                apify_handles_to_enrich.append(raw_h)
                if len(apify_handles_to_enrich) >= 8:
                    break
        if apify_handles_to_enrich:
            try:
                enriched_grouped = fetch_apify_ig_batch(apify_handles_to_enrich, env["APIFY_API_TOKEN"], limit_per_handle=8)
                for h_low, p_list in enriched_grouped.items():
                    v_list = [p["views"] for p in p_list if p.get("views", 0) > 0]
                    baseline_cache[f"apify:{h_low}"] = int(statistics.median(v_list)) if len(v_list) >= 3 else None
                    # Also backfill exact play count & fresh videoUrl if matching shortcode is in stage0_candidates
                    by_code = {p["id"]: p for p in p_list}
                    for r in stage0_candidates:
                        if r["id"] in by_code:
                            exact = by_code[r["id"]]
                            if exact.get("views") and not exact.get("views_estimated"):
                                r["views"] = exact["views"]
                                r["views_estimated"] = False
                            if exact.get("download_url"):
                                r["download_url"] = exact["download_url"]
            except Exception as e:
                print(f"  [warn] Apify batch baseline enrichment error: {e}", file=sys.stderr)
        for r in stage0_candidates:
            if not r.get("account_median_views"):
                raw_h = clean_handle(r.get("raw_handle") or "")
                med = baseline_cache.get(f"apify:{raw_h.lower()}") if raw_h else None
                if med and med > 0:
                    r["account_median_views"] = med
                    r["outlier_multiple"] = round(r["views"] / med, 2)
    else:
        baseline_lookups = 0
        for r in stage0_candidates:
            if r.get("account_median_views"):
                continue
            raw_h = clean_handle(r.get("raw_handle") or "")
            if raw_h and baseline_lookups < 14:
                cache_k = f"{adapter}:{raw_h.lower()}"
                if cache_k not in baseline_cache:
                    baseline_lookups += 1
                med = resolve_creator_median(raw_h, adapter, env, baseline_cache)
                if med and med > 0:
                    r["account_median_views"] = med
                    r["outlier_multiple"] = round(r["views"] / med, 2)

    # Order inspection queue: Product-Intent Priority FIRST, then statistical outlier / engagement signals,
    # interleaving creators so 1 prolific creator doesn't hog the entire inspection budget!
    stage0_candidates.sort(
        key=lambda r: (
            -r["product_intent_priority"],
            -(r["outlier_multiple"] or 1.0),
            -r["views"],
        )
    )
    inspection_queue = []
    per_creator_inspected = {}
    for r in stage0_candidates:
        ckey = (r.get("raw_handle") or r.get("account_label") or r["id"]).lower()
        if per_creator_inspected.get(ckey, 0) >= 2:
            continue
        per_creator_inspected[ckey] = per_creator_inspected.get(ckey, 0) + 1
        inspection_queue.append(r)
        if len(inspection_queue) >= args.max_inspect:
            break

    print(
        f"[Stage 1] Running 5-Point Mimic-Eligibility Gate (M1-M5) across up to {len(inspection_queue)} candidates "
        f"(pre-screen dropped {stage0_rejected} off-theme metadata items)..."
    )

    # ── 3. Stage-1 Hard `M1-M5` Mimic-Eligibility Gate (BEFORE Views/Likes Final Ranking!) ──
    mimic_survivors = []
    rejected_log = []

    for idx_num, r in enumerate(inspection_queue, 1):
        creator_tag = r.get("raw_handle") or r.get("account_label", "creator").split("(")[0].strip()
        slug = slugify(f"{creator_tag}-{r['title']}")
        prefix = f"Candidate-{idx_num:02d}-{slug}"
        mp4_dest = out_dir / f"{prefix}.mp4"
        mult_disp = f"{r['outlier_multiple']}x" if r.get("outlier_multiple") else "broad"
        print(
            f"  -> [{idx_num}/{len(inspection_queue)}] Inspecting {r.get('account_label')} "
            f"({mult_disp} | {r['views']:,} views | intent={r['product_intent_priority']}) - {r['title'][:58]}..."
        )

        ok = download_mp4(r, mp4_dest, ffmpeg_dir, run_env, ffmpeg_bin=ffmpeg_bin)
        if not ok:
            print(f"     [skip] download failed for {r['url']}")
            rejected_log.append({"url": r["url"], "account": r.get("account_label"), "stage": "download", "reasons": ["mp4 download failed"]})
            continue

        vinfo = probe_duration_and_cuts(mp4_dest, ffmpeg_bin, run_env)
        max_dur = float(mimic_thresholds.get("maxDurationSeconds", 70.0))
        min_dur = float(mimic_thresholds.get("minDurationSeconds", 14.0))
        if vinfo["duration_sec"] > max_dur or vinfo["duration_sec"] < min_dur:
            reason = f"Duration {vinfo['duration_sec']}s outside {min_dur:.0f}s-{max_dur:.0f}s window"
            print(f"     [reject-M3] {reason}")
            mp4_dest.unlink(missing_ok=True)
            rejected_log.append({"url": r["url"], "account": r.get("account_label"), "stage": "M3_duration", "reasons": [reason]})
            continue

        analyzed = analyze_single_video(
            r, mp4_dest, out_dir, prefix, formulas, ffmpeg_bin, run_env, env,
            thresholds=mimic_thresholds, vinfo=vinfo,
        )

        if SPONSORED_PROMO_RE.search(analyzed["transcript"].get("text", "")):
            print(f"     [reject-ad] third-party sponsor read detected in {r['url']}")
            mp4_dest.unlink(missing_ok=True)
            Path(analyzed["contact_sheet_png"]).unlink(missing_ok=True)
            rejected_log.append({"url": r["url"], "account": r.get("account_label"), "stage": "sponsor_filter", "reasons": ["Third-party paid sponsor ad"]})
            continue

        gate = analyzed["mimic_gate"]
        if not gate["mimicEligible"]:
            print(f"     [reject-mimic-gate] {'; '.join(gate['rejectReasons'])}")
            mp4_dest.unlink(missing_ok=True)
            Path(analyzed["contact_sheet_png"]).unlink(missing_ok=True)
            rejected_log.append({
                "url": r["url"],
                "account": r.get("account_label"),
                "views": r.get("views"),
                "stage": "M1_M5_mimic_gate",
                "reasons": gate["rejectReasons"],
            })
            continue

        print(
            f"     ✓ PASSED M1-M5 (style={gate['detectedStyleHint']}, arch={gate.get('storyArchetype')}, "
            f"craft={gate['machineCraftScore']}, M2={gate['gates']['M2_sellsOrDemosProduct']['reason'][:56]})"
        )
        mimic_survivors.append(analyzed)

    # ── 4. Stage-2 Performance Ranking & Balanced `1 Hard + 2 Medium + 1 Soft` Portfolio Selection ──
    ranked_survivors = analyze_accounts.rank_mimic_survivors(mimic_survivors)
    portfolio_mix = (cfg.get("broadDiscovery") or {}).get("portfolioMix") or {"HARD_SELL": 1, "MEDIUM_SELL": 2, "SOFT_SELL": 1}
    final_top = analyze_accounts.select_balanced_portfolio(
        ranked_survivors,
        portfolio_mix=portfolio_mix,
        total_limit=args.top,
    )

    kept_ids = {c["candidate_id"] for c in final_top}
    for extra in mimic_survivors:
        if extra["candidate_id"] not in kept_ids:
            Path(extra["mp4_path"]).unlink(missing_ok=True)
            Path(extra["contact_sheet_png"]).unlink(missing_ok=True)

    # ── 5. Snowball Candidates & Optional Immediate Auto-Snowball ──
    snowball_candidates = []
    snowballed_now = []
    for cand in final_top:
        ig_h = clean_handle(cand.get("instagram_handle") or "")
        yt_h = clean_handle(cand.get("youtube_handle") or "")
        if not cand.get("is_watchlist_account") and (ig_h or yt_h):
            sb_item = {
                "candidate_id": cand["candidate_id"],
                "instagram_handle": f"@{ig_h}" if ig_h else "",
                "youtube_handle": f"@{yt_h}" if yt_h else "",
                "discovered_via": cand.get("discovered_via", "broad_discovery"),
                "sample_url": cand["url"],
                "performance_score": cand["performance_ranking"]["performanceScore"],
                "machine_craft_score": cand["mimic_gate"]["machineCraftScore"],
            }
            snowball_candidates.append(sb_item)
            if args.auto_snowball and ig_h:
                res = auto_snowball_watchlist(
                    handle=ig_h,
                    label=cand.get("account_label") or f"@{ig_h}",
                    discovered_via=cand.get("discovered_via", "broad_discovery"),
                    sample_url=cand["url"],
                    youtube_shorts=yt_h or None,
                )
                if res.get("added"):
                    snowballed_now.append(res["handle"])

    apify_budget_end = None
    if adapter == "apify":
        apify_budget_end = check_apify_free_tier_budget(env["APIFY_API_TOKEN"])

    # Compute overall + per-category performance percentiles across ALL scraped Reels
    pool_with_pcts, pool_summary = analyze_accounts.compute_performance_percentiles(raw_pool, reference_pool=raw_pool)
    pct_by_url = {p.get("url"): p.get("performance_percentiles") for p in pool_with_pcts if p.get("url")}
    final_top_with_pcts, _ = analyze_accounts.compute_performance_percentiles(final_top, reference_pool=raw_pool)
    for row in final_top_with_pcts:
        if row.get("url") in pct_by_url and not row.get("performance_percentiles"):
            row["performance_percentiles"] = pct_by_url[row["url"]]
    final_top = final_top_with_pcts

    scraped_pool_percentiles = [
        {
            "handle": p.get("instagram_handle") or (f"@{p.get('raw_handle')}" if p.get("raw_handle") else p.get("account_label")),
            "url": p.get("url"),
            "discovered_via": p.get("discovered_via"),
            "bucket": p.get("bucket"),
            "views": p.get("views", 0),
            "account_median_views": p.get("account_median_views"),
            "outlier_multiple": p.get("outlier_multiple"),
            "likes": p.get("likes", 0),
            "comments": p.get("comments", 0),
            "performance_percentiles": p.get("performance_percentiles"),
        }
        for p in sorted(pool_with_pcts, key=lambda x: -((x.get("performance_percentiles") or {}).get("overallPct") or 0.0))
    ]

    manifest = {
        "schema_version": "4.1",
        "generated_at": datetime.datetime.now(datetime.timezone.utc).isoformat(),
        "week": week_tag,
        "adapter": adapter,
        "apify_free_tier_budget": {"start": apify_budget_start, "end": apify_budget_end} if adapter == "apify" else None,
        "pipeline_order": "Stage-1 M1-M5 Mimic-Eligibility Gate FIRST -> Stage-2 Outlier/Views/Likes/Comments Ranking & Percentiles SECOND",
        "total_posts_collected": len(raw_pool),
        "broad_discovery_posts": broad_hits,
        "candidates_inspected": len(inspection_queue),
        "mimic_eligible_survivors_count": len(final_top),
        "accounts_scanned": len(account_summaries),
        "scraped_pool_summary": pool_summary,
        "account_summaries": account_summaries,
        "ranked_mimic_survivors": final_top,
        "deconstructed_candidates": final_top,
        "scraped_pool_percentiles": scraped_pool_percentiles,
        "snowball_candidates": snowball_candidates,
        "auto_snowballed_accounts": snowballed_now,
        "rejected_candidates_log": rejected_log,
    }
    manifest_path = out_dir / "scout-manifest.json"
    manifest_path.write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(
        f"\n[ig-reels-scout v4.0] Saved {manifest_path} "
        f"({len(final_top)} M1-M5 mimic-eligible survivors ranked from {len(raw_pool)} collected posts; "
        f"{len(snowball_candidates)} snowball account candidate(s))."
    )


def cmd_record_rubric(args):
    manifest_path = Path(args.manifest).expanduser().resolve()
    if not manifest_path.exists():
        print(f"Manifest not found: {manifest_path}", file=sys.stderr)
        sys.exit(1)

    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    cfg = json.loads(WATCHLIST_PATH.read_text(encoding="utf-8"))
    min_snowball = float((cfg.get("broadDiscovery") or {}).get("minRubricScoreForSnowball", 80.0))
    min_weekly = float((cfg.get("broadDiscovery") or {}).get("minRubricScoreForWeeklyBenchmark", 85.0))

    candidates = manifest.get("ranked_mimic_survivors") or manifest.get("deconstructed_candidates") or []
    matched = None
    for c in candidates:
        if args.candidate_id in (c.get("candidate_id"), c.get("id")):
            matched = c
            break
    if not matched:
        print(f"Candidate '{args.candidate_id}' not found in {manifest_path}", file=sys.stderr)
        sys.exit(1)

    gate = matched.setdefault("mimic_gate", {})
    gates = gate.setdefault("gates", {})
    for flag_val, gkey in [
        (args.m1, "M1_facelessMotionUi"),
        (args.m2, "M2_sellsOrDemosProduct"),
        (args.m3, "M3_voicedHookProofCta"),
        (args.m4, "M4_replicableInRemotion"),
    ]:
        if flag_val is not None:
            gates.setdefault(gkey, {})["passed"] = (flag_val == "pass")

    m5 = gates.setdefault("M5_craftFloor", {})
    m5["multimodalRubricScore"] = round(float(args.rubric_score), 1)
    m5["multimodalStatus"] = "PASSED" if args.rubric_score >= min_snowball else "FAILED"
    m5["passed"] = bool(m5.get("machineCraftScore", 80.0) >= 72.0 and args.rubric_score >= min_snowball)
    if args.notes:
        m5["multimodalNotes"] = args.notes
    if getattr(args, "takeaway", None):
        matched["viral_takeaways"] = [t.strip() for t in args.takeaway if t and t.strip()]
    if getattr(args, "experiment", None):
        matched["experiment_to_try"] = args.experiment.strip()
    if getattr(args, "component_idea", None):
        matched["new_component_idea"] = args.component_idea.strip()

    all_m_pass = all(
        gates.get(k, {}).get("passed", True)
        for k in ("M1_facelessMotionUi", "M2_sellsOrDemosProduct", "M3_voicedHookProofCta", "M4_replicableInRemotion", "M5_craftFloor")
    )
    ot = cfg.get("outlierThresholds") or {}
    min_weekly_views = int(ot.get("minWeeklyBenchmarkViews", 25000))
    min_outlier_mult = float(ot.get("minOutlierMultiple", 2.0))
    max_per_channel = int(ot.get("maxReelsPerChannel", 1))
    cand_views = int(matched.get("views") or 0)
    cand_outlier = float((matched.get("performance_ranking") or {}).get("outlierMultiple") or matched.get("outlier_multiple") or 0.0)
    meets_high_performer_bar = bool(cand_views >= min_weekly_views and cand_outlier >= min_outlier_mult)

    gate["mimicEligible"] = all_m_pass
    gate["eligibleForMultimodalRubric"] = all_m_pass
    gate["meetsHighPerformerBar"] = meets_high_performer_bar
    gate["snowballAccountReady"] = bool(all_m_pass and args.rubric_score >= min_snowball and cand_views >= min_weekly_views)
    gate["weeklyBenchmarkReady"] = bool(all_m_pass and args.rubric_score >= min_weekly and meets_high_performer_bar)

    snowballed = None
    ig_h = clean_handle(matched.get("instagram_handle") or "")
    yt_h = clean_handle(matched.get("youtube_handle") or "")
    if gate["snowballAccountReady"] and ig_h and (cfg.get("broadDiscovery") or {}).get("autoSnowballWinners", True):
        sb_res = auto_snowball_watchlist(
            handle=ig_h,
            label=matched.get("account_label") or f"@{ig_h}",
            discovered_via=matched.get("discovered_via", "broad_discovery"),
            sample_url=matched.get("url", ""),
            rubric_score=round(float(args.rubric_score), 1),
            youtube_shorts=yt_h or None,
        )
        if sb_res.get("added"):
            snowballed = sb_res["handle"]
            manifest.setdefault("auto_snowballed_accounts", []).append(snowballed)

    reranked = analyze_accounts.rank_mimic_survivors(candidates)
    manifest["ranked_mimic_survivors"] = reranked
    manifest["deconstructed_candidates"] = reranked
    manifest["mimic_eligible_survivors_count"] = len(reranked)
    manifest_path.write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

    # Auto-sync `weeklyRotatingFormats` (strict unique-channel max_per_channel=1 + dual outlier/high-views bar + open-ended `viralTakeaways`) into `active-benchmarks.json`
    active_bench_path = BENCHMARKS_ROOT / "active-benchmarks.json"
    weekly_ready = [c for c in reranked if (c.get("mimic_gate") or {}).get("weeklyBenchmarkReady")]
    if active_bench_path.exists() and len(weekly_ready) >= 3:
        ab = json.loads(active_bench_path.read_text(encoding="utf-8"))
        chosen = analyze_accounts.select_balanced_portfolio(weekly_ready, total_limit=4, max_per_channel=max_per_channel)
        slot_names = [
            "Rotating-01-Hard-Sell",
            "Rotating-02-Medium-Sell-A",
            "Rotating-03-Medium-Sell-B",
            "Rotating-04-Soft-Sell",
        ]
        new_rotating = []
        brief_takeaways = []
        brief_experiments = []
        brief_component_ideas = []
        for idx, cand in enumerate(chosen[:4]):
            mg = cand.get("mimic_gate") or {}
            dna = mg.get("storylineDna") or analyze_accounts.extract_storyline_dna(
                cand.get("transcript", ""), cand.get("caption", ""), cand.get("sell_intensity", "MEDIUM_SELL")
            )
            slot_lbl = slot_names[idx] if idx < len(slot_names) else f"Rotating-0{idx + 1}"
            mp4_rel = os.path.relpath(cand.get("mp4_path", ""), BENCHMARKS_ROOT.parent.parent) if cand.get("mp4_path") else ""
            png_rel = os.path.relpath(cand.get("contact_sheet_png", ""), BENCHMARKS_ROOT.parent.parent) if cand.get("contact_sheet_png") else ""
            cand_takeaways = cand.get("viral_takeaways") or []
            cand_exp = cand.get("experiment_to_try") or ""
            cand_comp = cand.get("new_component_idea") or ""
            cand_notes = ((mg.get("gates") or {}).get("M5_craftFloor") or {}).get("multimodalNotes") or ""
            acct_lbl = cand.get("account_label") or cand.get("instagram_handle") or ""
            entry = {
                "slot": slot_lbl,
                "sellIntensity": cand.get("sell_intensity", "MEDIUM_SELL"),
                "storyArchetype": dna["storyArchetype"],
                "forbidsFounderBuiltPitch": dna["forbidsFounderBuiltPitch"],
                "narrativeSkeleton": dna["narrativeSkeleton"],
                "id": f"{manifest.get('week', 'weekly').lower()}-{cand.get('candidate_id', f'cand-{idx+1}').lower()}",
                "styleId": mg.get("detectedStyleHint", "minimalistic"),
                "sourceUrl": cand.get("url", ""),
                "sourceAccount": acct_lbl,
                "outlierMultiple": (cand.get("performance_ranking") or {}).get("outlierMultiple"),
                "views": cand.get("views", 0),
                "rubricScore": ((mg.get("gates") or {}).get("M5_craftFloor") or {}).get("multimodalRubricScore"),
                "aiNative": True,
                "name": f"{cand.get('sell_intensity', 'MEDIUM_SELL')} · {dna['storyArchetype']} — {dna['archetypeSummary']}",
                "contactSheetPng": png_rel,
                "referenceMp4": mp4_rel,
            }
            if cand.get("performance_percentiles"):
                entry["performancePercentiles"] = cand["performance_percentiles"]
            if cand_takeaways:
                entry["viralTakeaways"] = cand_takeaways
                for t in cand_takeaways:
                    brief_takeaways.append(f"[{acct_lbl}] {t}")
            if cand_exp:
                entry["experimentToTry"] = cand_exp
                brief_experiments.append(f"[{acct_lbl}] {cand_exp}")
            if cand_comp:
                entry["newComponentIdea"] = cand_comp
                brief_component_ideas.append(f"[{acct_lbl}] {cand_comp}")
            if cand_notes:
                entry["reviewerNotes"] = cand_notes
            new_rotating.append(entry)
        ab["activeWeek"] = manifest.get("week", ab.get("activeWeek"))
        ab["updatedAt"] = datetime.datetime.now(datetime.timezone.utc).isoformat()
        ab["weeklyCreativeBrief"] = {
            "week": ab["activeWeek"],
            "viralTakeaways": brief_takeaways,
            "experimentsToTry": brief_experiments,
            "newComponentIdeas": brief_component_ideas,
        }
        ab["weeklyRotatingFormats"] = new_rotating
        active_bench_path.write_text(json.dumps(ab, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        try:
            _rl_dir = str(SKILLS_REPO / "skills" / "viral-remotion-reels" / "scripts")
            if _rl_dir not in sys.path:
                sys.path.insert(0, _rl_dir)
            import reel_ledger as _reel_ledger
            _reel_ledger.sync_learning_loop(benchmarks_path=str(active_bench_path))
        except Exception:
            pass

    print(
        f"[record-rubric] Updated {args.candidate_id}: RUBRIC={args.rubric_score}/100 | "
        f"arch={gate.get('storyArchetype')} | mimicEligible={gate['mimicEligible']} | weeklyBenchmarkReady={gate['weeklyBenchmarkReady']}"
        + (f" | takeaways={len(matched.get('viral_takeaways') or [])}" if matched.get("viral_takeaways") else "")
        + (f" | AUTO-SNOWBALLED {snowballed} into watchlist.json!" if snowballed else "")
    )


def cmd_snowball(args):
    res = auto_snowball_watchlist(
        handle=args.handle,
        label=args.label or "",
        discovered_via=args.discovered_via or "manual_or_broad_discovery",
        sample_url=args.sample_url or "",
        rubric_score=args.rubric_score,
        youtube_shorts=args.youtube_shorts,
    )
    print(json.dumps(res, indent=2, ensure_ascii=False))


def cmd_import_golden(args):
    env = load_env_keys()
    ffmpeg_bin, _, run_env = find_ffmpeg(env)
    formulas = swipe.load_formulas(str(HOOKS_PATH))
    cfg = json.loads(WATCHLIST_PATH.read_text(encoding="utf-8"))

    src_mp4 = Path(args.mp4).expanduser().resolve()
    if not src_mp4.exists():
        print(f"File not found: {src_mp4}", file=sys.stderr)
        sys.exit(1)

    golden_dir = BENCHMARKS_ROOT / "golden"
    golden_dir.mkdir(parents=True, exist_ok=True)
    slug = args.slug or slugify(args.name)
    prefix = f"Golden-{slug}"
    dest_mp4 = golden_dir / f"{prefix}-Reference.mp4"
    if src_mp4 != dest_mp4:
        dest_mp4.write_bytes(src_mp4.read_bytes())

    meta = {
        "id": slug,
        "platform": "golden-reference",
        "url": args.url or "local-screen-recording",
        "title": args.name,
        "caption": args.notes or args.name,
        "notes": args.notes or "",
        "views": args.views or 0,
        "likes": 0,
        "comments": 0,
        "outlier_multiple": None,
    }
    analyzed = analyze_single_video(
        meta, dest_mp4, golden_dir, prefix, formulas, ffmpeg_bin, run_env, env,
        thresholds=cfg.get("mimicGateThresholds"),
    )
    out_json = golden_dir / f"{prefix}.json"
    out_json.write_text(json.dumps(analyzed, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"[ig-reels-scout v4.0] Imported Golden Format -> {out_json}")
    print(f"  Contact sheet: {analyzed['contact_sheet_png']}")
    print(f"  Mimic Gate M1-M5: {analyzed['mimic_gate']['mimicEligible']}")


def run_self_test():
    # 1. Verify ScrapeCreators & Apify response parsers handle keyword/hashtag search + likes/comments + missing youtubeShorts
    sc_sample = {
        "success": True,
        "items": [
            {
                "media": {
                    "code": "ABC123xyz",
                    "play_count": 245000,
                    "like_count": 14200,
                    "comment_count": 1850,
                    "user": {"username": "new_saas_motion_lab"},
                    "caption": {"text": "I built a free web tool that cleans PDFs in 2s. Comment \"PDF\" and I'll send you the link to cleanpagepdf.com"},
                    "video_versions": [{"url": "https://cdn.example.com/v.mp4"}],
                }
            }
        ],
    }
    parsed_sc = parse_scrapecreators_items(sc_sample, discovered_via="ig-query:free tool")
    assert len(parsed_sc) == 1
    assert parsed_sc[0]["views"] == 245000 and parsed_sc[0]["likes"] == 14200 and parsed_sc[0]["comments"] == 1850
    assert parsed_sc[0]["instagram_handle"] == "@new_saas_motion_lab"

    ap_sample = [
        {
            "shortCode": "XYZ987abc",
            "videoPlayCount": 92000,
            "likesCount": 5100,
            "commentsCount": 640,
            "ownerUsername": "motion_webapp_dev",
            "caption": "Try our Chrome extension at snapflow.io — comment 'FLOW' for instant access!",
        }
    ]
    parsed_ap = parse_apify_items(ap_sample, discovered_via="ig-hashtag:#microsaas")
    assert len(parsed_ap) == 1 and parsed_ap[0]["comments"] == 640 and parsed_ap[0]["raw_handle"] == "motion_webapp_dev"

    # 2. Verify Stage-0 metadata pre-screen drops memes/talking-heads/trivia and boosts `.com` product Reels
    ok_good, prio_good, _ = analyze_accounts.pre_screen_metadata_for_download(parsed_sc[0])
    assert ok_good and prio_good == 3
    ok_bad, _, _ = analyze_accounts.pre_screen_metadata_for_download({"title": "Funny office skit #meme #talkinghead", "caption": ""})
    assert not ok_bad

    # 3. Verify watchlist accounts with `youtubeShorts: null` never raise KeyError and auto-snowball is idempotent
    cfg = json.loads(WATCHLIST_PATH.read_text(encoding="utf-8"))
    assert "@voxdotcom" not in {f"@{a.get('instagram')}" for a in cfg.get("accounts", [])}, "@voxdotcom must not be in product watchlist!"
    assert len(cfg.get("broadDiscovery", {}).get("queries", [])) >= 6

    with tempfile.TemporaryDirectory() as tmpd:
        tmp_wl = Path(tmpd) / "watchlist.json"
        tmp_wl.write_text(json.dumps(copy.deepcopy(cfg), indent=2), encoding="utf-8")
        r1 = auto_snowball_watchlist(
            "new_saas_motion_lab",
            watchlist_path=tmp_wl,
            label="New SaaS Motion Lab",
            discovered_via="ig-query:free tool",
            sample_url="https://www.instagram.com/reel/ABC123xyz/",
            rubric_score=91.0,
        )
        r2 = auto_snowball_watchlist("new_saas_motion_lab", watchlist_path=tmp_wl)
        assert r1["added"] is True and r2["added"] is False

    # 4. Run analyze_accounts self-test as part of full suite
    analyze_accounts.run_self_test()
    print("SCOUT_OUTLIERS v4.0 SELF-TEST PASSED: Broad discovery parsers + M1-M5 gate + Stage-2 ranker + auto-snowball verified.")


def main():
    ap = argparse.ArgumentParser(description="Broad IG Product-Reel Discovery, M1-M5 Mimic Gate & Outlier Ranker (v4.0).")
    ap.add_argument("--self-test", action="store_true", help="Run deterministic v4.0 self-test suite")
    sub = ap.add_subparsers(dest="cmd")

    p_scout = sub.add_parser("scout", help="Run Watchlist + Broad IG Discovery -> M1-M5 Mimic Gate -> Views/Likes/Outlier Ranker")
    p_scout.add_argument("--top", type=int, default=6, help="Max M1-M5 mimic-eligible survivors to keep after Stage-2 ranking")
    p_scout.add_argument("--max-inspect", type=int, default=18, help="Max pre-screened candidates to download & run through M1-M5")
    p_scout.add_argument("--week", help="ISO week tag, e.g. 2026-W52")
    p_scout.add_argument("--out-dir", help="Override output folder")
    p_scout.add_argument("--watchlist-only", action="store_true", help="Skip broad keyword/hashtag discovery and sweep watchlist only")
    p_scout.add_argument("--queries", help="Comma-separated override for broad IG keyword queries")
    p_scout.add_argument("--hashtags", help="Comma-separated override for broad IG hashtags")
    p_scout.add_argument("--auto-snowball", action="store_true", help="Immediately snowball machine-verified M1-M5 new handles into watchlist.json")
    p_scout.set_defaults(func=cmd_scout)

    p_rubric = sub.add_parser("record-rubric", help="Record multimodal RUBRIC.md verdict, re-rank survivors & auto-snowball winning new accounts")
    p_rubric.add_argument("--manifest", required=True, help="Path to scout-manifest.json")
    p_rubric.add_argument("--candidate-id", required=True, help="Candidate prefix or ID inside scout-manifest.json")
    p_rubric.add_argument("--rubric-score", type=float, required=True, help="Multimodal RUBRIC.md score (0-100)")
    p_rubric.add_argument("--m1", choices=["pass", "fail"], help="Optional multimodal override for M1 Faceless Motion-UI")
    p_rubric.add_argument("--m2", choices=["pass", "fail"], help="Optional multimodal override for M2 Sells/Demos Website or Product")
    p_rubric.add_argument("--m3", choices=["pass", "fail"], help="Optional multimodal override for M3 Voiced Hook->Proof->CTA")
    p_rubric.add_argument("--m4", choices=["pass", "fail"], help="Optional multimodal override for M4 Replicable in Remotion")
    p_rubric.add_argument("--takeaway", action="append", help="Repeatable (3x): concrete thing this Reel does well that made it go viral")
    p_rubric.add_argument("--experiment", help="1 concrete technique from this Reel to test in our next batch")
    p_rubric.add_argument("--component-idea", help="Optional new Remotion motion/UI primitive worth adding to COMPONENT_CATALOG.md")
    p_rubric.add_argument("--notes", help="Optional reviewer notes / mapped COMPONENT_CATALOG primitives")
    p_rubric.set_defaults(func=cmd_record_rubric)

    p_sb = sub.add_parser("snowball", help="Manually or programmatically snowball a verified product-motion IG handle into watchlist.json")
    p_sb.add_argument("--handle", required=True, help="Instagram handle (with or without @)")
    p_sb.add_argument("--label", help="Human-readable label")
    p_sb.add_argument("--discovered-via", help="Query or hashtag that surfaced this creator")
    p_sb.add_argument("--sample-url", help="Sample passing Reel URL")
    p_sb.add_argument("--rubric-score", type=float, default=None)
    p_sb.add_argument("--youtube-shorts", help="Optional cross-posted YouTube Shorts handle")
    p_sb.set_defaults(func=cmd_snowball)

    p_gold = sub.add_parser("import-golden", help="Import a user-chosen/screen-recorded Golden Reel MP4")
    p_gold.add_argument("mp4", help="Path to screen-recorded .mp4")
    p_gold.add_argument("--name", required=True, help="Human name for this Golden Format")
    p_gold.add_argument("--slug", help="Optional slug")
    p_gold.add_argument("--url", help="Optional source Reel URL")
    p_gold.add_argument("--notes", help="Why you love this Reel")
    p_gold.add_argument("--views", type=int, default=0)
    p_gold.set_defaults(func=cmd_import_golden)

    args = ap.parse_args()
    if args.self_test:
        run_self_test()
        return
    if not args.cmd:
        ap.print_help()
        sys.exit(1)
    args.func(args)


if __name__ == "__main__":
    main()
