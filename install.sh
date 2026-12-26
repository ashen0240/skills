#!/usr/bin/env bash
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SKILLS_TARGET_DIR="${HOME}/.gemini/config/skills"
REPOS_DIR="${HOME}/repos"

echo "==> [1/4] Symlinking Antigravity skills into ${SKILLS_TARGET_DIR} ..."
mkdir -p "${SKILLS_TARGET_DIR}"
for skill_dir in "${REPO_ROOT}/skills/"*; do
  if [ -d "${skill_dir}" ]; then
    skill_name="$(basename "${skill_dir}")"
    ln -sfn "${skill_dir}" "${SKILLS_TARGET_DIR}/${skill_name}"
    echo "    Linked ${skill_name} -> ${skill_dir}"
  fi
done

echo "==> [2/4] Linking ~/repos/reels-factory -> ${REPO_ROOT}/reels-factory ..."
mkdir -p "${REPOS_DIR}"
if [ ! -e "${REPOS_DIR}/reels-factory" ] || [ -L "${REPOS_DIR}/reels-factory" ]; then
  ln -sfn "${REPO_ROOT}/reels-factory" "${REPOS_DIR}/reels-factory"
  echo "    Linked ${REPOS_DIR}/reels-factory -> ${REPO_ROOT}/reels-factory"
else
  echo "    NOTE: ${REPOS_DIR}/reels-factory already exists as a real directory; leaving intact."
fi

echo "==> [3/4] Installing Remotion & Motion-UI Component dependencies ..."
cd "${REPO_ROOT}/reels-factory"
if [ ! -f ".env" ] && [ -f ".env.example" ]; then
  cp .env.example .env
  echo "    Created reels-factory/.env from .env.example (add ELEVENLABS_API_KEY to synthesize new VO)."
fi
npm install
node scripts/generate-sfx.mjs
npx tsc --noEmit

echo "==> [4/4] Making portable bin/ffmpeg, bin/ffprobe & zero-quota Neural TTS fallback ready ..."
chmod +x "${REPO_ROOT}/bin/ffmpeg" "${REPO_ROOT}/bin/ffprobe"
if command -v python3 >/dev/null 2>&1; then
  python3 -m venv "${REPO_ROOT}/.venv"
  "${REPO_ROOT}/.venv/bin/pip" install -q edge-tts
fi

echo ""
echo "Done! All 4 skills + the 43-component ReelFactory v2.1 engine are ready on this machine."
echo "Only remaining secret on a brand-new laptop: set ELEVENLABS_API_KEY in ${REPO_ROOT}/reels-factory/.env"
