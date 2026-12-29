# Studio Master To-Do List (Single Source of Truth)

> **Canonical Repo Path:** `ashen0240/skills/STUDIO_TODO.md`  
> **Live Operations Hub:** https://web-studio-operations.pages.dev  
> **Observability Hub Sheet:** https://docs.google.com/spreadsheets/d/1ZaocHvr3g3ux51GhtqZWrkChti81mdjXqhbXafGq5CA/edit  
> **Last Updated:** 2026-12-29

---

## Do Immediately (Tonight's Manual Queue)
- [ ] `[ops]` **Lock `web-studio-operations.pages.dev` behind Cloudflare Zero Trust Access (30 sec, `$0/mo`):** Open https://one.dash.cloudflare.com/da317bf0f09554a6e1d17b319533608f/access/apps → **Add an application → Self-hosted** → Domain `web-studio-operations.pages.dev` → Policy **Allow → Emails → `ashen0246@gmail.com`** → **Save**, then tell the agent **"Access saved"**.
- [ ] `[splithue]` **2-Click Bing Webmaster Tools Import (20 sec, currently 0 Bing indexed):** Open https://www.bing.com/webmasters → sign in as `ashen0246@gmail.com` → **Import from Google Search Console** → import `splithue.com` + `sitemap.xml` (all 13 URLs; covers Bing, Yahoo, DuckDuckGo, Ecosia, Copilot, ChatGPT Search).
- [ ] `[splithue]` **Optional: Request Indexing on SplitHue's 7 remaining unindexed spoke URLs in GSC UI** *(6/13 already indexed including `/pdf-colorblind-checker/`)*: `/colorblind-palette-checker/`, `/powerpoint-colorblind-checker/`, `/google-slides-colorblind-checker/`, `/figma-colorblind-checker/`, `/tailwind-colorblind-palette-checker/`, `/scientific-figure-colorblind-checker/`, `/coblis-alternative/`.
- [ ] `[ops]` **Paste Studio Core Principles + Ops Map into Global Rules (15 sec, local desktop):** Open **Antigravity Desktop App → Plugins → Skills & Rules → Global Rules** (or `~/.gemini/GEMINI.md`) and paste **Section 0** and **Section 4** from `ashen0240/skills/AGENTS.md`.
- [ ] `[ops]` **(Optional 1-time unlock) Add `GITHUB_TODO_TOKEN` to `web-studio-operations` Pages secrets** *(fine-grained PAT scoped ONLY to `ashen0240/skills` Contents Read & Write)* so checking off or adding tasks on your phone commits directly to `STUDIO_TODO.md`.

---

## P0 — Security & Infrastructure Projects
- [ ] `[ops]` **Create dedicated read-only Service Account for `web-studio-operations`** *(defense in depth)*: Create `web-studio-ops-reader@web-tool-automation.iam.gserviceaccount.com` (GA4 Viewer + GSC Restricted only) and swap it into Cloudflare Pages `GOOGLE_SA_JSON`, keeping `studio-seo-bot@...` strictly for CLI/agent automation.
- [ ] `[ops]` **Update `StudioObservabilityHub.gs`** in Google Sheets (**Extensions → Apps Script**) with the upgraded 15-dim template from `ashen0240/skills/scripts/templates/StudioObservabilityHub.gs`.
- [x] `[ops]` Add strict security headers (`public/_headers`) + `no-store` API cache + fail-closed `REQUIRE_CF_ACCESS` support to `apps/web-studio-operations`.
- [x] `[ops]` Add mechanical Security-by-Default & v7.10 telemetry gates to `ashen0240/skills/scripts/verify-repo-gates.mjs` and `studio-pipeline/SKILL.md`.

* \[x\] Verify `splithue.com` in Google Search Console via Site Verification API + Cloudflare DNS TXT.
* \[x\] Submit `https://splithue.com/sitemap.xml` to GSC (5/7 URLs now indexed: `/`, `/deuteranopia-simulator/`, `/protanopia-simulator/`, `/tritanopia-simulator/`, `/achromatopsia-simulator/`) + push all 7 URLs to IndexNow (`HTTP 200`).
* \[x\] Add **static HTML internal** **`<a href>`** **spoke links** on `splithue.com/` (and into canonical `prerender-routes.mjs` + `check-seo-health.mjs` for all future apps).
* \[x\] Provision all 15 canonical GA4 Custom Dimensions + 3 Custom Metrics + `output_exported` Key Event on GA4 Property `569802707`.
* \[x\] Upgrade `prerender-routes.mjs` + `check-seo-health.mjs` + `ping-indexnow.mjs` (`v7.11`) for static `#root <h1>` (HTML-only AI crawlers), `dateModified` JSON-LD, `www -> apex` 301 `_redirects`, `GPTBot`/`BraveBot`/`YandexBot`/`Meta-ExternalAgent` in `robots.txt`, dual `api.indexnow.org` + `www.bing.com` IndexNow pings, and live 6-crawler UA gate; add `splithue.com` to public `ashen0240/skills/README.md` + update `step-11-live-ga4-gsc.md` & `step-12-launch.md` with Day-1 long-tail spoke & Bing GSC import rules.
* \[x\] **Rebuild & redeploy** **`apps/splithue`** **(in** **`ashen0240/web-apps`****) with upgraded** **`prerender-routes.mjs`** **+ 6 zero-competition long-tail spokes (13 total sitemap URLs):**
    * Fixed live static `<h1>` on all 13 pages, `www.splithue.com -> splithue.com` HTTP `301`, `GPTBot`/`BraveBot`/`YandexBot`/`Meta-ExternalAgent` in `robots.txt`, and verified `check-seo-health.mjs` exit `0` + dual IndexNow HTTP `200` + GSC sitemap resubmission.
    * Added 6 workflow-intent spokes: `/powerpoint-colorblind-checker/`, `/google-slides-colorblind-checker/`, `/figma-colorblind-checker/`, `/tailwind-colorblind-palette-checker/`, `/scientific-figure-colorblind-checker/`, `/coblis-alternative/`.
