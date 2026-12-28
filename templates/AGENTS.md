# Studio Product Monorepo Rules (Local & Antigravity Remote Agents)

All studio web products live inside the single private monorepo **`ashen0240/web-apps`** (`~/repos/web-apps/apps/<slug>/`), with each app deploying independently to its own Cloudflare Pages project (`<slug>.pages.dev`) and standalone `.com` domain.

## 1. Automatic Studio Skills & Secrets Bootstrap
If `~/repos/skills` is not yet installed on this machine/remote sandbox (i.e. `~/.gemini/config/skills/studio-pipeline/SKILL.md` or `~/repos/reels-factory/.env` is missing), run this once before starting work:
```bash
mkdir -p ~/repos
[ -d ~/repos/skills ] && git -C ~/repos/skills pull --rebase || git clone https://github.com/ashen0240/skills.git ~/repos/skills
~/repos/skills/install.sh
```
This automatically installs all 4 studio skills (`studio-pipeline`, `impeccable-ui`, `viral-remotion-reels`, `ig-reels-scout`), registers plugins, hydrates `reels-factory/.env` and golden benchmark `.mp4`s from private Google Drive `_Secrets`, and verifies readiness.

## 2. Always Keep GitHub & Google Drive Up to Date
- **GitHub (`ashen0240/web-apps`):** Always run `git pull --rebase origin main` before pushing completed changes in `apps/<slug>/` to `origin/main` so parallel agents working on different apps never conflict. Never commit `.env` files, API keys, or secrets.
- **Google Drive Artifacts:** Store all step PDFs, Turn-N Critic/Browser QA bot reports, and milestone `00-Executive-Summary.pdf` in `My Drive > work > Products/<ProductName>/` via `node ~/repos/skills/scripts/upload-drive-safe.mjs`, and upload rendered Reels `.mp4`s + `Storyboards/` via `node ~/repos/skills/scripts/sync-artifacts-drive.mjs reels <localOutDir> <driveReelsFolderId>`.
