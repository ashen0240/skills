# Step 15: Monetization Activation & Scale (Ads + CMP, Live Server-Pro, 20 Reels & 100+ pSEO)

## When to Run
- Run `Step 15` **ONLY on winning products** approved for **Double Down** in `Step 14` (typically at `5k–10k+` monthly sessions or clear Pro workflow demand) to convert proven free traffic into recurring `$1M/yr`-portfolio cash flow.

## Actions
1. **Display Ad Rollout + Google Certified CMP (`Consent Mode v2`):**
   - Pick highest-RPM tier for traffic: **Google AdSense / Carbon Ads** (`5k–10k`/mo) -> **Journey by Mediavine** (`10k–50k`/mo) -> **Mediavine / Raptive** (`50k+`/mo, `$15–$35+` RPM).
   - Publish live `public/ads.txt`, enable a **Google-Certified CMP (Consent Mode v2 / IAB TCF 2.2)** for EEA/UK traffic, and unhide ONLY Step 06's pre-reserved **zero-CLS ad slots** (never adjacent to Download/Export buttons; verify **`CLS <= 0.1`** + **`INP <= 200ms`**).
2. **Activate Live Unbypassable Server-Side Pro Billing (Stripe or Paddle — Recurring Only):**
   - Provision dedicated **Supabase** project (Spend Cap ON, `RLS` ON, `SELECT`-only client RLS on `subscriptions`) + **Stripe** or **Paddle** (MoR for global VAT/sales tax) in **Live Mode**.
   - Ship 1–2 high-value **server-executed Pro power features** (batch 20–100+ files, heavy file sizes, scheduled audits, saved brand presets, ad-free workspace — anchored on **volume/scale of the core job**, plus optional low-friction `$5` 7-Day Pass & `$39/yr` annual tiers alongside monthly) enforced via signed JWT + Postgres entitlement check + cryptographic webhook signature verification.
   - Add contextual upgrade prompt on power/volume limits, **1-click self-serve Stripe/Paddle Customer Portal cancel link** (FTC Click-to-Cancel), and updated `/privacy/`, `/terms/`, and `Accounts` sheet.
3. **Scale Both Organic Growth Engines (`15 -> 100+` pSEO Spokes & `20-Reel` Batch):**
   - **Programmatic SEO Scale (Only if Step 14 GSC Indexing `>=70%`):** Expand `seo-routes.json` + `prerender-routes.mjs` to **50–150+ pre-rendered, preset-configured Hub-and-Spoke URLs** targeting breakout GSC queries.
   - **20-Reel Matrix Scale:** Batch-render **15–20 fresh variations** of Step 14's highest-retention Reel archetype in `~/repos/reels-factory` (with SHA-256 VO caching + `audit-reel.mjs` `1.5s` pixel-delta checks) and upload to `<reelsReviewFolderId>`.
4. **Re-Run Live `.com` 2-Agent Browser QA (`references/two-agent-browser-qa.md`):**
   - Verify live ads + CMP + Pro checkout/restore/cancel + expanded pSEO spokes pass with **`0` console errors**, **`0px` mobile overflow**, **`CLS <= 0.1`**, and **`401`/`403` unbypassable server-Pro enforcement**.

## Mandatory Landscape PDF & `QA/Step-15-Monetization-Scale/Turn-N` Bot Reports (`upload-drive-safe.mjs`)
1. On **every turn `N` (`1..3`)**, upload all **4 verbatim bot report PDFs** (`Turn-<N>-Browser-QA-Desktop.pdf`, `Turn-<N>-Browser-QA-Mobile.pdf`, `Turn-<N>-Critic-A-Rubric.pdf`, `Turn-<N>-Critic-B-Freeform.pdf`) to `QA/Step-15-Monetization-Scale/` via `node ~/repos/skills/scripts/upload-drive-safe.mjs`.
2. Render Landscape `15-Monetization-Scale.pdf` (`--landscape`), upload to `<productFolderId>`, and refresh `00-Executive-Summary.pdf`.

## Automated Gate & Dual-Critic Gate (Required: >=85% from BOTH Blind Critics)
- Live `/ads.txt` + CMP Consent Mode v2 + `CLS <= 0.1` + server-Pro `401`/`403` + `0` console/page errors verified; `upload-drive-safe.mjs ls` confirms PDFs; both blind critics `>=85%`.

## Human Gate (REQUIRED — 2 min)
Confirm hard spend caps are ON, run 1 live `$1`/coupon checkout + 1-click portal cancel test, and approve ad/scale rollout.
