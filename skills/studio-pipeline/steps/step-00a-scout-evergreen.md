# Step 00A-Evergreen — Agent 1B: Unbiased Random-Dictionary, Traffic-First Evergreen Scout (Track B)

**Cadence:** **Daily or Weekly** (scheduled trigger or on-demand).  
**Role:** Traffic-first, zero-bias SERP-gap hunter ONLY — **never** self-grade final profit math or approve builds. Pull real high-volume search traffic from a **completely unbiased 17,472-word dictionary** (`english-20k-clean.txt`: Google 20k corpus minus swears, grammar glue, and pure first names + **480 modern games/platforms/creator/SaaS/file-format ecosystems**), inspect live Top-5 SERPs for unserved interactive web-app angles, and hand raw traffic-backed candidates to **Agent 2 (`step-00b-filter-critique.md`)**.

---

## Threshold Derivation (Why `3,000` Primary / `12,000` Cluster Bing 90d Exact?)
Derived directly from the **[Studio Core Business Model](https://docs.google.com/document/d/1EW1-m5EG7Lw7qg50Oe1HUoGVJQnUr6xYJm-88n5RppE/edit)** absolute floor (`$30/day` Easy SERP):
- **Target:** `$30/day` = `$900/mo` ÷ `$0.12/visit` (Stripe Pass) = **`7,500` site visits/mo**.
- **Search Volume Needed:** `7,500` visits/mo ÷ `10%` Top-3 CTR (No AIO) = **`75,000` Google cluster searches/mo**.
- **Bing 90d → Google Monthly Formula:** Bing returns 90 days (3 months) of US exact impressions (~5%–8.3% of US Google volume):
  $$\text{Est. Monthly Google Searches} = \frac{\text{Bing 90d Exact}}{3} \times (12\text{ to }20) = \text{Bing 90d Exact} \times (4\text{ to }6.7)$$
- **Exact Floors:**
  - **Combined Cluster (`primary + 3–5 sub-keywords`):** `75,000 ÷ 6.7 ≈ 11,200` → **`≥ 12,000` Bing 90d exact** *(or **`≥ 30,000`** if Google AIO appears at 4% CTR)*.
  - **Single Primary Keyword (`25%–50%` of cluster):** **`≥ 3,000` Bing 90d exact** (`~12k–20k/mo` on 1 term alone).
  - *(Repeat-habit daily games are exempt down to `≥ 1,500` Bing 90d exact because direct return visits multiply traffic.)*

---

## 1. Unbiased Traffic-First Mining (Mandatory Step 1 — `<4s`)
Run the random-dictionary Bing Webmaster miner first. It samples **70% top-half (`1k–10k` + 480 modern ecosystems) / 30% bottom-half (`10k–20k`)**, has **zero** vertical boxes, **zero** `"calculator"`/`"converter"` steering, and **zero** post-Bing noise filtering — stripping only `< 3,000` Bing 90d exact and already-logged entries in `STUDIO_IDEA_LEDGER.jsonl`:
```bash
node ~/repos/skills/scripts/scout-evergreen-seeds.mjs --qps=0.5 --batch-size=30 --min-bing-exact=3000 --target=40 --max-batches=4 --out=/tmp/evergreen-traffic-seeds.json
```
- **Rate-Limit Resilience:** Unified **`0.5 QPS`** default across all Track B requests (`1` req / `2s`), automatically **slows down by `10%`** (`qps × 0.9`) on any `429`/`503`/`ThrottleUser`/`ThrottleIP`, retries up to `3×` honoring `Retry-After`, caches Bing responses for `24h`, and trips a circuit breaker on sustained throttling.
- **Persistent 4-Quartile A–Z Cursors (`STUDIO_DICT_CURSOR.json`):** Splits the sorted `17,472`-word dictionary into **4 equal quartiles** (`Q1 a–d`, `Q2 d–l`, `Q3 l–r`, `Q4 r–z`; `4,368` words each) and draws round-robin across all 4 cursors per batch in `~/repos/web-apps/STUDIO_DICT_CURSOR.json` for even A–Z spread and zero repeats (commit/push `STUDIO_DICT_CURSOR.json` alongside `STUDIO_IDEA_LEDGER.jsonl` after each run).
- **2-Deep & 3-Deep Drill (at your discretion):**
  - **2-Deep:** Whenever a 1-word seed is too broad or contested, drill across common 2-letter English prefixes (`<word> st`, `<word> co`… via Autocomplete → Bing):
    ```bash
    node ~/repos/skills/scripts/scout-evergreen-seeds.mjs --drill="<broad_word>" --qps=0.5 --min-bing-exact=3000 --out=/tmp/evergreen-drill.json
    ```
  - **3-Deep (Targeted Only):** Pass a 2-word phrase (`--drill="<word1 word2>" --drill-bigrams=40`) **ONLY** when a 2-deep drill still returns mostly mega-broad brand/nav terms (`>500k/mo`) **and** uncovers a large 2-word sub-cluster (`>50k/mo`, e.g. `roblox script`, `floor plan`) whose actual tool intent is buried one level deeper. Never run 3-deep on small `<20k/mo` terms (hits `0`-volume long tail).

## 2. Iterative Stop Condition (`Quota = 1–3`, Must Clear `≥ 12,000` Cluster Floor)
- Scan `/tmp/evergreen-traffic-seeds.json` for **ANY** interactive web-app shape (games, daily puzzles, simulators, companion tools for established ecosystems like Roblox/Minecraft/Shopify/Notion/etc., visualizers, builders, converters, calculators, trackers) where live Top-5 SERPs are **weak, paywalled, watermarked, login-gated, upload-only, or static blogs/spreadsheets/forums**.
- **Anti-Conflation Rule (MANDATORY):** The `≥ 3,000` primary / `≥ 12,000` cluster Bing 90d exact floor MUST apply to the **actual interactive/tool/game query itself** (verified via `seo-demand-audit.mjs` or Bing `GetRelatedKeywords`), **NEVER** to a generic navigational brand (`petit planet`) or encyclopedia/shopping head term (`famous landmarks`, `laminate flooring`) whose actual tool/quiz sub-queries have `0` volume.
- **Do NOT stop early with `0` on the first batch** if you haven't checked a second random batch: if Batch 1 yields `0` valid interactive web-app angles, re-run `scout-evergreen-seeds.mjs` up to **3 total passes** to hunt for **`1–3` net-new candidates** whose combined cluster clears **`≥ 12,000` Bing 90d exact** (`≥ 3,000` on primary; or `≥ 1,500` for repeat-habit daily games).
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
        "vertical": "inferred category (e.g. gaming | creator | smb | music | design | companion_tool)",
        "query": "exact primary search query from Bing miner",
        "subQueries": ["related query 1", "related query 2"],
        "bing90dExact": 14653,
        "clusterBing90dExact": 28400,
        "estGoogleMonthly": "114k-190k/mo",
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
