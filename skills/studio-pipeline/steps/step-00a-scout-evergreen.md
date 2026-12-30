# Step 00A-Evergreen — Agent 1B: Slower-Cadence Evergreen Scout (Track B)

**Cadence:** **Daily or Weekly** (scheduled trigger or on-demand).  
**Role:** Divergent SERP-gap hunter ONLY — **never** self-grade final profit math or approve builds. Hand raw search-backed candidates to **Agent 2 (`step-00b-filter-critique.md`)**.

## 1. Run 4 Evergreen SERP-Gap Research Plays (Collect 20–40 Raw Candidates)
1. **Competitor Sitemap & Keyword Gap Mining (`$0/mo`):** Run `seo-demand-audit.mjs` against dated utility hubs and single-purpose sites to surface high-impression queries they rank weakly for or ignore:
   ```bash
   node ~/repos/skills/scripts/seo-demand-audit.mjs --queries="<seed1,seed2,...>" --competitors="<incumbent1>,<incumbent2>" --json --out=/tmp/evergreen-audit.json
   ```
2. **Prose-to-Tool Upgrade Hunt:** Find high-volume action queries (`calculator`, `estimator`, `checker`, `validator`, `converter`, `inspector`, `simulator`, `tester`) where Google Top 5 is still dominated by static blog posts, `.xlsx` spreadsheet downloads, Reddit threads, or desktop install guides because bloggers couldn't code the interactive logic.
3. **W3C Media & Mature-Library Browser Utilities:** Hunt proven browser-native tasks (mic/audio/webcam testers & recorders, EXIF/PDF/JSON/CSV/SQLite/Parquet inspectors, QR/barcode/SVG/font/CSS utilities) where existing Top 5 sites are slow, ad-choked, login-walled, or mobile-broken.
4. **Repeat-Habit Daily Interactive / Game Loops:** Deterministic `YYYY-MM-DD` daily puzzle/estimation/visual/trivia browser games (zero backend, `localStorage` streaks, 1-click spoiler-free share grid) where repeat direct visits multiply sessions per user.

## 2. Strict Output Contract (Search-Query-First — Zero Unsearched Brainstorming)
- Every candidate MUST come from a real search query verified via Google/Bing Autocomplete or `seo-demand-audit.mjs` (never invented product copy nobody types).
- Deduplicate against our existing portfolio (`STUDIO_PROJECTS.json` + `web-apps/apps/`).
- Write `20–40` raw Track B candidates to `/tmp/candidates-evergreen.json`:
  ```json
  [
    {
      "track": "B_EVERGREEN",
      "query": "exact primary search query",
      "subQueries": ["related query 1", "related query 2"],
      "oneLineTool": "Input X -> Browser Output Y",
      "weakSerpHint": "e.g. #2 is Reddit thread, #3 is DR 14 github.io",
      "competitorUrls": ["https://...", "https://..."],
      "discoveredAt": "ISO-8601"
    }
  ]
  ```
- Hand `/tmp/candidates-evergreen.json` directly to a **fresh, isolated Agent 2 (`step-00b-filter-critique.md`)** — never evaluate your own list in the same context.
