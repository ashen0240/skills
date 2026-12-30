# Step 00B — Agent 2: Cold 6-Gate Validator & Blind Dual-Critic Loop → Human Gate

**Input:** `/tmp/candidates-zeroday.json` (from Agent 1A) and/or `/tmp/candidates-evergreen.json` (from Agent 1B).  
**Governed By:** **[Studio Core Business Model](https://docs.google.com/document/d/1EW1-m5EG7Lw7qg50Oe1HUoGVJQnUr6xYJm-88n5RppE/edit)** (Page 1 Targets + Page 2 Research-Calibrated Rubric).

---

## Stage 1: Cold Fail-Fast 6-Gate Filter (Cheapest Kill First)
Evaluate every candidate independently in a fresh context. Stop at the first Redlight and log `KILLED_AT_GATE_<N>`.

### Universal Gates `1 → 3` (BOTH Track A & Track B Must Pass)
1. **Gate 1 — Legal, Rollover, Policy & `.com` (`Numeric / Binary`):**
   - **Pass:** `0` company brand trademarks (`OpenAI`, `Roblox`, `TikTok`, `Adobe`, etc.); `0` annual rollovers on DR-90 topics (`"2027 tax calculator"`); `0` DMCA/ripping, COPPA under-13 data collection, or AdSense/Stripe policy violations; AND `≥1` short (`≤16` chars, 2 simple words), self-explanatory `.com` passes `node ~/repos/skills/scripts/check-brand-availability.mjs <cands...> --strict-all-tlds` (`RDAP 404` + zero active `.net/.org/.co/.dev/.app/.io` competitor or local portfolio collision).
   - **Kill:** Any trademark, annual rollover, policy/legal blocker, or `0` clean `.com`s.
2. **Gate 2 — AI Moat, Trajectory & Session Dwell (`Qualitative + Time`):**
   - **Pass:** Requires **direct visual/spatial manipulation**, **private/heavy local files or media streams**, **live multi-variable sliders/games**, or a **shared live URL** that saves `>15s` over prompting an LLM; tag survivor **`AI-Tailwind`** (more AI adoption *increases* demand for this workflow) or **`AI-Neutral`**; **AND if monetized via Display Ads, expected active on-page dwell is `≥30–45s`** (Stripe-pass sites exempt).
   - **Kill (`AI-Headwind`):** Solvable in **1 prompt inside ChatGPT/Claude/Gemini (incl. Canvas/Code Interpreter)** (e.g., simple text/JSON/regex transforms, basic math, static summaries) or a native SERP widget (`timer`, `FX lookup`), OR `<15s` instant-bounce lookup on an Ad-only site.
3. **Gate 3 — Unattended-QA Scope & `$0/mo` Infra (`3-Check Binary`):**
   - **Pass (ALL 3 TRUE):**
     1. Pure deterministic math/rules, standard W3C Web API, or mature library (`≥1k★` or `≥50k` npm dl/wk) running `100%` client-side on `$0/mo` static Cloudflare Pages with **zero `COOP/COEP` `SharedArrayBuffer` headers** that break display ad iframes.
     2. **Synthetic-fixture injectable + programmatic oracle** proves `20/20` fixture outputs accurate with **`0` human eyes** (including fake `.wav`/`.y4m` media streams + `permission denied` state for mic/webcam/audio/canvas/WebGL tools).
     3. **`0`** un-emulatable physical dongles (`WebUSB`/`Bluetooth`/`Serial`/`NFC`) or brittle 3rd-party scraping.
   - **Kill:** Hand-rolled binary/3D rigging, subjective *"does it look pretty?"* visual heuristics, `COOP/COEP` ad breakage, physical USB/BT dongles, brittle scraping, or paid server compute.

### Branch Gates `4 → 6` (Track A Speed Play vs. Track B Certainty Play)
- **Track A (`≤24h` Zero-Day — No Historical Traffic Required):**
  - **Gate 4 (SERP Openness):** **Pass:** `≤1` dedicated interactive tool site exists in Google/Bing Top 5. **Kill:** `≥2` polished tools already live.
  - **Gate 5 (Live Catalyst Spark — require `≥1`):** **Pass:** Hits `≥1M+` users (`~1%` = `≥10k` tool visits), OR `≥40★/hr` GitHub (`~1k★/24h` top-0.1% breakout) / HN Top 3, OR Google Trends `Past-4h` `≥20%` vs. `"json formatter"`. **Kill:** `<100k` exposed users & flat Trends.
  - **Gate 6 (Durability & Monetization Fit):** **Pass:** `≥90-day` repeatable task (clears 14–30d Google/AdSense ramp) + clear monetization fit (mass consumer appeal for ads OR obvious `$9–$49` Day-1 Stripe unlock). **Kill:** 48-hour news headline.
- **Track B (`Evergreen` — Hard Proven Traffic Mandatory):**
  - **Gate 4 (SERP Openness):** **Pass:** `≥2 of Top 5` are weak (`DR <30`, `github.io`, forums, CLI repos, static guides) AND `≤1` free, no-login `DR ≥60` giant (note whether primary query triggers a **Google AI Overview [AIO]**). **Kill:** `≥2` free `DR ≥60` giants in Top 5.
  - **Gate 5 (Proven Cluster Demand):** **Pass:** Run `node ~/repos/skills/scripts/seo-demand-audit.mjs --queries="<primary,subs>" --competitors="<rivals>" --json` + Keyword Planner/Bing volume proving enough cluster searches for `≥25k` site visits/mo (Stripe) or `≥200k–1.3M` visits/mo (Ads) at effective Top-3 CTR (`10%` w/o AIO, `4%` w/ AIO; unless repeat-habit daily game). **Kill:** Below visit floor.
  - **Gate 6 (Profit × Competition Math):** **Pass:** `(Cluster Vol × Effective Top-3 CTR [10% if No AIO [20% #1] | 4% (-60% haircut) if AIO appears] ÷ 30) × $/Visit` (`$0.0023` AdSense, `$0.015–$0.025` Finance/SMB header-bid, `$0.12–$0.15` Day-1 Stripe pass; require **`≥40%` Tier-1 US/UK/CA/AU share** or discount non-Tier-1 `$/Visit` by **`5×`**) clears: **`≥$100/day`** (Easy SERP), **`≥$350/day`** (Medium `DR 30–55`), or **`≥$1,000/day`** (Hard `DR 60+` wedge). **Kill:** Below tier `$/day` floor.

---

## Stage 2: Blind Adversarial Dual-Critic Loop (ONLY on `6/6` Survivors)
- **Zero-Survivor Rule:** If `0` candidates pass all 6 gates, log the kill-gate tally and **STOP immediately** (zero artifacts, zero human interruptions).
- For the `1–3` survivors that clear all 6 gates, spawn **two fresh, isolated blind critics** (NEVER tell them the `85%` passing threshold):
  - **Critic A (Data & QA Oracle Auditor):** Audits every number, AIO CTR check, RDAP receipt, `COOP/COEP` ad-iframe safety, legal/COPPA/trademark clearance, and whether the proposed **synthetic-fixture QA oracle** truly catches real bugs without human eyes → `Confidence: X%`.
  - **Critic B (Portfolio Devil's Advocate):** Ruthlessly attacks suite-vs-tool traffic conflation, hidden incumbent strength, fake demand spikes, whether the monetization model (`Ads` vs. `Day-1 Stripe Pass`) realistically clears the tier's `$/day` floor, **and vetoes (`<=65%`) if LLM chat/Canvas/Code Interpreter will realistically absorb `≥80%` of this task within 18 months** → `Confidence: X%`.
- Only ideas scoring **`>=85%` from BOTH critics** advance to the Human Gate, **ranked preferring `AI-Tailwind` survivors first**, then highest expected `Est. $/day ÷ Competition`.

---

## Stage 3: Human Gate Artifact — 1-Page Go / No-Go Idea Card *(Generated ONLY After Both Critics `>=85%`)*
Deliver **one ultra-skimmable 1-Page Go/No-Go Idea Card** per passing survivor (strictly **≤300 words, 1 page max**, never a multi-page essay) using [`templates/idea-card-template.md`](../templates/idea-card-template.md):
- **Where It Saves:** Export via `export-step-pdf.mjs` to `My Drive > work > Products/Idea-Queue/00A-Idea-<slug>.pdf` AND paste the concise Markdown card directly in chat so the founder can grade it in 30 seconds.
- **6 Fixed Blocks (Always in This Exact Order):**
  1. **Header Strip:** Verified `.com` (`RDAP 404`), Track (`A: ≤24h` vs. `B: Evergreen`), **AI Trend (`Tailwind` | `Neutral`)**, Competition Tier, **Est. `$X/day` Profit**, and Blind Critic Scores (`A: X% | B: Y%`).
  2. **The Idea (2 lines):** Literal `Input X → Browser Output Y` + why a live UI beats a 1-prompt AI chat/Canvas (and why AI growth is a tailwind or neutral).
  3. **Target Keywords & Demand Proof:** Primary keyword + Top 3–5 sub-keywords + hard volume or zero-day catalyst receipt.
  4. **Expected Traffic & Profitability Math:** 2-row table (`Conservative #3–#5` vs. `Target #1–#3`) showing `Daily Views × $/Visitor = Daily & Monthly Profit`.
  5. **Business Model:** Exact mode (**Display Ads**, **Free Core + Day-1 `$9–$49` Stripe Pass**, or **Hybrid**), exact free-vs-paid boundary, and Day-1 web discovery plan.
  6. **Competition Snapshot + Unattended-QA & #1 Risk:** Live `#1–#5` table (`Domain | DR | Weakness`), mature library + synthetic-fixture QA oracle, and the single sharpest risk Critics flagged.
- **Persistent Idea Ledger (MANDATORY after every run):** Record every evaluated candidate (`KILLED_GATE_1..6`, `CRITIC_VETO`, `QUEUED`, or `NO_GO`) into private `~/repos/web-apps/STUDIO_IDEA_LEDGER.jsonl` (Gates 1–4 & `NO_GO` block permanently; Gates 5–6 auto-cooldown 120d) and commit/push `web-apps`:
  ```bash
  node ~/repos/skills/scripts/idea-ledger.mjs record-batch /tmp/step-00b-outcomes.json
  ```
- **Human Decision (30 sec):** Reply **`GO <slug>`** (auto-advances into `Step 01` / build) or **`NO-GO <slug>`** (archives in queue & records `NO_GO` in ledger).
