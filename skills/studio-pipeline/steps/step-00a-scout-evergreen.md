# Step 00A-Evergreen — Agent 1B: Unbiased Random-Dictionary, Traffic-First Evergreen Scout (Track B)

**Cadence:** **Daily or Weekly** (scheduled trigger or on-demand).  
**Role:** Traffic-first, zero-bias SERP-gap hunter ONLY — **never** self-grade final profit math or approve builds. Pull real high-volume search traffic from a **completely unbiased 17,472-word dictionary** (`english-20k-clean.txt`: Google 20k corpus minus swears, grammar glue, and pure first names + **480 modern games/platforms/creator/SaaS/file-format ecosystems**), inspect live Top-5 SERPs for unserved interactive web-app angles, and hand raw traffic-backed candidates to **Agent 2 (`step-00b-filter-critique.md`)**.

---

## Threshold Derivation (Why `15,000/mo` Primary / `75,000/mo` Cluster Google Monthly Searches?)
Derived directly from the **[Studio Core Business Model](https://docs.google.com/document/d/1EW1-m5EG7Lw7qg50Oe1HUoGVJQnUr6xYJm-88n5RppE/edit)** absolute floor (`$30/day` Easy SERP):
- **Target:** `$30/day` (`$900/mo`) = **`60k–400k` site visits/mo (Ads-first, default)** or **`7,500+` site visits/mo (only if high-WTP post-traction `Step 15` Stripe upside is proven; initial launch is always 100% free)**.
- **Search Volume Needed:** `7,500` visits/mo ÷ `10%` Top-3 CTR (No AIO) = **`75,000` Google cluster searches/mo**.
- **Exact Floors (via Google Ads Keyword Planner API v26 — no Bing proxy multiplier needed):**
  - **Combined Cluster (`primary + 3–5 sub-keywords`):** **`≥ 75,000` Google US monthly searches** *(or **`≥ 187,500/mo`** if Google AIO appears at 4% CTR)*.
  - **Single Primary Keyword (`20%–50%` of cluster):** **`≥ 15,000` Google US monthly searches** on 1 term alone.
  - *(Repeat-habit daily games are exempt down to `≥ 7,500/mo` because direct return visits multiply traffic.)*

---

## 1. Unbiased Traffic-First Mining (Mandatory Step 1)
Run the random-dictionary Google Ads Keyword Planner miner first (`KeywordPlanIdeaService.GenerateKeywordIdeas` via `studio-seo-bot` SA + `config/remote-hubs.json` `googleAds.customerId`). It has **zero** vertical boxes, **zero** `"calculator"`/`"converter"` steering, and strips only `< 15,000/mo` exact Google monthly searches and already-logged entries in `STUDIO_IDEA_LEDGER.jsonl`:
```bash
node ~/repos/skills/scripts/scout-evergreen-seeds.mjs --qps=0.85 --batch-size=30 --min-monthly-searches=15000 --target=40 --max-batches=4 --out=/tmp/evergreen-traffic-seeds.json
```
- **Rate-Limit Resilience:** Respects Google Ads `KeywordPlanIdeaService`'s `1 QPS` cap (`0.85 QPS` default), automatically slows down on `429`/`503`/`RESOURCE_EXHAUSTED`, retries with exponential jitter backoff, caches responses for `24h` in `/tmp/google-ads-kw-cache.json`, and trips a circuit breaker on sustained throttling.
- **Persistent 4-Quartile A–Z Cursors (`STUDIO_DICT_CURSOR.json`):** Splits the sorted `17,472`-word dictionary into **4 equal quartiles** (`Q1 a–d`, `Q2 d–l`, `Q3 l–r`, `Q4 r–z`; `4,368` words each) and draws round-robin across all 4 cursors per batch in `~/repos/web-apps/STUDIO_DICT_CURSOR.json` for even A–Z spread and zero repeats (commit/push `STUDIO_DICT_CURSOR.json` alongside `STUDIO_IDEA_LEDGER.jsonl` after each run).
- **2-Deep & 3-Deep Drill (Mega-Broad Ecosystems Only):** Each seed already fetches `pageSize=10000` (100% of Google's ideas for that seed in 1 call), so skip `--drill` on normal/medium words. Only use `--drill` when a mega-broad ecosystem (`pdf`, `roblox`, `excel`) hides deeper tool sub-niches:
  - **2-Deep:** Drill across common 2-letter English prefixes (`<word> st`, `<word> co`… via Autocomplete → Google Ads Keyword Planner):
    ```bash
    node ~/repos/skills/scripts/scout-evergreen-seeds.mjs --drill="<broad_word>" --qps=0.85 --min-monthly-searches=15000 --out=/tmp/evergreen-drill.json
    ```
  - **3-Deep (Targeted Only):** Pass a 2-word phrase (`--drill="<word1 word2>" --drill-bigrams=40`) **ONLY** when a 2-deep drill still returns mostly mega-broad brand/nav terms (`>500k/mo`) **and** uncovers a large 2-word sub-cluster (`>50k/mo`, e.g. `roblox script`, `floor plan`) whose actual tool intent is buried one level deeper. Never run 3-deep on small `<20k/mo` terms (hits `0`-volume long tail).

## 2. Iterative Stop Condition (`Quota = 1–3` Total, Single-Tool OR Shared-Engine Hub, Must Clear `≥ 75,000/mo` Cluster Floor)
- Scan **both** `candidates` (`>=15,000/mo` single terms) **and** `hubClusters` (`>=3` sibling spokes `>=5,000/mo` with anchor `>=10,000/mo` and combined sum `>=75,000/mo`) in `/tmp/evergreen-traffic-seeds.json` for **ANY** interactive web-app shape (games, daily puzzles, simulators, companion tools for established ecosystems like Roblox/Minecraft/Shopify/Notion/etc., visualizers, builders, converters, calculators, trackers) where live Top-5 SERPs are **weak, paywalled, watermarked, login-gated, upload-only, or static blogs/spreadsheets/forums**.
- **Shared-Engine Hub Rule (Anti-Frankenstein — see `references/compounding-hub-ideation.md`):** You may package `3–6` related interactive spokes into a **Compounding Hub (`shape: "hub"`)** ONLY when:
  1. All spokes share **one core client-side engine or data model** (e.g., 2D canvas/grid studio, multi-variable life/money comparator, print-ready event/league organizer, or physical safety/spec calculator — never unrelated random utilities glued together).
  2. The hub clears the **exact same verified cluster floor** (`≥ 75,000` Google US monthly searches combined, or `≥ 187,500/mo` if Google AIO appears), with an anchor spoke `≥ 10,000/mo` and `≥ 2` sibling spokes `≥ 5,000/mo` each.
  3. Every spoke's volume is verified on the **actual interactive/tool query** (strict Anti-Conflation Rule below). Keep the total daily handoff lean (`1–3` total candidates across single + hub; never inflate quota).
- **Anti-Conflation Rule (MANDATORY):** The `≥ 15,000/mo` primary (`≥ 10,000/mo` hub anchor) / `≥ 75,000/mo` cluster Google monthly search floor MUST apply to the **actual interactive/tool/game query itself** (verified via `seo-demand-audit.mjs` / Google Ads `GenerateKeywordHistoricalMetrics`), **NEVER** to a generic navigational brand (`petit planet`) or encyclopedia/shopping head term (`famous landmarks`, `laminate flooring`) whose actual tool/quiz sub-queries have `0` volume.
- **Do NOT stop early with `0` on the first batch** if you haven't checked a second random batch: if Batch 1 yields `0` valid interactive web-app angles, re-run `scout-evergreen-seeds.mjs` up to **3 total passes** to hunt for **`1–3` net-new candidates** whose combined cluster clears **`≥ 75,000` Google monthly searches** (`≥ 15,000/mo` on single-tool primary, `≥ 10,000/mo` anchor + `≥ 2` `≥ 5,000/mo` spokes for hubs, or `≥ 7,500/mo` for repeat-habit daily games).
- **Monetization Bias (Soft Preference — Not Hard Ban):** Prefer **100% free, Ads-only** ideas (high traffic or high-CPC RPM + `≥30–45s` dwell) over Stripe-reliant ideas whenever possible; only lean on a paid Stripe tier when willingness to pay is unmistakably proven (e.g., B2B/prosumer workflows, `$10k+` decisions, or proven paid-template markets).
- If after 3 full passes `0` genuine candidates clear the traffic + SERP bar, stop honestly with `"candidates": []` and `"shortfallReason"`.

## 3. Output Contract (Traffic-Backed)
- Write `/tmp/candidates-evergreen.json`:
  ```json
  {
    "track": "B_EVERGREEN",
    "generatedAt": "ISO-8601",
    "shortfallReason": null,
    "batchesRun": 1,
    "candidates": [
      {
        "track": "B_EVERGREEN",
        "shape": "single | hub",
        "vertical": "inferred category (e.g. gaming | creator | smb | music | design | companion_tool)",
        "query": "exact primary/anchor search query from Google Ads Keyword Planner",
        "subQueries": ["related query 1", "related query 2"],
        "features": ["Primary (/): ...", "Spoke (/...): ... (required when shape === 'hub')"],
        "googleMonthlySearches": 74000,
        "clusterGoogleMonthlySearches": 148000,
        "cpcLowUsd": 0.45,
        "cpcHighUsd": 1.80,
        "trend3mPct": 12,
        "oneLineTool": "Input X -> Browser Output Y",
        "weakSerpHint": "e.g. #1-3 watermark/login-gate or static Reddit/spreadsheet results",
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
