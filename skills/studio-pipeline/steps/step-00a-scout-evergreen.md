# Step 00A-Evergreen — Agent 1B: Traffic-First Evergreen Scout (Track B)

**Cadence:** **Daily or Weekly** (scheduled trigger or on-demand).  
**Role:** Traffic-first SERP-gap hunter ONLY — **never** self-grade final profit math or approve builds. Start from **real high-volume search traffic first** (never brainstorm tiny hobby micro-niches), find where Top-5 incumbents are **paywalled, watermarked, login-gated, upload-only, or static spreadsheets/forums**, and hand raw candidates to **Agent 2 (`step-00b-filter-critique.md`)**.

## 1. Traffic-First Seed Mining (Mandatory Step 1 — `<4s`)
Run the rotating `$0/mo` Bing Webmaster miner first. Every run automatically samples **5 random verticals** from a 12-vertical / 60-seed bank, strips trademarks/rollovers, excludes every blocked keyword in `STUDIO_IDEA_LEDGER.jsonl`, and returns **net-new queries ranked by real 90-day search impressions**:
```bash
node ~/repos/skills/scripts/scout-evergreen-seeds.mjs --verticals=5 --sample=25 --min-bing-exact=1500 --out=/tmp/evergreen-traffic-seeds.json
```
*(Optional: add `--sitemaps="https://www.kapwing.com/sitemap.xml,https://smallpdf.com/sitemap.xml"` or custom `--seeds="..."` to mine paywalled SaaS tool pages directly.)*

## 2. Three Proven `$100+/day` Shapes (No Tiny Hobby Micro-Niches)
From `/tmp/evergreen-traffic-seeds.json`, pick only candidates that fit one of these 3 shapes:
1. **High-Volume File / Media / Visual Cluster (`≥250k/mo` combined cluster potential)** where Top-5 incumbents are **paywalled, watermarked, login-gated, or cloud-upload-only** (monetizable via Day-1 `$9–$49` Stripe Pro Pass).
2. **AI-Tailwind "Last-Mile" Workflow** whose demand grows as AI generates more raw images, audio, video, PDFs, 3D, or code.
3. **Repeat-Habit Daily Interactive / Game Site** (zero-backend `localStorage` streaks + shareable grid where 5×–15× return visits bypass raw SEO volume caps).

*Warning:* An ugly **free, no-login** tool on Page 1 is **NOT** a weak SERP. Look for paywalls, watermarks, forced signups, file-size limits, desktop downloads, or spreadsheets/forums.

## 3. Quota & Honest-Shortfall Rule (`Quota = 1–3`, Honest `0` Normal)
- Deliver **`1–3` high-traffic, net-new Track B candidates** (cap `5` if multiple strong wedges appear).
- **NEVER pad with tiny `<25k/mo` micro-niches** just to hit a quota. If none of the high-traffic queries in this rotation have a genuine paywall/weak-SERP wedge, write `"candidates": []` and populate `"shortfallReason"`.

## 4. Output Contract (Traffic-Backed)
- Write `/tmp/candidates-evergreen.json`:
  ```json
  {
    "track": "B_EVERGREEN",
    "generatedAt": "ISO-8601",
    "shortfallReason": null,
    "verticalsCovered": ["video_creator", "audio_music", "design_print", "..."],
    "candidates": [
      {
        "track": "B_EVERGREEN",
        "vertical": "e.g. video_creator | audio_music | design_print | smb_docs | gaming_daily",
        "query": "exact primary search query from Bing miner",
        "subQueries": ["related query 1", "related query 2"],
        "bing90dExact": 128968,
        "estGoogleMonthly": "515k-864k/mo",
        "oneLineTool": "Input X -> Browser Output Y",
        "weakSerpHint": "e.g. #1-3 watermark output or require account login; #4 caps at 25MB upload",
        "competitorUrls": ["https://...", "https://..."],
        "discoveredAt": "ISO-8601"
      }
    ]
  }
  ```
- Deduplicate against the persistent idea ledger (`~/repos/web-apps/STUDIO_IDEA_LEDGER.jsonl` — never read the file into context) before handing off:
  ```bash
  node ~/repos/skills/scripts/idea-ledger.mjs filter /tmp/candidates-evergreen.json
  ```
- Hand the filtered `/tmp/candidates-evergreen.json` directly to a **fresh, isolated Agent 2 (`step-00b-filter-critique.md`)** (or stop cleanly if `0` candidates).
