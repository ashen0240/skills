# Studio Observability Standard (`studio-pipeline` v7.9)

**Single-Pane-of-Glass Principle:** Every studio product runs **100% Google Analytics 4 (`gtag.js` ONLY)** on the client (zero extra SDKs, `$0/mo`, zero PII, strict CSP) with **Google Search Console linked natively into GA4** so all daily product health lives in **one GA4 sidebar** (and optionally rolls up across all sites in **Google Looker Studio**).

---

## 1. The 9 Post-Launch Questions Every Site Must Answer

| # | Question | GA4 Event / Metric | What "Good" vs "Action Needed" Looks Like |
|---|---|---|---|
| **1** | **Traffic & Acquisition:** How many users arrive, and from which channels (Google, Bing/AI search, Reels, sibling sites, direct)? | Sessions / Users + native **GSC link** inside GA4 (sanity-check ad-block delta ~15–25% in Cloudflare Edge Traffic) | Steady organic/AI referral climb; >70% spoke URLs indexed |
| **2** | **Landing & SEO/AEO Fit:** Are visitors landing on the right spoke pages and engaging instead of bouncing? | `app_open` grouped by `route` vs. `input_loaded` conversion | High traffic + `<10%` `input_loaded` on a spoke = copy/UX mismatch |
| **3** | **Activation & Value Delivery:** Do visitors actually finish the core job, and how fast? | Funnel: `app_open` → `input_loaded` → `feature_used` → `output_exported` + `ms_to_first_action` / `ms_since_load` | `>35%` `input_loaded → output_exported`; `<15s` time to first action |
| **4** | **Feature Engagement:** Which specific features are loved vs. ignored? | `feature_used` grouped by `feature_name` (+ `is_sample`) | Features with `<2%` adoption among active users are either hidden or unnecessary |
| **5** | **Feature Discovery & UX Friction:** Are there features users *can't find* or controls that confuse them? | `ui_friction` (`rage_click`, `dead_click`, `panel_abandoned`, `search_zero_results`) grouped by `target_id` | Any `target_id` with repeated `rage_click` or `dead_click` needs immediate affordance/label fix |
| **6** | **Reliability & Errors (Handled + Uncaught):** Are users hitting tool errors or JS crashes? | `feature_error` (`feature_name`, `error_code`, `recoverable`) + `exception` (`error_source`, `error_code`, `fatal`) | Crash-free rate `>=99.5%`; `feature_error` rate `<3%` of `input_loaded` |
| **7** | **Real-User Speed (CWV):** Is the app fast on real phones & desktops? | `web_vital` (`metric_name`: `LCP`, `INP`, `CLS` + `metric_rating` + `viewport_class`) | `>=75%` `good` rating on both mobile and desktop |
| **8** | **Device, Browser & WebView Readiness:** Is mobile or an in-app WebView (Instagram/TikTok/iOS) breaking activation? | Funnel & `feature_error` segmented by `viewport_class`, `is_webview`, Browser/OS | Mobile activation within 15 pts of desktop; zero iOS Safari export spikes |
| **9** | **Retention, Flywheel & Ad/Consent Readiness:** Do users return, click sibling studio tools, and accept consent? | 7-day Return %, `sibling_link_clicked` (`target_domain`), `consent_updated` (`consent_choice`) | Repeat visitors climbing; sibling clicks flowing across portfolio |

---

## 2. Standardized Studio Event Contract (`scripts/templates/studioTelemetry.ts`)

Every app copies/uses `studioTelemetry.ts` (zero-PII, fixes `dataLayer.push(arguments)`, strips query strings, installs global crash + rage/dead-click + Core Web Vitals + sibling-link observers automatically):

1. `app_open` (`route`, `viewport_class`, `is_webview`, `has_shared_params`)
2. `input_loaded` (`input_source`, `feature_name`, `route`)
3. `feature_used` (`feature_name`, `input_mode`, `is_sample`, `ms_to_first_action`, `route`)
4. `output_exported` (**Key Event**) (`feature_name`, `output_format`, `ms_since_load`, `is_sample`, `route`)
5. `feature_error` (`feature_name`, `error_code`, `recoverable`, `route`)
6. `ui_friction` (`friction_kind`, `target_id`, `route`, `viewport_class`)
7. `web_vital` (`metric_name`, `metric_value`, `metric_rating`, `viewport_class`)
8. `sibling_link_clicked` (`target_domain`, `route`)
9. `consent_updated` (`consent_choice`, `route`)
10. `exception` (`description`, `error_source`, `error_code`, `fatal`, `route`)

