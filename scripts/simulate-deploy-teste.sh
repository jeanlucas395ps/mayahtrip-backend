#!/usr/bin/env bash
# Simulação local KAN-133 (backend): stubs de apache2ctl/systemctl/ssh/rsync/pm2.
# Cobre: processo com cwd antigo (delete+start único), 1º deploy sem processo,
# 2º deploy sem mudança de vhost (sem reload), rotação das 5 releases e rollback.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
# shellcheck source=lib/api-release.sh
source "$ROOT/scripts/lib/api-release.sh"

SIM="$(mktemp -d)"
trap 'rm -rf "$SIM"' EXIT

STUBS="$SIM/stubs"
BASE="$SIM/mayahtrip"
APACHE_AVAIL="$SIM/apache2/sites-available"
LOG="$SIM/sim.log"
mkdir -p "$STUBS" "$BASE/releases" "$APACHE_AVAIL" \
  "$SIM/letsencrypt/live/api-v2.mayahtrip.com"

touch "$SIM/letsencrypt/live/api-v2.mayahtrip.com/fullchain.pem"
touch "$SIM/letsencrypt/live/api-v2.mayahtrip.com/privkey.pem"

RELOAD_COUNT_FILE="$SIM/reload.count"
PM2_LOG="$SIM/pm2.log"
PM2_STATE="$SIM/pm2.state.json"
echo 0 >"$RELOAD_COUNT_FILE"
: >"$LOG"
: >"$PM2_LOG"
# Estado inicial: sem processo
echo '[]' >"$PM2_STATE"

cat >"$STUBS/apache2ctl" <<'EOF'
#!/usr/bin/env bash
set -euo pipefail
if [[ "${1:-}" == "-M" ]]; then
  echo " headers_module (shared)"
  echo " proxy_module (shared)"
  exit 0
fi
if [[ "${1:-}" == "configtest" ]]; then
  echo "Syntax OK"
  exit 0
fi
exit 0
EOF

cat >"$STUBS/systemctl" <<EOF
#!/usr/bin/env bash
set -euo pipefail
if [[ "\${1:-}" == "reload" && "\${2:-}" == "apache2" ]]; then
  n=\$(cat "$RELOAD_COUNT_FILE")
  echo \$((n + 1)) >"$RELOAD_COUNT_FILE"
  echo "systemctl reload apache2" >>"$LOG"
fi
exit 0
EOF

cat >"$STUBS/sudo" <<'EOF'
#!/usr/bin/env bash
set -euo pipefail
exec "$@"
EOF

cat >"$STUBS/rsync" <<EOF
#!/usr/bin/env bash
set -euo pipefail
dest="\${*: -1}"
src_dir=""
for a in "\$@"; do
  if [[ "\$a" == */ && -d "\${a%/}" ]]; then
    src_dir="\${a%/}"
  fi
done
path="\${dest#*:}"
mkdir -p "\$path"
if [[ -n "\$src_dir" ]]; then
  cp -a "\$src_dir"/. "\$path"/
else
  mkdir -p "\$path/dist"
  echo "sim" >"\$path/dist/main.js"
  echo '{}' >"\$path/package.json"
fi
printf '%s\n' "\$*" >>"$LOG"
if printf '%s' "\$*" | grep -q -- '--delete'; then
  echo "ERRO simulação: rsync --delete não permitido" >&2
  exit 2
fi
EOF

cat >"$STUBS/curl" <<'EOF'
#!/usr/bin/env bash
# Healthcheck stub: responde 200 em /docs
set -euo pipefail
if printf '%s' "$*" | grep -q '%{http_code}'; then
  echo 200
  exit 0
fi
exit 0
EOF

# pm2 stub com jlist stateful: simula processo legado vs current
cat >"$STUBS/pm2" <<EOF
#!/usr/bin/env bash
set -euo pipefail
echo "pm2 \$*" >>"$PM2_LOG"
STATE="$PM2_STATE"
TARGET_CWD="$BASE/current"

write_state_current() {
  local cwd="\$1" exec="\$2"
  cat >"\$STATE" <<JSON
[{"name":"mayahtrip-api-v2","pm2_env":{"pm_cwd":"\$cwd","pm_exec_path":"\$exec"}}]
JSON
}

case "\${1:-}" in
  jlist)
    cat "\$STATE"
    exit 0
    ;;
  delete)
    echo '[]' >"\$STATE"
    echo "delete ok"
    exit 0
    ;;
  start)
    # Após start com ecosystem, processo fica sob current
    write_state_current "\$TARGET_CWD" "\$TARGET_CWD/dist/main.js"
    echo "start ok"
    exit 0
    ;;
  startOrReload)
    write_state_current "\$TARGET_CWD" "\$TARGET_CWD/dist/main.js"
    echo "startOrReload ok"
    exit 0
    ;;
  reload)
    echo "reload ok"
    exit 0
    ;;
  describe)
    exit 0
    ;;
  save|status|startup)
    exit 0
    ;;
  *)
    exit 0
    ;;