* \[ \] **20-Second Bing Webmaster Tools GSC Import** *(only remaining non-account-gated manual step — currently **0 URLs indexed in Bing**, which blocks Bing, Yahoo, DuckDuckGo, Ecosia, Copilot, AND ChatGPT Search)*:
    * Open https://www.bing.com/webmasters → sign in as `ashen0246@gmail.com` → **Import from Google Search Console** → import `splithue.com` + `sitemap.xml` (all 13 URLs).
* \[ \] **Optional: Request Indexing on SplitHue's 7 remaining unindexed spoke URLs in GSC UI** *(6/13 already indexed including `/pdf-colorblind-checker/`; 13-URL sitemap already resubmitted via API)*:
    * `/colorblind-palette-checker/`, `/powerpoint-colorblind-checker/`, `/google-slides-colorblind-checker/`, `/figma-colorblind-checker/`, `/tailwind-colorblind-palette-checker/`, `/scientific-figure-colorblind-checker/`, `/coblis-alternative/`.
* \[ \] **Seed Initial Backlinks & Launch Distribution for** **`splithue.com`** (\#1 ranking lever for Google + Bing/Yahoo/DDG/ChatGPT — account-gated channels deferred until ready):
    * Reddit launch posts: `r/accessibility`, `r/web_design`, `r/UI_Design`, `r/SideProject`
    * Developer/Maker directories: Show HN (`news.ycombinator.com`), Product Hunt, AlternativeTo, GitHub awesome-a11y lists
    * Short-form video links: SplitHue Reels / TikTok / YouTube Shorts linking to `splithue.com`
* \[ \] **Update** **`StudioObservabilityHub.gs`** in Google Sheets (**Extensions → Apps Script**) with the upgraded template from `ashen0240/skills/scripts/templates/StudioObservabilityHub.gs`.

---

## P2 — Product, Observability & Automated Weekly Bots
- [ ] `[ops]` **Adblock detection** — add lightweight adblock detection to studio web tools (and/or grant Cloudflare `Zone:Analytics:Read` so `web-studio-operations` automatically measures GA4 vs. Cloudflare Edge ad-block delta %).
- [ ] `[ops]` **Enable Weekly Automated Security Bot** *(already staged & paused — Monday 8:00 AM PT)*: Antigravity scheduled task (`paused`) + `.github/workflows/weekly-security-bot.yml`.
- [ ] `[ops]` **Enable Weekly Automated SEO Bot** *(already staged & paused — Monday 9:00 AM PT)*: Antigravity scheduled task (`paused`) + `.github/workflows/weekly-seo-bot.yml`.

---

## P3 — Remaining Studio Portfolio Launches
- [ ] `[cleanpagepdf]` **CleanPage PDF (`cleanpagepdf.com`):** Purchase `.com`, wire GA4 ID + Cloudflare Pages custom domain, run `sync-seo-google.mjs`, redeploy `web-studio-operations`.
- [ ] `[timezonebar]` **TimezoneBar (`timezonebar.com`):** Run Step 08 Staging QA, purchase `.com`, wire GA4 ID + Cloudflare Pages custom domain, run `sync-seo-google.mjs`, redeploy `web-studio-operations`.
- [ ] `[safezonecrop]` **SafeZoneCrop (`safezonecrop.com`):** Purchase `.com`, wire GA4 ID + Cloudflare Pages custom domain, run `sync-seo-google.mjs`, redeploy `web-studio-operations`.
- [ ] `[crispwebtools]` **CrispWebTools (`crispwebtools.com`):** Purchase `.com`, wire GA4 ID + Cloudflare Pages custom domain, run `sync-seo-google.mjs`, redeploy `web-studio-operations`.
