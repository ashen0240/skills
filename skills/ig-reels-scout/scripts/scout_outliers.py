#!/usr/bin/env python3
"""
scout_outliers.py — Weekly Instagram Reels / Short-Form Outlier Format Scout & Golden Importer.

Combines:
  1. Multi-account statistical outlier ranking (`views / account_median_views`) across
     ScrapeCreators API (`SCRAPECREATORS_API_KEY`), Apify (`APIFY_API_TOKEN`), or
     zero-key live cross-posted vertical feeds (`yt-dlp` + YouTube Shorts shelf metadata).
  2. Real `.mp4` download + `ffmpeg` 8-frame `4x2` timestamped visual contact-sheet rendering
     + measured scene-cut cadence (`select='gt(scene,0.28)'`).
  3. `[0.0s]` audio-event + word-timestamped transcription via ElevenLabs `scribe_v1`
     (never truncating music-backed 0-2s hooks).
  4. MIT `instagram-agent-skill` 26-formula hook classification + 5-signal `hookscore.py`
     + `beats.py` pacing audit.

Subcommands:
  python3 scout_outliers.py scout [--top 6] [--week YYYY-Www] [--out-dir <dir>]
  python3 scout_outliers.py import-golden <mp4_path> --name "<Format Name>" [--slug <slug>] [--notes "..."]
"""

import argparse
import datetime
import json
import os
import re
import statistics
import subprocess
import sys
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
    remotion_dir = Path.home() / "repos" / "reels-factory" / "node_modules" / "@remotion" / "compositor-darwin-arm64"
    remotion_ffmpeg = remotion_dir / "ffmpeg"
    if remotion_ffmpeg.exists():
        run_env = dict(env)
        run_env["DYLD_LIBRARY_PATH"] = str(remotion_dir)
        return str(remotion_ffmpeg), str(remotion_dir), run_env
    return "ffmpeg", None, dict(env)


def find_ytdlp():
    local_bin = SKILLS_REPO / "bin" / "yt-dlp"
    if local_bin.exists():
        return str(local_bin)
    return "yt-dlp"


def parse_human_views(text):
    """Parse '1.4 million views', '109 thousand views', '482K views', '9,412 views'."""
    m = re.search(
        r"([\d,.]+)\s*(million|thousand|billion|m|k|b)?\s*views",
        text,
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


def fetch_scrapecreators_ig(handle, api_key):
    url = f"https://api.scrapecreators.com/v1/instagram/user/reels?handle={urllib.parse.quote(handle)}"
    req = urllib.request.Request(url, headers={"x-api-key": api_key, "User-Agent": "Mozilla/5.0"})
    data = json.loads(urllib.request.urlopen(req, timeout=20).read().decode("utf-8", "ignore"))
    items = data.get("items") or data.get("reels") or data.get("data") or []
    posts = []
    for it in items:
        media = it.get("media") or it
        views = media.get("play_count") or media.get("view_count") or media.get("ig_play_count") or 0
        code = media.get("code") or media.get("shortcode") or media.get("id")
        cap_obj = media.get("caption")
        title = cap_obj.get("text", "") if isinstance(cap_obj, dict) else str(cap_obj or "")
        video_versions = media.get("video_versions") or []
        video_url = video_versions[0].get("url") if video_versions else media.get("video_url")
        if views and code:
            posts.append({
                "id": str(code),
                "platform": "instagram",
                "url": f"https://www.instagram.com/reel/{code}/",
                "download_url": video_url or f"https://www.instagram.com/reel/{code}/",
                "title": (title.splitlines()[0][:120] if title else f"Reel {code}"),
                "views": int(views),
            })
    return posts


def fetch_apify_ig(handle, token):
    endpoint = (
        "https://api.apify.com/v2/acts/apify~instagram-reel-scraper/"
        f"run-sync-get-dataset-items?token={urllib.parse.quote(token)}"
    )
    payload = json.dumps({"username": [handle], "resultsLimit": 24}).encode("utf-8")
    req = urllib.request.Request(
        endpoint,
        data=payload,
        headers={"Content-Type": "application/json", "User-Agent": "Mozilla/5.0"},
        method="POST",
    )
    items = json.loads(urllib.request.urlopen(req, timeout=90).read().decode("utf-8", "ignore"))
    posts = []
    for it in items:
        views = it.get("videoPlayCount") or it.get("videoViewCount") or it.get("playCount") or 0
        code = it.get("shortCode") or it.get("id")
        caption = (it.get("caption") or "").strip()
        if views and code:
            posts.append({
                "id": str(code),
                "platform": "instagram",
                "url": it.get("url") or f"https://www.instagram.com/reel/{code}/",
                "download_url": it.get("videoUrl") or it.get("url") or f"https://www.instagram.com/reel/{code}/",
                "title": (caption.splitlines()[0][:120] if caption else f"Reel {code}"),
                "views": int(views),
            })
    return posts


def fetch_public_vertical_shorts(yt_handle):
    url = f"https://www.youtube.com/@{yt_handle}/shorts"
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
            "views": views,
        })
    return posts


