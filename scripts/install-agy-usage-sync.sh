#!/usr/bin/env bash
set -euo pipefail

# One-command installer for live Antigravity Quota sync -> https://web-studio-operations.pages.dev
# Schedules `push-agy-usage.mjs` every 5 minutes (macOS launchd or Linux crontab).

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PUSH_SCRIPT="$SCRIPT_DIR/push-agy-usage.mjs"
TOKEN_DIR="$HOME/.config/studio-ops"
TOKEN_FILE="$TOKEN_DIR/agy-usage-token"
DRIVE_FILE_ID="1qVDF-dnm6yM4pcY4g4EwQ8aApWx9wuJk"

mkdir -p "$TOKEN_DIR"
chmod 700 "$TOKEN_DIR"

if [ ! -s "$TOKEN_FILE" ]; then
  if command -v gdrive >/dev/null 2>&1; then
    echo "[install-agy-usage-sync] Hydrating AGY_USAGE_TOKEN from private Drive _Secrets..."
    gdrive readonly download "$DRIVE_FILE_ID" --out "$TOKEN_FILE" >/dev/null 2>&1 || true
  fi
fi

if [ ! -s "$TOKEN_FILE" ]; then
  echo "[install-agy-usage-sync] Could not auto-download token via gdrive."
  echo "Download agy-usage-token.txt from Google Drive (_Secrets) or paste AGY_USAGE_TOKEN:"
  read -r -s -p "AGY_USAGE_TOKEN: " INPUT_TOKEN
  echo ""
  if [ -z "$INPUT_TOKEN" ]; then
    echo "Aborted: empty token."
    exit 1
  fi
  printf '%s\n' "$INPUT_TOKEN" > "$TOKEN_FILE"
fi
chmod 600 "$TOKEN_FILE"

NODE_BIN="$(command -v node)"
if [ -z "$NODE_BIN" ]; then
  echo "Error: node not found in PATH."
  exit 1
fi

echo "[install-agy-usage-sync] Running initial test sync..."
"$NODE_BIN" "$PUSH_SCRIPT"

if [ "$(uname -s)" = "Darwin" ]; then
  PLIST_DIR="$HOME/Library/LaunchAgents"
  PLIST_PATH="$PLIST_DIR/com.studio.agy-usage-sync.plist"
  mkdir -p "$PLIST_DIR"
  cat > "$PLIST_PATH" <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key>
  <string>com.studio.agy-usage-sync</string>
  <key>ProgramArguments</key>
  <array>
    <string>${NODE_BIN}</string>
    <string>${PUSH_SCRIPT}</string>
  </array>
  <key>EnvironmentVariables</key>
  <dict>
    <key>PATH</key>
    <string>/opt/homebrew/bin:/usr/local/bin:${HOME}/.local/bin:/usr/bin:/bin</string>
  </dict>
  <key>StartInterval</key>
  <integer>300</integer>
  <key>RunAtLoad</key>
  <true/>
  <key>StandardOutPath</key>
  <string>/tmp/studio-agy-usage-sync.log</string>
  <key>StandardErrorPath</key>
  <string>/tmp/studio-agy-usage-sync.log</string>
</dict>
</plist>
EOF
  launchctl unload "$PLIST_PATH" >/dev/null 2>&1 || true
  launchctl load -w "$PLIST_PATH"
  echo "[install-agy-usage-sync] Installed macOS LaunchAgent (every 5 min) -> $PLIST_PATH"
else
  CRON_LINE="*/5 * * * * PATH=/usr/local/bin:\$HOME/.local/bin:/usr/bin:/bin ${NODE_BIN} ${PUSH_SCRIPT} >> /tmp/studio-agy-usage-sync.log 2>&1"
  (crontab -l 2>/dev/null | grep -v "push-agy-usage.mjs"; echo "$CRON_LINE") | crontab -
  echo "[install-agy-usage-sync] Installed Linux crontab entry (every 5 min)."
fi

echo "Done! Live Antigravity quota bars are now streaming to https://web-studio-operations.pages.dev"
