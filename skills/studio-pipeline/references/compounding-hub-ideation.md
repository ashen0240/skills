# Compounding Hub Ideation Playbook ("Batch 3" Fire-Idea Recipe)

Use this playbook whenever the founder asks for a fresh batch of **compounding hub ideas** (e.g., *"Run the Compounding Hub Ideation playbook for N ideas"* or *"Give me more Batch 3-style ideas"*).

---

## 1. Mandatory Pre-Read (Taste Calibration + Zero Duplicates)
Before brainstorming a single idea, ALWAYS read:
1. `~/repos/skills/STUDIO_IDEAS.json` — the founder's live shortlisted winners (calibrate taste to these AND never pitch duplicates).
2. `~/repos/web-apps/STUDIO_IDEA_LEDGER.jsonl` — filter candidates through `node ~/repos/skills/scripts/idea-ledger.mjs filter <file>` so previously killed/logged ideas are never repeated.

---

## 2. The "Fire Hub" DNA (What Actually Wins)
Every candidate MUST be a **multi-spoke compounding web hub** (4–8 tightly related interactive tools sharing one clean engine & internal-link graph — NOT a 1-formula widget) fitting one of these proven high-retention archetypes:

1. **2D Visual / Spatial Canvas & Grid Studios (Strongest AI Moat, `3–15 min` dwell):**
   - Users drag, arrange, optimize, or export print-ready layouts (`PDF`/`SVG`/`PNG`) that an LLM chat cannot replace.
   - *Golden benchmarks:* Cut-List / Kerf Optimizer (`cutlistoptimizer.com` 187K/mo, `14:42` dwell), Custom Seating Chart & Floor-Plan Studio (`seatingchartmaker.app` 133K/mo), Raised-Bed Garden & Frost-Date Planner (`growveg.com` 146K/mo off-season), Quilting/Crochet Pattern Grid Studio.
2. **High-RPM Recurring Life / Money Decision Hubs (`$12–$30+` RPM, Ads-First):**
   - Multi-variable comparison engines for recurring consumer or household financial decisions where dated/biased bank or dealer calculators dominate the SERP.
   - *Golden benchmarks:* HSA/HDHP vs. PPO Comparator, Streaming & SaaS Price-Hike Bundle Hub, Home Energy & Improvement ROI Hub, Gig-Driver True Net Hourly Hub, 50-State Seller Net Sheet & Mortgage Points Hub.
3. **Print-Ready Event, League & Hobby Organizers (Massive Evergreen Volume, Zero-Login Wedge):**
   - High-repeat, shareable/printable tools where incumbents are ancient ad-covered 2005 PHP sites or login-walled SaaS.
   - *Golden benchmarks:* Sports Tournament Bracket & Round-Robin Schedule Hub (`printyourbrackets.com` 798K/mo), BBQ Smoking / Pizza Dough / Party-Food Quantity Hub.
4. **Physical-World Safety & Spec Calculators (Zero AI-Hallucination Tolerance):**
   - Deterministic engineering/safety math with visual balance/limit gauges where users refuse to trust an LLM guess.
   - *Golden benchmark:* RV & Boat Towing Capacity / Payload / Tongue-Weight Safety Hub.

### Hard Anti-Patterns (Reject Immediately)
- Thin 1-formula calculators ChatGPT answers in 1 prompt with zero visual/spatial/print moat.
- **Low Verification Ease (Perceptual / Psychophysical / Subjective / Hardware-Dependent):** Ideas where it is hard to objectively verify the output is working properly without human eyesight/hearing, display calibration, or domain-expert eyeballs (e.g., color blind tests / Ishihara screening plates, hearing calibration tests, medical/diagnostic scorers). Always prefer **High** (deterministic PDF/math/file/geometry oracle) or **Medium** (deterministic core + bounded visual check) Verification Ease.
- Ideas that only work if you assume fantasy Stripe PDF sales (`1%` conversion on casual consumer tools). **Default to `100% Free / Ads-Only`** unless paid WTP is unmistakably proven (e.g., Etsy template buyers, B2B/prosumer workflows, `$10k+` stakes).
- Ultra-niche sub-hobbies with `<20K/mo` total addressable traffic, OR mega-entrenched DR-90 niches where the top 3 incumbents are already fast, modern, 100% free, no-login tools.
- Annual tax/form rollovers on DR-90 topics or ideas requiring live paid APIs / heavy server burn for free users (**Low Maintenance Ease**).

