# Step 00 (Optional): 2-Agent Idea Discovery (`00A` Scout → `00B` 6-Gate Cold Filter)

Governed by the **[Studio Core Business Model](https://docs.google.com/document/d/1EW1-m5EG7Lw7qg50Oe1HUoGVJQnUr6xYJm-88n5RppE/edit)** (`≥$100/day` per-site profit floor, 100% browser websites across Google, Bing & AI Search, Unattended-QA Technical Scope, and `Views × $/Visitor` Profit × Ease math).

## Core Architecture: Separate Finding From Judging (Zero Confirmation Bias)
Never let the same agent brainstorm ideas and grade them. `Step 00` MUST run as **two sequential, isolated subagents**:
1. **Agent 1 — Idea Scout (`Step 00A`, Divergent Scraper):** Scrapes the web across our two funnels, expands terms **strictly via real search/Autocomplete queries** (never invents unsearched creative app ideas), maps a literal 1-line `Input -> Output` tool shape, and writes `25–50` raw candidates to `candidates.json`.
2. **Agent 2 — Idea Check Agent (`Step 00B`, Cold 6-Gate Gatekeeper):** Evaluates `candidates.json` in a separate, unattached context in **cheapest-kill-first order**, killing any failure immediately, and generates a **1-Page Idea Report ONLY for `6/6` survivors** (returning `0 Survivors` if nothing passes—**never** lower thresholds to force a pick).

---

## Stage 1: Agent 1 — Idea Scout (`Step 00A`)
Spawn an isolated Scout subagent to collect `25–50` raw search-backed candidates across two funnels:
- **Funnel A — `≤6-Hour` Zero-Day Firehoses:**
  - Poll GitHub `<24h` star-velocity spikes (`gh api 'search/repositories?q=created:>YYYY-MM-DD+stars:>50&sort=stars'`), Google Trends 24h breakouts, Hacker News / Product Hunt / Reddit launches, and official vendor/tax/law/platform changelogs for newly born terms, formats, pricing rules, or CLI-only tools lacking a browser UI.
- **Funnel B — Evergreen Low-Competition Interactive Gaps:**
  - Sweep calculators, converters, validators, inspectors, trackers, simulators, and daily browser games where searchers currently hit text articles, forum threads, `.xlsx` spreadsheets, or dated paywalled sites.
- **Strict Search-Query-First Output Rule (DO NOT Brainstorm Unsearched Ideas):**
  - Do **not** take a trending noun and invent 5 hypothetical app concepts nobody is typing into search.
  - Expand raw entities **only** through live Google/Bing Autocomplete suggestions (`calculator`, `converter`, `checker`, `validator`, `generator`, `online`, `free`) + pair each exact query with a literal 1-line `Input -> Output` browser workflow.
  - Emit structured `candidates.json`: `[{ "query", "funnel": "zero_day" | "evergreen", "triggerUrl", "oneLineTool" }]`.

---

## Stage 2: Agent 2 — Cold Gatekeeper (`Step 00B`: 6-Gate Fail-Fast Rubric)
Spawn a fresh, adversarial Filter subagent to test each entry in `candidates.json` sequentially through Gates `1 → 6`. **Stop at the first failed gate** and log `KILLED_AT_GATE_<N>`:

| Gate (Fail-Fast Order) | Measure | Greenlight (Must Pass) | Redlight (Instant Kill) |
| :--- | :--- | :--- | :--- |
| **1. Trademark & Rollover** | Binary Rule | Generic standard, format, law, formula, or workflow term; `0` company brand trademarks. | Contains company trademark (`OpenAI`, `Roblox`, `TikTok`, `Adobe`) OR rehashed yearly rollover (`"2027 tax calculator"`). |
| **2. Live Top-5 SERP** | Numeric (`0–5` slots) | **`≤6h` Term:** `0` dedicated interactive tool sites exist.<br>**Evergreen:** `≥2 of Top 5` are weak (`DR <25` / `github.io`, forums, CLI repos, static text/PDF guides) AND `<2` free DR 60+ giants nail the exact intent. | `≥2` free, zero-login interactive websites on `DR ≥60` giants (`Canva`, `iLovePDF`, `Calculator.net`, `Meshy`) already satisfy the exact query in Top 5. |
| **3. Interactive Value** | Qualitative Check | Live UI (calculator, converter, inspector, simulator, tracker, game) saves `>15s` vs. reading text. | Fully answered by a 2-sentence AI summary or Google's built-in native SERP widget (`timer`, `USD to EUR`). |
| **4. Unattended-QA Scope** | 3-Part Binary | **ALL 3 TRUE:** (1) Pure deterministic math/rules OR mature OSS library (`≥1,000★` / standard W3C Web API) on `$0/mo` client-side infra; (2) **Synthetic-fixture injectable + programmatic oracle** proves `20/20` test outputs 100% accurate with **0 human eyes** (including fake `.wav`/`.y4m` media streams + `permission denied` state for mic/webcam/audio/canvas/WebGL tools); (3) **0** un-emulatable physical dongles (`WebUSB`/`Bluetooth`/`Serial`/`NFC`) or brittle 3rd-party scraping. | Needs hand-rolled binary/3D rigging, subjective *"does this cleaned photo/render look good?"* heuristics, physical USB/Bluetooth dongles, brittle scraping, or paid server compute. |
| **5. Verified Demand** | Numeric Volume | **Evergreen:** `≥15,000/mo` searches (if Stripe pass fits) OR `≥300,000/mo` (if Ad-only), verified via Keyword Planner / Bing (`node ~/repos/skills/scripts/seo-demand-audit.mjs`).<br>**`≤6h` Zero-Day:** `≥1` live proof: (a) Google Trends 24h bar `≥20%` height vs. `"json formatter"` (`~1k+/day`), (b) Autocomplete top-5 suggests tool suffix, or (c) Trigger repo `≥300★/24h` or mandatory rule hitting `≥1M+` users. | Evergreen volume below floor, OR `≤6h` term fails all 3 live demand proofs. |
| **6. Profit × Ease + `.com`** | Formula + RDAP | **`Est. Daily Profit = Realistic Top-3 Daily Views × Est. $/Visitor`** (`$0.002` casual/kid ads, `$0.015` finance/SMB ads, `$0.20` Day-1 `$19–$49` Stripe pass):<br>• **Easy SERP:** `≥ $100/day`<br>• **Medium SERP (DR 30–55):** `≥ $350/day`<br>• **Hard SERP (DR 60+ sub-wedge):** `≥ $1,000/day`<br>**PLUS** `≥1` short, self-explanatory `.com` passes `node ~/repos/skills/scripts/check-brand-availability.mjs --strict-all-tlds` (`RDAP 404`). | Expected daily profit falls below competition tier floor, OR no clean non-trademarked `.com` is unregistered. |

---

## Stage 3: Output — The 1-Page Idea Report (ONLY for `6/6` Survivors)
- **Zero-Survivor Rule:** If `0` candidates pass all 6 gates, report `0 Survivors` + compact kill-gate breakdown and **STOP** (do not generate padded PDFs for sub-bar ideas).
- For every **`6/6` Survivor**, generate a concise **1-Page Idea Report** (`00A-Discovery.pdf` uploaded to `My Drive > work > Products` via `export-step-pdf.mjs` + `upload-drive-safe.mjs`) containing **5 exact blocks**:
  1. **Headline Verdict & `.com` Lock:** Verified unregistered `.com` (`RDAP 404`), exact primary search query, Funnel (`A: ≤6h Zero-Day` vs. `B: Evergreen`), Competition Tier (`Easy / Medium / Hard`), and **Estimated Daily Profit (`$X/day`)**.
  2. **6-Gate Proof Receipts:** Exact demand volume / Trends control-benchmark ratio, live Top-5 URLs + DR & specific weaknesses, trademark clearance, and RDAP receipt.
  3. **Traffic & Monetization Plan (`Ads` vs. `Day-1 Paid Pass` Math):** Realistic Top-3 daily views × `$/Visitor` math—stating whether revenue is **Pure Display Ads**, **Free Core + Day-1 `$9–$49` Stripe Pass**, or **Hybrid**, and defining the exact line between free everyday use and the paid power/batch/export unlock.
  4. **Day-1 Web Discovery Plan:** Primary URL + top 3–5 initial high-intent routes, instant Bing/IndexNow + GSC + sibling crawl link, shareable URL output mechanic (if applicable), and whether a `$20` (`≤$0.40` CPC) search ads test is recommended.
  5. **Unattended-QA Build Contract:** Exact `Input -> Mature Library/Formula -> Output` spec plus the deterministic automated test oracle assertion that proves `100%` output correctness before deploy without human inspection.

## Human Gate (30 sec)
Approve a `6/6` Idea Report to advance into build *(or pre-authorize auto-advancing the highest-EV `6/6` survivor during `/goal` autonomous runs)*.
