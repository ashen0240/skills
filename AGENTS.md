# Studio Skills & ReelFactory Remote Bootstrap (`ashen0240/skills`)

This repository is the canonical studio hub for both the **Website workflow (`studio-pipeline`, `impeccable-ui`)** and the **Reels workflow (`viral-remotion-reels`, `ig-reels-scout`, `reels-factory`)**.

## 1. Automatic First-Turn Remote Cloud Agent Bootstrap
Before starting any Website or Reels task on a fresh machine or Antigravity Remote Agent, check if `~/.gemini/config/skills/viral-remotion-reels/SKILL.md` and `reels-factory/.env` exist. If either is missing (or if this repo was just cloned):
```bash
./install.sh
```
`./install.sh` automatically symlinks all 4 skills, registers `plugins/` (`deadlock-guard`, `skills-auto-sync`), installs dependencies, synthesizes SFX/music beds, ensures headless Chromium, **auto-hydrates `reels-factory/.env` from private owner-only Google Drive `_Secrets`**, downloads the flagship golden benchmark `.mp4` from Google Drive, and runs `node scripts/doctor-remote.mjs`.

## 2. Non-Negotiable Sync, Secrets & Artifact Rules
- **Always keep GitHub up to date:** After any edit inside this repo, run `./scripts/sync-skills-remote.sh "<concise commit message>"` before finishing (skip direct `main` pushes only on `chore/skills-hygiene-*` PR branches).
- **Always store artifacts in Google Drive:**
  - Website PDFs & QA bot reports -> `My Drive > work > Products/<ProductName>/` via `node ~/repos/skills/scripts/upload-drive-safe.mjs`
  - Final Reels `.mp4`s -> top-level `Reels/` and covers/contact sheets/audit JSONs -> `Reels/Storyboards/` via `node ~/repos/skills/scripts/sync-artifacts-drive.mjs reels <localOutDir> <driveReelsFolderId>`
- **Never commit or print secrets:** `.env` files are gitignored and blocked by `sync-skills-remote.sh`. To update the private Drive secrets vault after rotating keys locally, run `node ~/repos/skills/scripts/hydrate-remote.mjs --push-secrets`.
