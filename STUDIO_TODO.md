# Studio Master To-Do List (Single Source of Truth)

**Canonical Repo Path:** `ashen0240/skills/STUDIO_TODO.md`
**Live Operations Hub:** https://web-studio-operations.pages.dev
**Observability Hub Sheet:** https://docs.google.com/spreadsheets/d/1ZaocHvr3g3ux51GhtqZWrkChti81mdjXqhbXafGq5CA/edit
**Last Updated:** 2026-12-31

---

## Do Immediately (Active Queue)

- [x] `[ops]` Enable Cloudflare Email Routing (`hello@<domain>` → `ashen0246@gmail.com`, MX + SPF + DKIM + `_dmarc` TXT + on-page feedback links) across all 5 domains (`splithue.com`, `cleanpagepdf.com`, `safezonecrop.com`, `crispwebtools.com`, `timezonebar.com`) and automate end-to-end in `setup-seo-dns.mjs`.
- [x] `[ops]` Grant `studio-seo-bot@web-tool-automation.iam.gserviceaccount.com` Editor at GA4 Account level (`ashen0246` / `accounts/420564469`) — enabled zero-click GA4 property/stream/dimension provisioning for all studio apps.
- [x] `[crispwebtools]` Finish `@crispwebtools` Instagram Creator profile (avatar, bio + UTM links, email, 2FA, Public + Reels sharing).
- [x] `[ops]` Lock `web-studio-operations.pages.dev` behind Cloudflare Zero Trust Access (`ashen0246@gmail.com`) + activate fail-closed `REQUIRE_CF_ACCESS=true` in production.
- [x] `[splithue]` Verify `splithue.com` in Bing Webmaster Tools + submit `sitemap.xml` & all 13 URLs via Bing API (`$BING_WEBMASTER_API_KEY`).
- [x] `[ops]` Sync Studio Core Principles + Ops Map into local Global Rules (`~/.gemini/GEMINI.md`) and add mandatory end-of-work dashboard sync rule to `AGENTS.md`.
- [x] `[ops]` Connect Antigravity Quota Sync on laptop (direct Google Sheets push so Cloudflare Access never blocks 5-min updates).
- [x] `[ops]` Add `GITHUB_TODO_TOKEN` to `web-studio-operations` Pages secrets and redeploy for live 2-way dashboard task sync.
- [x] `[ops]` **Fleet-Wide Bounce-Rate Reduction Pass (6 apps, zero accounting tricks):** Eliminated empty upload walls on CleanPage PDF & MediaMetaScrub (auto-loaded interactive samples with silent telemetry), added instant on-page Quick-Check Utilities (WCAG Contrast, Aspect Ratio, World Clock) + Workflow Guides to CrispWebTools, added Platform Safe-Zone Guides & fixed mobile header truncation on SafeZoneCrop, fixed SplitHue mobile footer occlusion, touch targets (`>=36-44px`), `/colorblind-simulator/` 301 redirect & CVD guides strip, fixed TimezoneBar clipped desktop corridors & zero-occlusion mobile consent bar, and gated prod GA4 off `localhost`/`*.pages.dev` across all 5 live apps.
- [x] `[splithue]` Disabled Cloudflare Web Analytics automatic RUM injection on `splithue.com` (removed CSP-violating `static.cloudflareinsights.com` beacon; verified 0 hits across apex/`www`/spokes + all 5 domains) and added a browser-UA RUM beacon probe to `check-seo-health.mjs` so it can never silently return on any site.

---

