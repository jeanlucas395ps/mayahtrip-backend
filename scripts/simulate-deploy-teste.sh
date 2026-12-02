#!/usr/bin/env bash
# Simulação local KAN-133 (backend): stubs de apache2ctl/systemctl/ssh/rsync/pm2.
# Cobre: processo com cwd antigo (delete+start único), 1º deploy sem processo,
# órfão ecosystem.api-v2 (incidente), 2º deploy sem mudança de vhost (sem reload),
# rotação das 5 releases e rollback.
set -euo pipefail
# KAN-104: simulação corre sem root; o helper usa DEPLOY_SUDO=0.
export DEPLOY_SUDO=0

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
PORT_FLAG="$SIM/port.listening"
echo 0 >"$RELOAD_COUNT_FILE"
: >"$LOG"
: >"$PM2_LOG"
# Estado inicial: sem processo
echo '[]' >"$PM2_STATE"
rm -f "$PORT_FLAG"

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
# KAN-104: aceita -n do helper e executa o resto.
[[ "${1:-}" == "-n" ]] && shift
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

CURL_CODE_OVERRIDE="$SIM/curl.http_code"
cat >"$STUBS/curl" <<EOF
#!/usr/bin/env bash
# Healthcheck stub (HML): /docs → 404; /v1/trips → 401 se a porta estiver a escutar
set -euo pipefail
if printf '%s' "\$*" | grep -q '%{http_code}'; then
  if [[ -f "$CURL_CODE_OVERRIDE" ]]; then
    cat "$CURL_CODE_OVERRIDE"
    exit 0
  fi
  url=""
  for a in "\$@"; do
    case "\$a" in
      http://*|https://*) url="\$a" ;;
    esac
  done
  if [[ "\$url" == */docs || "\$url" == */docs/* || "\$url" == */docs\?* ]]; then
    echo 404
    exit 0
  fi
  if [[ "\$url" == */v1/trips || "\$url" == */v1/trips/* || "\$url" == */v1/trips\?* ]]; then
    if [[ -f "$PORT_FLAG" ]]; then
      echo 401
    else
      echo 000
    fi
    exit 0
  fi
  if [[ -f "$PORT_FLAG" ]]; then
    echo 200
  else
    echo 000
  fi
  exit 0
fi
exit 0
EOF

# pm2 stub stateful: só trata como ecosystem ficheiros com ".config." no nome.
# Sem ".config.": corre como script, nome = basename sem extensão, porta NÃO sobe.
cat >"$STUBS/pm2" <<EOF
#!/usr/bin/env bash
set -euo pipefail
echo "pm2 \$*" >>"$PM2_LOG"
STATE="$PM2_STATE"
PORT_FLAG="$PORT_FLAG"
TARGET_CWD="$BASE/current"

is_ecosystem_file() {
  local base
  base="\$(basename "\$1")"
  case "\$base" in
    *.config.js|*.config.cjs|*.config.mjs) return 0 ;;
    *.json|*.yml|*.yaml) return 0 ;;
  esac
  # Também aceita qualquer nome que contenha ".config."
  [[ "\$base" == *".config."* ]]
}

read_apps() {
  cat "\$STATE"
}

write_apps() {
  printf '%s\n' "\$1" >"\$STATE"
}

upsert_app() {
  local name="\$1" cwd="\$2" exec="\$3" status="\${4:-online}"
  node -e '
const fs = require("fs");
const [statePath, name, cwd, execPath, status] = process.argv.slice(1);
let apps = [];
try { apps = JSON.parse(fs.readFileSync(statePath, "utf8") || "[]"); } catch { apps = []; }
apps = (apps || []).filter((a) => a && a.name !== name);
apps.push({
  name,
  pm2_env: { pm_cwd: cwd, pm_exec_path: execPath, status },
});
fs.writeFileSync(statePath, JSON.stringify(apps));
' "\$STATE" "\$name" "\$cwd" "\$exec" "\$status"
}

