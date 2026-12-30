# Step 00A-ZeroDay — Agent 1A: 6-Category Breakout & Pre-Launch Scout (Track A)

**Cadence (Plan C Hybrid Radar):**
- **Fast Breakout Loop (`--mode=breakout`):** Every **12 hours** — catches overnight surges & Day-1 drops.
- **Pre-Launch "Coming Soon" Loop (`--mode=prelaunch`):** **2×/week** — catches upcoming drops **7–30 days before launch** so sites can be built & indexed ahead of Day 1.

**Role:** Wide-breadth, creative divergent scraper ONLY — **never** grade, filter for profit, or fall in love with ideas. Scan the 6 curated categories below for **genuinely new breakouts or upcoming drops** that create hands-on browser-tool demand, and hand raw candidates to **Agent 2 (`step-00b-filter-critique.md`)**.

---

## 1. The 6 Curated Track A Categories (Verified `$0/mo` Feeds)

| Category Slug | What It Watches | Verified Live Sources |
| :--- | :--- | :--- |
| `games_roblox` | Breakout PC/console games & surging Roblox experiences (breeding/score/trade calculators, trainers, daily spin-offs) | Roblox Official Explore API (`top-trending`, `up-and-coming`), Steam Store (`top_sellers`, `coming_soon`) |
| `collectibles_tcg` | New TCG sets, expansions, & gacha launches (pack-odds, set-completion, pull/trade calculators) | Google News TCG RSS, MTGGoldfish RSS, Wargamer RSS |
| `platform_ui` | Sudden layout/aspect-ratio/rule shifts (IG, YT, TikTok, iOS, Bluesky) + viral shareable visual formats | SocialMediaToday, YouTube Blog, 9to5Mac, The Verge, Product Hunt RSS |
| `hardware_formats` | Consumer hardware reveals (Switch 2, phones, handhelds) & OS/browser default file-format rollouts (`AVIF`, `HEIC`, `WebP`, spatial) | GSMArena, MacRumors, Chrome Developers Blog, WebKit Blog RSS |
| `pricing_shipping_travel` | Carrier/marketplace fee overhauls (USPS, UPS, FedEx, Etsy, eBay, Shopify) & airline carry-on/baggage policy shifts | Google News Shipping/Fees RSS, Google News Airline/Bag RSS, SupplyChainDive, Simple Flying RSS |
| `dev_protocols` | Brand-new open dev/web protocols & config specs (e.g., **MCP**, **`llms.txt`** — **excludes raw AI model-weight drops**) | Hacker News Algolia API (`points>100`), GitHub Search API (surging new repos) |

*(Google Trends `ds:0` is used automatically as a **secondary confirmation boost** (`trendsBoost: true`), never as the noisy primary ticker.)*

---

## 2. Run the Multi-Source Radar (`<5s`)

**Fast Breakout Loop (every 12h):**
```bash
node ~/repos/skills/scripts/scout-zeroday-signals.mjs --mode=breakout --out=/tmp/candidates-zeroday-raw.json
```

**Pre-Launch "Coming Soon" Loop (2×/week):**
```bash
node ~/repos/skills/scripts/scout-zeroday-signals.mjs --mode=prelaunch --out=/tmp/candidates-prelaunch-raw.json
```

*(Or run both in one pass with `--mode=all`; filter to specific niches with `--categories=games_roblox,collectibles_tcg`.)*

---

## 3. Freshness, Scope & Pre-Launch Build-Timing Rules
- **HARD REJECT:**
  - Generic raw AI model-weight launches (e.g., new Llama/Qwen/DeepSeek weight drops) — **only keep dev/web protocols & specs** like MCP or `llms.txt`.
  - Annual tax/COLA/FAFSA rollovers (`2027 ...`), 48-hour news/crime/outage spikes, or static 1-prompt LLM lookups.
- **Pre-Launch Build-Timing Rule (Tag every `PRELAUNCH` candidate):**
  - `BUILD_NOW_SPECS_LOCKED`: Platform UI/OS specs, shipping/fee tables, or revealed hardware dimensions are already public → build & index 100% before launch day.
  - `BUILD_SHELL_PLUG_JSON_DAY1`: TCG/gacha set mechanics are public, full card table drops at launch → build & index early, drop final JSON on Day 1.
  - `WATCH_WAIT_DAY1`: Unproven upcoming game with no public demo/locked mechanics → do **not** build pre-launch; let the Fast Breakout Loop confirm Day-1 player surge first.

