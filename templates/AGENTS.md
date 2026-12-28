# Studio Product Workspace Rules (Local & Antigravity Remote Agents)

## 1. Automatic Studio Skills & Secrets Bootstrap
If `~/repos/skills` is not yet installed on this machine/remote sandbox (i.e. `~/.gemini/config/skills/studio-pipeline/SKILL.md` or `~/repos/reels-factory/.env` is missing), run this once before starting work:
```bash
mkdir -p ~/repos
[ -d ~/repos/skills ] && git -C ~/repos/skills pull --rebase || git clone https://github.com/ashen0240/skills.git ~/repos/skills
~/repos/skills/install.sh
```
This automatically installs all 4 studio skills (`studio-pipeline`, `impeccable-ui`, `viral-remotion-reels`, `ig-reels-scout`), registers plugins, hydrates `reels-factory/.env` and golden benchmark `.mp4`s from private Google Drive `_Secrets`, and verifies readiness.

## 2. Always Keep GitHub & Google Drive Up to Date
- **GitHub:** Commit and push completed changes in this repo to `origin/main` before finishing so local and remote agents never drift. Never commit `.env` files, API keys, or secrets.
- **Google Drive Artifacts:** Store all step PDFs, Turn-N Critic/Browser QA bot reports, and milestone `00-Executive-Summary.pdf` in `My Drive > work > Products/<ProductName>/` via `node ~/repos/skills/scripts/upload-drive-safe.mjs`, and upload rendered Reels `.mp4`s + `Storyboards/` via `node ~/repos/skills/scripts/sync-artifacts-drive.mjs reels <localOutDir> <driveReelsFolderId>`.
