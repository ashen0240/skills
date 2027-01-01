#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_DIR="$(cd "${SCRIPT_DIR}/.." && pwd)"
LOCK_DIR="/tmp/skills-auto-sync.lock"
LOG_DIR="${HOME}/.gemini/antigravity/logs"
LOG_FILE="${LOG_DIR}/skills-auto-sync.log"
COMMIT_MSG="${1:-}"

mkdir -p "${LOG_DIR}"

log() {
  printf '[%s] %s\n' "$(date -u '+%Y-%m-%dT%H:%M:%SZ')" "$*" >> "${LOG_FILE}"
}

# Atomic lock so concurrent agent + launchd runs never collide
if ! mkdir "${LOCK_DIR}" 2>/dev/null; then
  # Clear stale lock older than 10 minutes
  if [ -n "$(find "${LOCK_DIR}" -maxdepth 0 -mmin +10 2>/dev/null)" ]; then
    rmdir "${LOCK_DIR}" 2>/dev/null || true
    mkdir "${LOCK_DIR}" 2>/dev/null || exit 0
  else
    exit 0
  fi
fi
trap 'rmdir "${LOCK_DIR}" 2>/dev/null || true' EXIT

cd "${REPO_DIR}"

# Only auto-sync when on main (do not interfere with PR branches like chore/skills-hygiene-*)
BRANCH="$(git rev-parse --abbrev-ref HEAD)"
if [ "${BRANCH}" != "main" ]; then
  log "SKIP: on branch '${BRANCH}', not main"
  exit 0
fi

# Check if there are working-tree changes or unpushed commits
DIRTY="$(git status --porcelain)"
AHEAD="$(git rev-list --count origin/main..HEAD 2>/dev/null || echo 0)"
if [ -z "${DIRTY}" ] && [ "${AHEAD}" = "0" ]; then
  exit 0
fi

if [ -n "${DIRTY}" ]; then
  git add -A

  # Secret guard 1: never allow .env files (other than .env.example) to be staged
  STAGED_ENV="$(git diff --cached --name-only | grep -E '(^|/)\.env($|\.)' | grep -vE '\.env\.example$' || true)"
  if [ -n "${STAGED_ENV}" ]; then
    git reset -q
    log "BLOCKED: refused to commit secret env file(s): ${STAGED_ENV}"
    echo "ERROR: Refused to commit .env file(s): ${STAGED_ENV}" >&2
    exit 1
  fi

  # Secret guard 2: scan added lines for real API keys / tokens / private keys
  SECRET_HITS="$(git diff --cached -U0 | grep -E '^\+[^+]' | grep -E '(sk_[A-Za-z0-9]{24,}|ghp_[A-Za-z0-9]{24,}|github_pat_[A-Za-z0-9_]{20,}|AIza[0-9A-Za-z_-]{32,}|xox[baprs]-[0-9A-Za-z-]{10,}|-----BEGIN (RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----)' || true)"
  if [ -n "${SECRET_HITS}" ]; then
    git reset -q
    log "BLOCKED: potential secret detected in staged diff"
    echo "ERROR: Potential secret detected in staged diff; aborted auto-sync." >&2
    exit 1
  fi

  if [ -z "${COMMIT_MSG}" ]; then
    AREAS="$(git diff --cached --name-only | awk -F/ '{print $1}' | sort -u | paste -sd ',' -)"
    COMMIT_MSG="chore(skills-sync): auto-sync updates (${AREAS})"
  fi

  GIT_AUTHOR_NAME="Antigravity" GIT_AUTHOR_EMAIL="noreply@github.com" \
    GIT_COMMITTER_NAME="Antigravity" GIT_COMMITTER_EMAIL="noreply@github.com" \
    git commit -m "${COMMIT_MSG}" >> "${LOG_FILE}" 2>&1
  log "COMMITTED: ${COMMIT_MSG}"
fi

# Pull-rebase and push to origin/main
git pull --rebase --autostash origin main >> "${LOG_FILE}" 2>&1
git push origin main >> "${LOG_FILE}" 2>&1
log "PUSHED: $(git rev-parse --short HEAD) -> origin/main"
