# Skills Monorepo, GitHub Sync & Google Drive Artifact Rules

1. **Always keep remote GitHub up to date (`ashen0240/skills` & product repos):**
   - Whenever you create, edit, rename, or delete any file inside `~/repos/skills` (including via `~/.gemini/config/skills/*` or `~/repos/reels-factory`), run `~/repos/skills/scripts/sync-skills-remote.sh "<concise commit message>"` before concluding your task so local and remote/cloud agents (such as Remo) always share the latest skills, rubrics, scripts, and compositions.
   - Skip direct `main` pushes only when explicitly working on a PR branch (e.g., `chore/skills-hygiene-*` per `references/HYGIENE.md`).
   - Whenever you complete code or content changes in an active product repo under `~/repos/<product>`, commit and push to its GitHub remote (`origin/main`) before finishing so remote agents and deployments never fall behind.

2. **Always store generated artifacts in Google Drive:**
   - **Website workflow (`studio-pipeline`):** Upload every step PDF, Turn-N Critic/Browser QA bot report, and milestone `00-Executive-Summary.pdf` to `My Drive > work > Products/<ProductName>/` via `node ~/repos/skills/scripts/upload-drive-safe.mjs`.
   - **Reels workflow (`viral-remotion-reels`):** Upload final rendered `.mp4`s to top-level `Reels/` and covers/contact sheets/audit JSONs to `Reels/Storyboards/` via `node ~/repos/skills/scripts/sync-artifacts-drive.mjs reels <localOutDir> <driveReelsFolderId>`.

3. **Zero-wrangle secrets (NEVER commit or print secrets):**
   - Never stage, commit, log, or un-ignore `.env`, `.env.*` (except `.env.example`), API keys, OAuth tokens, or private keys.
   - `sync-skills-remote.sh` blocks `.env` and secret patterns automatically.
   - On a fresh remote cloud agent, run `node ~/repos/skills/scripts/hydrate-remote.mjs` (or `~/repos/skills/install.sh`) to auto-pull `reels-factory/.env` from private owner-only `My Drive > work > _Secrets` and download golden benchmark `.mp4`s without manual copy-pasting.
   - After rotating keys locally, run `node ~/repos/skills/scripts/hydrate-remote.mjs --push-secrets` to update the private Drive vault.
