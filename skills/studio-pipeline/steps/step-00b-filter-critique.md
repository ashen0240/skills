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
   - **Pass:** Live UI requires **visual/spatial manipulation**, **private/heavy local files or media streams**, **live multi-variable sliders/games**, or a **shared live URL** saving `>15s` over prompting an LLM; tag survivor **`AI-Tailwind`** (more AI adoption *increases* demand for this workflow) or **`AI-Neutral`**; **AND if monetized via Display Ads, expected active on-page dwell is `≥30–45s`** (Stripe-pass sites exempt).
   - **Kill (`AI-Headwind`):** Solvable in **1 prompt inside ChatGPT/Claude/Gemini (incl. Canvas/Code Interpreter)** (e.g., simple text/JSON/regex transforms, basic math, static summaries) or a native SERP widget (`timer`, `FX lookup`), OR `<15s` instant-bounce lookup on an Ad-only site.

### Branch Gates `3 → 5` (Track A Speed Play vs. Track B Certainty Play)
- **Track A (Zero-Day Breakout & Pre-Launch — No Historical Traffic Required):**
  - **Gate 3 (SERP Openness):** **Pass:** `≤1` dedicated interactive tool site exists in Google/Bing Top 5. **Kill:** `≥2` polished tools already live.
  - **Gate 4 (Live Breakout or Pre-Launch Catalyst — require `≥1`):** **Pass:** Surging Roblox (`≥5K+` concurrent in *Up-and-Coming*/*Top Trending`) or Steam Top Sellers/New & Trending launch, OR verified upcoming (`7–30d`) TCG set / platform spec / hardware reveal / carrier fee overhaul with locked specs (affecting `≥1M+` users), OR `≥100` HN pts (`≥20 pts/hr`) / `≥40★/hr` GitHub protocol/spec launch (excluding raw AI model weights), OR active Google Trends `24h` breakout (`≥1K+` vol / `+200%+` surge). **Kill:** `<100k` exposed users & no verified launch/velocity catalyst.
  - **Gate 5 (Durability & Monetization Fit):** **Pass:** `≥90-day` repeatable task (clears 14–30d Google/AdSense ramp) + clear monetization fit (`≥30–45s` dwell mass ads OR obvious `$9–$49` Day-1 Stripe unlock). **Kill:** 48-hour news headline or unproven pre-launch game with unverified mechanics.
- **Track B (`Evergreen` — Hard Proven Traffic Mandatory):**
  - **Gate 3 (SERP Openness):** **Pass:** `≥2 of Top 5` are weak (`DR <30`, `github.io`, forums, CLI repos, static guides, or paywalled/watermarked/login-gated) AND `≤1` free, no-login `DR ≥60` giant (note whether primary query triggers a **Google AI Overview [AIO]**). **Kill:** `≥2` free, no-login `DR ≥60` giants in Top 5.
  - **Gate 4 (Proven Cluster Demand):** **Pass:** Run `node ~/repos/skills/scripts/seo-demand-audit.mjs --queries="<primary,subs>" --competitors="<rivals>" --json` + Keyword Planner/Bing volume proving enough cluster searches for **`≥7.5k` site visits/mo (Stripe)** or **`≥60k–400k` visits/mo (Ads)** at effective Top-3 CTR (`10%` w/o AIO, `4%` w/ AIO; unless repeat-habit daily game). **Kill:** Below visit floor.
  - **Gate 5 (Profit × Competition Math):** **Pass:** `(Cluster Vol × Effective Top-3 CTR [10% if No AIO (20% #1) | 4% (-60% haircut) if AIO appears] ÷ 30) × $/Visit` (`$0.0023` AdSense, `$0.015–$0.025` Finance/SMB header-bid, `$0.12–$0.15` Day-1 Stripe pass; require **`≥40%` Tier-1 US/UK/CA/AU share** or discount non-Tier-1 `$/Visit` by **`5×`**) clears: **`≥$30/day`** (Easy SERP), **`≥$100/day`** (Medium `DR 30–55`), or **`≥$300/day`** (Hard `DR 60+` wedge). **Kill:** Below tier `$/day` floor.

---

## Stage 1.5: Pre-Critic Auto-Bundling & Feature Pruning (Before Blind Critics)
- **Same-Trend Auto-Bundling:** If **`2+` angles for the same underlying trend/entity** (e.g., *Calamity Build Calculator*, *Binding Vow Simulator*, *Spin Odds*, *Mastery Tracker*; or *USPS 2027 Rate Impact*, *Flat Rate vs Cubic*, *CSV Repricing*, *DIM Penalty*) survive **Gates 1–3**, **automatically bundle them into ONE Focused Hub Candidate** *before* running Gates 4–5 and *before* spawning the Blind Critics:
  - Put the strongest highest-intent tool on `/` and each surviving sibling angle as a dedicated SEO spoke (`/spoke-a/`, `/spoke-b/`), sharing one clean `.com` and one underlying data table.
  - Evaluate **combined cluster traffic, cross-spoke session dwell, and combined `$/day` profit** in Gates 4–5.
- **Multi-Feature Pruning:** If Agent 1A already pitched a multi-feature hub with a `features` list, screen each feature against Gates 1–2 and trim any 1-prompt/dead-weight feature before passing the hub to Stage 2.
- **Never bundle across unrelated trends:** Keep distinct entities (e.g., *Calamity* vs. *Phonk Chess* vs. *USPS*) on separate, focused domains.

---

## Stage 2: Blind Adversarial Dual-Critic Loop (ONLY on `5/5` Survivors)
- **Zero-Survivor Rule:** If `0` candidates pass all 5 gates, log the kill-gate tally and **STOP immediately** (zero artifacts, zero human interruptions).
- For the `1–3` survivors (single-tool or bundled multi-feature hubs) that clear all 5 gates, spawn **two fresh, isolated blind critics** (NEVER tell them the `85%` passing threshold):
  - **Critic A (Data & QA Oracle Auditor):** Audits every number, AIO CTR check, RDAP receipt, `COOP/COEP` ad-iframe safety, legal/COPPA/IP clearance, and whether the proposed **synthetic-fixture QA oracle** truly catches real bugs across every listed feature without human eyes → `Confidence: X%`.
  - **Critic B (Portfolio Devil's Advocate):** Ruthlessly attacks suite-vs-tool traffic conflation, hidden incumbent strength, fake demand spikes, whether any listed spoke is dead weight that should be trimmed, whether the monetization model (`Ads` vs. `Day-1 Stripe Pass` / paid backend margin) realistically clears the tier's `$/day` floor (`≥$30/$100/$300`), **and vetoes (`<=65%`) if LLM chat/Canvas/Code Interpreter will realistically absorb `≥80%` of this task within 18 months** → `Confidence: X%`.
- Only ideas scoring **`>=85%` from BOTH critics** advance to the Human Gate, **ranked preferring `AI-Tailwind` survivors first**, then highest expected `Est. $/day ÷ Competition`.

---

## Stage 3: Human Gate Artifact — 1-Page Go / No-Go Idea Card *(Generated ONLY After Both Critics `>=85%`)*
- **Explicit Feature List:** Every Idea Card for a multi-feature hub MUST list the exact Day-1 feature set (`/` primary tool + every surviving spoke route — zero "coming soon" stubs).
Deliver **one ultra-skimmable 1-Page Go/No-Go Idea Card** per passing survivor (strictly **≤300 words, 1 page max**, never a multi-page essay) using [`templates/idea-card-template.md`](../templates/idea-card-template.md):
- **Where It Saves:** Export via `export-step-pdf.mjs` to `My Drive > work > Products/Idea-Queue/00A-Idea-<slug>.pdf` AND paste the concise Markdown card directly in chat so the founder can grade it in 30 seconds.
- **6 Fixed Blocks (Always in This Exact Order):**
  1. **Header Strip:** Verified `.com` (`RDAP 404`), Track (`A: ≤24h` vs. `B: Evergreen`), **AI Trend (`Tailwind` | `Neutral`)**, Competition Tier, **Est. `$X/day` Profit**, and Blind Critic Scores (`A: X% | B: Y%`).
  2. **The Idea (2 lines):** Literal `Input X → Browser Output Y` + why a live UI beats a 1-prompt AI chat/Canvas (and why AI growth is a tailwind or neutral).
  3. **Target Keywords & Demand Proof:** Primary keyword + Top 3–5 sub-keywords + hard volume or zero-day catalyst receipt.
  4. **Expected Traffic & Profitability Math:** 2-row table (`Conservative #3–#5` vs. `Target #1–#3`) showing `Daily Views × $/Visitor = Daily & Monthly Profit`.
  5. **Business Model:** Exact mode (**Display Ads**, **Free Core + Day-1 `$9–$49` Stripe Pass**, or **Hybrid**), exact free-vs-paid boundary, and Day-1 web discovery plan.
  6. **Competition Snapshot + Unattended-QA & #1 Risk:** Live `#1–#5` table (`Domain | DR | Weakness`), mature library + synthetic-fixture QA oracle, and the single sharpest risk Critics flagged.
- **Persistent Idea Ledger (MANDATORY after every run):** Record every evaluated candidate (`KILLED_GATE_1..5`, `CRITIC_VETO`, `QUEUED`, or `NO_GO`) into private `~/repos/web-apps/STUDIO_IDEA_LEDGER.jsonl` (Gates 1–3 & `NO_GO` block permanently; Gates 4–5 auto-cooldown 120d) and commit/push `web-apps`:
  ```bash
  node ~/repos/skills/scripts/idea-ledger.mjs record-batch /tmp/step-00b-outcomes.json
  ```
- **Human Decision (30 sec):** Reply **`GO <slug>`** (auto-advances into `Step 01` / build) or **`NO-GO <slug>`** (archives in queue & records `NO_GO` in ledger).