def download_mp4(item, dest_mp4, ffmpeg_dir, run_env):
    dest_mp4 = Path(dest_mp4)
    if dest_mp4.exists() and dest_mp4.stat().st_size > 80_000:
        return True
    dl_url = item.get("download_url") or item["url"]
    if dl_url.startswith("http") and (".mp4" in dl_url or "cdninstagram" in dl_url):
        try:
            req = urllib.request.Request(dl_url, headers={"User-Agent": "Mozilla/5.0"})
            data = urllib.request.urlopen(req, timeout=30).read()
            if len(data) > 80_000:
                dest_mp4.write_bytes(data)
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

    fps_m = re.search(r"(\d+(?:\.\d+)?)\s*fps", combined)
    src_fps = float(fps_m.group(1)) if fps_m else 30.0

    # Measure real visual scene cuts via 2.5fps thumbnail sequence (uses image2 muxer supported by all minimal ffmpeg builds)
    import tempfile
    cut_times = []
    sample_fps = 2.5
    with tempfile.TemporaryDirectory() as tmpd:
        subprocess.run(
            [
                ffmpeg_bin, "-y",
                "-i", str(mp4_path),
                "-vf", f"scale=64:114",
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
    """Extract 8 evenly spaced frames (starting at 0.25s hook frame) and tile into a labeled 4x2 contact sheet via Pillow."""
    frames_dir = Path(out_png).parent / (Path(mp4_path).stem + "_frames")
    frames_dir.mkdir(parents=True, exist_ok=True)
    usable = max(3.0, duration_sec - 0.35)
    timestamps = [round(0.25 + i * ((usable - 0.25) / 7.0), 2) for i in range(8)]
    extracted = []
    tile_w, tile_h = 360, 640
    for idx, ts in enumerate(timestamps):
        fp = frames_dir / f"frame_{idx}.png"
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
            extracted.append((ts, fp))

    if extracted:
        pad = 14
        cols, rows = 4, 2
        sheet_w = pad + cols * (tile_w + pad)
        sheet_h = pad + rows * (tile_h + pad)
        canvas = Image.new("RGB", (sheet_w, sheet_h), (18, 18, 20))
        draw = ImageDraw.Draw(canvas)
        for idx, (ts, fp) in enumerate(extracted[:8]):
            col = idx % cols
            row = idx // cols
            x = pad + col * (tile_w + pad)
            y = pad + row * (tile_h + pad)
            try:
                im = Image.open(fp).convert("RGB").resize((tile_w, tile_h))
                canvas.paste(im, (x, y))
            except Exception:
                continue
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
    # Group words into ~3.0s timestamped lines starting strictly from first event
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
        "audio_duration_secs": d.get("audio_duration_secs"),
        "timeline_lines": timeline,
        "hook_0_3s": " ".join(hook_tokens).strip(),
    }


def slugify(s):
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")[:42] or "reel-format"


def analyze_single_video(meta, mp4_path, out_dir, prefix, formulas, ffmpeg_bin, run_env, env):
    vinfo = probe_duration_and_cuts(mp4_path, ffmpeg_bin, run_env)
    sheet_png = Path(out_dir) / f"{prefix}-Contact-Sheet.png"
    timestamps = build_contact_sheet(mp4_path, vinfo["duration_sec"], sheet_png, ffmpeg_bin, run_env)
    stt = transcribe_scribe_v1(mp4_path, env)

    hook_line = stt["hook_0_3s"] or meta.get("title", "")
    fid, fname = swipe.classify(hook_line, formulas)
    _, h_score, h_verdict, h_flags = hookscore.run(hook_line)
    beat_report = beats.analyse("\n".join(re.sub(r"^\[\s*[\d.]+s\]\s*", "", l) for l in stt["timeline_lines"])) if stt["timeline_lines"] else None

    return {
        **meta,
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
        },
    }