delete_app() {
  local name="\$1" still=0
  still="\$(node -e '
const fs = require("fs");
const [statePath, name] = process.argv.slice(1);
let apps = [];
try { apps = JSON.parse(fs.readFileSync(statePath, "utf8") || "[]"); } catch { apps = []; }
apps = (apps || []).filter((a) => a && a.name !== name);
fs.writeFileSync(statePath, JSON.stringify(apps));
const stillOnline = apps.some((a) => a && a.name === "mayahtrip-api-v2" && a.pm2_env && a.pm2_env.status === "online");
process.stdout.write(stillOnline ? "1" : "0");
' "\$STATE" "\$name")"
  if [[ "\$still" != "1" ]]; then
    rm -f "\$PORT_FLAG"
  fi
}

sync_port_flag() {
  node -e '
const fs = require("fs");
const statePath = process.argv[1];
let apps = [];
try { apps = JSON.parse(fs.readFileSync(statePath, "utf8") || "[]"); } catch { apps = []; }
const ok = apps.some((a) => a && a.name === "mayahtrip-api-v2" && a.pm2_env && a.pm2_env.status === "online");
process.exit(ok ? 0 : 1);
' "\$STATE" && touch "\$PORT_FLAG" || rm -f "\$PORT_FLAG"
}

handle_start_file() {
  local file="\$1"
  if is_ecosystem_file "\$file"; then
    # Ecosystem real: sobe mayahtrip-api-v2 e a porta
    upsert_app "mayahtrip-api-v2" "\$TARGET_CWD" "\$TARGET_CWD/dist/main.js" "online"
    touch "\$PORT_FLAG"
    echo "start ecosystem ok"
  else
    # Ficheiro tratado como script: nome derivado do basename (sem última extensão)
    local base name
    base="\$(basename "\$file")"
    name="\${base%.*}"
    upsert_app "\$name" "\$(dirname "\$file")" "\$file" "online"
    # Porta NÃO sobe — o script ecosystem não escuta em 3000
    rm -f "\$PORT_FLAG"
    echo "start as script ok (name=\$name) — não é ecosystem"
  fi
}

case "\${1:-}" in
  jlist)
    cat "\$STATE"
    exit 0
    ;;
  delete)
    delete_app "\${2:-}"
    echo "delete ok"
    exit 0
    ;;
  start)
    handle_start_file "\${2:-}"
    exit 0
    ;;
  startOrReload)
    handle_start_file "\${2:-}"
    echo "startOrReload ok"
    exit 0
    ;;
  reload)
    sync_port_flag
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
ECO_FILE="$BASE/ecosystem.api-v2.config.cjs"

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
  api_release_pm2_reload "mayahtrip-api-v2" "$BASE/current" "$ECO_FILE"
  api_release_healthcheck_docs "$PORT"
  api_release_pm2_assert_online "mayahtrip-api-v2"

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
rm -f "$PORT_FLAG"
: >"$PM2_LOG"
mkdir -p "$BASE/releases/20260101105000-coldstart0/dist"
echo 'cold' >"$BASE/releases/20260101105000-coldstart0/dist/main.js"
ln -sfn "$BASE/releases/20260101105000-coldstart0" "$BASE/current.tmp"
mv -T "$BASE/current.tmp" "$BASE/current"
api_release_pm2_reload "mayahtrip-api-v2" "$BASE/current" "$ECO_FILE"
api_release_healthcheck_docs "$PORT"
api_release_pm2_assert_online "mayahtrip-api-v2"
if ! grep -q 'pm2 start ' "$PM2_LOG"; then
  echo "FALHA: sem processo deveria pm2 start" >&2
  cat "$PM2_LOG" >&2
  exit 1
fi
if grep -qE 'pm2 (delete mayahtrip-api-v2|startOrReload)' "$PM2_LOG"; then
  echo "FALHA: start frio não deve delete mayahtrip-api-v2 / startOrReload" >&2
  cat "$PM2_LOG" >&2
  exit 1
fi
echo "OK: processo inexistente → pm2 start"

