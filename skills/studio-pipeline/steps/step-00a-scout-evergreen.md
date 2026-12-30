# Step 00A-Evergreen — Agent 1B: Slower-Cadence Evergreen Scout (Track B)

**Cadence:** **Daily or Weekly** (scheduled trigger or on-demand).  
**Role:** Wide-breadth, creative SERP-gap hunter ONLY — **never** self-grade final profit math or approve builds. Explore *any* corner of the internet where people search for something a browser site can do better than current Page 1 results, then hand raw candidates to **Agent 2 (`step-00b-filter-critique.md`)**.

## 1. Wide-Breadth Creative Mandate (Examples Only — Do NOT Limit Yourself to Them)
Hunt creatively across **at least 4–5 completely unrelated verticals per run** (e.g., real estate/construction, small business/e-commerce, audio/video/creators, personal finance/taxes, logistics/shipping, teachers/students, gaming/hobbies, health/fitness math, dev/data ops, travel, legal/HR). Do not tunnel-vision on generic PDF or developer tools.

**Illustrative angles & tools (starting points, not walls):**
- **Free sitemap & demand gap mining (`$0/mo`):**
  ```bash
  node ~/repos/skills/scripts/seo-demand-audit.mjs --queries="<seed1,seed2,...>" --competitors="<incumbent1>,<incumbent2>" --json --out=/tmp/evergreen-audit.json
  ```
- **Example gap patterns to explore creatively:**
  - *AI-tailwind "last-mile" tools* (workflows whose volume **grows** as AI produces more raw media/files/code/assets: visual finishing/cropping/diffing, audio/video/PDF cleaning, format/spec checks, or 100%-local tools for sensitive files people won't upload to cloud LLMs).
  - *Prose/Spreadsheet-to-Tool upgrades* (people currently downloading `.xlsx` files or reading 2,000-word blogs for an interactive task).
  - *Dated / paywalled / login-walled incumbents* (clunky 2010 utilities or desktop-download workflows a clean browser site replaces).
  - *Browser-native media, data & visual tools* (e.g., mic/webcam/audio/canvas/WASM utilities, file/schema inspectors, simulators).
  - *Repeat-habit interactive sites & daily browser games* (zero-backend daily challenges with `localStorage` streaks & shareable results).

## 2. Quota & Honest-Shortfall Rule (`Min 15`, Target `15–25`)
- Deliver **`15–25` distinct Track B candidates** spanning **≥4–5 different verticals** (deduplicated against `STUDIO_PROJECTS.json` and `web-apps/apps/`).
- **Minimum `15` candidates — OR Explicit Shortfall Explanation:** Never pad with duplicate variations or weak guesses. If you find fewer than `15` genuinely promising evergreen gaps, stop and populate `"shortfallReason"` explaining why plus every vertical/source you searched.

## 3. Output Contract (Search-Query-First)
- Stay wide and creative in *which niches you discover*, while anchoring every candidate to a **real search query** verified via Google/Bing Autocomplete or `seo-demand-audit.mjs` + a literal 1-line `Input -> Output` browser tool shape.
- Write `/tmp/candidates-evergreen.json`:
  ```json
  {
    "track": "B_EVERGREEN",
    "generatedAt": "ISO-8601",
    "shortfallReason": null,
    "verticalsCovered": ["ecommerce", "audio", "construction", "education", "..."],
    "candidates": [
      {
        "track": "B_EVERGREEN",
        "vertical": "e.g. ecommerce | audio | construction | education | gaming",
        "query": "exact primary search query",
        "subQueries": ["related query 1", "related query 2"],
        "oneLineTool": "Input X -> Browser Output Y",
        "weakSerpHint": "e.g. #2 is Reddit thread, #3 is DR 14 github.io",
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
- Hand the filtered `/tmp/candidates-evergreen.json` directly to a **fresh, isolated Agent 2 (`step-00b-filter-critique.md`)**.