## P0 — Security & Infrastructure Projects
- [ ] `[ops]` **Migrate studio accounts to dedicated business `@gmail.com`** *(deferred until ready)*: Cloudflare profile email, GitHub primary email, GSC Owner, GA4 Admin, GCP Owner, Drive sharing, Cloudflare Access policy, and Instagram email.
- [ ] `[ops]` **Link GA4 ↔ Google Search Console** in GA4 Admin (**Product links → Search Console links**) for all 5 properties *(Google Analytics Admin API has no create endpoint — 404)*.
- [ ] `[crispwebtools]` **Set up automated Instagram Reels publisher (`publish-ig-reel.mjs` + peak-hour cron + Trial Reels flag):** Create Meta Developer App (Instagram API with Instagram Login), generate 60-day token, wire queue + auto-refresh, and flip `trial_params` on at 200+ followers.
- [ ] `[ops]` **Set up Ahrefs Free (`ahrefs.com/webmaster-tools`, `$0` forever):** Sign in and 1-click import all 5 GSC-verified domains (`splithue.com`, `cleanpagepdf.com`, `safezonecrop.com`, `crispwebtools.com`, `timezonebar.com`) to track Domain Rating (DR), dofollow/nofollow backlinks, and new/lost links.
- [ ] `[ops]` **Upgrade Secret Management (centralized vault + rotation):** Replace ad-hoc Google Drive `_Secrets` files with a proper zero-trust secrets manager (e.g. **GCP Secret Manager** or **Doppler / Infisical** free tier) with least-privilege IAM, access audit logs, and automated key rotation across local machines, remote agents, and Cloudflare Pages.
- [ ] `[ops]` **Create dedicated read-only Service Account for `web-studio-operations`** *(defense in depth)*: Create `web-studio-ops-reader@web-tool-automation.iam.gserviceaccount.com` (GA4 Viewer + GSC Restricted only) and swap it into Cloudflare Pages `GOOGLE_SA_JSON`, keeping `studio-seo-bot@...` strictly for CLI/agent automation.
- [ ] `[ops]` **Update `StudioObservabilityHub.gs` + `appsscript.json`** in Google Sheets (**Extensions → Apps Script**) from `ashen0240/skills/scripts/templates/StudioObservabilityHub.gs` & `StudioObservabilityHub.appsscript.json` (adds 16-dim `is_bot` + auto-registers all current & future sites into your personal Google Search Console UI via `registerAllSitesInMyGsc` & daily trigger).
- [x] `[ops]` Add strict security headers (`public/_headers`) + `no-store` API cache + fail-closed `REQUIRE_CF_ACCESS` support to `apps/web-studio-operations`.
- [x] `[ops]` **API Key & Token Expiry Watchdog:** Added `config/key-registry.json`, `scripts/check-key-expiry.mjs`, active weekly GitHub Actions email watchdog (`.github/workflows/key-expiry-watchdog.yml`, Mon 7 AM PT), and live **Keys & Expiry** panel (`/api/keys`) on `web-studio-operations.pages.dev`.
- [x] `[ops]` Add mechanical Security-by-Default & v7.10 telemetry gates to `ashen0240/skills/scripts/verify-repo-gates.mjs` and `studio-pipeline/SKILL.md`.
- [x] `[ops]` Automate Bing Webmaster Tools verification (`AddSite` + Cloudflare CNAME + `VerifySite` + `SubmitFeed` + `SubmitUrlBatch`) inside `ashen0240/skills/scripts/sync-seo-google.mjs`.

---

## P1 — Portfolio External Submissions, Backlinks & SplitHue Growth