---

## 3. One-Time GA4 Admin Setup Per Property (Same for Every Site!)

### A. Custom Dimensions (Admin → Data Display → Custom Definitions → Custom Dimensions)
Register these exact **10 Event-Scoped Custom Dimensions** (identical across every studio site):
1. `feature_name`
2. `input_source`
3. `output_format`
4. `error_code`
5. `error_source`
6. `friction_kind`
7. `target_id`
8. `metric_name`
9. `metric_rating`
10. `target_domain`

*(Optional Custom Metrics: `ms_to_first_action` [Milliseconds], `ms_since_load` [Milliseconds], `metric_value` [Standard].)*

### B. Key Events (Conversions)
- Mark `output_exported` as a **Key Event** (Admin → Data Display → Events).

### C. Native Search Console Link (Puts SEO Queries Inside GA4!)
- Admin → Product Links → **Search Console Links** → Link the site's GSC property.
- Reports → Library → Publish the **Search Console** collection so organic queries + landing page clicks/impressions appear directly in your GA4 sidebar.

---

## 4. Single-Pane-of-Glass Dashboard Setup

### Option 1: Inside GA4 (1 Tool for Daily Checks — Zero Extra Setup)
In GA4 **Reports → Library → Create New Collection** named **"Studio Health"**, add 5 saved reports using the standardized dimensions above:
1. **Traffic & SEO:** Sessions, Users, Channel Group, Landing Page (`route`) + Search Console Queries.
2. **Activation Funnel (Explore → Funnel Exploration):** `app_open` → `input_loaded` → `feature_used` → `output_exported` (broken down by `viewport_class`).
3. **Feature Usage & Hidden Features:** `feature_used` Event Count & Active Users by `feature_name` (sort ascending to spot `<2%` hidden/unused features).
4. **Friction & Errors:**
   - Table A: `ui_friction` by `friction_kind` + `target_id`
   - Table B: `feature_error` by `feature_name` + `error_code`
   - Table C: `exception` by `error_source` + `error_code`
5. **Speed & Flywheel:** `web_vital` by `metric_name` + `metric_rating` + `viewport_class`, plus `sibling_link_clicked` by `target_domain`.

### Option 2: Zero-Per-Product-UI Centralized Hub (All 5+ Sites + GSC + Cloudflare in 1 Place!)
Use [`scripts/templates/StudioObservabilityHub.gs`](../../../scripts/templates/StudioObservabilityHub.gs) + [`scripts/generate-postop-dashboard.mjs`](../../../scripts/generate-postop-dashboard.mjs) with the live Master Sheet **`Studio Observability Hub`** (`1ZaocHvr3g3ux51GhtqZWrkChti81mdjXqhbXafGq5CA`):
1. Open the **`Studio Observability Hub`** Google Sheet in Drive (`ashen0246@gmail.com`) and paste `StudioObservabilityHub.gs` into **Extensions → Apps Script** (enable **Google Analytics Admin API** + **Google Analytics Data API** in Services).
2. Run `setupStudioObservabilityHub()` once — auto-discovers all your GA4 Property IDs into the pre-filled `Sites` tab and sets a daily 7am sync trigger.
3. Run `provisionAllGa4CustomDimensions()` once — auto-registers all **10 canonical Studio Custom Dimensions + `output_exported` Key Event** across **every** site in 1 click (zero manual GA4 Admin clicking!).
4. Connect that **one Master Sheet** to **Google Looker Studio** (`$0/mo`) for a live 1-URL dashboard across all products — OR run `node ~/repos/skills/scripts/generate-postop-dashboard.mjs 1ZaocHvr3g3ux51GhtqZWrkChti81mdjXqhbXafGq5CA` (even on a weekly `/schedule`) to generate an interactive HTML portfolio dashboard + automated 1-week Post-Op Action Plan!
