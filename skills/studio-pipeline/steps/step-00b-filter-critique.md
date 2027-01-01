# Step 00B — Agent 2: Cold 5-Gate Validator & Blind Dual-Critic Loop → Human Gate

**Input:** `/tmp/candidates-zeroday.json` (from Agent 1A) and/or `/tmp/candidates-evergreen.json` (from Agent 1B).  
**Governed By:** **[Studio Core Business Model](https://docs.google.com/document/d/1EW1-m5EG7Lw7qg50Oe1HUoGVJQnUr6xYJm-88n5RppE/edit)** (`≥$30/day` Easy / `≥$100/day` Medium / `≥$300/day` Hard, Page 2 Research-Calibrated Rubric).

---

## Stage 1: Cold Fail-Fast 5-Gate Filter (Cheapest Kill First)
Evaluate every candidate independently in a fresh context. Stop at the first Redlight and log `KILLED_GATE_<N>`.

### Universal Gates `1 → 2` (BOTH Track A & Track B Must Pass)
1. **Gate 1 — Low Legal/IP Risk, Rollover, Infra & `.com` (`Numeric / Binary`):**
   - **Pass:**
     - `0` third-party trademarks in the `.com`/brand name (**unofficial ecosystem companion tools via nominative SEO keywords are allowed ONLY if multiple established 3rd-party sites already operate openly as common practice + clean `.com` + disclaimer**).
     - `0` DMCA/ripping/copyrighted asset redistribution, `0` COPPA under-13 PII or AdSense/Stripe policy blocks, and `0` annual rollovers on DR-90 topics (`"2027 tax calculator"`).
     - `$0/mo` client-side static Cloudflare Pages with `0` `COOP/COEP` ad breakage for free/ad traffic (**lightweight backend compute is allowed whenever a paid tier covers infra with healthy margin**).
     - `≥1` short (`≤16` chars, 2 simple words), self-explanatory `.com` passes `node ~/repos/skills/scripts/check-brand-availability.mjs <cands...> --strict-all-tlds` (`RDAP 404` + zero active `.net/.org/.co/.dev/.app/.io` competitor or local portfolio collision).
   - **Kill:** Trademark in the `.com`/brand name, platform/brand with no established 3rd-party ecosystem precedent, DMCA/ripping/copyrighted asset redistribution, COPPA PII or AdSense/Stripe policy blocker, annual rollover on DR-90 topic, unpaid server burn or `COOP/COEP` ad breakage on an ad-only site, or `0` clean `.com`s.
2. **Gate 2 — AI Moat, Trajectory & Session Dwell (`Qualitative + Time`):**
   - **Pass:** Live UI provides real value via **visual/spatial manipulation**, **private/heavy local files or media streams**, **live multi-variable sliders/games**, **print-ready formatted output (PDF/SVG)**, or a **shared live URL** saving `>15s` over prompting an LLM; **AND if monetized via Display Ads, expected active on-page dwell is `≥30–45s`** (Stripe-pass sites exempt).
   - **Trajectory Note (Qualitative — NO hard kill for mild AI headwind):** Tag **`Growing / AI-Tailwind`**, **`Flat / AI-Neutral`**, **`Mild AI-Headwind`** (LLMs overlap, but users still prefer a clean/formatted/private browser UI — do **NOT** hard-kill here; note it qualitatively for Gate 5 & Critics), or **`Shrinking`** (always check Google Ads Keyword Planner 3-month vs prior-9-month trend via `seo-demand-audit.mjs` before claiming a topic is shrinking!).
   - **Kill (ONLY for 100% Native Replacement or Instant Bounce):** **100% solved natively** in 1 prompt inside ChatGPT/Claude/Gemini (zero file/visual/print-PDF/privacy moat, e.g., 3-word lookup or single arithmetic formula) or a native SERP widget (`timer`, `FX lookup`), OR `<15s` instant-bounce lookup on an Ad-only site.

### Branch Gates `3 → 5` (Track A Speed Play vs. Track B Certainty Play)
- **Track A (Zero-Day Breakout & Pre-Launch — No Historical Traffic Required):**
  - **Gate 3 (SERP Openness):** **Pass:** `≤1` dedicated interactive tool site exists in Google Top 5. **Kill:** `≥2` polished tools already live.
  - **Gate 4 (Live Breakout or Pre-Launch Catalyst — require `≥1`):** **Pass:** Surging Roblox (`≥5K+` concurrent in *Up-and-Coming*/*Top Trending`) or Steam Top Sellers/New & Trending launch, OR verified upcoming (`7–30d`) TCG set / platform spec / hardware reveal / carrier fee overhaul with locked specs (affecting `≥1M+` users), OR `≥100` HN pts (`≥20 pts/hr`) / `≥40★/hr` GitHub protocol/spec launch (excluding raw AI model weights), OR active Google Trends `24h` breakout (`≥1K+` vol / `+200%+` surge). **Kill:** `<100k` exposed users & no verified launch/velocity catalyst.
  - **Gate 5 (Durability & Monetization Fit):** **Pass:** `≥90-day` repeatable task (clears 14–30d Google/AdSense ramp) + clear monetization fit (`≥30–45s` dwell mass ads, or strong post-traction `$9–$49` Stripe upside in `Step 15`; initial launch is always **100% free, client-side, zero paywalls**). **Kill:** 48-hour news headline or unproven pre-launch game with unverified mechanics.
- **Track B (`Evergreen` — Hard Proven Traffic Mandatory):**
  - **Gate 3 (SERP Openness — 5-Point Live Competitor Audit):** **Actually fetch/inspect the live Top 3–5 competitor URLs** (never judge from Google snippets alone) and grade each incumbent on: (1) **True Free Export** (zero login, zero watermark, zero paywall?), (2) **UX & Mobile Craft**, (3) **Limits & Privacy** (cloud upload / file-size / daily caps?), (4) **Feature Depth** (real interactive tool vs. static PDF/thin widget?), and (5) **True Entrenchment** (dedicated category default vs. generic DR-80 portal with a weak subpage). Note whether Google AI Overview (AIO) appears.
    - **Pass:** `≥2 of Top 5` are weak (`DR <30`, `github.io`, forums, CLI, static PDFs/guides, or **GATED / WEAK UX / CAPPED / THIN**) AND `≤1` is **BOTH `DR ≥60` AND a genuinely high-quality, entrenched, free no-login tool**.
    - **Kill:** `≥2` of Top 5 are **BOTH `DR ≥60` AND verified high-quality, entrenched, free no-login tools** (passing all 4 product-quality checks).
  - **Gate 4 (Proven Cluster Demand + Trend Check):** **Pass:** Run `node ~/repos/skills/scripts/seo-demand-audit.mjs --queries="<primary,subs>" --competitors="<rivals>" --json` (powered by Google Ads Keyword Planner API v26) proving enough exact Google monthly cluster searches for **`≥7.5k` site visits/mo (post-traction Stripe)** or **`≥60k–400k` visits/mo (Ads)** at effective Top-3 CTR (`10%` w/o AIO, `4%` w/ AIO; unless repeat-habit daily game), plus real 3-month trend (`trend3mPct`) and CPC. **Kill:** Below visit floor.
  - **Gate 5 (Profit × Competition Math + Honest WTP + Qualitative Trajectory):** **Pass:** `(Cluster Vol × Effective Top-3 CTR [10% if No AIO (20% #1) | 4% (-60% haircut) if AIO appears] ÷ 30) × $/Visit` (`$0.0023` AdSense, `$0.015–$0.025` Finance/SMB header-bid; require **`≥40%` Tier-1 US/UK/CA/AU share** or discount non-Tier-1 `$/Visit` by **`5×`**) clears: **`≥$30/day`** (Easy SERP), **`≥$100/day`** (Medium `DR 30–55`), or **`≥$300/day`** (Hard `DR 60+` wedge) — weighed qualitatively against the 12-month **Growing / Flat / Mild Headwind / Shrinking** outlook. **Honest Stripe WTP Calibration (Hard Rule):** Every site launches **100% free (zero Stripe/paywall at launch)**; only model post-traction (`Step 15`) Stripe revenue using realistic conversion tiers backed by concrete proof: **High WTP (`0.4%–0.8%`)** only when users already pay for templates/tools or face `$10k+` / legal / B2B stakes (e.g., Etsy wedding/daycare buyers, `$20k` HVAC bids, B2B/reseller CSV/1099-K tools, border-ban visa logs); **Moderate (`0.2%–0.4%`)**; **Low (`≤0.1%`)** → price as **Ads-only** (do NOT inflate daily profit with fantasy PDF sales). **Kill:** Below tier `$/day` floor with no credible growth tailwind.

---

## Stage 2: Blind Adversarial Dual-Critic Loop (ONLY on `5/5` Survivors)
- **Single-Owner Packaging Rule:** Agent 1A owns the Single-Tool vs. Multi-Feature Hub shape — **do NOT re-bundle or split Agent 1A's candidates**. Evaluate each candidate (and its listed `features`) as pitched; if a hub includes an individual feature that fails Gate 1 or Gate 2, prune that feature and grade the surviving feature set.
- **Zero-Survivor Rule:** If `0` candidates pass all 5 gates, log the kill-gate tally and **STOP immediately** (zero artifacts, zero human interruptions).
- For the `1–3` survivors (single-tool or bundled multi-feature hubs) that clear all 5 gates, spawn **two fresh, isolated blind critics** (NEVER tell them the `85%` passing threshold):
  - **Critic A (Data & QA Oracle Auditor):** Audits every number, Google Ads Keyword Planner volume/CPC/3m-trend check, AIO CTR check, RDAP receipt, `COOP/COEP` ad-iframe safety, legal/COPPA/IP clearance, and whether the proposed **synthetic-fixture QA oracle** truly catches real bugs across every listed feature without human eyes → `Confidence: X%`.
  - **Critic B (Portfolio Devil's Advocate):** Ruthlessly attacks suite-vs-tool traffic conflation, actual live incumbent quality & entrenchment, qualitative 12-month growth/shrink trajectory, **realistic post-traction Stripe Willingness to Pay (WTP)** (rejecting fantasy PDF conversion rates), whether any listed spoke is dead weight that should be trimmed, whether the monetization path (`Ads-only` vs. `100% Free Launch → Post-Traction Step 15 Stripe Pass`) realistically clears the tier's `$/day` floor (`≥$30/$100/$300`), **and vetoes (`<=65%`) if LLM chat/Canvas/OS-native features will realistically absorb `≥80%` of this task within 18 months** → `Confidence: X%`.
- Only ideas scoring **`>=85%` from BOTH critics** advance to the Human Gate, **ranked preferring `Growing / AI-Tailwind` survivors first, with a soft preference for `100% Free / Ads-Only` models over Stripe-dependent ones when expected `$/day` is comparable** (not a hard ban — genuinely high-WTP ideas still advance, launching 100% free first), then highest expected `Est. $/day ÷ Competition`.

---

## Stage 3: Human Gate Artifact — 1-Page Go / No-Go Idea Card *(Generated ONLY After Both Critics `>=85%`)*
- **Explicit Feature List:** Every Idea Card for a multi-feature hub MUST list the exact full-vision launch feature set (`/` primary tool + every surviving spoke route — zero "coming soon" stubs, zero paywalls).
Deliver **one ultra-skimmable 1-Page Go/No-Go Idea Card** per passing survivor (strictly **≤300 words, 1 page max**, never a multi-page essay) using [`templates/idea-card-template.md`](../templates/idea-card-template.md):
- **Where It Saves:** Export via `export-step-pdf.mjs` to `My Drive > work > Products/Idea-Queue/00A-Idea-<slug>.pdf` AND paste the concise Markdown card directly in chat so the founder can grade it in 30 seconds.
- **6 Fixed Blocks (Always in This Exact Order):**
  1. **Header Strip:** Verified `.com` (`RDAP 404`), Track (`A: ≤24h` vs. `B: Evergreen`), **AI Trend (`Tailwind` | `Neutral`)**, Competition Tier, **Est. `$X/day` Profit**, and Blind Critic Scores (`A: X% | B: Y%`).
  2. **The Idea (2 lines):** Literal `Input X → Browser Output Y` + why a live UI beats a 1-prompt AI chat/Canvas (and why AI growth is a tailwind or neutral).
  3. **Target Keywords & Demand Proof:** Primary keyword + Top 3–5 sub-keywords + hard volume or zero-day catalyst receipt.
  4. **Expected Traffic & Profitability Math:** 2-row table (`Conservative #3–#5` vs. `Target #1–#3`) showing `Daily Views × $/Visitor = Daily & Monthly Profit`.
  5. **Business Model:** Always **100% Free & Client-Side at Launch (Zero Paywalls / Zero Stripe)** + post-traction `Step 15` monetization path (**Display Ads** default, or **Ads + Optional Post-Traction `$9–$49` Stripe Pass** with realistic WTP), and Day-1 web discovery plan.
  6. **Competition Snapshot + Unattended-QA & #1 Risk:** Live `#1–#5` table (`Domain | DR | Weakness`), mature library + synthetic-fixture QA oracle, and the single sharpest risk Critics flagged.
- **Persistent Idea Ledger (MANDATORY after every run):** Record every evaluated candidate (`KILLED_GATE_1..5`, `CRITIC_VETO`, `QUEUED`, or `NO_GO`) into private `~/repos/web-apps/STUDIO_IDEA_LEDGER.jsonl` (Gates 1–3 & `NO_GO` block permanently; Gates 4–5 auto-cooldown 120d) and commit/push `web-apps`:
  ```bash
  node ~/repos/skills/scripts/idea-ledger.mjs record-batch /tmp/step-00b-outcomes.json
  ```
- **Mandatory Executive Summary Grid (Always Output in Chat — Even on `0` Survivors):** For EVERY evaluated candidate, always present a single scannable Markdown table with these exact columns (Est. Profit/Day near the front, plain-English description, **clickable links to the best 2 live competitors** inside `Live Competitor Entrenchment` as `[domain](https://...)`, **explicit traffic proof source** — `Google Ads API`, `Semrush/Similarweb pure-play incumbent`, or `UNVERIFIED — Needs Google Ads API` if unavailable; **never** disguise Google Autocomplete guesses as verified traffic — and explicit What-They-Pay-For + Why-They-Pay):
  `| Idea & Short Description | Verdict | Est. Profit/Day (Ads → Blended) | Est. Traffic (Top-3/mo) + Proof Source | Live Competitor Entrenchment (Best 2 Linked) | AI / Trajectory & Risks (Google 3m Trend) | Monetization, Paid Feature & Honest WTP (What + Why) |`
- **Human Decision (30 sec):** Reply **`GO <slug>`** (auto-advances into `Step 01` / build) or **`NO-GO <slug>`** (archives in queue & records `NO_GO` in ledger).
