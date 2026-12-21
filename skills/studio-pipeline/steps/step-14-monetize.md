# Step 14: Monetization Activation & Scale (Ads + CMP, Live Server-Pro, 20 Reels & 100+ pSEO)

## When to Run
- Run `Step 14` **ONLY on winning products** approved for **Double Down** in `Step 13` (typically once traffic reaches `5k–10k+` monthly sessions or clear Pro workflow demand emerges).
- Goal: Turn proven free organic traffic into **recurring `$1M/yr`-portfolio cash flow** (Display Ads RPM + Unbypassable Server-Side Pro Subscriptions) while scaling SEO and Reels without hurting UX or Core Web Vitals.

## Actions
1. **Display Ad Monetization Rollout + Google Certified CMP (`Consent Mode v2`):**
   - Select the highest-RPM ad tier for current traffic:
     - **`5k–10k` sessions/mo:** **Google AdSense** (or **Carbon Ads** if design/tech audience).
     - **`10k–50k` sessions/mo:** **Journey by Mediavine** (significantly higher RPM than AdSense).
     - **`50k+` sessions/mo:** **Mediavine** or **Raptive** (`$15–$35+` RPM tier).
   - Publish the live publisher `public/ads.txt` record, activate a **Google-Certified CMP (Consent Mode v2 / IAB TCF 2.2)** for EEA/UK visitors, and unhide ONLY Step 06's pre-reserved **zero-CLS ad slots** (strictly keeping ads away from primary Download/Export buttons and re-verifying **`CLS <= 0.1`** + **`INP <= 200ms`**).
2. **Activate Live Unbypassable Server-Side Pro Subscriptions (Stripe or Paddle — Recurring Only):**
   - Provision the dedicated **Supabase** project (Spend Cap ON, `RLS` ON, `SELECT`-only client RLS on `subscriptions`) + **Stripe** or **Paddle** (Merchant of Record for global VAT/sales tax) in **Live Mode**.
   - Ship 1–2 high-value **server-executed Pro power features** (e.g., batch 50+ files, scheduled automated audits, saved team brand kits, heavy cloud exports) gated by signed JWT + server-side Postgres entitlement check + cryptographic webhook verification.
   - Surface a contextual upgrade prompt at the natural high-intent moment (never blocking the core single-file free utility!), expose a **1-click self-serve Stripe/Paddle Customer Portal cancellation link** (FTC Click-to-Cancel), and update `/privacy/` & `/terms/` + `Accounts` Google Sheet.
3. **Scale the Two Organic Growth Engines (pSEO `15 -> 100+` & Winning Reel `-> 20` Matrix):**
   - **Programmatic SEO Expansion (Only if Step 13 GSC Indexing `>=70%`):** Expand from the 10–20 URL pilot to **50–150+ pre-rendered, intent-configured Hub-and-Spoke URLs** targeting breakout queries discovered in Google Search Console (each with unique tool presets, worked examples, and `FAQPage` JSON-LD).
   - **20-Reel Matrix Scale:** Take the highest-retention Reel style from `Step 11` and batch-render **15–20 fresh variations** in `~/Desktop/repos/reels-factory` across new hooks/examples into `<reelsReviewFolderId>`.
4. **Re-Run Live `.com` 2-Agent Browser QA (`references/two-agent-browser-qa.md`):**
   - Verify live ads + CMP banner + Pro checkout/restore/cancel + new pSEO spokes introduce **0 console errors**, **`0px` mobile overflow**, **`CLS <= 0.1`**, and **unbypassable `401`/`403` server-Pro protection**.

## Mandatory Landscape PDF & `QA/Step-14-Monetization-Scale/Turn-N` Bot Reports (NEVER SKIP)
1. Create `Step-14-Monetization-Scale` inside `<qaFolderId>`. On **every turn `N` (`1..3`)**, upload all **4 verbatim bot report PDFs** (`Turn-<N>-Browser-QA-Desktop.pdf`, `Turn-<N>-Browser-QA-Mobile.pdf`, `Turn-<N>-Critic-A-Rubric.pdf`, `Turn-<N>-Critic-B-Freeform.pdf`) to `QA/Step-14-Monetization-Scale/`.
2. Render Landscape `14-Monetization-Scale.pdf` (`--landscape`, live ad-slot + CMP + Pro checkout/portal screenshots, CWV `CLS`/`INP` proof, server-Pro `401`/`403`/`200` test log, expanded pSEO sitemap + Reels batch inventory), upload to `<productFolderId>`, and refresh `00-Executive-Summary.pdf`.

## Automated Gate (Objective Pass/Fail)
- Live `/ads.txt` + Certified CMP Consent Mode v2 + `CLS <= 0.1` verified; server-side Pro endpoints reject unauthenticated/free tokens (`401`/`403`) and verify webhook signatures; `0` console/page errors across Desktop & Mobile.
- `gdrive readonly ls <productFolderId>` confirms `14-Monetization-Scale.pdf`; `gdrive readonly ls <stepQaFolderId>` confirms all 4 `Turn-N-*.pdf` bot reports per turn.

## Dual-Critic Confidence Gate (Required: >=85% from BOTH Critics)
- **Critic A (Ad Policy, CWV, OWASP Billing & pSEO Quality Rubric)** + **Critic B (Freeform Paying Customer & Security Attacker)** -> upload `Turn-<N>-Critic-*.pdf` and loop (max 3 turns) until **both `>=85%`**.

## Human Gate (REQUIRED — 2 min)
Confirm hard billing spend caps are ON, run 1 live `$1`/coupon checkout + 1-click portal cancel test, and approve ad/scale rollout.
