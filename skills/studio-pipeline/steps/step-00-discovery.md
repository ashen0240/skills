# Step 00 (Optional): 2-Agent Idea Discovery (`00A` Scout → `00B` Split A/B Cold Filter)

Governed by **[Studio Core Business Model](https://docs.google.com/document/d/1EW1-m5EG7Lw7qg50Oe1HUoGVJQnUr6xYJm-88n5RppE/edit)** (`≥$100/day` per-site profit floor, 100% browser websites across Google, Bing & AI Search, Synthetic-Fixture Unattended-QA Scope, and separate Zero-Day vs. Evergreen traffic physics).

## Core Architecture: Separate Finding From Judging (Zero Confirmation Bias)
Never let the same agent brainstorm ideas and grade them. `Step 00` MUST run as **two sequential, isolated subagents**:
1. **Agent 1 — Idea Scout (`Step 00A`, Divergent Scraper):** Scrapes the web across Track A (`≤6h` Zero-Day) and Track B (`Evergreen`), expands terms **strictly via real search/Autocomplete queries** (never invents unsearched creative app ideas), maps a literal 1-line `Input -> Output` tool shape, and writes `25–50` raw candidates to `candidates.json`.
2. **Agent 2 — Cold Validator (`Step 00B`, Fail-Fast Gatekeeper):** Runs **Universal Gates 1→3** on every candidate first, then branches into **Track A (`≤6h` Zero-Day — No Historical Traffic Needed)** or **Track B (`Evergreen` — Hard Proven Traffic Mandatory)**. Kills any failure immediately and generates a **1-Page Idea Report ONLY for `6/6` survivors** (returning `0 Survivors` if nothing passes).

---

## Stage 1: Agent 1 — Idea Scout (`Step 00A`)
- **Track A — `≤6-Hour` Zero-Day Firehoses:** Poll GitHub `<24h` star-velocity spikes (`gh api 'search/repositories?q=created:>YYYY-MM-DD+stars:>50&sort=stars'`), Google Trends `Past 4 hours` breakouts, HN / Product Hunt / Reddit front pages, and official vendor/tax/law/platform changelogs for newly born terms, formats, pricing rules, or CLI-only tools.
- **Track B — Evergreen Low-Competition Interactive Gaps:** Sweep calculators, converters, validators, inspectors, mic/webcam/audio/canvas utilities, trackers, simulators, and daily browser games where searchers currently hit text articles, forum threads, `.xlsx` spreadsheets, or dated paywalled sites.
- **Strict Search-Query-First Output:** Expand raw entities **only** via live Google/Bing Autocomplete suggestions + pair each query with a literal 1-line `Input -> Output` browser workflow in `candidates.json`.

---

## Stage 2: Agent 2 — Cold Validator (`Step 00B`)

### Step 2.1 — Universal Gates `1 → 3` (BOTH Track A & Track B Must Pass)

| Universal Gate | Test Type | Greenlight (Must Pass) | Redlight (Instant Kill) |
| :--- | :--- | :--- | :--- |
| **1. Legal, Rollover & `.com`** | Numeric / Binary | `0` company trademarks; `0` `"2027 [old topic]"` rollovers; `≥1` short `.com` passes `check-brand-availability.mjs --strict-all-tlds` (`RDAP 404`). | Active brand trademark (`OpenAI`, `Roblox`, `Adobe`), annual rollover on DR-90 topic, or `0` clean `.com`s. |
| **2. Interactive Advantage** | Qualitative + Time | Live UI (tool, calculator, preview, recorder, game) processes user inputs/streams or saves `>15s` vs. reading text. | `100%` answered by a 2-sentence AI summary or Google's built-in native SERP widget (`timer`, `FX lookup`). |
| **3. Unattended-QA Scope** | 3-Check Binary | **ALL 3 TRUE:** (1) Pure math/rules, standard W3C Web API, or mature library (`≥1k★` or `≥50k` npm dl/wk) on `$0/mo` client-side infra; (2) **Synthetic-fixture injectable + programmatic oracle** proves `20/20` outputs (incl. fake `.wav`/`.y4m` streams for mic/webcam/canvas/WebGL + `permission denied` state) with `0` human eyes; (3) `0` physical USB/Bluetooth/NFC dongles or brittle 3rd-party scraping. | Hand-rolled binary/3D rigging, subjective *"does it look pretty?"* heuristics, physical USB/BT dongles, brittle scraping, or paid server compute. |

### Step 2.2 — Track-Specific Gates `4 → 6` (Branch by Track A vs. Track B)

| Track & Bet Physics | 4. SERP Openness (`Numeric`) | 5. Demand Proof | 6. Profit & Durability Gate |
| :--- | :--- | :--- | :--- |
| **Target A — `≤6h` Zero-Day**<br>*(Speed Play: No Historical Traffic Needed)* | **Pass:** `≤1` dedicated interactive tool site exists in Google/Bing Top 5.<br>**Kill:** `≥2` polished tools already live. | **Pass (`≥1` live spark):** Hits `≥1M+` users (`~1%` = `≥10k` tool visits), OR `≥40★/hr` GitHub (`~1k★/24h` top-0.1% breakout), OR Google Trends `Past-4h` `≥20%` vs. `"json formatter"`.<br>**Kill:** `<100k` exposed users & flat Trends. | **Pass:** `≥90-day` repeatable task (clears 14–30d Google/AdSense ramp) + clear monetization fit (mass consumer appeal for ads OR obvious `$9–$49` Stripe unlock).<br>**Kill:** One-time news headline that dies in 72h. |
| **Target B — Evergreen**<br>*(Certainty Play: Hard Proven Traffic Mandatory)* | **Pass:** `≥2 of Top 5` are weak (`DR <30`, `github.io`, forums, CLI, static guides) AND `≤1` free `DR ≥60` giant.<br>**Kill:** `≥2` free, no-login `DR ≥60` giants in Top 5. | **Pass:** Proven cluster searches in Keyword Planner / Bing (`seo-demand-audit.mjs`) delivering `≥25k` site visits/mo (Stripe) or `≥200k–1.3M` visits/mo (Ads) at `10%` Top-3 CTR (`~200k+` cluster searches/mo Stripe; `≥1.5M/mo` Ads, unless repeat-habit game).<br>**Kill:** Historical volume below visit floor. | **Pass:** `(Cluster Vol × 10% Top-3 CTR [20% if #1 w/o AIO] ÷ 30) × $/Visit` (`$0.0023` AdSense, `$0.015–$0.025` Finance/SMB header-bid, `$0.12–$0.15` Stripe pass) clears: **`≥$100/day`** (Easy), **`≥$350/day`** (Medium DR 30–55), **`≥$1,000/day`** (Hard).<br>**Kill:** Below tier `$/day` floor. |

---

## Stage 3: Output — The 1-Page Idea Report (ONLY for `6/6` Survivors)
If `0` candidates pass all 6 gates, output `0 Survivors` and stop. Every `6/6` survivor receives a concise **1-Page Idea Report** (`00A-Discovery.pdf`) containing **4 exact blocks**:
1. **Verdict & `.com`:** RDAP-`404` `.com`, primary query, Track (`A: ≤6h Zero-Day` vs. `B: Evergreen`), Competition Tier, and Est. `$/day` (or Catalyst size for Track A).
2. **6-Gate Proof Receipts:** Exact Catalyst/Trends numbers (Track A) or Keyword Planner volume (Track B) + live Top-5 URLs, DR scores, and flaws.
3. **Monetization Plan:** Ads-only, Free Core + Day-1 `$9–$49` Stripe Pass, or Hybrid—with exact `Views × $/Visitor` math and free-vs-paid boundary.
4. **Launch & QA Contract:** Top 3–5 initial routes, Day-1 Bing/IndexNow + sibling link (+ optional `$20` `≤$0.40`-CPC ads test), `≥1k★` library/W3C API, and synthetic-fixture QA oracle assertion.

## Human Gate (30 sec)
Approve a `6/6` Idea Report to advance into build *(or pre-authorize auto-advancing the highest-EV `6/6` survivor during `/goal` autonomous runs)*.
