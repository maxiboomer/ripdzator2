#!/usr/bin/env bash
# deploy.sh — Deploy RIPD app to Oracle Cloud server
# Usage: ./deploy/deploy.sh <server_ip_or_domain>
# Example: ./deploy/deploy.sh 150.230.10.20

set -euo pipefail

SERVER="${1:-}"

if [[ -z "$SERVER" ]]; then
  echo "Usage: ./deploy/deploy.sh <server_ip_or_domain>"
  exit 1
fi

REMOTE_USER="ripd"
REMOTE_APP_DIR="/home/ripd/app"

# Resolve script location so this script works from any working directory
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"

echo "==> [1/4] Building frontend..."
cd "$REPO_ROOT/ripd"
npm run build
echo "    Frontend built to ripd/dist/"

echo "==> [2/4] Syncing frontend dist to server..."
rsync -avz --delete \
  "$REPO_ROOT/ripd/dist/" \
  "${REMOTE_USER}@${SERVER}:${REMOTE_APP_DIR}/ripd/dist/"

echo "==> [3/4] Syncing server code to server..."
rsync -avz --delete \
  --exclude node_modules \
  --exclude .env \
  "$REPO_ROOT/server/" \
  "${REMOTE_USER}@${SERVER}:${REMOTE_APP_DIR}/server/"

# Also upload the PM2 ecosystem config
rsync -avz \
  "$SCRIPT_DIR/ecosystem.config.js" \
  "${REMOTE_USER}@${SERVER}:${REMOTE_APP_DIR}/server/ecosystem.config.js"

echo "==> [4/4] Installing dependencies and restarting API on server..."
ssh "${REMOTE_USER}@${SERVER}" bash <<'REMOTE_SCRIPT'
  set -e
  cd /home/ripd/app/server
  npm install --omit=dev
  pm2 restart ripd-api || pm2 start ecosystem.config.js
  pm2 save
REMOTE_SCRIPT

echo ""
echo "========================================================"
echo "  Deploy complete!"
echo "  App is live at: http://${SERVER}"
echo "========================================================"
