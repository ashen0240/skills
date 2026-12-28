# Fleet Delta Patch Mode — Propagate a Critique or Workflow Update Across All Apps

Use this lightweight mode instead of rerunning `studio-pipeline` Steps `00–15` whenever a critique on one website leads to a workflow update, a new gate check, or a bug/polish fix that should be applied across the rest of the `ashen0240/web-apps` fleet.

**Hard Rule — Zero Pipeline Bloat:** Do **NOT** regenerate market research, specs, design systems, step PDFs, `00-Executive-Summary.pdf`, Drive QA folders, or full 4-agent critic rounds. Make **only** the surgical diff required by the target rule or reference commit.

---

## When to Trigger
- The user says *"propagate `<commit>` / this fix / this rule to the other apps"*, *"run fleet-audit and patch failures"*, or *"sync the latest `studio-pipeline` update across all products"*.

---

## 4-Step Execution Procedure

### 1. Sync & Identify the Exact Delta
1. Pull latest from both repos first:
   ```bash
   ~/repos/skills/scripts/sync-from-github.sh
   ```
2. Pin down the **exact scope** of the delta (one of two sources):
   - **Gate-driven drift:** Run `fleet-audit.mjs`:
     ```bash
     node ~/repos/skills/scripts/fleet-audit.mjs [--source-only] [--stage=prod]
     ```
     (Use `--source-only` on a fresh checkout without `dist/` to check all source rules in `<2s`; omit it after `npm run build` to also verify `dist/`.)
   - **Commit/critique-driven delta:** Inspect the reference commit (`git show <sha>`) or the specific workflow rule added to `studio-pipeline` / `impeccable-ui`. If the rule is mechanically checkable, add a concise check to `~/repos/skills/scripts/verify-repo-gates.mjs` first so future apps and `fleet-audit.mjs` catch it automatically.

### 2. Filter to Only Affected Apps
- Skip the source app where the fix was already made and skip any app that already passes the target check.
- List the exact target slugs (e.g., `safezonecrop`, `splithue`, `swifttabs`, `zonescrub`) and the exact 1–3 items each app needs.

### 3. Apply Surgical Patches in Parallel
- For 2+ affected apps, spawn **parallel subagents** (one per app slug in `apps/<slug>/`) with a tight, scoped brief:
  - Edit **only** files inside `apps/<slug>/` needed for the specific delta.
  - Preserve each app's unique visual identity, copy, and architecture (never homogenize apps or introduce cross-app coupling).
  - Run the app's full verification suite:
    ```bash
    npm --prefix apps/<slug> run lint && npm --prefix apps/<slug> run typecheck && npm --prefix apps/<slug> test && npm --prefix apps/<slug> run build
    node ~/repos/skills/scripts/verify-repo-gates.mjs apps/<slug> --stage=prod
    ```
- If only 1 app needs a tiny edit, patch it directly without spawning subagents.

### 4. Re-Audit, Push Once, and Deploy Only Changed Apps
1. Run `node ~/repos/skills/scripts/fleet-audit.mjs --only=<patched-slugs> --stage=prod` and confirm 100% PASS for every patched app.
2. In `ashen0240/web-apps`, commit with a clear message (e.g. `fix(fleet): propagate <rule-or-fix> across <slugs>`), `git pull --rebase origin main`, and push to `origin/main`.
3. If `ashen0240/skills` was also updated (e.g. new rule in `verify-repo-gates.mjs`), run `./scripts/sync-skills-remote.sh "<commit message>"`.
4. Deploy **only the modified apps** to Cloudflare Pages via `pack-pages-deploy.mjs` (if the user requested live deploy; otherwise push to `main` and let CI verify).
