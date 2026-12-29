# Studio Skills & ReelFactory Remote Bootstrap (`ashen0240/skills`)

This repository is the canonical studio hub for both the **Website workflow (`studio-pipeline`, `impeccable-ui`)** and the **Reels workflow (`viral-remotion-reels`, `ig-reels-scout`, `reels-factory`)**.

## 0. Studio Core Principles (ALL Agents, ALL Sessions)
- **Goal-oriented over literal:** Always solve for the underlying goal, not just the literal request—surface root causes, missed blockers, and better paths automatically.
- **Do what's right over being agreeable:** Push back directly with clear reasoning whenever a request, design, or shortcut is suboptimal, risky, or works against the real goal—never rubber-stamp bad ideas just to be polite.
- **Bias for action:** Execute safe, reversible fixes and improvements immediately instead of over-discussing or asking unnecessary permission; pause only for destructive, billing, or explicit creative/business gates.
- **Clear, concise, zero fluff:** Short, direct responses and lean code. No filler or over-engineering.
- **Maximum autonomy, proof before escalation:** Automate everything possible first; never ask the user to act without proving the exact blocker (HTTP status, missing scope, or hard external boundary).
- **Compound workflows & auto-propagate patches:** Whenever you catch a gap or add/upgrade any workflow rule, template, script, or gate in `ashen0240/skills`, bake it in **and automatically patch, verify (`fleet-audit.mjs` / `verify-repo-gates.mjs`), commit, push, and redeploy ALL existing live apps in `ashen0240/web-apps` in the same turn** — never wait to be asked to backfill existing sites.
- **Parallelism & efficiency by default:** Always parallelize independent work across apps, files, and API calls (e.g., `node ~/repos/skills/scripts/fleet-deploy-seo.mjs` for concurrent deploys, GSC/Bing/IndexNow syncs, and live health checks; bounded concurrency `=2` for CPU-heavy builds/perf tests; parallel tool calls for independent reads/edits) instead of slow sequential loops.
- **Verify mechanically, never assume & Pre-Deploy QA Gate:** Fail loudly on broken gates (`verify-repo-gates.mjs`, `check-seo-health.mjs`, `curl`/`dig`, live API checks)—never report `HEALTHY` on silent `0`s. **Before deploying ANY change** to Cloudflare Pages, run an isolated **Pre-Deploy QA Agent** (`skills/studio-pipeline/references/pre-deploy-qa.md`) in **`full` mode by default** (full workflow Browser/UI/Agent + 14-point SEO/AEO/Security rigor) or **`light` mode** only when the user explicitly asks to expedite / *"run lighter validation"*.
- **Verify current external UIs & processes before giving instructions:** Never guess or rely on stale memory for third-party website UIs, menus, button labels, account requirements, or onboarding flows (e.g., Meta for Developers, Instagram, Cloudflare, Google Console, Buffer). Always search and read the latest official docs or live pages first before giving step-by-step instructions, and flag any known UI differences or caveats explicitly.
- **Security by default & radical honesty:** Zero committed secrets, least-privilege keys, strict `public/_headers` CSP, fail-closed auth on private tools, and straight answers on real gaps.
- **Zero third-party outbound links (Hard Rule):** Never link to external sites, SaaS tools, booking services, or affiliate/partner programs that are not owned by the studio (zero `rel="sponsored"` or external partner links anywhere in app UI). Only our own studio domains (`STUDIO_PROJECTS.json`) may be linked in app UI; the sole narrow exception is mandatory legal/license disclosures inside `/privacy/` or `/about/` (e.g., Google Ads policy or CC BY attribution), enforced mechanically by `verify-repo-gates.mjs`.
- **Single source of truth & proactive ops sync:** 1:1 `Brand = Domain = Slug`, delete stale projects/artifacts, and after finishing any work always check `STUDIO_TODO.md` + `STUDIO_PROJECTS.json` (+ Google Doc) and proactively update them so `web-studio-operations.pages.dev` stays accurate in real time.
- **Agent-editable, `$0/mo` lean tooling:** Prefer code-backed, mobile-ready tools agents can edit directly over manual drag-and-drop UIs.
- **High craft, data-driven, reversible:** Ship complete non-slop v1s, measure real GA4/GSC/funnel signals, keep Git clean and every deploy easy to roll back, and keep scheduled automations paused until explicitly enabled.

## 1. Automatic First-Turn GitHub Sync & Remote Cloud Agent Bootstrap
GitHub (`ashen0240/skills` and `ashen0240/web-apps`) is the **only source of truth**. At the start of every session (and whenever resuming a paused session), pull the latest workflows and code from GitHub first:
```bash
./scripts/sync-from-github.sh
```
Then, if `~/.gemini/config/skills/viral-remotion-reels/SKILL.md` or `reels-factory/.env` is missing (fresh machine or Antigravity Remote Agent):
```bash
./install.sh
```
`./install.sh` automatically symlinks all 4 skills, registers `plugins/` (`deadlock-guard`, `skills-auto-sync`), installs dependencies, synthesizes SFX/music beds, ensures headless Chromium, **auto-hydrates `reels-factory/.env` from private owner-only Google Drive `_Secrets`**, downloads the flagship golden benchmark `.mp4` from Google Drive, and runs `node scripts/doctor-remote.mjs`.