- [x] `[ops]` Submitted all 5 live sites (`crispwebtools.com`, `splithue.com`, `cleanpagepdf.com`, `safezonecrop.com`, `timezonebar.com`) using brand-only details (`hello@<domain>`) to `startupcollections.com/submit-product/` and `launchpedia.co/submit/` (10 submissions) + Wayback Machine snapshots + Bing `SubmitUrlBatch` + `v7.18` on-site SEO overhaul.
- [ ] `[ops]` **Submit all 5 live sites to CAPTCHA-gated free directories (brand-only `hello@<domain>`):** `launchingnext.com/submit/` (DR 50, arithmetic CAPTCHA) and `futuretools.io/submit-a-tool` (DR 68, Cloudflare Turnstile).
- [ ] `[ops]` **Submit all 5 live sites to exhaustive free high-DR directories (brand-only `hello@<domain>` — full 80+ site tiered list in `ashen0240/skills/skills/studio-pipeline/references/launch-directories.md`):** Start with Tier 1 (**AlternativeTo**, **SaaSHub**, **SourceForge**, **Softpedia**, **Capterra**, **G2**, **StackShare**, **SaaSworthy**), Tier 2 (**Product Hunt**, **Show HN**, **Peerlist**, **PeerPush**, **Fazier**, **DevHunt**, **PitchWall**, **Microlaunch**, **Uneed**, **TinyLaunch**), Tier 3 (**Crunchbase**, **Trustpilot**, **F6S**), and Tier 4 (**TOOOLS.design**, **10015 Product Finder**, `llms.txt` directories).
- [x] `[ops]` **Brand-only GitHub account (`crispwebtools`, `dev@crispwebtools.com` — zero personal handle `ashen0240`):** Published `https://crispwebtools.github.io/local-first-web-tools/` (all 5 live domains) and opened human-toned PRs on `lukeslp/awesome-accessibility#349` (SplitHue) and `OneOffTech/awesome-pdf#272` (CleanPage PDF).
- [x] `[splithue]` Verify `splithue.com` in Google Search Console via Site Verification API + Cloudflare DNS TXT.
- [x] `[splithue]` Submit `https://splithue.com/sitemap.xml` (13 URLs) to GSC + Bing Webmaster API + dual IndexNow (`HTTP 200`).
- [x] `[splithue]` Add static HTML internal `<a href>` spoke links + static `#root <h1>` + `www` → apex 301 + 6 workflow-intent spokes (`/powerpoint-colorblind-checker/`, `/google-slides-colorblind-checker/`, `/figma-colorblind-checker/`, `/tailwind-colorblind-palette-checker/`, `/scientific-figure-colorblind-checker/`, `/coblis-alternative/`).
- [x] `[splithue]` Provision all 16 canonical GA4 Custom Dimensions (`is_bot`) + 3 Custom Metrics + 3 Key Events (`input_loaded`, `feature_used`, `output_exported`) on GA4 Property `569802707`.
- [ ] `[splithue]` **Seed Initial Backlinks & Launch Distribution for `splithue.com`** (#1 ranking lever for Google + Bing/Yahoo/DDG/ChatGPT): Reddit (`r/accessibility`, `r/web_design`, `r/UI_Design`, `r/SideProject`), Show HN, Product Hunt, AlternativeTo, and GitHub `awesome-a11y` lists.
- [ ] `[splithue]` **Render & publish first SplitHue Reels via ReelFactory** on `@crispwebtools` (+ TikTok / YouTube Shorts).

---

## P2 — Product, Observability & Automated Weekly Bots

- [ ] `[ops]` **Automated SEO & Ops Threshold Alerts + SLA Routing:** Add automated threshold alerting (clicks `-30%`, impressions `-40%`, index count `-10%` in 3d, `5xx > 0.5%`, brand-query position `> 1.5`, downtime `> 3m`) with P0/P1/P2 severity and notification routing.
- [ ] `[ops]` **Build Macro-Trend Extrapolator (Track C / "Get Ahead of Trends" Finder):** Separate workflow/bot that tracks broader emerging macro trends (e.g., AI workflows, hardware shifts, platform/regulatory shifts, creator-economy bottlenecks) and extrapolates *which utility websites will be needed next* before keyword volume spikes.
- [ ] `[ops]` **Adblock detection** — add lightweight adblock detection to studio web tools (and/or grant Cloudflare `Zone:Analytics:Read` so `web-studio-operations` automatically measures GA4 vs. Cloudflare Edge ad-block delta %).
- [ ] `[ops]` **Enable Weekly Automated Security Bot** *(already staged & paused — Monday 8:00 AM PT)*: Antigravity scheduled task (`paused`) + `.github/workflows/weekly-security-bot.yml`.
- [ ] `[ops]` **Enable Weekly Automated SEO Bot** *(already staged & paused — Monday 9:00 AM PT)*: Antigravity scheduled task (`paused`) + `.github/workflows/weekly-seo-bot.yml`.

---

## P3 — Portfolio Launches & Advanced Post-Launch SEO

- [x] `[cleanpagepdf]` **CleanPage PDF (`cleanpagepdf.com`):** Live on custom domain + `www` → apex 301 + `.pages.dev` noindex + GSC & Bing verified + 15 URLs submitted + Observability Hub & Ops Dashboard synced.
- [x] `[safezonecrop]` **SafeZoneCrop (`safezonecrop.com`):** Live on custom domain + `www` → apex 301 + `.pages.dev` noindex + GSC & Bing verified + 13 URLs submitted + Observability Hub & Ops Dashboard synced.
- [x] `[crispwebtools]` **CrispWebTools (`crispwebtools.com`):** Live on custom domain + `www` → apex 301 + `.pages.dev` noindex + all sibling links upgraded to `.com` + GSC & Bing verified + 21 URLs submitted + Observability Hub & Ops Dashboard synced.
- [x] `[timezonebar]` **TimezoneBar (`timezonebar.com`):** Live on custom domain + `www` → apex 301 + `.pages.dev` noindex + GSC & Bing verified + 15 URLs submitted + Observability Hub & Ops Dashboard synced.
- [x] `[ops]` Wire GA4 Measurement IDs (`G-7EP1G56PJ3`, `G-2B1KLFW55Y`, `G-K1E3XXM4RH`, `G-17S447EM6P`) + 16 custom dims (`is_bot`) + 3 custom metrics + 3 Key Events (`input_loaded`, `feature_used`, `output_exported`) + observational `% Bot Traffic` across all live domains & redeploy `web-studio-operations`.
- [ ] `[ugcwear]` **UGCWear (`ugcwear.com`):** Human Gate #3 — Review live staging (`https://ugcwear.pages.dev`, full Step 02 → 08 rebuild · multi-layer graphic stack, 13 presets, 8-tool 2D UV studio, 4 body types / 3 poses / F-B-L-R 3D rig, Pre-Upload Validator, 6-slot Saved Shelf & `.ugcwear.json` save/load · 13 SEO routes · all 5 Pre-Deploy QA tracks PASS · Critics 96/94), purchase `ugcwear.com` at Porkbun, point nameservers to Cloudflare, and run Step 09–11 go-live.
- [ ] `[cleanfilekit]` **CleanFileKit (`cleanfilekit.com`):** Human Gate #3 — Review live staging (`https://cleanfilekit.pages.dev`, full `studio-pipeline` v7.18 rebuild from Step 02 → 08 · World B Cinema Darkroom default + Light Mode toggle · 4-pillar Wave 1+2 suite · 42 SEO/AEO routes · 93 tests + 200-run fuzz · Step 05 Critics 95/93 · Step 07 Critics 96/98 · -43.6% initial JS · all step & QA PDFs in Drive), purchase `cleanfilekit.com` at Porkbun, point nameservers to Cloudflare, and run Step 09–11 go-live.
- [ ] `[mediametascrub]` **MediaMetaScrub (`mediametascrub.com`):** Superseded by unified `CleanFileKit` suite (pending retirement once `cleanfilekit.com` goes live).
- [ ] `[ops]` **Brand-Query Position Tracking & 8-Day Equal-Window Breakpoint Diagnosis:** Isolate brand-query average position (`1.0–1.5` healthy vs `> 3` site-wide issue) and add 8-day equal-window comparisons in `web-studio-operations` to separate site-wide drops from single-page drops.
- [ ] `[ops]` **SEO A/B Testing (Single-Variable Change Ledger + 14-Day Cooldown + Position-Tier Distribution):** Track SEO experiments (hypothesis, single variable changed, D+3 direction, 28-day verdict), enforce 14-day per-URL cooldowns on copy/meta tests, and monitor `1–3` / `4–10` / `11–20` position tiers + position-adjusted CTR benchmarks.
- [ ] `[ops]` **Competitor Sitemap Diff Monitoring:** Automated weekly diff of top competitors' `sitemap.xml` to spot newly launched spokes, language expansions, and high-intent content gaps early.
