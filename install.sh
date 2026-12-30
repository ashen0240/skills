#!/usr/bin/env bash
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SKILLS_TARGET_DIR="${HOME}/.gemini/config/skills"
PLUGINS_CONFIG_JSON="${HOME}/.gemini/config/plugins.json"
REPOS_DIR="${HOME}/repos"

echo "==> [1/5] Symlinking Antigravity skills & registering plugins in ~/.gemini/config ..."
mkdir -p "${SKILLS_TARGET_DIR}" "${HOME}/.gemini/config"
for skill_dir in "${REPO_ROOT}/skills/"*; do
  if [ -d "${skill_dir}" ]; then
    skill_name="$(basename "${skill_dir}")"
    ln -sfn "${skill_dir}" "${SKILLS_TARGET_DIR}/${skill_name}"
    echo "    Linked skill ${skill_name} -> ${skill_dir}"
  fi
done
python3 - "${PLUGINS_CONFIG_JSON}" "${REPO_ROOT}/plugins" <<'PY'
import json, os, sys
cfg_path, plugins_dir = sys.argv[1], sys.argv[2]
data = {}
if os.path.exists(cfg_path):
    try:
        with open(cfg_path, "r", encoding="utf-8") as f:
            data = json.load(f) or {}
    except Exception:
        data = {}
entries = data.get("entries") if isinstance(data.get("entries"), list) else []
if not any(isinstance(e, dict) and os.path.expanduser(e.get("path", "")) == plugins_dir for e in entries):
    entries.append({"path": plugins_dir})
data["entries"] = entries
with open(cfg_path, "w", encoding="utf-8") as f:
    json.dump(data, f, indent=2)
    f.write("\n")
print(f"    Registered plugins directory {plugins_dir} in {cfg_path}")
PY

echo "==> [2/5] Linking ~/repos/reels-factory -> ${REPO_ROOT}/reels-factory ..."
mkdir -p "${REPOS_DIR}"
if [ ! -e "${REPOS_DIR}/reels-factory" ] || [ -L "${REPOS_DIR}/reels-factory" ]; then
  ln -sfn "${REPO_ROOT}/reels-factory" "${REPOS_DIR}/reels-factory"
  echo "    Linked ${REPOS_DIR}/reels-factory -> ${REPO_ROOT}/reels-factory"
else
  echo "    NOTE: ${REPOS_DIR}/reels-factory already exists as a real directory; leaving intact."
fi

echo "==> [3/5] Installing Remotion & 50-Component Motion-UI dependencies ..."
cd "${REPO_ROOT}/reels-factory"
npm install
chmod +x node_modules/@remotion/compositor-*/ffmpeg node_modules/@remotion/compositor-*/ffprobe node_modules/@remotion/compositor-*/remotion 2>/dev/null || true
node scripts/generate-sfx.mjs
# Ensure headless browser exists on Linux cloud agents where system Chrome may be absent
if ! node -e "import('./../scripts/lib/runtime-bins.mjs').then(m => process.exit(m.findChromeBinary([process.cwd()]) ? 0 : 1))" 2>/dev/null; then
  echo "    No system Chrome/Chromium detected; installing Remotion headless browser..."
  npx remotion browser ensure
fi

echo "==> [4/5] Making portable bin & sync/hydrate scripts executable ..."
chmod +x "${REPO_ROOT}/bin/ffmpeg" "${REPO_ROOT}/bin/ffprobe" \
  "${REPO_ROOT}/scripts/sync-from-github.sh" \
  "${REPO_ROOT}/scripts/sync-skills-remote.sh" \
  "${REPO_ROOT}/scripts/hydrate-remote.mjs" \
  "${REPO_ROOT}/scripts/sync-artifacts-drive.mjs" \
  "${REPO_ROOT}/scripts/doctor-remote.mjs" \
  "${REPO_ROOT}/scripts/upload-drive-safe.mjs"

echo "==> [5/5] Auto-hydrating secrets & golden benchmarks from Google Drive + running doctor ..."
node "${REPO_ROOT}/scripts/hydrate-remote.mjs" || true
node "${REPO_ROOT}/scripts/doctor-remote.mjs"

echo ""
echo "Done! Website + ReelFactory v5.0 workflows are ready on $(uname -s)/$(uname -m)."
