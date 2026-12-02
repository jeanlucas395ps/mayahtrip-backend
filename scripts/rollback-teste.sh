#!/usr/bin/env bash
# Rollback atómico da API: aponta current para a release anterior e pm2 reload.
# KAN-133 — Uso: ./scripts/rollback-teste.sh
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
SSH_HOST="${DEPLOY_SSH_HOST:-root@72.62.138.110}"
API_DIR="${DEPLOY_API_DIR:-/var/www/mayahtrip}"
PM2_NAME="${DEPLOY_PM2_NAME:-mayahtrip-api-v2}"
CURRENT_LINK="$API_DIR/current"

ssh_teste() { ssh -o StrictHostKeyChecking=accept-new "$SSH_HOST" "$@"; }
info() { printf '\n==> %s\n' "$*"; }

info "Rollback API em $API_DIR"
ssh_teste env \
  "API_DIR=$API_DIR" \
  "PM2_NAME=$PM2_NAME" \
  "CURRENT_LINK=$CURRENT_LINK" \
  bash -s <<REMOTE
set -euo pipefail
$(cat "$SCRIPT_DIR/lib/api-release.sh")
api_release_rollback "\$API_DIR"
ECO="\$API_DIR/ecosystem.api-v2.config.cjs"
api_release_pm2_reload "\$PM2_NAME" "\$CURRENT_LINK" "\$ECO"
REMOTE

info "Rollback concluído"
