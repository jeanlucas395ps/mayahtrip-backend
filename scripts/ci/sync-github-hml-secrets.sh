#!/usr/bin/env bash
# Sobe secrets do .env local → GitHub Environment `hml` + SSH nos 4 repos.
#
#   gh auth login   # conta jeanlucas395ps
#   ./scripts/ci/sync-github-hml-secrets.sh
set -euo pipefail

BACKEND_DIR="$(cd "$(dirname "$0")/../.." && pwd)"
MONOREPO="$(cd "$BACKEND_DIR/.." && pwd)"
ENV_FILE="${ENV_FILE:-$BACKEND_DIR/.env}"
OWNER="${GITHUB_OWNER:-jeanlucas395ps}"
ENV_NAME="${GITHUB_ENVIRONMENT:-hml}"
SSH_KEY_FILE="${DEPLOY_SSH_KEY_FILE:-$MONOREPO/Keys/github-actions-hml-deploy}"
DEPLOY_USER="${DEPLOY_USER:-deploy}"
DEPLOY_HOST="${DEPLOY_HOST:-72.62.138.110}"
KNOWN_HOSTS_FILE="${DEPLOY_KNOWN_HOSTS_FILE:-$MONOREPO/Keys/known_hosts}"

REPOS=(mayahtrip-backend mayahtrip-panel mayahtrip-web mayahtrip-app)

die() { echo "$*" >&2; exit 1; }
command -v gh >/dev/null || die "gh CLI não encontrado"
[[ -f "$ENV_FILE" ]] || die "Sem $ENV_FILE"

LOGIN="$(gh api user --jq .login)"
echo "gh user=$LOGIN"

for repo in "${REPOS[@]}"; do
  gh api -X PUT "repos/$OWNER/$repo/environments/$ENV_NAME" >/dev/null
  echo "environment $ENV_NAME → $repo"
done

if [[ ! -f "$SSH_KEY_FILE" ]]; then
  mkdir -p "$(dirname "$SSH_KEY_FILE")"
  ssh-keygen -t ed25519 -N "" -f "$SSH_KEY_FILE" -C "github-actions-hml-deploy"
fi
PUB="${SSH_KEY_FILE}.pub"

# KAN-104: deploy diário como utilizador dedicado, nunca root por omissão.
if ssh -o BatchMode=yes -o ConnectTimeout=10 "$DEPLOY_USER@$DEPLOY_HOST" 'true' 2>/dev/null; then
  PUBLINE="$(cat "$PUB")"
  ssh "$DEPLOY_USER@$DEPLOY_HOST" "umask 077; mkdir -p ~/.ssh; touch ~/.ssh/authorized_keys
    grep -qxF '$PUBLINE' ~/.ssh/authorized_keys || echo '$PUBLINE' >> ~/.ssh/authorized_keys
    echo authorized_keys_ok"
else
  echo "AVISO: adicione esta pubkey em $DEPLOY_USER@$DEPLOY_HOST:~/.ssh/authorized_keys:"
  cat "$PUB"
fi

# KAN-104: sem ssh-keyscan (TOFU). Usa known_hosts já verificado pelo operador.
if [[ -f "$KNOWN_HOSTS_FILE" ]]; then
  KNOWN="$(<"$KNOWN_HOSTS_FILE")"
else
  KNOWN="$(ssh-keygen -F "$DEPLOY_HOST" -f "$HOME/.ssh/known_hosts" 2>/dev/null || true)"
fi
[[ -n "$KNOWN" ]] || die "Sem known_hosts para $DEPLOY_HOST — crie $KNOWN_HOSTS_FILE (ssh-keyscan removido pela KAN-104)"

for repo in "${REPOS[@]}"; do
  gh secret set DEPLOY_SSH_PRIVATE_KEY --env "$ENV_NAME" --repo "$OWNER/$repo" < "$SSH_KEY_FILE"
  printf '%s\n' "$KNOWN" | gh secret set DEPLOY_SSH_KNOWN_HOSTS --env "$ENV_NAME" --repo "$OWNER/$repo"
  gh variable set DEPLOY_SSH_HOST --env "$ENV_NAME" --repo "$OWNER/$repo" --body "$DEPLOY_USER@$DEPLOY_HOST" || true
  echo "SSH → $repo/$ENV_NAME"
done

gh variable set DEPLOY_API_BASE --env "$ENV_NAME" --repo "$OWNER/mayahtrip-panel" --body "https://api-v2.mayahtrip.com" || true
gh variable set DEPLOY_API_BASE --env "$ENV_NAME" --repo "$OWNER/mayahtrip-web" --body "https://api-v2.mayahtrip.com" || true
gh variable set DEPLOY_API_BASE --env "$ENV_NAME" --repo "$OWNER/mayahtrip-app" --body "https://api-v2.mayahtrip.com/v1" || true

python3 - "$ENV_FILE" "$OWNER" "$ENV_NAME" <<'PY'
import re, subprocess, sys
from pathlib import Path

env_file, owner, env_name = sys.argv[1:4]
SKIP = {
  "DB_HOST","DB_PORT","DB_USERNAME","DB_PASSWORD","DB_NAME",
  "REDIS_URL","NODE_ENV","KAFKA_BROKERS","CORS_ALLOWED_ORIGINS","PANEL_ORIGIN","PORT",
}

def parse_env(text: str) -> dict[str, str]:
    out = {}
    i = 0
    lines = text.splitlines(True)
    while i < len(lines):
        line = lines[i]
        if not line.strip() or line.lstrip().startswith("#") or "=" not in line:
            i += 1
            continue
        k, _, v = line.partition("=")
        k = k.strip()
        v = v.rstrip("\n")
        if v.startswith('"') and not (len(v) > 1 and v.endswith('"')):
            chunks = [v]
            i += 1
            while i < len(lines):
                chunks.append(lines[i].rstrip("\n"))
                if lines[i].rstrip("\n").endswith('"'):
                    break
                i += 1
            v = "\n".join(chunks)
        if len(v) >= 2 and v[0] == v[-1] and v[0] in "\"'":
            inner = v[1:-1]
            if v[0] == '"':
                inner = inner.replace("\\n", "\n").replace('\\"', '"').replace("\\\\", "\\")
            v = inner
        out[k] = v
        i += 1
    return out

vals = parse_env(Path(env_file).read_text())
for key, val in vals.items():
    if key in SKIP or not re.match(r"^[A-Z][A-Z0-9_]*$", key):
        continue
    if val == "":
        continue
    p = subprocess.run(
        ["gh", "secret", "set", key, "--env", env_name, "--repo", f"{owner}/mayahtrip-backend"],
        input=val.encode(),
        capture_output=True,
    )
    if p.returncode != 0:
        sys.stderr.write(f"FAIL {key}: {p.stderr.decode()}\n")
        continue
    print(f"secret {key} → mayahtrip-backend/{env_name}")
PY

echo
echo "OK. Manual: ./deploy/*.sh | CI: push na main ou gh workflow run deploy-hml.yml"
