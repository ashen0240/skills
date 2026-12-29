# Studio Skills & ReelFactory Remote Bootstrap (`ashen0240/skills`)

This repository is the canonical studio hub for both the **Website workflow (`studio-pipeline`, `impeccable-ui`)** and the **Reels workflow (`viral-remotion-reels`, `ig-reels-scout`, `reels-factory`)**.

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
- **1:1 Brand = Domain = App Slug Rule:** Whatever `.com` domain a product launches on MUST be the exact canonical brand name used everywhere — app UI, `<title>`/meta tags, Cloudflare Pages project slug, Drive folder, `product-registry.json`, and Reels voiceovers/captions (never split a product across mismatched names like `cleanpdf` + `CleanPage PDF` + `scrubpagepdf.com`). Always verify exact `.com` availability via Verisign RDAP (`404`) before locking a brand name.
- **Product Monorepo (`ashen0240/web-apps`):** All web apps live in `~/repos/web-apps/apps/<slug>/` (see `web-apps/AGENTS.md` for the full product roster and Drive folder IDs). Always `git pull --rebase origin main` before pushing.
- **Cloudflare Pages:** Account ID is `da317bf0f09554a6e1d17b319533608f` (if `GET /client/v4/accounts` returns `[]`, use this ID or resolve via `GET /client/v4/zones`). `pack-pages-deploy.mjs` blocks deploys unless git is clean and pushed to `origin/main`.
- **Always keep GitHub up to date:** After any edit inside this repo, run `./scripts/sync-skills-remote.sh "<concise commit message>"` before finishing (skip direct `main` pushes only on `chore/skills-hygiene-*` PR branches).
- **Always store artifacts in Google Drive:**
  - Website PDFs & QA bot reports -> `My Drive > work > Products/<ProductName>/` via `node ~/repos/skills/scripts/upload-drive-safe.mjs`
  - Final Reels `.mp4`s -> top-level `Reels/` and covers/contact sheets/audit JSONs -> `Reels/Storyboards/` via `node ~/repos/skills/scripts/sync-artifacts-drive.mjs reels <localOutDir> <driveReelsFolderId>`
- **Never commit or print secrets:** `.env` files are gitignored and blocked by `sync-skills-remote.sh`. To update the private Drive secrets vault after rotating keys locally, run `node ~/repos/skills/scripts/hydrate-remote.mjs --push-secrets`.
