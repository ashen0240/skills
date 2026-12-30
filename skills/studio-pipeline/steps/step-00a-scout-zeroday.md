# Step 00A-ZeroDay — Agent 1A: Fast-Cadence Zero-Day Scout (Track A, `≤24h` Google Trends)

**Cadence:** Every **6–12 hours** (scheduled trigger or on-demand).  
**Source:** **Google Trends ONLY** (`24h` primary window across `US, GB, CA, AU`; `HOT_<=12H` prioritized first).  
**Role:** Wide-breadth, creative divergent scraper ONLY — **never** grade, filter for profit, or fall in love with ideas. Your sole job is to scan Google Trends' live 24h breakouts for **genuinely brand-new terms born inside the last 24 hours** that can be turned into a browser tool, and hand raw candidates to **Agent 2 (`step-00b-filter-critique.md`)**.

## 1. Live Google Trends Firehose (`<2s`)
Run the `$0/mo` Google Trends scraper first (pulls `ds:0` Trending Now across `US, GB, CA, AU` + RSS news headlines, stripping Sports/Entertainment/Politics/Weather noise mechanically):
```bash
node ~/repos/skills/scripts/scout-zeroday-signals.mjs --hours=24 --geos=US,GB,CA,AU --min-trends-vol=1000 --out=/tmp/candidates-zeroday-raw.json
```

## 2. Strict First-Appearance Freshness Rule (Anti-Padding)
- **HARD REJECT any pre-announced or recurring topic:** Never include laws passed months/years ago that merely take effect today, annual tax/COLA/wage/FAFSA rollovers (`2027 ...`), holiday trends, or evergreen terms where polished tools already exist.
- **Only net-new `<24h` Google Trends breakouts** qualify for Track A.

## 3. Quota & Honest-Shortfall Rule (`Quota = 1`, Cap `1–5`, Honest `0` Normal)
- **Target `≥ 1` genuine `<24h` Google Trends breakout candidate** (up to `5` if multiple hit in the same window).
- **Honest `0` is completely normal:** Never pad with stale, pre-announced, or weak filler just to hit `1`. If `0` genuine net-new `<24h` tool breakouts exist in Google Trends right now, write `"candidates": []` and populate `"shortfallReason"` explaining what Google Trends surfaced and why none were net-new browser-tool breakouts.

## 4. Output Contract (Zero-Day Query-First — No Mandatory Autocomplete)
- Brand-new `<24h` terms are **not yet indexed in Google Autocomplete** — do **NOT** require an existing Google Autocomplete hit. Propose the clean `[new entity] + [tool modifier]` query (`online`, `calculator`, `converter`, `checker`, `generator`, `viewer`, `validator`) + a literal 1-line `Input -> Output` browser tool shape.
- Write `/tmp/candidates-zeroday.json`:
  ```json
  {
    "track": "A_ZERO_DAY",
    "windowHours": 24,
    "generatedAt": "ISO-8601",
    "shortfallReason": null,
    "sourcesChecked": ["google_trends_ds0_us_gb_ca_au", "google_trends_rss"],
    "candidates": [
      {
        "track": "A_ZERO_DAY",
        "freshnessTier": "HOT_<=12H | FRESH_<=24H",
        "vertical": "e.g. finance | creator | ai_media | dev | gaming | consumer",
        "query": "proposed search query (entity + tool modifier)",
        "rawTerm": "root net-new entity",
        "oneLineTool": "Input X -> Browser Output Y",
        "catalystType": "google_trends_24h",
        "catalystMetric": "e.g. Google Trends US+GB 20K+ (+400%, 6.8h ago)",
        "triggerUrl": "https://trends.google.com/...",
        "discoveredAt": "ISO-8601"
      }
    ]
  }
  ```
- Deduplicate against the persistent idea ledger (`~/repos/web-apps/STUDIO_IDEA_LEDGER.jsonl` — never read the file into context) before handing off:
  ```bash
  node ~/repos/skills/scripts/idea-ledger.mjs filter /tmp/candidates-zeroday.json
  ```
- Hand the filtered `/tmp/candidates-zeroday.json` directly to a **fresh, isolated Agent 2 (`step-00b-filter-critique.md`)** (or stop cleanly if `0` candidates).
