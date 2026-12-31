# Studio Observability Standard (`studio-pipeline` v7.10)

**Single-Pane-of-Glass Principle:** Every studio product runs **100% Google Analytics 4 (`gtag.js` ONLY)** on the client (zero extra SDKs, `$0/mo`, zero PII, strict CSP) with **Google Search Console** + **GA4 Data & Realtime APIs** + **synthetic edge probes** automatically unified in **`Web Studio Operations`** (`https://web-studio-operations.pages.dev`, `apps/web-studio-operations`).

---

## 1. The 3 Dashboard Lenses & 10 Post-Launch Questions Every Site Must Answer

| Lens | # | Question | GA4 / GSC / Probe Signal | Healthy Target |
|---|---|---|---|---|
| **Ops & Stability** | **1** | **Live Uptime & Security Headers:** Is every site returning `HTTP 200` fast with strict OWASP headers? | Live edge canary probe (`status`, `latencyMs`, `6/6` CSP/HSTS/XFO/nosniff/Referrer/Permissions) | `100%` HTTP 200, `<400ms`, `6/6` headers |
| **Ops & Stability** | **2** | **Per-Feature Reliability & Crash-Free Rate:** Is every individual feature succeeding without tool errors or JS crashes? | `feature_used` vs. `feature_error` (`feature_name`, `error_code`, `recoverable`) + `exception` (`error_source`, `error_code`, `fatal`) | Crash-free `>=99.5%`; per-feature success `>=97%` |
| **Ops & Stability** | **3** | **Real-User Speed (CWV):** Is the app fast on real phones & desktops? | `web_vital` (`metric_name`: `LCP`, `INP`, `CLS` + `metric_value` + `metric_rating` + `viewport_class`) | `>=75%` `good` rating (`LCP <=2.5s`, `INP <=200ms`, `CLS <=0.1`) |
| **Product & Features** | **4** | **True Customer Value Funnel:** Do real visitors load their own input, use a tool, and export output? | `app_open` → `input_loaded` (**excluding passive `auto_boot` mount samples!**) → `feature_used` → `output_exported` | `>35%` `input_loaded → output_exported`; `<15s` `ms_to_first_action` |
| **Product & Features** | **5** | **Feature Scorecard (Good vs. Bad Features):** Which features drive exports vs. get ignored or error out? | `feature_used` + `output_exported` + `feature_error` grouped by `feature_name` (`Core Driver`, `Hidden Gem`, `Needs Fix`, `Low Usage`) | Zero `Needs Fix` (`>5%` error rate); surface `Hidden Gems` |
| **Product & Features** | **6** | **Missing-Feature & UX Friction Signals:** What formats/capabilities do users try that we don't support yet, and where do they get stuck? | `feature_error` (`error_code = unsupported_ext_<ext>`), `ui_friction` (`rage_click`, `dead_click`, `panel_abandoned`, `search_zero_results` by `target_id`), and unmet GSC queries | Triage top rejected extensions & `rage_click` targets weekly |
| **Product & Features** | **7** | **Device, Format & WebView Readiness:** Which input modes (`upload`, `paste`, `url`, `sample`), export formats, and devices (`mobile`, `is_webview`) convert best? | Funnel & exports segmented by `viewport_class`, `is_webview`, `input_source`, `output_format` | Mobile activation within 15 pts of desktop |
| **SEO & Traffic** | **8** | **Acquisition & AI Search (AEO):** Where is traffic coming from (Google, Bing/DDG, ChatGPT/Perplexity/Claude, Reddit/Social, Sibling Flywheel, Direct)? | `sessionSource` / `sessionMedium` (preserving whitelisted `utm_*` / `ref` params via `getAttributionSafePageLocation()`) | Growing Organic + AI Search (`chatgpt.com`, `perplexity.ai`, `claude.ai`) |
| **SEO & Traffic** | **9** | **Indexation & Spoke Page Conversion:** Are all sitemap spokes indexed in Google, and do visitors who land on them actually use the tool? | GSC URL Inspection API (`X / Y` indexed) + joined GSC (`clicks`, `impressions`, `CTR`, `position`) × GA4 (`sessions`, `engagementRate`, `output_exported` by `route`) | `>75%` spokes indexed; `>10%` landing-to-action on spokes |
| **SEO & Traffic** | **10** | **SEO Momentum & Query Opportunities:** What queries are rising (`Δ%`), and where are quick CTR or new-spoke wins? | Period-over-period GSC Query comparison (`LOW_CTR_QUICK_WIN`, `PAGE_1_PUSH`, `NEW_SPOKE_IDEA`) + `sibling_link_clicked` (`target_domain`) | Convert high-impression / pos `4–15` queries into dedicated spokes |

---

## 2. Standardized Studio Event Contract (`scripts/templates/studioTelemetry.ts` v7.10)

