# Step 00 (Router): 2-Cadence Idea Discovery & Cold Critique Pipeline

`Step 00` is split into **two independent Scout agents** on different cadences feeding **one cold Filter + Blind Critique agent** before your Human Gate. Read ONLY the single sub-step file you are executing:

| Sub-Step | Agent & Cadence | File to Load | Purpose & Handoff |
| :---: | :--- | :--- | :--- |
| **00A-ZeroDay** | **Agent 1A** *(12h Breakout + 2×/wk Pre-Launch)* | [`steps/step-00a-scout-zeroday.md`](step-00a-scout-zeroday.md) | Scans 6 curated niches via `scripts/scout-zeroday-signals.mjs` (`--mode=breakout\|prelaunch`) and packages each trend as a Single-Tool Site or Multi-Feature Hub (`2–5` explicit Day-1 features, cap `10`, honest `0` normal) → `/tmp/candidates-zeroday.json`. |
| **00A-Evergreen** | **Agent 1B** *(Daily / Weekly)* | [`steps/step-00a-scout-evergreen.md`](step-00a-scout-evergreen.md) | Mines **unbiased traffic-first** random samples from `17,472`-word cleaned English + `480` modern ecosystems via `scripts/scout-evergreen-seeds.mjs` (`≥15,000/mo` primary / `≥75,000/mo` cluster exact Google monthly searches via Google Ads API) → `/tmp/candidates-evergreen.json` (`Quota = 1–3`). |
| **00B-Filter** | **Agent 2 + Blind Critics** *(After 00A)* | [`steps/step-00b-filter-critique.md`](step-00b-filter-critique.md) | Runs Universal Gates `1→3` + Track A/B Gates `4→6` + Blind Dual-Critic Loop (`>=85%` both) → **1-Page Idea Card** at Human Gate (`0` output if `0` pass). |
| **On-Demand Hub Batch** | **Parallel Hub Auditors** *(When requested)* | [`references/compounding-hub-ideation.md`](../references/compounding-hub-ideation.md) | Generates & audits `N` Batch-3-style multi-spoke compounding hubs calibrated to `STUDIO_IDEAS.json`, enforcing mandatory real traffic proof (Google Ads Keyword Planner API or Semrush/Similarweb pure-play incumbent traffic — zero guesses). |

**Canonical Business Charter:** **[Studio Core Business Model](https://docs.google.com/document/d/1EW1-m5EG7Lw7qg50Oe1HUoGVJQnUr6xYJm-88n5RppE/edit)** (`≥$30/day` Easy / `≥$100/day` Medium / `≥$300/day` Hard, 100% Web, High/Med Maintenance Ease & Verification Ease, 100% Free Launch → Ads-First / Step 15 Stripe).
