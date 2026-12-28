# Skills Monorepo Auto-Sync Rule

1. **Always push skill & ReelFactory updates to remote:**
   - Whenever you create, edit, rename, or delete any file inside `/Users/andy/repos/skills` (including via `~/.gemini/config/skills/*` or `/Users/andy/repos/reels-factory`), run `/Users/andy/repos/skills/scripts/sync-skills-remote.sh "<concise commit message>"` before concluding your task so remote/cloud agents (such as Remo) immediately see the latest skills, rubrics, scripts, and compositions.
   - Skip direct `main` pushes only when explicitly working on a PR branch (e.g., `chore/skills-hygiene-*` per `references/HYGIENE.md`).

2. **Never commit or push secrets:**
   - Never stage, commit, or un-ignore `.env`, `.env.*` (except `.env.example`), API keys, OAuth tokens, or private keys.
   - `sync-skills-remote.sh` enforces automated `.env` and secret-pattern checks before committing; if it blocks a commit, remove the secret before retrying.
