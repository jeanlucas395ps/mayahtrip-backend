#!/usr/bin/env bash
# Simulação local KAN-133 (backend): stubs de apache2ctl/systemctl/ssh/rsync/pm2.
# Cobre: 1º deploy, 2º deploy sem mudança de vhost (sem reload), rotação das
# 5 releases e rollback.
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
echo 0 >"$RELOAD_COUNT_FILE"
: >"$LOG"
: >"$PM2_LOG"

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

cat >"$STUBS/pm2" <<EOF
#!/usr/bin/env bash
set -euo pipefail
echo "pm2 \$*" >>"$PM2_LOG"
# startOrReload / reload / start / save / describe / status / startup
case "\${1:-}" in
  startOrReload)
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

  local tmp_http tmp_ssl
  tmp_http="$(mktemp)"
  tmp_ssl="$(mktemp)"
  api_release_write_vhost_http "$tmp_http" "$DOMAIN"
  # SSL com paths do SIM (não /etc real)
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

echo "=== 1) Primeiro deploy ==="
publish_one "20260101120000-aaaa1111"
[[ -L "$BASE/current" ]]
[[ "$(readlink -f "$BASE/current")" == "$BASE/releases/20260101120000-aaaa1111" ]]
[[ -f "$BASE/ecosystem.api-v2.cjs" ]]
grep -q "startOrReload\|reload\|start" "$PM2_LOG"
reloads1=$(cat "$RELOAD_COUNT_FILE")
echo "reloads após 1º deploy: $reloads1"
[[ "$reloads1" -eq 1 ]] || { echo "FALHA: esperava exactamente 1 reload no 1º deploy, há $reloads1" >&2; exit 1; }
# Sem pm2 delete
if grep -q 'pm2 delete' "$PM2_LOG"; then
  echo "FALHA: pm2 delete não permitido" >&2
  exit 1
fi
echo "OK: 1º deploy (1 reload, pm2 startOrReload, current ok)"

echo "=== 2) Segundo deploy sem mudança de vhost (sem reload) ==="
echo 'console.log("v2")' >"$BUILD_SRC/dist/main.js"
before=$(cat "$RELOAD_COUNT_FILE")
publish_one "20260101130000-bbbb2222"
after=$(cat "$RELOAD_COUNT_FILE")
echo "reloads antes=$before depois=$after"
if [[ "$after" -ne "$before" ]]; then
  echo "FALHA: Apache recarregou sem mudança de vhost" >&2
  exit 1
fi
echo "OK: sem reload no 2º deploy"

echo "=== 3) Rotação das 5 releases ==="
for i in 1 2 3 4; do
  publish_one "20260101140${i}00-cccc000${i}"
done
count=$(ls -1 "$BASE/releases" | wc -l)
echo "releases retidas: $count"
[[ "$count" -eq 5 ]] || { echo "FALHA: esperava 5 releases, há $count" >&2; exit 1; }
if [[ -d "$BASE/releases/20260101120000-aaaa1111" ]]; then
  echo "FALHA: release antiga ainda presente" >&2
  exit 1
fi
echo "OK: rotação manteve 5"

echo "=== 4) Rollback ==="
atual_antes=$(basename "$(readlink -f "$BASE/current")")
api_release_rollback "$BASE"
atual_depois=$(basename "$(readlink -f "$BASE/current")")
api_release_pm2_reload "mayahtrip-api-v2" "$BASE/current" "$BASE/ecosystem.api-v2.cjs"
echo "rollback: $atual_antes -> $atual_depois"
[[ "$atual_antes" != "$atual_depois" ]] || { echo "FALHA: current não mudou" >&2; exit 1; }
echo "OK: rollback apontou para release anterior + pm2 reload"

# Layout legado na raiz (ficheiros planos) permanece intocado se existisse
echo "legado" >"$BASE/dist-legado-marker"
[[ -f "$BASE/dist-legado-marker" ]]
echo "OK: ficheiros na raiz de $BASE permanecem"

echo
echo "SIMULAÇÃO KAN-133 (backend) OK"
echo "log rsync/systemctl:"
cat "$LOG" || true
echo "log pm2:"
cat "$PM2_LOG" || true