---

## 3. Mandatory Real-Traffic Verification Gate (ZERO Guessing)
**Never fabricate or extrapolate traffic/profit numbers from Google Autocomplete alone.** Every candidate's `Est. Traffic (Top-3/mo)` and `Est. Profit/Day` MUST be backed by at least one hard data source:

1. **Primary — Google Ads Keyword Planner API (`seo-demand-audit.mjs` / `lib/google-ads-keywords.mjs`):**
   - Run `node ~/repos/skills/scripts/seo-demand-audit.mjs --queries="q1,q2,q3" --json` to pull **exact US Google monthly searches**, CPC, competition index, and 3-month trend (`trend3mPct`) in a single batch call.
   - Apply realistic Top-3 CTR (`10%` without Google AIO, `4%` with AIO).
2. **Mandatory Fallback & Cross-Check — Live Semrush / Similarweb Pure-Play Incumbent Traffic:**
   - Whenever validating a pure-play niche — OR if Google Ads API is temporarily unavailable — run a live web search for Semrush / Similarweb monthly traffic on the **top 2 pure-play tool competitors** (e.g., `"cutlistoptimizer.com" semrush traffic`, `"printyourbrackets.com" semrush`).
   - Record exact **monthly visits, avg session duration, pages/visit, and desktop %** in the table.
   - Derive conservative Top-3 capture (`15%–35%` of the #1–#2 pure-play incumbent's monthly visits if incumbents have weak UX/paywalls/2005 design).
3. **Hard Honesty Rule (When Neither Source Exists):**
   - If Google Ads API is unavailable **AND** the top SERP incumbents are mega-portals/banks/dealers (where domain traffic mixes logins/editorial with the tool), you MUST label the row **`UNVERIFIED — Needs Google Ads API`** (do **NOT** invent a confident numeric traffic or `$/day` range).

---

## 4. Parallel Execution & Output Contract
1. Brainstorm `N` fresh candidates (calibrated to `STUDIO_IDEAS.json`, zero duplicates), then spawn **parallel auditor subagents** (batches of `10` ideas each) to run:
   - Live SERP inspection of the top 2–3 real competitors (verify actual URLs, UX, login/paywall/watermark weaknesses).
   - Real traffic verification (Google Ads Keyword Planner exact monthly searches AND/OR Semrush/Similarweb pure-play incumbent traffic).
   - **Maintenance Ease & Verification Ease grading** (`High` | `Medium` | `Low` + 1-phrase reason for each; auto-kill `Low` Verification Ease or `Low` Maintenance Ease).
   - Honest Ads-only vs. Blended `$/day` profit math (`$0.0023` general AdSense, `$0.015–$0.025` Finance/SMB header-bid, realistic dwell & Tier-1 share; honest Stripe WTP *What + Why*).
2. Rank survivors preferring **Verified Traffic + `High` Verification Ease + `High` Maintenance Ease + `100% Free / Ads-Only` + Strong AI Moat + Weak/Dated Incumbents**, and output the **single scannable 8-column Executive Summary Grid**:

`| Rank & Idea (Short Plain-English Description) | Verdict | Est. Profit/Day (Ads → Blended) | Est. Traffic (Top-3/mo) + Proof Source | Live Competitor Entrenchment (Best 2 Linked) | Maint. & Verif. Ease | AI / Trajectory & Risks | Monetization, Paid Feature & Honest WTP (What + Why) |`

- Always link the best 2 live competitors as clickable `[domain](https://...)` links.
- Always state the exact proof source (`Google Ads API: X/mo`, `Semrush: <incumbent> X/mo`, or `UNVERIFIED — Needs Google Ads API`).
- Always grade both **Maintenance Ease** and **Verification Ease** (`High`/`Med`/`Low` + brief reason, e.g., `Maint: High (static) · Verif: High (deterministic PDF/math)`).
- Always explain **What** they'd pay for and **Why** they'd pay for any paid tier (or explicitly write `100% Free / Ads-Only`).