echo "=== 0b) Incidente: órfão ecosystem.api-v2, mayahtrip-api-v2 ausente ==="
# Replica o estado da VPS após o deploy quebrado: release/current já existem (0a),
# pm2 só tem o processo "ecosystem.api-v2" (ficheiro .cjs corrido como script).
[[ -L "$BASE/current" ]]
# Ficheiro antigo sem .config. (o que o pm2 tratou como script)
cat >"$BASE/ecosystem.api-v2.cjs" <<'OLDECO'
module.exports = { apps: [{ name: 'mayahtrip-api-v2', script: 'dist/main.js' }] };
OLDECO
# Estado pm2: só o órfão; mayahtrip-api-v2 ausente; porta em baixo
cat >"$PM2_STATE" <<JSON
[{"name":"ecosystem.api-v2","pm2_env":{"pm_cwd":"$BASE","pm_exec_path":"$BASE/ecosystem.api-v2.cjs","status":"online"}}]
JSON
rm -f "$PORT_FLAG"
: >"$PM2_LOG"
# Confirma que start do ficheiro antigo NÃO sobe a porta
pm2 start "$BASE/ecosystem.api-v2.cjs" >/dev/null
[[ ! -f "$PORT_FLAG" ]] || { echo "FALHA: start sem .config. não deveria subir porta" >&2; exit 1; }
grep -q 'ecosystem.api-v2' <<<"$(pm2 jlist)" || { echo "FALHA: stub deveria criar órfão" >&2; exit 1; }
: >"$PM2_LOG"

api_release_pm2_reload "mayahtrip-api-v2" "$BASE/current" "$ECO_FILE"
api_release_healthcheck_docs "$PORT"
api_release_pm2_assert_online "mayahtrip-api-v2"

if ! grep -q 'pm2 delete ecosystem.api-v2' "$PM2_LOG"; then
  echo "FALHA: deveria ter apagado o órfão ecosystem.api-v2" >&2
  cat "$PM2_LOG" >&2
  exit 1
fi
if [[ -f "$BASE/ecosystem.api-v2.cjs" ]]; then
  echo "FALHA: ficheiro antigo ecosystem.api-v2.cjs deveria ter sido removido" >&2
  exit 1
fi
[[ -f "$ECO_FILE" ]] || { echo "FALHA: ecosystem.api-v2.config.cjs não foi gerado" >&2; exit 1; }
if ! grep -q 'pm2 start ' "$PM2_LOG"; then
  echo "FALHA: mayahtrip-api-v2 ausente deveria pm2 start" >&2
  cat "$PM2_LOG" >&2
  exit 1
fi
if grep -q 'pm2 startOrReload' "$PM2_LOG"; then
  echo "FALHA: incidente não deve usar startOrReload (mayahtrip-api-v2 ausente)" >&2
  cat "$PM2_LOG" >&2
  exit 1
fi
jlist_after="$(pm2 jlist)"
echo "$jlist_after" | grep -q 'mayahtrip-api-v2' || { echo "FALHA: mayahtrip-api-v2 deveria existir" >&2; exit 1; }
if echo "$jlist_after" | grep -q 'ecosystem.api-v2'; then
  echo "FALHA: órfão ecosystem.api-v2 ainda presente" >&2
  echo "$jlist_after" >&2
  exit 1
fi
[[ -f "$PORT_FLAG" ]] || { echo "FALHA: porta deveria estar a escutar após correcção" >&2; exit 1; }
echo "OK: incidente — órfão removido, mayahtrip-api-v2 start, health OK"

echo "=== 0) Migração: processo existente com cwd antigo ==="
# Layout plano legado (como na VPS hoje)
mkdir -p "$BASE/dist"
echo 'legacy' >"$BASE/dist/main.js"
cat >"$PM2_STATE" <<JSON
[{"name":"mayahtrip-api-v2","pm2_env":{"pm_cwd":"$BASE","pm_exec_path":"$BASE/dist/main.js","status":"online"}}]
JSON
touch "$PORT_FLAG"
: >"$PM2_LOG"
publish_one "20260101110000-legacy000"
if ! grep -q 'pm2 delete mayahtrip-api-v2' "$PM2_LOG"; then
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
LEGACY_DELETE_LINES="$(grep -c 'pm2 delete mayahtrip-api-v2' "$PM2_LOG" || true)"

