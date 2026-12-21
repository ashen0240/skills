# Step 4: Project Scaffolding & CI Setup

## Context to Load
- ONLY Step 3's `Tech & Design`.

## Actions
1. Create repo in `~/Desktop/repos/<project-name>` and wire SSH remote `git@github.com:ashen0240/<project-name>.git`.
2. Add `.gitignore`, `.env.example`, strict linter (`eslint --max-warnings 0`), TypeScript strict mode, formatter, and test runner (`vitest`).
3. Add GitHub Actions CI workflow running lint + typecheck + build + tests on every push.
4. Write a crisp "Future You" `README.md` with exact local run, test, and deploy commands.

## Automated Gate (Objective Pass/Fail)
- `npm run lint`, `npm run build`, and `npm test` all exit `0`.
- Zero secrets committed; `.gitignore` and `.env.example` verified.
- GitHub Actions CI passes green on `main`.

## Fresh Critic Subagent Rubric
None required — 100% machine-verified by CI.

## Human Gate (0 sec)
Auto-verified when CI is green.
