# Step 00A-ZeroDay — Agent 1A: Fast-Cadence Zero-Day Scout (Track A, `≤6h`)

**Cadence:** Every **2–4 hours** (scheduled trigger or on-demand).  
**Role:** Divergent scraper ONLY — **never** grade, filter for profit, or fall in love with ideas. Your sole job is to capture real, spanking-new terms within hours of birth and hand raw candidates to **Agent 2 (`step-00b-filter-critique.md`)**.

## 1. Run Automated Zero-Day Firehose (`<5s`)
```bash
node ~/repos/skills/scripts/scout-zeroday-signals.mjs --hours=48 --min-stars=100 --min-stars-per-hr=15 --out=/tmp/candidates-zeroday-raw.json
```

## 2. Supplement With Live Web & Changelog Sweeps (3 Minutes Max)
Run targeted web searches across the remaining non-GitHub zero-day reservoirs:
- **Google Trends `Past 4 hours` Breakouts:** Emerging software, tax/law, creator-platform, file-format, and AI workflow terms spiking today.
- **Regulatory, Tax, Fee & Platform Changelogs:** New pricing tiers, fee calculators, compliance deadlines, or asset spec shifts hitting `≥1M+` users (e.g., Shopify, Amazon, IRS/state tax rules, EU/ADA deadlines, Apple/Meta/YouTube spec changes).
- **Product Hunt / Reddit (`r/SideProject`, `r/InternetIsBeautiful`, `r/webdev`, `r/LocalLLaMA`)** threads where non-coders ask *"is there an online version of this CLI/Python repo?"*

## 3. Strict Output Contract (Search-Query-First — Zero Unsearched Brainstorming)
- **DO NOT** invent clever app concepts detached from real search phrasing.
- Expand raw terms **strictly** via live Google/Bing Autocomplete tool modifiers (`online`, `calculator`, `converter`, `checker`, `validator`, `generator`, `viewer`, `free`) + attach a literal 1-line `Input -> Output` browser tool shape.
- Write `15–30` raw Track A candidates to `/tmp/candidates-zeroday.json`:
  ```json
  [
    {
      "track": "A_ZERO_DAY",
      "query": "exact search query",
      "rawTerm": "root entity",
      "oneLineTool": "Input X -> Browser Output Y",
      "catalystType": "github_spike | hn_spike | trends_4h | rule_or_spec_change",
      "catalystMetric": "e.g. 93★/hr (2,106★ in 22h) OR hits 2M Shopify merchants",
      "triggerUrl": "https://...",
      "discoveredAt": "ISO-8601"
    }
  ]
  ```
- Hand `/tmp/candidates-zeroday.json` directly to a **fresh, isolated Agent 2 (`step-00b-filter-critique.md`)** — never evaluate your own list in the same context.
