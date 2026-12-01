#!/usr/bin/env bash
# Deploy deste repo (mayahtrip-backend) em https://api-v2.mayahtrip.com
# Uso, a partir da raiz do repo:
#   ./scripts/deploy-teste.sh
set -euo pipefail

BACKEND_DIR="$(cd "$(dirname "$0")/.." && pwd)"
SSH_HOST="${DEPLOY_SSH_HOST:-root@72.62.138.110}"
API_DIR="${DEPLOY_API_DIR:-/var/www/mayahtrip}"
PM2_NAME="${DEPLOY_PM2_NAME:-mayahtrip-api-v2}"
API_DOMAIN="${DEPLOY_API_DOMAIN:-api-v2.mayahtrip.com}"
API_PORT="${DEPLOY_API_PORT:-3000}"

ssh_teste() { ssh -o StrictHostKeyChecking=accept-new "$SSH_HOST" "$@"; }
scp_teste() { scp -o StrictHostKeyChecking=accept-new "$@"; }
info() { printf '\n==> %s\n' "$*"; }

BRANCH="$(cd "$BACKEND_DIR" && git rev-parse --abbrev-ref HEAD 2>/dev/null || echo local)"

info "1/6 Bootstrap do servidor (Node 26, Postgres, Redis, Kafka, Apache proxy)"
ssh_teste 'bash -s' <<'BOOT'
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
      apache/kafka:3.9.0
  else
    docker start mayahtrip-kafka >/dev/null || true
  fi
  # Espera broker + cria tópico de convite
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

cat > /etc/apache2/sites-available/api-v2.mayahtrip.com.conf <<'VHOST'
<VirtualHost *:80>
    ServerName api-v2.mayahtrip.com
    ServerAlias www.api-v2.mayahtrip.com
    RewriteEngine on
    RewriteCond %{SERVER_NAME} =www.api-v2.mayahtrip.com [OR]
    RewriteCond %{SERVER_NAME} =api-v2.mayahtrip.com
    RewriteRule ^ https://%{SERVER_NAME}%{REQUEST_URI} [END,NE,R=permanent]
</VirtualHost>
VHOST

cat > /etc/apache2/sites-available/api-v2.mayahtrip.com-le-ssl.conf <<'VHOST'
<IfModule mod_ssl.c>
<VirtualHost *:443>
    ServerName api-v2.mayahtrip.com
    ServerAlias www.api-v2.mayahtrip.com

    ProxyPreserveHost On
    RequestHeader set X-Forwarded-Proto "https"
    ProxyPass / http://127.0.0.1:3000/
    ProxyPassReverse / http://127.0.0.1:3000/

    ErrorLog ${APACHE_LOG_DIR}/api-v2-error.log
    CustomLog ${APACHE_LOG_DIR}/api-v2-access.log combined

    SSLCertificateFile /etc/letsencrypt/live/api-v2.mayahtrip.com/fullchain.pem
    SSLCertificateKeyFile /etc/letsencrypt/live/api-v2.mayahtrip.com/privkey.pem
    Include /etc/letsencrypt/options-ssl-apache.conf
</VirtualHost>
</IfModule>
VHOST

a2ensite api-v2.mayahtrip.com.conf >/dev/null
a2ensite api-v2.mayahtrip.com-le-ssl.conf >/dev/null
apache2ctl configtest
systemctl reload apache2
echo "Bootstrap OK"
BOOT

info "2/6 Sincronizando código"
ssh_teste "mkdir -p $API_DIR"
rsync -az --delete \
  --exclude '.git' \
  --exclude 'node_modules' \
  --exclude 'dist' \
  --exclude '.env' \
  --exclude 'coverage' \
  --exclude 'tsconfig.tsbuildinfo' \
  "$BACKEND_DIR/" "$SSH_HOST:$API_DIR/"

info "3/6 Garantindo .env de teste"
# CI: DEPLOY_ENV_FILE=.env gerado do GitHub Environment → sobe e aplica overlays HML.
# Manual: se não existir .env no servidor, copia local/.env.example; depois overlays.
TMP_ENV="$(mktemp)"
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
  python3 - "$TMP_ENV" <<'PY'