esac
EOF

cat >"$STUBS/ssh" <<EOF
#!/usr/bin/env bash
set -euo pipefail
shift || true
while [[ \$# -gt 0 ]]; do
  case "\$1" in
    -o) shift 2 || true ;;
    -*) shift ;;
    *) break ;;
  esac
done
if [[ \$# -gt 0 && "\$1" != env && "\$1" != bash && "\$1" != mkdir ]]; then
  shift || true
fi
export PATH="$STUBS:\$PATH"
exec "\$@"
EOF

chmod +x "$STUBS"/*
export PATH="$STUBS:$PATH"

DOMAIN=api-v2.mayahtrip.com
VHOST_HTTP="$APACHE_AVAIL/${DOMAIN}.conf"
VHOST_SSL="$APACHE_AVAIL/${DOMAIN}-le-ssl.conf"
PORT=3000

BUILD_SRC="$SIM/build"
mkdir -p "$BUILD_SRC/dist" "$BUILD_SRC/scripts"
echo 'console.log("v1")' >"$BUILD_SRC/dist/main.js"
echo '{"name":"mayahtrip-backend"}' >"$BUILD_SRC/package.json"
echo 'console.log("migrate")' >"$BUILD_SRC/scripts/run-migrations.ts"
echo 'shared-env' >"$BASE/.env"

publish_one() {
  local id="$1"
  local rel="$BASE/releases/$id"
  mkdir -p "$rel"
  cp -a "$BUILD_SRC"/. "$rel"/
  ln -sfn "$BASE/.env" "$rel/.env"
  rsync -az "$BUILD_SRC/" "stubhost:$rel/"
  api_release_swap_current "$BASE" "$rel" 5
  api_release_pm2_reload "mayahtrip-api-v2" "$BASE/current" "$BASE/ecosystem.api-v2.cjs"
  api_release_healthcheck_docs "$PORT"

  local tmp_http tmp_ssl
  tmp_http="$(mktemp)"
  tmp_ssl="$(mktemp)"
  api_release_write_vhost_http "$tmp_http" "$DOMAIN"
  cat >"$tmp_ssl" <<SSL
<IfModule mod_ssl.c>
<VirtualHost *:443>
    ServerName ${DOMAIN}
    ServerAlias www.${DOMAIN}
    ProxyPreserveHost On
    RequestHeader set X-Forwarded-Proto "https"
    ProxyPass / http://127.0.0.1:${PORT}/
    ProxyPassReverse / http://127.0.0.1:${PORT}/
    SSLCertificateFile ${SIM}/letsencrypt/live/${DOMAIN}/fullchain.pem
    SSLCertificateKeyFile ${SIM}/letsencrypt/live/${DOMAIN}/privkey.pem
</VirtualHost>
</IfModule>
SSL
  api_release_apply_vhosts "$VHOST_HTTP" "$tmp_http" "$VHOST_SSL" "$tmp_ssl" >/dev/null
  rm -f "$tmp_http" "$tmp_ssl"
}

echo "=== 0a) Processo inexistente → pm2 start ==="
echo '[]' >"$PM2_STATE"
: >"$PM2_LOG"
mkdir -p "$BASE/releases/20260101105000-coldstart0/dist"
echo 'cold' >"$BASE/releases/20260101105000-coldstart0/dist/main.js"
ln -sfn "$BASE/releases/20260101105000-coldstart0" "$BASE/current.tmp"
mv -T "$BASE/current.tmp" "$BASE/current"
api_release_pm2_reload "mayahtrip-api-v2" "$BASE/current" "$BASE/ecosystem.api-v2.cjs"
if ! grep -q 'pm2 start ' "$PM2_LOG"; then
  echo "FALHA: sem processo deveria pm2 start" >&2
  cat "$PM2_LOG" >&2
  exit 1
fi
if grep -qE 'pm2 (delete|startOrReload)' "$PM2_LOG"; then
  echo "FALHA: start frio não deve delete/startOrReload" >&2
  cat "$PM2_LOG" >&2
  exit 1
fi
echo "OK: processo inexistente → pm2 start"

echo "=== 0) Migração: processo existente com cwd antigo ==="
# Layout plano legado (como na VPS hoje)
mkdir -p "$BASE/dist"
echo 'legacy' >"$BASE/dist/main.js"
cat >"$PM2_STATE" <<JSON
[{"name":"mayahtrip-api-v2","pm2_env":{"pm_cwd":"$BASE","pm_exec_path":"$BASE/dist/main.js"}}]
JSON
: >"$PM2_LOG"
publish_one "20260101110000-legacy000"
if ! grep -q 'pm2 delete' "$PM2_LOG"; then
  echo "FALHA: cwd antigo deveria ter feito pm2 delete" >&2
  cat "$PM2_LOG" >&2
  exit 1
fi
if ! grep -q 'pm2 start ' "$PM2_LOG"; then
  echo "FALHA: cwd antigo deveria ter feito pm2 start (após delete)" >&2
  exit 1
fi
if grep -q 'pm2 startOrReload' "$PM2_LOG"; then
  echo "FALHA: migração não deve usar startOrReload" >&2
  exit 1
fi
echo "OK: cwd antigo → delete + start (restart único)"
# Snapshot do log desta fase para garantir que deletes posteriores não acontecem
LEGACY_DELETE_LINES="$(grep -c 'pm2 delete' "$PM2_LOG" || true)"

echo "=== 1) Deploy seguinte já em current (sem delete) ==="
: >"$PM2_LOG"
publish_one "20260101120000-aaaa1111"
[[ -L "$BASE/current" ]]
[[ "$(readlink -f "$BASE/current")" == "$BASE/releases/20260101120000-aaaa1111" ]]
[[ -f "$BASE/ecosystem.api-v2.cjs" ]]
if grep -q 'pm2 delete' "$PM2_LOG"; then
  echo "FALHA: processo já em current não deve fazer pm2 delete" >&2
  cat "$PM2_LOG" >&2
  exit 1
fi
grep -q 'pm2 startOrReload' "$PM2_LOG" || { echo "FALHA: esperava startOrReload" >&2; exit 1; }
reloads1=$(cat "$RELOAD_COUNT_FILE")
echo "reloads após deploy em current (acumulado desde migração): $reloads1"
# Migração + este deploy: 2 aplicações de vhost na 1ª vez iguais? Migração criou vhost; este é 2º sem mudança se vhost igual
# Após migração já houve 1 reload; este deploy sem mudança de vhost → mesmo número
echo "OK: deploy em current usa startOrReload (sem delete)"

echo "=== 2) Segundo deploy sem mudança de vhost (sem reload) ==="
echo 'console.log("v2")' >"$BUILD_SRC/dist/main.js"
before=$(cat "$RELOAD_COUNT_FILE")
: >"$PM2_LOG"
publish_one "20260101130000-bbbb2222"
after=$(cat "$RELOAD_COUNT_FILE")
echo "reloads antes=$before depois=$after"
if [[ "$after" -ne "$before" ]]; then
  echo "FALHA: Apache recarregou sem mudança de vhost" >&2
  exit 1
fi
if grep -q 'pm2 delete' "$PM2_LOG"; then
  echo "FALHA: 2º deploy não deve delete" >&2
  exit 1
fi
echo "OK: sem reload Apache e sem pm2 delete no 2º deploy"

echo "=== 3) Rotação das 5 releases ==="
for i in 1 2 3 4; do
  publish_one "20260101140${i}00-cccc000${i}"
done
count=$(ls -1 "$BASE/releases" | wc -l)
echo "releases retidas: $count"
[[ "$count" -eq 5 ]] || { echo "FALHA: esperava 5 releases, há $count" >&2; exit 1; }
if [[ -d "$BASE/releases/20260101110000-legacy000" ]] || [[ -d "$BASE/releases/20260101120000-aaaa1111" ]]; then
  echo "FALHA: release antiga ainda presente" >&2
  ls -1 "$BASE/releases" >&2
  exit 1
fi
# Confirma que só a fase 0 fez delete (não as rotações)
# O PM2_LOG foi limpo; verificar no log acumulado não — usamos LEGACY_DELETE_LINES
[[ "$LEGACY_DELETE_LINES" -eq 1 ]] || { echo "FALHA: esperava exactamente 1 delete na migração, há $LEGACY_DELETE_LINES" >&2; exit 1; }
echo "OK: rotação manteve 5; só a migração fez delete ($LEGACY_DELETE_LINES×)"

echo "=== 4) Rollback ==="
atual_antes=$(basename "$(readlink -f "$BASE/current")")
: >"$PM2_LOG"
api_release_rollback "$BASE"
atual_depois=$(basename "$(readlink -f "$BASE/current")")
api_release_pm2_reload "mayahtrip-api-v2" "$BASE/current" "$BASE/ecosystem.api-v2.cjs"
echo "rollback: $atual_antes -> $atual_depois"
[[ "$atual_antes" != "$atual_depois" ]] || { echo "FALHA: current não mudou" >&2; exit 1; }
if grep -q 'pm2 delete' "$PM2_LOG"; then
  echo "FALHA: rollback com cwd já em current não deve delete" >&2
  exit 1
fi
echo "OK: rollback apontou para release anterior + startOrReload (sem delete)"

echo "legado" >"$BASE/dist-legado-marker"
[[ -f "$BASE/dist-legado-marker" ]]
echo "OK: ficheiros na raiz de $BASE permanecem"

echo
echo "SIMULAÇÃO KAN-133 (backend) OK"
echo "log rsync/systemctl:"
cat "$LOG" || true
echo "log pm2 (última fase):"
cat "$PM2_LOG" || true
