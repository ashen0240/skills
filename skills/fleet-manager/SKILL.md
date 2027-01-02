---
name: fleet-manager
description: Manage parallel competing updates across all studio web apps using GitHub PRs, per-app CI/CD concurrency locks, bulk per-app PR fan-out, and conflict-safe merge queue draining. Use when coordinating multiple open PRs, resolving competing app changes, or rolling out a bulk update across the product fleet.
---

# Studio Fleet & Merge Manager (`ashen0240/web-apps`)

Use this skill whenever you need to:
1. **Inspect or drain the PR queue** across multiple parallel chats/branches touching `ashen0240/web-apps`.
2. **Resolve competing updates** when two or more PRs edit the same `apps/<slug>/` directory.
3. **Roll out a bulk fleet update** across all live products in `STUDIO_PROJECTS.json` without blocking or being blocked by in-flight feature work.

---

## Core Architecture (Why Zero Overwrites)
- **Never push directly to `main`** in `ashen0240/web-apps` (enforced mechanically by `.githooks/pre-push`).
- Every task — single-app feature, bugfix, or bulk patch — lives on its own branch (`feat/<slug>-<task>` or `chore/fleet-<topic>-<slug>`) and opens a **GitHub Pull Request**.
- `.github/workflows/ci.yml` runs path-filtered `typecheck`, `lint`, `test`, and `build` **only for apps touched by the PR**, exposing a single `ci-pass` status check.
- `.github/workflows/deploy-pages.yml` automatically deploys **only the changed app(s)** on merge to `main`, with a **per-app serialization lock** (`concurrency: group: deploy-pages-${{ matrix.app }}, cancel-in-progress: false`) so two deploys to the same Cloudflare Pages project can never race or overwrite each other.

---

## Workflow 1: Inspect & Drain the PR Queue (Merge Manager Mode)

### 1. Inspect every open PR grouped by app
```bash
node ~/repos/skills/scripts/fleet-pr.mjs status
```
This lists every open PR in `ashen0240/web-apps`, grouped by `apps/<slug>/`, highlighting:
- **COMPETING** apps (2+ open PRs touching the same app)
- **CI status** (`PASS` / `PENDING` / `FAIL`)
- **Merge state** (`CLEAN` / `BEHIND` / `DIRTY`)

### 2. Merge non-competing PRs first
For each PR that has **no competing PRs on the same app**, passes `ci-pass`, and has Pre-Deploy QA verified:
```bash
gh pr merge <PR_NUMBER> -R ashen0240/web-apps --squash --delete-branch
```
GitHub Actions (`deploy-pages.yml`) will automatically build and deploy each merged app in parallel (and serialize deploys per app).

### 3. Resolve & merge competing PRs (one at a time per app)
When 2+ PRs touch the same `apps/<slug>/`:
1. Merge the highest-priority (or cleanest) PR first:
   ```bash
   gh pr merge <PR_A> -R ashen0240/web-apps --squash --delete-branch
   ```
2. Check out the competing PR branch locally and rebase onto updated `origin/main`:
   ```bash
   git -C ~/repos/web-apps fetch origin main
   gh pr checkout <PR_B> -R ashen0240/web-apps
   git -C ~/repos/web-apps rebase origin/main
   ```
3. Resolve any line-level conflicts cleanly (preserving **both** intents — never silently drop either PR's changes).
4. Re-verify the merged app locally before pushing:
   ```bash
   npm --prefix ~/repos/web-apps/apps/<slug> run typecheck
   npm --prefix ~/repos/web-apps/apps/<slug> run lint
   npm --prefix ~/repos/web-apps/apps/<slug> test
   npm --prefix ~/repos/web-apps/apps/<slug> run build
   node ~/repos/skills/scripts/verify-repo-gates.mjs ~/repos/web-apps/apps/<slug> --stage=prod
   ```
   *(If the rebase changed UI, layout, rendering, or user-visible behavior, re-run Pre-Deploy QA on the rebased branch before merging.)*
5. Push the rebased branch and merge once `ci-pass` is green:
   ```bash
   git -C ~/repos/web-apps push --force-with-lease
   gh pr checks <PR_B> -R ashen0240/web-apps --watch
   gh pr merge <PR_B> -R ashen0240/web-apps --squash --delete-branch
   ```

---

## Workflow 2: Bulk Fleet Update (1 Isolated PR Per App)

Instead of opening one giant PR that gets blocked if a single app has a competing feature branch, split bulk updates into **one PR per app**:

1. Make your bulk edits across all target `apps/<slug>/` directories (using `STUDIO_PROJECTS.json` to discover all live apps).
2. Preview the per-app PR split:
   ```bash
   node ~/repos/skills/scripts/fleet-pr.mjs split --topic <short-topic> --title "<concise PR title>" --dry-run
   ```
3. Fan out into isolated branches + PRs (uses temporary git worktrees so your working tree is untouched):
   ```bash
   node ~/repos/skills/scripts/fleet-pr.mjs split --topic <short-topic> --title "<concise PR title>"
   ```
4. Non-competing apps pass CI and can be merged & auto-deployed immediately; any competing app stays isolated in its own PR for clean rebase without holding back the rest of the fleet.

---

## Workflow 3: Post-Merge Ops Sync
After draining the PR queue:
- Verify `deploy-pages.yml` succeeded for every merged app:
  ```bash
  gh run list -R ashen0240/web-apps --workflow=deploy-pages.yml --limit 10
  ```
- Update `STUDIO_PROJECTS.json` and `STUDIO_TODO.md` (and sync Google Doc) if any product stage or blocker changed.
