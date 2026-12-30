# Step 00A-ZeroDay — Agent 1A: Fast-Cadence Zero-Day Scout (Track A, `≤24h`)

**Cadence:** Every **6–12 hours** (scheduled trigger or on-demand).  
**Window:** **`24h` primary** (`HOT_<=12H` prioritized first; `36h` extended cap for GitHub repos).  
**Role:** Wide-breadth, creative divergent scraper ONLY — **never** grade, filter for profit, or fall in love with ideas. Your sole job is to hunt real-time upstream velocity feeds for **genuinely brand-new terms born inside the last 24 hours** and hand raw candidates to **Agent 2 (`step-00b-filter-critique.md`)**.

## 1. Live Real-Time Firehose (Google Trends Primary + 5 Upstream Feeds, `<3s`)
Run the unified `$0/mo` scraper first (pulls **Google Trends `ds:0` across `US, GB, CA, AU` + RSS news headlines**, **HuggingFace Trending models/spaces**, **anti-spam GitHub spikes `forks>=5`**, **HN Algolia `<24h`**, and **Product Hunt `<24h`**):
```bash
node ~/repos/skills/scripts/scout-zeroday-signals.mjs --hours=24 --geos=US,GB,CA,AU --min-trends-vol=1000 --out=/tmp/candidates-zeroday-raw.json
```

**Creative expansion (only for brand-new `<24h` events):**
- Inspect every `HOT_<=12H` and `FRESH_<=24H` signal from `google_trends`, `huggingface`, `github_spike`, `hacker_news`, and `product_hunt`.
- Look for **AI-tailwind "last-mile" breakouts** (new model/agent file formats, audio/image/video specs, watermarks/metadata, or HuggingFace Spaces creating immediate browser-tool demand), newly dropped open-source CLI/Python repos that lack a clean browser UI, viral game/media/consumer phenomena, or surprise spec/platform changes announced **today**.

## 2. Strict First-Appearance Freshness Rule (Anti-Padding)
- **HARD REJECT any pre-announced or recurring topic:** Never include laws passed months/years ago that merely take effect today (e.g., EUDR, EU AI Act), annual tax/COLA/wage/FAFSA rollovers (`2027 ...`), holiday trends (`New Year vision board`), or evergreen terms where polished tools already exist.
- **Only net-new `<24h` (`≤36h` for GitHub) breakouts** qualify for Track A.

## 3. Quota & Honest-Shortfall Rule (`Quota = 1`, Cap `1–5`, Honest `0` Normal)
- **Target `≥ 1` genuine `<24h` breakout candidate** (up to `5` if multiple true breakouts hit in the same window).
- **Honest `0` is completely normal and expected:** True zero-day browser-tool breakouts do not happen every single day. **NEVER** pad with stale, pre-announced, or weak filler just to hit `1`. If `0` genuine net-new `<24h` tool breakouts exist in this window, write `"candidates": []` and populate `"shortfallReason"` explaining what the firehose surfaced and why none were net-new browser-tool breakouts.

## 4. Output Contract (Zero-Day Query-First — No Mandatory Autocomplete)
- Brand-new `<24h` terms are **not yet indexed in Google Autocomplete** — do **NOT** require an existing Google Autocomplete hit (if one exists, treat it as a bonus or check whether the term is actually old!). Propose the clean `[new entity] + [tool modifier]` query (`online`, `calculator`, `converter`, `checker`, `generator`, `viewer`, `validator`) + a literal 1-line `Input -> Output` browser tool shape.
- Write `/tmp/candidates-zeroday.json`:
  ```json
  {
    "track": "A_ZERO_DAY",
    "windowHours": 24,
    "generatedAt": "ISO-8601",
    "shortfallReason": null,
    "sourcesChecked": ["google_trends_ds0_us_gb_ca_au", "google_trends_rss", "huggingface_trending", "github_spikes", "hn_algolia", "product_hunt"],
    "candidates": [
      {
        "track": "A_ZERO_DAY",
        "freshnessTier": "HOT_<=12H | FRESH_<=24H | EXTENDED_<=36H",
        "vertical": "e.g. finance | creator | ai_media | dev | gaming | consumer",
        "query": "proposed search query (entity + tool modifier)",
        "rawTerm": "root net-new entity",
        "oneLineTool": "Input X -> Browser Output Y",
        "catalystType": "google_trends_24h | huggingface_trending | github_spike | hn_spike | product_hunt | surprise_spec_change",
        "catalystMetric": "e.g. Google Trends US+GB 20K+ (+400%, 6.8h ago) OR 75★/hr (57 forks)",
        "triggerUrl": "https://...",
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
