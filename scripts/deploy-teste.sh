#!/usr/bin/env bash
# Deploy atómico deste repo (mayahtrip-backend) em https://api-v2.mayahtrip.com
#
# KAN-133: releases versionadas + symlink current (troca atómica), pm2 reload
# graceful (startOrReload), reload condicional do Apache (1×) e preflight.
#
# Uso, a partir da raiz do repo:
#   ./scripts/deploy-teste.sh
set -euo pipefail

BACKEND_DIR="$(cd "$(dirname "$0")/.." && pwd)"
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
# KAN-104: deploy diário como utilizador dedicado; root só em bootstrap explícito.
SSH_HOST="${DEPLOY_SSH_HOST:-deploy@72.62.138.110}"
BOOTSTRAP_HOST="${DEPLOY_BOOTSTRAP_HOST:-}"
SSH_OPTS=(-o StrictHostKeyChecking=yes)
# Raiz HML existente: releases/<id> + current + .env partilhado.
# O layout plano antigo em $API_DIR (src/dist/node_modules) NÃO é apagado.
API_DIR="${DEPLOY_API_DIR:-/var/www/mayahtrip}"
PM2_NAME="${DEPLOY_PM2_NAME:-mayahtrip-api-v2}"
API_DOMAIN="${DEPLOY_API_DOMAIN:-api-v2.mayahtrip.com}"
API_PORT="${DEPLOY_API_PORT:-3000}"
HEALTH_PATH="${DEPLOY_HEALTH_PATH:-/v1/trips}"
KEEP_RELEASES="${DEPLOY_KEEP_RELEASES:-5}"
VHOST_HTTP="/etc/apache2/sites-available/${API_DOMAIN}.conf"
VHOST_SSL="/etc/apache2/sites-available/${API_DOMAIN}-le-ssl.conf"
CURRENT_LINK="$API_DIR/current"

ssh_teste() { ssh "${SSH_OPTS[@]}" "$SSH_HOST" "$@"; }
scp_teste() { scp "${SSH_OPTS[@]}" "$@"; }
rsync_teste() { rsync -e "ssh -o StrictHostKeyChecking=yes" "$@"; }
info() { printf '\n==> %s\n' "$*"; }
die() { printf 'ERRO: %s\n' "$*" >&2; exit 1; }

BRANCH="$(cd "$BACKEND_DIR" && git rev-parse --abbrev-ref HEAD 2>/dev/null || echo local)"
RELEASE_ID="$(date -u +%Y%m%d%H%M%S)-$(git -C "$BACKEND_DIR" rev-parse --short HEAD 2>/dev/null || openssl rand -hex 4)"
RELEASE_DIR="$API_DIR/releases/$RELEASE_ID"

# ---------------------------------------------------------------------------
# Preflight remoto: aborta ANTES de qualquer mudança se faltar ferramenta,
# permissão de escrita ou sudo para o Apache.
# ---------------------------------------------------------------------------
info "0/7 Preflight na VPS ($SSH_HOST)"
ssh_teste env \
  "API_DIR=$API_DIR" \
  bash -s <<'PREFLIGHT'
set -euo pipefail
falhas=()

precisa_cmd() {
  local c="$1"
  if ! command -v "$c" >/dev/null 2>&1; then
    falhas+=("comando em falta: $c")
  fi
}

precisa_cmd rsync
precisa_cmd ln
precisa_cmd mv
precisa_cmd cmp
precisa_cmd mkdir
precisa_cmd date
precisa_cmd systemctl
# node/npm/pm2: o bootstrap (passo seguinte) instala se faltarem

if [[ -e "$API_DIR" ]]; then
  [[ -w "$API_DIR" ]] || falhas+=("sem permissão de escrita em $API_DIR")
else
  pai="$(dirname "$API_DIR")"
  if [[ ! -d "$pai" ]]; then
    falhas+=("pasta pai inexistente: $pai")
  elif [[ ! -w "$pai" ]]; then
    falhas+=("sem permissão de escrita em $pai")
  fi
fi

# KAN-104: sudo por allowlist; `sudo -n true` não é permitido de propósito.
if ! sudo -n apache2ctl -M >/dev/null 2>&1; then
  falhas+=("sudo apache2ctl indisponível (allowlist KAN-104)")
fi