def cmd_scout(args):
    env = load_env_keys()
    ffmpeg_bin, ffmpeg_dir, run_env = find_ffmpeg(env)
    cfg = json.loads(WATCHLIST_PATH.read_text(encoding="utf-8"))
    formulas = swipe.load_formulas(str(HOOKS_PATH))

    week_tag = args.week or datetime.date.today().strftime("%G-W%V")
    out_dir = Path(args.out_dir) if args.out_dir else (BENCHMARKS_ROOT / "weekly" / week_tag)
    out_dir.mkdir(parents=True, exist_ok=True)

    adapter = (
        "scrapecreators" if env.get("SCRAPECREATORS_API_KEY")
        else "apify" if env.get("APIFY_API_TOKEN")
        else "public-crossposted-vertical"
    )
    print(f"[ig-reels-scout] Adapter={adapter} | Week={week_tag} | Out={out_dir}")

    all_ranked = []
    account_summaries = []

    for acct in cfg["accounts"]:
        posts = []
        try:
            if adapter == "scrapecreators":
                posts = fetch_scrapecreators_ig(acct["instagram"], env["SCRAPECREATORS_API_KEY"])
            elif adapter == "apify":
                posts = fetch_apify_ig(acct["instagram"], env["APIFY_API_TOKEN"])
            else:
                posts = fetch_public_vertical_shorts(acct["youtubeShorts"])
        except Exception as e:
            print(f"  [warn] {acct['label']} fetch error: {e}", file=sys.stderr)
            continue

        if len(posts) < 4:
            continue
        med_views = int(statistics.median([p["views"] for p in posts]))
        if med_views <= 0:
            continue

        for p in posts:
            mult = round(p["views"] / med_views, 2)
            fid, fname = swipe.classify(p["title"], formulas)
            _, h_score, _, _ = hookscore.run(p["title"])
            row = {
                **p,
                "account_label": acct["label"],
                "instagram_handle": f"@{acct['instagram']}",
                "youtube_handle": f"@{acct['youtubeShorts']}",
                "bucket": acct["bucket"],
                "account_median_views": med_views,
                "outlier_multiple": mult,
                "title_formula": fname,
                "title_hook_score": round(h_score, 1),
            }
            all_ranked.append(row)

        top_post = max(posts, key=lambda x: x["views"])
        account_summaries.append({
            "account": acct["label"],
            "handle": f"@{acct['instagram']}",
            "bucket": acct["bucket"],
            "posts_scanned": len(posts),
            "median_views": med_views,
            "max_views": top_post["views"],
            "max_outlier": round(top_post["views"] / med_views, 2),
        })
        print(
            f"  ✓ {acct['label']:<30} scanned={len(posts):2d} | median={med_views:>9,} | best={top_post['views']:>10,} ({top_post['views']/med_views:.1f}x)"
        )

    all_ranked.sort(key=lambda r: (-r["outlier_multiple"], -r["views"]))
    min_views = cfg["outlierThresholds"].get("minColdAudienceViews", 5000)
    min_mult = cfg["outlierThresholds"]["minOutlierMultiple"]
    min_acct_median = cfg["outlierThresholds"].get("minAccountMedianViews", 2000)

    qualified = [
        r for r in all_ranked
        if r["views"] >= min_views
        and r["outlier_multiple"] >= min_mult
        and r["account_median_views"] >= min_acct_median
    ]

    # Pick diverse top candidates (at most 1 per creator so we inspect distinct formats across accounts)
    diverse_candidates = []
    seen_Creators = set()
    for r in qualified:
        if r["account_label"] in seen_Creators:
            continue
        # try downloading & checking duration <= maxDurationSeconds
        slug = slugify(r["account_label"].split("(")[0].strip() + "-" + r["title"])
        idx_num = len(diverse_candidates) + 1
        prefix = f"Candidate-{idx_num:02d}-{slug}"
        mp4_dest = out_dir / f"{prefix}.mp4"
        print(f"  -> Downloading outlier #{idx_num}: {r['account_label']} ({r['outlier_multiple']}x | {r['views']:,} views) - {r['title'][:60]}...")
        ok = download_mp4(r, mp4_dest, ffmpeg_dir, run_env)
        if not ok:
            print(f"     [skip] download failed for {r['url']}")
            continue
        info = probe_duration_and_cuts(mp4_dest, ffmpeg_bin, run_env)
        if info["duration_sec"] > cfg["outlierThresholds"]["maxDurationSeconds"]:
            print(f"     [skip] duration {info['duration_sec']}s > {cfg['outlierThresholds']['maxDurationSeconds']}s")
            mp4_dest.unlink(missing_ok=True)
            continue

        analyzed = analyze_single_video(r, mp4_dest, out_dir, prefix, formulas, ffmpeg_bin, run_env, env)
        if SPONSORED_PROMO_RE.search(analyzed["transcript"].get("text", "")):
            print(f"     [skip] paid sponsor ad detected in transcript for {r['url']}")
            mp4_dest.unlink(missing_ok=True)
            Path(analyzed["contact_sheet_png"]).unlink(missing_ok=True)
            continue

        theme_gate = analyze_accounts.prefilter_candidate_theme(
            analyzed["transcript"].get("text", ""),
            info["duration_sec"],
            str(mp4_dest),
        )
        analyzed["theme_prefilter"] = theme_gate
        if not theme_gate["eligibleForMultimodalRubric"]:
            print(f"     [skip-off-theme] {'; '.join(theme_gate['rejectReasons'])}")
            mp4_dest.unlink(missing_ok=True)
            Path(analyzed["contact_sheet_png"]).unlink(missing_ok=True)
            continue
        diverse_candidates.append(analyzed)
        seen_Creators.add(r["account_label"])
        if len(diverse_candidates) >= args.top:
            break

    manifest = {
        "generated_at": datetime.datetime.now(datetime.timezone.utc).isoformat(),
        "week": week_tag,
        "adapter": adapter,
        "total_posts_scanned": len(all_ranked),
        "accounts_scanned": len(account_summaries),
        "account_summaries": account_summaries,
        "top_25_outliers": all_ranked[:25],
        "deconstructed_candidates": diverse_candidates,
    }
    manifest_path = out_dir / "scout-manifest.json"
    manifest_path.write_text(json.dumps(manifest, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"\n[ig-reels-scout] Saved {manifest_path} ({len(diverse_candidates)} deconstructed candidates from {len(all_ranked)} posts).")


def cmd_import_golden(args):
    env = load_env_keys()
    ffmpeg_bin, _, run_env = find_ffmpeg(env)
    formulas = swipe.load_formulas(str(HOOKS_PATH))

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
        "notes": args.notes or "",
        "views": args.views or 0,
        "outlier_multiple": None,
    }
    analyzed = analyze_single_video(meta, dest_mp4, golden_dir, prefix, formulas, ffmpeg_bin, run_env, env)
    out_json = golden_dir / f"{prefix}.json"
    out_json.write_text(json.dumps(analyzed, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"[ig-reels-scout] Imported Golden Format -> {out_json}")
    print(f"  Contact sheet: {analyzed['contact_sheet_png']}")


def main():
    ap = argparse.ArgumentParser(description="Scout viral Reels outliers & build visual format cards.")
    sub = ap.add_subparsers(dest="cmd", required=True)

    p_scout = sub.add_parser("scout", help="Sweep watchlist, rank statistical outliers, and deconstruct top candidates")
    p_scout.add_argument("--top", type=int, default=5, help="Number of diverse top outliers to download & deconstruct")
    p_scout.add_argument("--week", help="ISO week tag, e.g. 2026-W52")
    p_scout.add_argument("--out-dir", help="Override output folder")
    p_scout.set_defaults(func=cmd_scout)

    p_gold = sub.add_parser("import-golden", help="Import a user-chosen/screen-recorded Golden Reel MP4")
    p_gold.add_argument("mp4", help="Path to screen-recorded .mp4")
    p_gold.add_argument("--name", required=True, help="Human name for this Golden Format")
    p_gold.add_argument("--slug", help="Optional slug")
    p_gold.add_argument("--url", help="Optional source Reel URL")
    p_gold.add_argument("--notes", help="Why you love this Reel")
    p_gold.add_argument("--views", type=int, default=0)
    p_gold.set_defaults(func=cmd_import_golden)

    args = ap.parse_args()
    args.func(args)


if __name__ == "__main__":
    main()