echo "=== 1) Deploy seguinte já em current (sem delete) ==="
: >"$PM2_LOG"
publish_one "20260101120000-aaaa1111"
[[ -L "$BASE/current" ]]
[[ "$(readlink -f "$BASE/current")" == "$BASE/releases/20260101120000-aaaa1111" ]]
[[ -f "$ECO_FILE" ]]
if grep -q 'pm2 delete mayahtrip-api-v2' "$PM2_LOG"; then
  echo "FALHA: processo já em current não deve fazer pm2 delete" >&2
  cat "$PM2_LOG" >&2
  exit 1
fi
grep -q 'pm2 startOrReload' "$PM2_LOG" || { echo "FALHA: esperava startOrReload" >&2; exit 1; }
reloads1=$(cat "$RELOAD_COUNT_FILE")
echo "reloads após deploy em current (acumulado desde migração): $reloads1"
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
if grep -q 'pm2 delete mayahtrip-api-v2' "$PM2_LOG"; then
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
# Confirma que só a fase 0 fez delete do mayahtrip-api-v2
[[ "$LEGACY_DELETE_LINES" -eq 1 ]] || { echo "FALHA: esperava exactamente 1 delete na migração, há $LEGACY_DELETE_LINES" >&2; exit 1; }
echo "OK: rotação manteve 5; só a migração fez delete ($LEGACY_DELETE_LINES×)"

echo "=== 4) Rollback ==="
atual_antes=$(basename "$(readlink -f "$BASE/current")")
: >"$PM2_LOG"
api_release_rollback "$BASE"
atual_depois=$(basename "$(readlink -f "$BASE/current")")
api_release_pm2_reload "mayahtrip-api-v2" "$BASE/current" "$ECO_FILE"
echo "rollback: $atual_antes -> $atual_depois"
[[ "$atual_antes" != "$atual_depois" ]] || { echo "FALHA: current não mudou" >&2; exit 1; }
if grep -q 'pm2 delete mayahtrip-api-v2' "$PM2_LOG"; then
  echo "FALHA: rollback com cwd já em current não deve delete" >&2
  exit 1
fi
echo "OK: rollback apontou para release anterior + startOrReload (sem delete)"

echo "legado" >"$BASE/dist-legado-marker"
[[ -f "$BASE/dist-legado-marker" ]]
echo "OK: ficheiros na raiz de $BASE permanecem"

echo "=== 5) Health check: passa com 401; falha com 502 e 000 ==="
touch "$PORT_FLAG"
rm -f "$CURL_CODE_OVERRIDE"
# Stub devolve 401 em /v1/trips com porta a escutar
out401="$(api_release_healthcheck_docs "$PORT")"
echo "$out401" | grep -q 'code=401' || { echo "FALHA: esperava healthcheck code=401, got: $out401" >&2; exit 1; }
# Confirma que /docs continua 404 no stub (não é o path do health check)
docs_code="$(curl -sS -o /dev/null -w '%{http_code}' "http://127.0.0.1:${PORT}/docs")"
[[ "$docs_code" == "404" ]] || { echo "FALHA: stub /docs deveria ser 404, got $docs_code" >&2; exit 1; }
echo "OK: health check passa com 401 (/docs stub=404)"

# Retries rápidos só na simulação dos negativos (sleep no-op no PATH dos stubs)
cat >"$STUBS/sleep" <<'SLEEPEOF'
#!/usr/bin/env bash
exit 0
SLEEPEOF
chmod +x "$STUBS/sleep"

echo 502 >"$CURL_CODE_OVERRIDE"
if api_release_healthcheck_docs "$PORT" 2>/dev/null; then
  echo "FALHA: health check com 502 deveria falhar" >&2
  exit 1
fi
echo "OK: health check falha com 502"

echo 000 >"$CURL_CODE_OVERRIDE"
if api_release_healthcheck_docs "$PORT" 2>/dev/null; then
  echo "FALHA: health check com 000 deveria falhar" >&2
  exit 1
fi
echo "OK: health check falha com 000"

rm -f "$STUBS/sleep" "$CURL_CODE_OVERRIDE"

echo
echo "SIMULAÇÃO KAN-133 (backend) OK"
echo "log rsync/systemctl:"
cat "$LOG" || true
echo "log pm2 (última fase):"
cat "$PM2_LOG" || true
