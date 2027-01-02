#!/usr/bin/env bash
# Fast, safe GitHub-first sync for both studio repos (`ashen0240/skills` + `ashen0240/web-apps`).
# Ensures every local Mac agent and remote cloud agent always reads the latest workflows & code from GitHub.
set -euo pipefail

mkdir -p "${HOME}/repos"

sync_repo() {
  local name="$1"
  local url="$2"
  local dir=""

  if [ -d "/home/antigravity/ashen0240/${name}/.git" ]; then
    dir="/home/antigravity/ashen0240/${name}"
    [ -e "${HOME}/repos/${name}" ] || ln -sfn "${dir}" "${HOME}/repos/${name}"
  elif [ -d "${HOME}/repos/${name}/.git" ]; then
    dir="${HOME}/repos/${name}"
  else
    echo "==> Cloning ${name} from ${url} ..."
    git clone "${url}" "${HOME}/repos/${name}"
    dir="${HOME}/repos/${name}"
  fi

  if [ -n "$(git -C "${dir}" status --porcelain)" ]; then
    echo "⚠️  ${name} (${dir}) has local uncommitted changes; fetching origin without rebasing."
    git -C "${dir}" fetch origin main --quiet
  else
    git -C "${dir}" pull --rebase --quiet origin main
  fi

  if [ -d "${dir}/.githooks" ]; then
    git -C "${dir}" config core.hooksPath .githooks
  fi

  local sha
  sha="$(git -C "${dir}" rev-parse --short HEAD)"
  echo "✅ ${name} synced to origin/main @ ${sha} (${dir})"
}

sync_repo "skills" "https://github.com/ashen0240/skills.git"
sync_repo "web-apps" "https://github.com/ashen0240/web-apps.git"