if (( ${#falhas[@]} > 0 )); then
  printf 'Preflight falhou — nenhuma alteração feita:\n' >&2
  for f in "${falhas[@]}"; do printf '  - %s\n' "$f" >&2; done
  exit 1
fi

mkdir -p "$API_DIR/releases"
printf 'Preflight OK (API_DIR=%s)\n' "$API_DIR"
PREFLIGHT

# KAN-104: bootstrap (apt/DB/Kafka/Apache) é uma ação root pontual.
# O deploy diário NUNCA instala pacotes nem altera serviços base.
if [[ "${DEPLOY_BOOTSTRAP:-0}" == "1" ]]; then
  [[ -n "$BOOTSTRAP_HOST" ]] || { echo "ERRO: DEPLOY_BOOTSTRAP=1 exige DEPLOY_BOOTSTRAP_HOST (ex.: root@host)." >&2; exit 1; }
  info "1/7 Bootstrap do servidor como root ($BOOTSTRAP_HOST)"
  ssh "${SSH_OPTS[@]}" "$BOOTSTRAP_HOST" 'bash -s' <<'BOOT'
set -euo pipefail
export DEBIAN_FRONTEND=noninteractive

NODE_MAJOR="$(node -v 2>/dev/null | sed -n 's/^v\([0-9]*\).*/\1/p' || true)"
if [[ "${NODE_MAJOR:-0}" -lt 26 ]]; then
  echo "Instalando Node.js 26..."
  curl -fsSL https://deb.nodesource.com/setup_26.x | bash -
  apt-get install -y nodejs
fi
node -v
npm -v
command -v pm2 >/dev/null || npm install -g pm2

if ! command -v psql >/dev/null; then
  echo "Instalando PostgreSQL..."
  apt-get update -y
  apt-get install -y postgresql postgresql-contrib
fi
systemctl enable --now postgresql

sudo -u postgres psql -v ON_ERROR_STOP=1 <<'SQL'
DO $$
BEGIN
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'mayahtrip') THEN
    CREATE ROLE mayahtrip LOGIN PASSWORD 'mayahtrip';
  END IF;
END
$$;
SQL

if ! sudo -u postgres psql -tAc "SELECT 1 FROM pg_database WHERE datname='mayahtrip'" | grep -q 1; then
  sudo -u postgres createdb -O mayahtrip mayahtrip
fi
sudo -u postgres psql -c "ALTER ROLE mayahtrip WITH PASSWORD 'mayahtrip';" >/dev/null
sudo -u postgres psql -c "GRANT ALL PRIVILEGES ON DATABASE mayahtrip TO mayahtrip;" >/dev/null
sudo -u postgres psql -d mayahtrip -c "GRANT ALL ON SCHEMA public TO mayahtrip;" >/dev/null || true
sudo -u postgres psql -d mayahtrip -c "ALTER SCHEMA public OWNER TO mayahtrip;" >/dev/null || true

systemctl enable --now redis-server

# Kafka (KRaft) em Docker — necessário para outbox/consumer de notificação
if ! command -v docker >/dev/null; then
  echo "Docker não encontrado; Kafka não será instalado." >&2
else
  if ! docker ps -a --format '{{.Names}}' | grep -qx mayahtrip-kafka; then
    echo "Subindo Kafka (apache/kafka:3.9.0)..."
    docker run -d --name mayahtrip-kafka --restart unless-stopped \
      -p 127.0.0.1:9092:9092 \
      -e KAFKA_NODE_ID=1 \
      -e KAFKA_PROCESS_ROLES=broker,controller \
      -e KAFKA_LISTENERS=PLAINTEXT://:9092,CONTROLLER://:29093 \
      -e KAFKA_ADVERTISED_LISTENERS=PLAINTEXT://127.0.0.1:9092 \
      -e KAFKA_CONTROLLER_LISTENER_NAMES=CONTROLLER \
      -e KAFKA_LISTENER_SECURITY_PROTOCOL_MAP=CONTROLLER:PLAINTEXT,PLAINTEXT:PLAINTEXT \
      -e KAFKA_CONTROLLER_QUORUM_VOTERS=1@127.0.0.1:29093 \
      -e KAFKA_OFFSETS_TOPIC_REPLICATION_FACTOR=1 \
      -e KAFKA_TRANSACTION_STATE_LOG_REPLICATION_FACTOR=1 \
      -e KAFKA_TRANSACTION_STATE_LOG_MIN_ISR=1 \
      -e KAFKA_GROUP_INITIAL_REBALANCE_DELAY_MS=0 \
      -e CLUSTER_ID=4L6g3nShT-eMCtK--X86sw \
      -e KAFKA_HEAP_OPTS='-Xms256m -Xmx512m' \
      apache/kafka:3.9.0
  else
    docker start mayahtrip-kafka >/dev/null || true
  fi
  for i in $(seq 1 30); do
    if docker exec mayahtrip-kafka /opt/kafka/bin/kafka-broker-api-versions.sh --bootstrap-server 127.0.0.1:9092 >/dev/null 2>&1; then
      break
    fi
    sleep 2
  done
  docker exec mayahtrip-kafka /opt/kafka/bin/kafka-topics.sh \
    --bootstrap-server 127.0.0.1:9092 \
    --create --if-not-exists \
    --topic notification.trip_invite \
    --partitions 1 --replication-factor 1 >/dev/null || true
  echo "Kafka OK em 127.0.0.1:9092"
fi

a2enmod proxy proxy_http headers rewrite >/dev/null

# KAN-104: o PM2 passa a arrancar no boot como deploy (pm2-root fica desativado).
if id deploy >/dev/null 2>&1; then
  pm2 startup systemd -u deploy --hp /home/deploy >/dev/null 2>&1 || true
  systemctl enable pm2-deploy >/dev/null 2>&1 || true
fi

echo "Bootstrap OK (vhosts aplicados mais tarde, só se mudarem)"
BOOT
else
  info "1/7 Bootstrap ignorado (use DEPLOY_BOOTSTRAP=1 para ações root pontuais)"
fi

info "2/7 Publicando release atómica $RELEASE_DIR"
# NUNCA rsync --delete no diretório vivo / current. Copia para pasta nova.
ssh_teste "mkdir -p $(printf %q "$RELEASE_DIR")"
rsync_teste -az \
  --exclude '.git' \
  --exclude 'node_modules' \
  --exclude 'dist' \
  --exclude '.env' \
  --exclude 'coverage' \
  --exclude 'tsconfig.tsbuildinfo' \
  --exclude 'releases' \
  --exclude 'current' \
  "$BACKEND_DIR/" "$SSH_HOST:$RELEASE_DIR/"

info "3/7 Garantindo .env partilhado em $API_DIR/.env"
# CI: DEPLOY_ENV_FILE=.env gerado do GitHub Environment → sobe e aplica overlays HML.
# Manual: se não existir .env no servidor, copia local/.env.example; depois overlays.
# .env fica FORA das releases e é symlinkado para cada release.
TMP_ENV="$(mktemp)"
# Redis: a URL (com senha) vem SÓ do ambiente — DEPLOY_REDIS_URL (secret no CI).
# Sem ela, o REDIS_URL que já existe no .env do servidor é mantido (nunca hardcoded aqui).
REDIS_URL_OVERRIDE="${DEPLOY_REDIS_URL:-}"
REDIS_URL_B64=""
if [[ -n "$REDIS_URL_OVERRIDE" ]]; then
  REDIS_URL_B64="$(printf '%s' "$REDIS_URL_OVERRIDE" | base64 | tr -d '\n')"
else
  info "DEPLOY_REDIS_URL não definido: mantendo REDIS_URL do .env do servidor"
fi
if [[ -n "${DEPLOY_ENV_FILE:-}" ]]; then
  if [[ ! -f "$DEPLOY_ENV_FILE" ]]; then
    echo "DEPLOY_ENV_FILE=$DEPLOY_ENV_FILE não encontrado" >&2
    exit 1
  fi
  cp "$DEPLOY_ENV_FILE" "$TMP_ENV"
  UPLOAD_ENV=1
elif ! ssh_teste "test -f $API_DIR/.env"; then
  if [[ -f "$BACKEND_DIR/.env" ]]; then
    cp "$BACKEND_DIR/.env" "$TMP_ENV"
  else
    cp "$BACKEND_DIR/.env.example" "$TMP_ENV"
  fi
  UPLOAD_ENV=1
else
  UPLOAD_ENV=0
fi

if [[ "$UPLOAD_ENV" == "1" ]]; then
  DEPLOY_REDIS_URL="$REDIS_URL_OVERRIDE" python3 - "$TMP_ENV" <<'PY'
import os, re, sys
path = sys.argv[1]
text = open(path).read()
repl = {
  "NODE_ENV": "production",
  "PORT": "3000",
  "DB_HOST": "127.0.0.1",
  "DB_PORT": "5432",
  "DB_USERNAME": "mayahtrip",
  "DB_PASSWORD": "mayahtrip",
  "DB_NAME": "mayahtrip",
  "PANEL_ORIGIN": "https://web.mayahtrip.com,https://admin-painel.mayahtrip.com,https://painel.mayahtrip.com",
  "CORS_ALLOWED_ORIGINS": "https://web.mayahtrip.com,https://admin-painel.mayahtrip.com,https://painel.mayahtrip.com",
  "KAFKA_BROKERS": "127.0.0.1:9092",
  "KAFKA_CLIENT_ID": "mayahtrip-api",
  "KAFKA_GROUP_ID": "mayahtrip-notification",
  "KAFKA_TOPIC_TRIP_INVITE": "notification.trip_invite",
}
redis_url = os.environ.get("DEPLOY_REDIS_URL", "")
if redis_url:
    repl["REDIS_URL"] = redis_url
for k, v in repl.items():
    if re.search(rf"^{k}=", text, flags=re.M):
        text = re.sub(rf"^{k}=.*$", f"{k}={v}", text, flags=re.M)
    else:
        text = text.rstrip() + f"\n{k}={v}\n"
open(path, "w").write(text)
PY
  scp_teste "$TMP_ENV" "$SSH_HOST:$API_DIR/.env"
fi
rm -f "$TMP_ENV"

ssh_teste "bash -s" <<EOF
set -euo pipefail
cd "$API_DIR"
touch .env
grep -q '^NODE_ENV=' .env && sed -i 's/^NODE_ENV=.*/NODE_ENV=production/' .env || echo 'NODE_ENV=production' >> .env
grep -q '^PANEL_ORIGIN=' .env && sed -i 's|^PANEL_ORIGIN=.*|PANEL_ORIGIN=https://web.mayahtrip.com,https://admin-painel.mayahtrip.com,https://painel.mayahtrip.com|' .env || echo 'PANEL_ORIGIN=https://web.mayahtrip.com,https://admin-painel.mayahtrip.com,https://painel.mayahtrip.com' >> .env
grep -q '^CORS_ALLOWED_ORIGINS=' .env && sed -i 's|^CORS_ALLOWED_ORIGINS=.*|CORS_ALLOWED_ORIGINS=https://web.mayahtrip.com,https://admin-painel.mayahtrip.com,https://painel.mayahtrip.com|' .env || echo 'CORS_ALLOWED_ORIGINS=https://web.mayahtrip.com,https://admin-painel.mayahtrip.com,https://painel.mayahtrip.com' >> .env
grep -q '^DB_HOST=' .env && sed -i 's/^DB_HOST=.*/DB_HOST=127.0.0.1/' .env || echo 'DB_HOST=127.0.0.1' >> .env
grep -q '^DB_NAME=' .env && sed -i 's/^DB_NAME=.*/DB_NAME=mayahtrip/' .env || echo 'DB_NAME=mayahtrip' >> .env
grep -q '^DB_USERNAME=' .env && sed -i 's/^DB_USERNAME=.*/DB_USERNAME=mayahtrip/' .env || echo 'DB_USERNAME=mayahtrip' >> .env
grep -q '^DB_PASSWORD=' .env && sed -i 's/^DB_PASSWORD=.*/DB_PASSWORD=mayahtrip/' .env || echo 'DB_PASSWORD=mayahtrip' >> .env
if [[ -n "$REDIS_URL_B64" ]]; then
  REDIS_URL_B64="$REDIS_URL_B64" python3 - <<'PYR'
import base64, os, re
v = base64.b64decode(os.environ["REDIS_URL_B64"]).decode()
t = open(".env").read()
if re.search(r"^REDIS_URL=", t, flags=re.M):
    t = re.sub(r"^REDIS_URL=.*$", lambda _m: "REDIS_URL=" + v, t, flags=re.M)
else:
    t = t.rstrip() + "\\nREDIS_URL=" + v + "\\n"
open(".env", "w").write(t)
PYR
fi
grep -q '^KAFKA_BROKERS=' .env && sed -i 's|^KAFKA_BROKERS=.*|KAFKA_BROKERS=127.0.0.1:9092|' .env || echo 'KAFKA_BROKERS=127.0.0.1:9092' >> .env
grep -q '^KAFKA_CLIENT_ID=' .env && sed -i 's|^KAFKA_CLIENT_ID=.*|KAFKA_CLIENT_ID=mayahtrip-api|' .env || echo 'KAFKA_CLIENT_ID=mayahtrip-api' >> .env
grep -q '^KAFKA_GROUP_ID=' .env && sed -i 's|^KAFKA_GROUP_ID=.*|KAFKA_GROUP_ID=mayahtrip-notification|' .env || echo 'KAFKA_GROUP_ID=mayahtrip-notification' >> .env
grep -q '^KAFKA_TOPIC_TRIP_INVITE=' .env && sed -i 's|^KAFKA_TOPIC_TRIP_INVITE=.*|KAFKA_TOPIC_TRIP_INVITE=notification.trip_invite|' .env || echo 'KAFKA_TOPIC_TRIP_INVITE=notification.trip_invite' >> .env
chmod 600 .env
# Storage: com GCS configurado, esvazia UPLOADS_DIR (evita adapter local).
GCS_BUCKET_VAL=\$(grep -E '^GCS_BUCKET=' .env | tail -n1 | cut -d= -f2- | tr -d '"' | tr -d "'")
GCS_PLACES_VAL=\$(grep -E '^GCS_BUCKET_PLACES=' .env | tail -n1 | cut -d= -f2- | tr -d '"' | tr -d "'")
GCS_KEY_VAL=\$(grep -E '^GCS_KEY_FILE=' .env | tail -n1 | cut -d= -f2- | tr -d '"' | tr -d "'")
GCS_PROJ_VAL=\$(grep -E '^GCS_PROJECT_ID=' .env | tail -n1 | cut -d= -f2- | tr -d '"' | tr -d "'")
if [[ -n "\${GCS_BUCKET_VAL// }\${GCS_PLACES_VAL// }" && -n "\${GCS_KEY_VAL// }\${GCS_PROJ_VAL// }" ]]; then
  if grep -q '^UPLOADS_DIR=' .env; then
    sed -i 's|^UPLOADS_DIR=.*|UPLOADS_DIR=|' .env
  else
    echo 'UPLOADS_DIR=' >> .env
  fi
else
  # Sem GCS: garante pasta local de uploads.
  UPLOADS_VAL=\$(grep -E '^UPLOADS_DIR=' .env | tail -n1 | cut -d= -f2- | tr -d '"' | tr -d "'")
  if [[ -z "\${UPLOADS_VAL// }" ]]; then
    UPLOADS_VAL="$RELEASE_DIR/uploads"
    if grep -q '^UPLOADS_DIR=' .env; then
      sed -i "s|^UPLOADS_DIR=.*|UPLOADS_DIR=\$UPLOADS_VAL|" .env
    else
      echo "UPLOADS_DIR=\$UPLOADS_VAL" >> .env
    fi
  fi
  mkdir -p "\$UPLOADS_VAL"
  chown -R deploy:deploy "\$UPLOADS_VAL" 2>/dev/null || true
  chmod -R u+rwX "\$UPLOADS_VAL" 2>/dev/null || true
fi
# Symlink .env para a release (cwd do pm2 = current)
ln -sfn "$API_DIR/.env" "$RELEASE_DIR/.env"
EOF

info "4/7 Install, build, migrations (antes do pm2 reload) e troca atómica"
ssh_teste env \
  "API_DIR=$API_DIR" \
  "RELEASE_DIR=$RELEASE_DIR" \
  "KEEP_RELEASES=$KEEP_RELEASES" \
  "PM2_NAME=$PM2_NAME" \
  "API_PORT=$API_PORT" \
  "DEPLOY_HEALTH_PATH=$HEALTH_PATH" \
  "CURRENT_LINK=$CURRENT_LINK" \
  bash -s <<REMOTE_BUILD
set -euo pipefail
$(cat "$SCRIPT_DIR/lib/api-release.sh")

cd "\$RELEASE_DIR"
npm ci
npm run build
# Migrations na mesma ordem relativa de antes: após build, antes do reload PM2
npx tsx scripts/run-migrations.ts

api_release_swap_current "\$API_DIR" "\$RELEASE_DIR" "\$KEEP_RELEASES"

# Ecosystem persistente junto da raiz (cwd aponta para current).
# Nome DEVE conter ".config." — senão o pm2 trata o ficheiro como script.
ECO="\$API_DIR/ecosystem.api-v2.config.cjs"
api_release_pm2_reload "\$PM2_NAME" "\$CURRENT_LINK" "\$ECO"
# KAN-104: o deploy normal não mexe no arranque do sistema (pm2-deploy já enabled).
# Obrigatório: se a API não responder, aborta e indica rollback
api_release_healthcheck_docs "\$API_PORT"
api_release_pm2_assert_online "\$PM2_NAME"
curl -sS -o /dev/null -w "local_metrics=%{http_code}\n" "http://127.0.0.1:\$API_PORT/metrics" || true
pm2 status "\$PM2_NAME"
REMOTE_BUILD

info "5/7 Vhost Apache — reload só se mudar (1× por deploy)"
ssh_teste env \
  "API_DOMAIN=$API_DOMAIN" \
  "API_PORT=$API_PORT" \
  "VHOST_HTTP=$VHOST_HTTP" \
  "VHOST_SSL=$VHOST_SSL" \
  bash -s <<REMOTE_VHOST
set -euo pipefail
$(cat "$SCRIPT_DIR/lib/api-release.sh")

tmp_http=\$(mktemp)
tmp_ssl=\$(mktemp)
trap 'rm -f "\$tmp_http" "\$tmp_ssl"' EXIT

api_release_write_vhost_http "\$tmp_http" "\$API_DOMAIN"
api_release_write_vhost_ssl "\$tmp_ssl" "\$API_DOMAIN" "\$API_PORT"

# Só aplica SSL se o certificado Let's Encrypt já existir; senão só HTTP.
ssl_dest=""
ssl_src=""
if [[ -f /etc/letsencrypt/live/\${API_DOMAIN}/fullchain.pem ]]; then
  ssl_dest="\$VHOST_SSL"
  ssl_src="\$tmp_ssl"
fi

out=\$(api_release_apply_vhosts "\$VHOST_HTTP" "\$tmp_http" "\$ssl_dest" "\$ssl_src" | tee /dev/stderr | tail -1)

sudo a2ensite "\${API_DOMAIN}.conf" >/dev/null 2>&1 || true
if [[ -n "\$ssl_dest" ]]; then
  sudo a2ensite "\${API_DOMAIN}-le-ssl.conf" >/dev/null 2>&1 || true
fi

printf 'apache_reloaded=%s\n' "\$out"
REMOTE_VHOST

info "6/7 Checagem Kafka no servidor"
ssh_teste "bash -s" <<EOF
set -euo pipefail
ss -tln | grep -q ':9092' && echo 'kafka_port=ok' || echo 'kafka_port=missing'
if command -v docker >/dev/null 2>&1 && docker info >/dev/null 2>&1; then
  docker exec mayahtrip-kafka /opt/kafka/bin/kafka-topics.sh --bootstrap-server 127.0.0.1:9092 --list 2>/dev/null || true
else
  echo 'kafka_check=skipped (deploy sem acesso ao docker; verificação fica no bootstrap root)'
fi
grep -E '^KAFKA_' "$API_DIR/.env" || true
EOF

info "7/7 Checagem pública"
sleep 2
pub_code="$(curl -sS -o /dev/null -w '%{http_code}' "https://$API_DOMAIN${HEALTH_PATH}" 2>/dev/null || echo 000)"
echo "https_health=${pub_code} url=https://$API_DOMAIN${HEALTH_PATH}"
if [[ ! "$pub_code" =~ ^[2-4][0-9][0-9]$ ]]; then
  die "Checagem pública falhou: https://$API_DOMAIN${HEALTH_PATH} → HTTP $pub_code"
fi
info "Deploy api-v2 OK (branch: $BRANCH, release: $RELEASE_ID) → https://$API_DOMAIN${HEALTH_PATH} (current=$CURRENT_LINK)"