Every app copies `~/repos/skills/scripts/templates/studioTelemetry.ts` to `src/lib/studioTelemetry.ts`:
- **DOM `data-ga-id` Fallback & Single-Config Hygiene:** Resolves `VITE_GA4_MEASUREMENT_ID` / `VITE_GA_MEASUREMENT_ID` **or** `<script src="/consent-init.js" data-ga-id="G-...">`, avoids duplicate `gtag('config')` when `consent-init.js` already configured GA4, and **always** fires `trackAppOpen()` on boot.
- **Attribution-Safe `page_location` (`getAttributionSafePageLocation()`):** Preserves whitelisted attribution query params (`utm_source`, `utm_medium`, `utm_campaign`, `utm_term`, `utm_content`, `ref`, `source`, `gclid`, `msclkid`, `fbclid`) while stripping all user payload params (`?colors=`, `?text=`, `?file=`, etc.) for zero-PII compliance.
- **Non-Polluted Funnel Hygiene (CRITICAL):**
  - **NEVER** fire `trackInputLoaded()` (`input_loaded`) on passive `auto_boot` mount demos/samples — only fire `input_loaded` when a user actively uploads, pastes, drops, scans a URL, or explicitly clicks a sample preset button!
  - **NEVER** pass `{ source: ... }` inside `gtag('event', ...)` or `trackEvent(...)` — `source` is a reserved GA4 campaign parameter that corrupts acquisition channels into `"Unassigned"`. Always use `input_source` or `error_source`.
- **Missing-Feature Signal Hygiene:** When a user drops or selects an unsupported file format, emit `trackFeatureError('<feature>', { error_code: 'unsupported_ext_<ext>', recoverable: true })` (lowercase extension only, max 10 alphanumeric chars, **never** the filename).

### Canonical 10 Events
1. `app_open` (`route`, `viewport_class`, `is_webview`, `is_bot`, `has_shared_params`)
2. `input_loaded` (**Key Event**, `ONCE_PER_SESSION`) (`input_source`, `feature_name`, `route`)
3. `feature_used` (**Key Event**, `ONCE_PER_SESSION`) (`feature_name`, `input_mode`, `is_sample`, `ms_to_first_action`, `route`)
4. `output_exported` (**Key Event**, `ONCE_PER_EVENT`) (`feature_name`, `output_format`, `ms_since_load`, `is_sample`, `route`)
5. `feature_error` (`feature_name`, `error_code`, `recoverable`, `route`)
6. `ui_friction` (`friction_kind`, `target_id`, `feature_name`, `route`, `viewport_class`)
7. `web_vital` (`metric_name`, `metric_value`, `metric_rating`, `viewport_class`)
8. `sibling_link_clicked` (`target_domain`, `route`)
9. `consent_updated` (`consent_choice`, `route`)
10. `exception` (`description`, `error_source`, `error_code`, `fatal`, `route`)

---

## 3. Zero-Click GA4 Schema & Dashboard Auto-Registration (`sync-seo-google.mjs`)

Running **`node ~/repos/skills/scripts/sync-seo-google.mjs apps/<slug>`** in **Step 11** automatically provisions **all 16 Event-Scoped Custom Dimensions**, **all 3 Event-Scoped Custom Metrics**, **all 3 canonical Key Events** (`output_exported`, `input_loaded`, `feature_used`), GSC verification + sitemap submission, `Studio Observability Hub` Sheet row, **AND** auto-registers the product into `apps/web-studio-operations/src/config/products.json`:

### A. 16 Canonical Event-Scoped Custom Dimensions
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
11. `route`
12. `viewport_class`
13. `is_webview` *(Display Name: `"In App WebView"` — no hyphens per GA4 Admin API rule)*
14. `is_bot` *(Display Name: `"Is Automated Bot"` — zero-WebGL `<0.1ms` stealth-headless detector flagging `navigator.webdriver`, automation globals, empty `navigator.languages`, `hardwareConcurrency === 0`, `outerWidth === 0`, Linux `1600x1200` Xvfb, `800x600`/`1024x1024`, and spoofed mobile-on-desktop; never suppresses GA4 events client-side — powers `Bot Traffic %` and Product debotting in `Web Studio Operations`)*
15. `input_mode`
16. `is_sample`

### B. 3 Canonical Event-Scoped Custom Metrics
1. `ms_to_first_action` (`MILLISECONDS`)
2. `ms_since_load` (`MILLISECONDS`)
3. `metric_value` (`STANDARD`)

### C. Live Grafana-Style Operations Dashboard (`Web Studio Operations`)
- **Code & Config:** `ashen0240/web-apps/apps/web-studio-operations` (`src/config/products.json`) → `https://web-studio-operations.pages.dev`
- **4 Tabs + Presets & Custom Date Ranges (`?days=N` or `?start=YYYY-MM-DD&end=YYYY-MM-DD`):**
  1. **`Overview`** — Executive KPIs (`Δ%`), 30m GA4 Realtime pulse, traffic + SEO trends, Product Portfolio table.
  2. **`Ops & Stability`** — Live synthetic canary probes (`6/6` security headers), per-feature reliability (`Uses`, `Errors`, `Success %`), zero-PII exception log, Desktop vs. Mobile Core Web Vitals (`LCP`, `INP`, `CLS`).
  3. **`Product & Features`** — True customer activation funnel, Feature Scorecard (`Core Driver` / `Hidden Gem` / `Needs Fix` / `Low Usage`), device/format breakdowns, and **"What Features Are Missing?"** (`unsupported_ext_*`, `ui_friction`, unmet GSC queries).
  4. **`SEO & Traffic`** — Organic + AI Search (`chatgpt.com`, `perplexity.ai`, `claude.ai`) + Sibling Flywheel channels, live GSC URL Inspection coverage (`X / Y` indexed), joined GSC × GA4 spoke table, and rising queries with action badges.