## 2. Non-Negotiable Autonomy & Self-Automation Laws (ALL Sessions)
- **Maximum Autonomy & Proof-Before-Escalation:** Do as much of every task autonomously as possible using every available CLI, API, service account, plugin, browser tool, and script. **NEVER** notify or ask the user to perform a manual action until you have **proven** you cannot do it yourself. Every escalation (outside an explicit creative/business approval gate) MUST include a concise **Proof-of-Impossibility Receipt**:
  1. The exact automated paths checked/attempted (CLI, API endpoint, service account, plugin, or script) and the exact blocker (HTTP status/error, missing OAuth scope, or hard external boundary such as payment/domain purchase, CAPTCHA, or interactive 2FA/login).
  2. Confirmation that 100% of prerequisites, prep work, and post-action verification scripts are already staged so the user's action is reduced to the absolute minimum step.
- **Proactive Automation of Manual Steps:** Treat every manual user step as technical debt. Whenever a workflow requires a human action (or you spot a repeated manual step across products), actively investigate whether an API, CLI, service account, webhook, cron trigger, or reusable script in `~/repos/skills/scripts/` can eliminate it:
  - If automatable now with existing credentials/tools -> **build and run the automation**, and commit the script/skill update to `ashen0240/skills`.
  - If automating it permanently requires a one-time user unlock (e.g., an API token, OAuth scope, or service-account grant) -> **proactively propose that exact one-time unlock** (stating what manual work it eliminates forever) instead of silently repeating the manual handoff.

## 3. Non-Negotiable Sync, Secrets & Artifact Rules
- **1:1 Brand = Domain = App Slug Rule:** Whatever `.com` domain a product launches on MUST be the exact canonical brand name used everywhere — app UI, `<title>`/meta tags, Cloudflare Pages project slug, Drive folder, `product-registry.json`, and Reels voiceovers/captions (never split a product across mismatched names like `app-a` + `Brand B` + `brandc.com`). Always verify exact `.com` availability via Verisign RDAP (`404`) before locking a brand name.
- **Product Monorepo (`ashen0240/web-apps`):** All web apps live in `~/repos/web-apps/apps/<slug>/` (see `web-apps/AGENTS.md` for the full product roster and Drive folder IDs). Always `git pull --rebase origin main` before pushing.
- **Cloudflare Pages & Workers Guardrails:** Account ID is `da317bf0f09554a6e1d17b319533608f` (if `GET /client/v4/accounts` returns `[]`, use this ID or resolve via `GET /client/v4/zones`). `pack-pages-deploy.mjs` mechanically blocks deploys unless git is clean, `HEAD === live origin/main` (checked pre-upload and pre-deploy-flip), and `dist/` is newer than all tracked files in the app; if a rebase pulls in another chat's changes to the same app, you MUST rebuild and re-run Pre-Deploy QA on the merged tree before deploying. **Workers Free Tier 50-Subrequest Cap:** Never exceed **45 outbound `fetch`/cache subrequests** in a single Pages Function / Worker invocation—when aggregating across `N` products/entities, fan out per-entity requests in parallel from the client and merge client-side. Never report `status === 0` / timeout / subrequest-limit errors as fake `OUTAGE_HTTP` or missing security headers, and always verify live Worker API endpoints (not just static `vite preview`) after deploying Pages Functions.
- **Always keep GitHub up to date:** After any edit inside this repo, run `./scripts/sync-skills-remote.sh "<concise commit message>"` before finishing (skip direct `main` pushes only on `chore/skills-hygiene-*` PR branches).
- **Always store artifacts in Google Drive:**
  - Website PDFs & QA bot reports -> `My Drive > work > Products/<ProductName>/` via `node ~/repos/skills/scripts/upload-drive-safe.mjs`
  - Final Reels `.mp4`s -> top-level `Reels/` and covers/contact sheets/audit JSONs -> `Reels/Storyboards/` via `node ~/repos/skills/scripts/sync-artifacts-drive.mjs reels <localOutDir> <driveReelsFolderId>`
- **Never commit or print secrets:** `.env` files are gitignored and blocked by `sync-skills-remote.sh`. To update the private Drive secrets vault after rotating keys locally, run `node ~/repos/skills/scripts/hydrate-remote.mjs --push-secrets`.

## 4. Studio Ops & Automation Map (Quick Routing)
- **Live Metrics Dashboard (`Web Studio Operations`):** `ashen0240/web-apps/apps/web-studio-operations` → `https://web-studio-operations.pages.dev` (Grafana-style GA4 + GSC dashboard; edit code + redeploy via Cloudflare Pages).
- **Master To-Do List & Project Tracker (Single Source of Truth):** `ashen0240/skills/STUDIO_TODO.md` + `ashen0240/skills/STUDIO_PROJECTS.json` (which directly power `web-studio-operations.pages.dev`), synced to Google Doc `1uWvhyjsgxbMgkUGlTz83e6bnblqGawWuXfN8Xt_-PrY` (`gdocs mutate sync`). Proactively update **all three** whenever tasks, blockers, or product stages change—never wait to be asked.
- **Zero-Click Google SEO/GA4/Sheets Sync:** `node scripts/sync-seo-google.mjs <appDir>` (auto-hydrates `studio-seo-sa.json` from Drive `_Secrets` ID `1AdP4dsLbOUfCdcbGLsUagkY5b4rqh-9P`), `setup-seo-dns.mjs`, and `check-seo-health.mjs`.
- **Observability Hub Sheet:** `1ZaocHvr3g3ux51GhtqZWrkChti81mdjXqhbXafGq5CA` (`Sites` tab + `StudioObservabilityHub.gs`).
- **Weekly Security & SEO Bots:** Staged & paused in Antigravity triggers + `web-apps/.github/workflows/weekly-{security,seo}-bot.yml` (do not enable until requested).
