# Skills Monorepo, GitHub Sync & Google Drive Artifact Rules

0. **GitHub Is the Single Source of Truth (Turn-1 & Step-Boundary Pull):**
   - At the start of every session, whenever resuming a paused conversation, **and before starting every new pipeline step** (before reading `steps/step-*.md` or spawning subagents), run:
     ```bash
     ~/repos/skills/scripts/sync-from-github.sh
     ```
   - Always re-read the target step/skill file fresh from disk after pulling—never rely on stale instructions from earlier in a long conversation. `ashen0240/skills` (`origin/main`) is the canonical source for all website & Reels workflows, scripts, rubrics, and `reels-factory`, and `ashen0240/web-apps` (`origin/main`) is the canonical source for all web apps (`apps/<slug>/`).

1. **Always keep remote GitHub up to date (`ashen0240/skills` & `ashen0240/web-apps`):**
   - Whenever you create, edit, rename, or delete any file inside `~/repos/skills` (including via `~/.gemini/config/skills/*` or `~/repos/reels-factory`), run `~/repos/skills/scripts/sync-skills-remote.sh "<concise commit message>"` before concluding your task so local and remote/cloud agents always share the latest skills, rubrics, scripts, and compositions.
   - Skip direct `main` pushes only when explicitly working on a PR branch (e.g., `chore/skills-hygiene-*` per `references/HYGIENE.md`).
   - Whenever you complete code or content changes in any app under `~/repos/web-apps/apps/<slug>/`, run `git pull --rebase origin main` and push to `origin/main` before finishing (and before any Cloudflare Pages deploy, which `pack-pages-deploy.mjs` mechanically enforces).

2. **Always store generated artifacts in Google Drive:**
   - **Website workflow (`studio-pipeline`):** Upload every step PDF, Turn-N Critic/Browser QA bot report, and milestone `00-Executive-Summary.pdf` to `My Drive > work > Products/<ProductName>/` via `node ~/repos/skills/scripts/upload-drive-safe.mjs`.
   - **Reels workflow (`viral-remotion-reels`):** Upload final rendered `.mp4`s to top-level `Reels/` and covers/contact sheets/audit JSONs to `Reels/Storyboards/` via `node ~/repos/skills/scripts/sync-artifacts-drive.mjs reels <localOutDir> <driveReelsFolderId>`.

3. **Zero-wrangle secrets (NEVER commit or print secrets):**
   - Never stage, commit, log, or un-ignore `.env`, `.env.*` (except `.env.example`), API keys, OAuth tokens, or private keys.
   - `sync-skills-remote.sh` blocks `.env` and secret patterns automatically.
   - On a fresh remote cloud agent, run `node ~/repos/skills/scripts/hydrate-remote.mjs` (or `~/repos/skills/install.sh`) to auto-pull `reels-factory/.env` from private owner-only `My Drive > work > _Secrets` and download golden benchmark `.mp4`s without manual copy-pasting.
   - After rotating keys locally, run `node ~/repos/skills/scripts/hydrate-remote.mjs --push-secrets` to update the private Drive vault.

4. **Max-Autonomy & Proof-Before-Handoff Law (Default to Doing It Yourself):**
   - Execute as much of the task autonomously as possible using available CLIs, APIs, connected plugins, and scripts.
   - **Never ask the user to perform a manual step unless you first prove you cannot do it yourself**—state the exact check/command/API constraint or hard external boundary (e.g., billing/domain purchase, interactive 2FA/SSO login, missing OAuth scope, or explicit human creative/go-live gate) that blocks automation, and prepare everything up to that exact boundary.
