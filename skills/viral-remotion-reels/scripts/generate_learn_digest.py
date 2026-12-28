#!/usr/bin/env python3
"""
generate_learn_digest.py — Generates a human-readable Markdown Performance & Explore/Exploit Digest
(`reels-factory/out/weekly-learn-report.md`) from `reel-ledger.json`, `next-batch-recommendations.json`,
and `active-benchmarks.json`.
"""

import argparse
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
SKILLS_REPO = HERE.parent.parent.parent
REELS_ROOT = SKILLS_REPO / "reels-factory"
DEFAULT_LEDGER = REELS_ROOT / "out" / "reel-ledger.json"
DEFAULT_RECS = REELS_ROOT / "out" / "next-batch-recommendations.json"
DEFAULT_BENCH = SKILLS_REPO / "references" / "benchmarks" / "reels" / "active-benchmarks.json"
DEFAULT_OUT = REELS_ROOT / "out" / "weekly-learn-report.md"


def load_json(p: Path) -> dict:
    if not p.exists():
        return {}
    try:
        return json.loads(p.read_text(encoding="utf-8"))
    except Exception:
        return {}


def build_digest(ledger_path=DEFAULT_LEDGER, recs_path=DEFAULT_RECS, bench_path=DEFAULT_BENCH) -> str:
    ledger = load_json(Path(ledger_path))
    recs = load_json(Path(recs_path))
    bench = load_json(Path(bench_path))

    reels = list((ledger.get("reels") or {}).values())
    published = [r for r in reels if r.get("posts")]
    tracked = [r for r in reels if ((r.get("snapshots") or {}).get("instagram") or {}).get("latest")]

    lines = [
        "# ReelFactory Weekly Performance & Learning Digest",
        "",
        f"- **Generated At:** `{recs.get('generatedAt') or ledger.get('updatedAt') or 'n/a'}`",
        f"- **Indexed Reels in Ledger:** `{len(reels)}` total · `{len(published)}` published · `{len(tracked)}` with live cohort snapshots",
        f"- **Active Benchmark Week:** `{bench.get('activeWeek', 'n/a')}` · **Self-Golden Promoted:** `{len(bench.get('selfGoldenFormats') or [])}`",
        "",
    ]

    # 1. Winners vs Flops
    perf_rows = []
    for r in tracked:
        snap = r["snapshots"]["instagram"]["latest"]
        dna = r.get("dna") or {}
        perf_rows.append((snap.get("compositeScore", 0), r, snap, dna))
    perf_rows.sort(key=lambda x: x[0], reverse=True)

    lines.append("## 1. Top Performing Reels vs. Early-Skipped Reels")
    if perf_rows:
        lines.append("| Reel | Tier | Style | Sell Tier | Views | Watch % | Replays/Reach | Shares/1k | Composite |")
        lines.append("| :--- | :--- | :--- | :--- | ---: | ---: | ---: | ---: | ---: |")
        for _, r, snap, dna in perf_rows[:8]:
            lines.append(
                f"| `{r.get('slug')}` | **{snap.get('tier', 'BASELINE')}** | `{dna.get('styleId', '')}` | `{dna.get('sellTier', '')}` "
                f"| {snap.get('views', 0):,} | {snap.get('avgWatchPct', 'n/a')}% | {snap.get('replaysPerReach', 'n/a')} "
                f"| {snap.get('sharesPer1k', 0)} | **{snap.get('compositeScore', 0)}** |"
            )
    else:
        lines.append("_No live Instagram cohort snapshots recorded yet. Publish Reels and run `node scripts/run-reels-loop.mjs --mode=daily-track`._")
    lines.append("")

    # 2. Scraped Format Transfer Scorecard
    lines.append("## 2. Scraped Format Transfer Scorecard (`active-benchmarks.json`)")
    rot = bench.get("weeklyRotatingFormats") or []
    if rot:
        lines.append("| Format ID | Style | Sell Tier | Archetype | Own Trials | Transfer Status |")
        lines.append("| :--- | :--- | :--- | :--- | ---: | :--- |")
        for f in rot:
            op = f.get("ownAccountPerformance") or {}
            lines.append(
                f"| `{f.get('id', '')}` | `{f.get('styleId', '')}` | `{f.get('sellIntensity', '')}` "
                f"| `{f.get('storyArchetype', '')}` | {op.get('trials', 0)} | **{op.get('transferStatus', 'UNTESTED')}** |"
            )
    else:
        lines.append("_No weekly rotating formats loaded yet._")
    lines.append("")

    # 3. Critic Calibration
    cal = (recs.get("dnaBreakdowns") or {}).get("criticCalibration") or {}
    lines.append("## 3. Internal Critic Calibration")
    lines.append(
        f"- Tracked Reels with video critic scores: `{cal.get('trackedWithCriticScores', 0)}` | "
        f"Winners avg critic: `{cal.get('winnerAvgVideoCritic', 'n/a')}` | "
        f"Early-skipped avg critic: `{cal.get('dropoffAvgVideoCritic', 'n/a')}`"
    )
    lines.append("")

    # 4. Next-Batch 70/30 Blueprint & Scripter Memory
    lines.append("## 4. Next-Batch 70/30 Exploit + Explore Memory (Auto-Injected into `build_batch.py`)")
    mem = (recs.get("scripterMemoryBlock") or "").strip()
    if mem:
        lines.append(mem)
    else:
        lines.append("_Cold-start mode (100% Explore using Golden + Weekly Rotating scraped formats until >=3 published Reels have cohort snapshots)._")
    lines.append("")

    return "\n".join(lines)


def main():
    parser = argparse.ArgumentParser(description="Generate weekly-learn-report.md from Reel DNA Ledger & Benchmarks")
    parser.add_argument("--ledger", default=str(DEFAULT_LEDGER))
    parser.add_argument("--recs", default=str(DEFAULT_RECS))
    parser.add_argument("--benchmarks", default=str(DEFAULT_BENCH))
    parser.add_argument("--out", default=str(DEFAULT_OUT))
    args = parser.parse_args()

    md = build_digest(args.ledger, args.recs, args.benchmarks)
    out_p = Path(args.out)
    out_p.parent.mkdir(parents=True, exist_ok=True)
    out_p.write_text(md, encoding="utf-8")
    print(f"Generated learning digest: {out_p} ({len(md)} bytes)")


if __name__ == "__main__":
    main()