---

## 4. Product Packaging Rule: Single-Tool vs. Multi-Feature Hub (Agent 1A Owns This Decision)
- **You own the site shape (Agent 2 will NOT re-bundle or split your pitches):** For each genuine breakout or pre-launch trend, decide whether it belongs as:
  1. **One Focused Multi-Feature Hub** *(default when 2–5 tools share the same audience & data table — e.g., a Calamity hub with Build Calculator + Binding Vow Simulator + Spin Odds + Mastery Tracker, or a USPS 2027 Seller Toolkit with Rate Impact + Flat Rate vs. Cubic + CSV Repricing + DIM Penalty)* — pitch it as **1 candidate** and explicitly list all `2–5` concrete Day-1 features (`/` primary + `/spoke/` routes, each with `Input -> Output`).
  2. **Separate Single-Tool Sites** *(only when the trend serves genuinely distinct audiences or unrelated workflows)* — pitch separate candidates (`cap 10` total candidates across trends).
- **No filler or "coming soon" fluff:** Every listed feature must be a **real, interactive, buildable browser utility** (not a static blog post or 1-prompt LLM lookup) and solve a genuinely different workflow from its sibling features (`idea-ledger.mjs filter` mechanically rejects near-duplicates with `≥72%` synonym-folded token overlap).
- **Monetization Bias (Soft Preference — Not Hard Ban):** Prefer **100% free, Ads-only** ideas (high traffic or high-CPC RPM + `≥30–45s` dwell) over Stripe-paywalled ideas whenever possible; only rely on a paid Stripe feature when user willingness to pay is unmistakably proven.
- **Honest `0` is completely normal:** Never pad with weak news or filler. If `0` genuine tool-worthy events surfaced, write `"candidates": []` and populate `"shortfallReason"`.

---

## 5. Output Contract & Ledger Deduplication
- Brand-new or pre-launch terms are **not yet indexed in Google Autocomplete** — do **NOT** require an existing Autocomplete hit. Propose the clean `[entity] + [tool modifier]` query (`calculator`, `converter`, `checker`, `previewer`, `cropper`, `generator`, `simulator`, `validator`) + a literal 1-line `Input -> Output` browser tool shape + an explicit `features` array listing every interactive feature the site should include.
- Write `/tmp/candidates-zeroday.json`:
  ```json
  {
    "track": "A_ZERO_DAY",
    "mode": "breakout | prelaunch | all",
    "generatedAt": "ISO-8601",
    "shortfallReason": null,
    "categoriesScanned": ["games_roblox", "collectibles_tcg", "platform_ui", "hardware_formats", "pricing_shipping_travel", "dev_protocols"],
    "candidates": [
      {
        "track": "A_ZERO_DAY",
        "signalType": "BREAKOUT | PRELAUNCH",
        "buildTiming": "BUILD_NOW | BUILD_NOW_SPECS_LOCKED | BUILD_SHELL_PLUG_JSON_DAY1 | WATCH_WAIT_DAY1",
        "freshnessTier": "HOT_<=12H | FRESH_<=24H | PRELAUNCH_UPCOMING",
        "category": "games_roblox | collectibles_tcg | platform_ui | hardware_formats | pricing_shipping_travel | dev_protocols",
        "query": "proposed primary search query (entity + tool modifier)",
        "rawTerm": "root net-new entity",
        "oneLineTool": "Input X -> Browser Output Y",
        "features": [
          "Primary (/): Feature A — Input X -> Output Y",
          "Spoke (/slug-b/): Feature B — Input X -> Output Y",
          "Spoke (/slug-c/): Feature C — Input X -> Output Y"
        ],
        "catalystType": "roblox_up_and_coming | steam_top_sellers | tcg_release | platform_spec | hardware_reveal | fee_overhaul | dev_protocol",
        "catalystMetric": "e.g. Roblox Up-and-Coming 149k concurrent players | YouTube Blog Oct 15 rollout (12d ahead)",
        "trendsBoost": false,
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