import re, sys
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
  "REDIS_URL": "redis://mayahtrip:M%40yahtr1pRed1s@127.0.0.1:6379",
  "PANEL_ORIGIN": "https://web.mayahtrip.com,https://admin-painel.mayahtrip.com,https://painel.mayahtrip.com",
  "CORS_ALLOWED_ORIGINS": "https://web.mayahtrip.com,https://admin-painel.mayahtrip.com,https://painel.mayahtrip.com",
  "KAFKA_BROKERS": "127.0.0.1:9092",
  "KAFKA_CLIENT_ID": "mayahtrip-api",
  "KAFKA_GROUP_ID": "mayahtrip-notification",
  "KAFKA_TOPIC_TRIP_INVITE": "notification.trip_invite",
}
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
grep -q '^REDIS_URL=' .env && sed -i 's|^REDIS_URL=.*|REDIS_URL=redis://mayahtrip:M%40yahtr1pRed1s@127.0.0.1:6379|' .env || echo 'REDIS_URL=redis://mayahtrip:M%40yahtr1pRed1s@127.0.0.1:6379' >> .env
grep -q '^KAFKA_BROKERS=' .env && sed -i 's|^KAFKA_BROKERS=.*|KAFKA_BROKERS=127.0.0.1:9092|' .env || echo 'KAFKA_BROKERS=127.0.0.1:9092' >> .env
grep -q '^KAFKA_CLIENT_ID=' .env && sed -i 's|^KAFKA_CLIENT_ID=.*|KAFKA_CLIENT_ID=mayahtrip-api|' .env || echo 'KAFKA_CLIENT_ID=mayahtrip-api' >> .env
grep -q '^KAFKA_GROUP_ID=' .env && sed -i 's|^KAFKA_GROUP_ID=.*|KAFKA_GROUP_ID=mayahtrip-notification|' .env || echo 'KAFKA_GROUP_ID=mayahtrip-notification' >> .env
grep -q '^KAFKA_TOPIC_TRIP_INVITE=' .env && sed -i 's|^KAFKA_TOPIC_TRIP_INVITE=.*|KAFKA_TOPIC_TRIP_INVITE=notification.trip_invite|' .env || echo 'KAFKA_TOPIC_TRIP_INVITE=notification.trip_invite' >> .env
chmod 600 .env
EOF

info "4/6 Install, build, migrations e PM2"
ssh_teste "bash -s" <<EOF
set -euo pipefail
cd "$API_DIR"
npm ci
npm run build
npx tsx scripts/run-migrations.ts
pm2 delete "$PM2_NAME" >/dev/null 2>&1 || true
pm2 start dist/main.js --name "$PM2_NAME" --cwd "$API_DIR"
pm2 save
pm2 startup systemd -u root --hp /root >/dev/null 2>&1 || true
sleep 2
curl -sS -o /dev/null -w "local_docs=%{http_code}\n" "http://127.0.0.1:$API_PORT/docs" || true
curl -sS -o /dev/null -w "local_metrics=%{http_code}\n" "http://127.0.0.1:$API_PORT/metrics" || true
pm2 status "$PM2_NAME"
EOF

info "5/6 Checagem Kafka no servidor"
ssh_teste "bash -s" <<'EOF'
set -euo pipefail
ss -tlnp | grep -q ':9092' && echo 'kafka_port=ok' || echo 'kafka_port=missing'
docker exec mayahtrip-kafka /opt/kafka/bin/kafka-topics.sh --bootstrap-server 127.0.0.1:9092 --list 2>/dev/null || true
grep -E '^KAFKA_' /var/www/mayahtrip/.env || true
EOF

info "6/6 Checagem pública"
sleep 2
curl -sS -o /dev/null -w "https_docs=%{http_code}\n" "https://$API_DOMAIN/docs"
curl -sS -o /dev/null -w "https_readme=%{http_code}\n" "https://$API_DOMAIN/readme" || true
curl -sS -o /dev/null -w "https_metrics=%{http_code}\n" "https://$API_DOMAIN/metrics" || true
info "Deploy api-v2 OK (branch: $BRANCH) → https://$API_DOMAIN/docs"
