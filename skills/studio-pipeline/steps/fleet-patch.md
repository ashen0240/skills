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
- List the exact target slugs (e.g., `safezonecrop`, `splithue`, `crispwebtools`, `timezonebar`) and the exact 1–3 items each app needs.

### 3. Apply Surgical Patches in Parallel + 2-Tier Fleet QA Gate
- For 2+ affected apps, spawn **parallel subagents** (one per app slug in `apps/<slug>/`) with a tight, scoped brief:
  - Edit **only** files inside `apps/<slug>/` needed for the specific delta.
  - Preserve each app's unique visual identity, copy, and architecture (never homogenize apps or introduce cross-app coupling).
  - **Safety Cap:** If an app needs a large/risky architectural refactor rather than a surgical fix, skip patching that app automatically and flag it in the PR summary instead of forcing regressions.
  - **Run the 2-Tier QA Gate based on files touched:**
    - **Tier 1 (Non-UI patches — telemetry, `/llms.txt`, meta/CSP, configs, scripts):**
      ```bash
      npm --prefix apps/<slug> run lint && npm --prefix apps/<slug> run typecheck && npm --prefix apps/<slug> test && npm --prefix apps/<slug> run build
      node ~/repos/skills/scripts/verify-repo-gates.mjs apps/<slug> --stage=prod
      ```
    - **Tier 2 (Any UI, CSS, DOM, or `__AGENT_TOOLS__` patch):** Everything in Tier 1 **plus** a fast local `vite preview` browser smoke check on each patched app:
      - Desktop (`1440x900`) and mobile (`390x844`) render with **zero console/page errors** and **zero horizontal overflow**.
      - Verify `#agent-live-status` is screen-reader-only (`sr-only`) and `window.__AGENT_TOOLS__` responds cleanly.
      - Visual sanity check on the touched screen/component only (no full 4-agent critic PDFs).
- If only 1 app needs a tiny edit, patch it directly without spawning subagents.

### 4. Mandatory Pre-Deploy QA Agent, Ship Safely & Deploy Only Changed Apps
1. Run `node ~/repos/skills/scripts/fleet-audit.mjs --only=<patched-slugs> --stage=prod` and confirm 100% PASS for every patched app.
2. **Mandatory Pre-Deploy QA Agent (`references/pre-deploy-qa.md`):** Before deploying any changed app(s), spawn a fresh isolated **Pre-Deploy QA Agent** (`invoke_subagent`) in **`full` mode (default)** — auditing Track A (14-point SEO/AEO/security checklist), Track B (local `vite preview` browser/UI/agent-readiness check when UI/routes changed), and Track C (build/tests/diff hygiene) — OR **`light` mode** only when the user explicitly asks to expedite / *"run lighter validation"*. Deployment is **hard-blocked** until `PRE_DEPLOY_QA_VERDICT: PASS` (or `PASS (LIGHT)`).
3. **Scheduled / Automated Weekly Runs (`weekly-fleet-patch`):**
   - Always work on branch `chore/fleet-patch-YYYY-MM-DD` in `ashen0240/web-apps`, open a single Pull Request with the before/after `fleet-audit.mjs` output + Pre-Deploy QA verdict, and **never** push directly to `main` or live `.com` unattended.
4. **Interactive User-Requested Runs (100% Autonomous — zero user commands):**
   - Fan out the multi-app edits into **1 isolated PR per modified app** via `node ~/repos/skills/scripts/fleet-pr.mjs split --topic <short-topic> --title "<concise title>"` (so a competing PR on one app never blocks the rest of the fleet).
   - Run `node ~/repos/skills/scripts/fleet-pr.mjs status` to spot any competing PRs; merge all non-competing green PRs immediately via `gh pr merge <num> -R ashen0240/web-apps --squash --delete-branch`, and rebase/re-verify/merge any competing PRs serially per the `fleet-manager` skill.
   - Watch `.github/workflows/deploy-pages.yml` finish for every merged app (serialized per app by GitHub Actions concurrency locks), then run `node ~/repos/skills/scripts/fleet-deploy-seo.mjs --health-only --only=<patched-slugs>` to verify live health.
5. If `ashen0240/skills` was also updated (e.g. new rule in `verify-repo-gates.mjs`), run `./scripts/sync-skills-remote.sh "<commit message>"`.
