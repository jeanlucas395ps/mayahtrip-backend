#!/usr/bin/env bash
# Funções partilhadas de publicação atómica / vhost / pm2 (KAN-133).
# Destinado a ser sourced no remoto ou na simulação local.

api_release_swap_current() {
  local base="$1" rel="$2" keep="${3:-5}"
  local tmp="$base/current.tmp"
  mkdir -p "$base/releases"
  ln -sfn "$rel" "$tmp"
  mv -T "$tmp" "$base/current"
  local -a all=()
  # Ordenação lexicográfica = cronológica para AAAAMMDDHHMMSS-sha
  while IFS= read -r line; do
    all+=("$line")
  done < <(ls -1 "$base/releases" 2>/dev/null | sort)
  local count=${#all[@]}
  if (( count > keep )); then
    local drop=$(( count - keep ))
    local i
    for ((i = 0; i < drop; i++)); do
      rm -rf "$base/releases/${all[i]}"
    done
  fi
  printf 'current -> %s (releases=%s)\n' "$(readlink -f "$base/current")" "$(ls -1 "$base/releases" | wc -l)"
}

api_release_rollback() {
  local base="$1"
  local current="$base/current"
  local releases="$base/releases"
  [[ -d "$releases" ]] || { echo "ERRO: releases inexistente: $releases" >&2; return 1; }
  local -a all=()
  while IFS= read -r line; do
    all+=("$line")
  done < <(ls -1 "$releases" | sort)
  if (( ${#all[@]} < 2 )); then
    echo "ERRO: precisam de pelo menos 2 releases (há ${#all[@]})" >&2
    return 1
  fi
  local atual
  if [[ -L "$current" ]]; then
    atual="$(basename "$(readlink -f "$current")")"
  else
    atual="${all[-1]}"
  fi
  local anterior="" i
  for ((i = ${#all[@]} - 1; i >= 0; i--)); do
    if [[ "${all[i]}" != "$atual" ]]; then
      anterior="${all[i]}"
      break
    fi
  done
  [[ -n "$anterior" ]] || { echo "ERRO: release anterior não encontrada" >&2; return 1; }
  local alvo="$releases/$anterior"
  local tmp="$base/current.tmp"
  ln -sfn "$alvo" "$tmp"
  mv -T "$tmp" "$current"
  echo "Rollback OK: current -> $alvo (antes: $atual)"
}

api_release_write_vhost_http() {
  local dest="$1" domain="$2"
  cat >"$dest" <<HTTP
<VirtualHost *:80>
    ServerName ${domain}
    ServerAlias www.${domain}
    RewriteEngine on
    RewriteCond %{SERVER_NAME} =www.${domain} [OR]
    RewriteCond %{SERVER_NAME} =${domain}
    RewriteRule ^ https://%{SERVER_NAME}%{REQUEST_URI} [END,NE,R=permanent]
</VirtualHost>
HTTP
}

api_release_write_vhost_ssl() {
  local dest="$1" domain="$2" port="${3:-3000}"
  cat >"$dest" <<SSL
<IfModule mod_ssl.c>
<VirtualHost *:443>
    ServerName ${domain}
    ServerAlias www.${domain}

    ProxyPreserveHost On
    RequestHeader set X-Forwarded-Proto "https"
    ProxyPass / http://127.0.0.1:${port}/
    ProxyPassReverse / http://127.0.0.1:${port}/

    ErrorLog \${APACHE_LOG_DIR}/api-v2-error.log
    CustomLog \${APACHE_LOG_DIR}/api-v2-access.log combined

    SSLCertificateFile /etc/letsencrypt/live/${domain}/fullchain.pem
    SSLCertificateKeyFile /etc/letsencrypt/live/${domain}/privkey.pem
    Include /etc/letsencrypt/options-ssl-apache.conf
</VirtualHost>
</IfModule>
SSL
}

api_release_copy_vhost() {
  local src="$1" dest="$2"
  if command -v sudo >/dev/null 2>&1 && sudo -n true 2>/dev/null; then
    sudo cp "$src" "$dest"
  else
    cp "$src" "$dest"
  fi
}

# Aplica HTTP e SSL: um único configtest + um único reload se algum mudou.
# Echoa "reload" ou "skip" na última linha. Se configtest falhar, restaura e aborta.
api_release_apply_vhosts() {
  local http_dest="$1" http_src="$2" ssl_dest="${3:-}" ssl_src="${4:-}"
  local bak_http="" bak_ssl=""
  local http_changed=0 ssl_changed=0

  if [[ -f "$http_dest" ]] && cmp -s "$http_src" "$http_dest"; then
    echo "vhost inalterado: $http_dest"
  else
    if [[ -f "$http_dest" ]]; then
      bak_http="$(mktemp)"
      cp -a "$http_dest" "$bak_http"
    fi
    api_release_copy_vhost "$http_src" "$http_dest"
    echo "vhost preparado: $http_dest"
    http_changed=1
  fi

  if [[ -n "$ssl_dest" && -n "$ssl_src" && -f "$ssl_src" ]]; then
    if [[ -f "$ssl_dest" ]] && cmp -s "$ssl_src" "$ssl_dest"; then
      echo "vhost inalterado: $ssl_dest"
    else
      if [[ -f "$ssl_dest" ]]; then
        bak_ssl="$(mktemp)"
        cp -a "$ssl_dest" "$bak_ssl"
      fi
      api_release_copy_vhost "$ssl_src" "$ssl_dest"
      echo "vhost preparado: $ssl_dest"
      ssl_changed=1
    fi
  fi

  if [[ "$http_changed" -eq 0 && "$ssl_changed" -eq 0 ]]; then
    echo "vhosts idênticos — sem configtest/reload"
    echo "skip"
    return 0
  fi

  local cfg_ok=0
  if command -v sudo >/dev/null 2>&1 && sudo -n true 2>/dev/null; then
    sudo apache2ctl configtest && cfg_ok=1 || cfg_ok=0
  else
    apache2ctl configtest && cfg_ok=1 || cfg_ok=0
  fi

  if [[ "$cfg_ok" -ne 1 ]]; then
    echo "configtest FALHOU — restaurando vhosts anteriores" >&2
    if [[ "$http_changed" -eq 1 ]]; then
      if [[ -n "$bak_http" ]]; then
        api_release_copy_vhost "$bak_http" "$http_dest"
        rm -f "$bak_http"
      else
        if command -v sudo >/dev/null 2>&1 && sudo -n true 2>/dev/null; then
          sudo rm -f "$http_dest"
        else
          rm -f "$http_dest"
        fi
      fi
    fi
    if [[ "$ssl_changed" -eq 1 && -n "$ssl_dest" ]]; then
      if [[ -n "$bak_ssl" ]]; then
        api_release_copy_vhost "$bak_ssl" "$ssl_dest"
        rm -f "$bak_ssl"
      else
        if command -v sudo >/dev/null 2>&1 && sudo -n true 2>/dev/null; then
          sudo rm -f "$ssl_dest"
        else
          rm -f "$ssl_dest"
        fi
      fi
    fi
    return 1
  fi

  [[ -n "$bak_http" ]] && rm -f "$bak_http"
  [[ -n "$bak_ssl" ]] && rm -f "$bak_ssl"

  if command -v sudo >/dev/null 2>&1 && sudo -n true 2>/dev/null; then
    sudo systemctl reload apache2
  else
    systemctl reload apache2
  fi
  echo "vhosts actualizados e Apache recarregado (1×)"
  echo "reload"
}

# Lê pm2 jlist e imprime "pm_cwd<TAB>pm_exec_path" do processo com o nome dado.
# Exit 1 se o processo não existir. Prefer jq; fallback node -e.
api_release_pm2_inspect() {
  local name="$1"
  local json
  json="$(pm2 jlist 2>/dev/null || echo '[]')"
  if command -v jq >/dev/null 2>&1; then
    local row
    row="$(printf '%s' "$json" | jq -r --arg n "$name" '
      .[] | select(.name == $n) | "\(.pm2_env.pm_cwd // "")\t\(.pm2_env.pm_exec_path // "")"
    ' | head -1)"
    [[ -n "$row" ]] || return 1
    printf '%s\n' "$row"
    return 0
  fi
  node -e '
const name = process.argv[1];
let apps;
try { apps = JSON.parse(process.argv[2] || "[]"); } catch { process.exit(1); }
const app = (apps || []).find((a) => a && a.name === name);
if (!app || !app.pm2_env) process.exit(1);
const cwd = app.pm2_env.pm_cwd || "";
const execPath = app.pm2_env.pm_exec_path || "";
process.stdout.write(cwd + "\t" + execPath + "\n");
' "$name" "$json"
}

# True se o processo já corre sob o layout atómico (cwd/current).
# Aceita cwd literal "$desired" ou o destino resolvido do symlink current;
# exec_path deve estar sob current (literal ou resolvido).
api_release_pm2_on_current() {
  local desired="$1" pm_cwd="$2" pm_exec="$3"
  local desired_real="" cwd_real=""
  desired_real="$(readlink -f "$desired" 2>/dev/null || true)"
  cwd_real="$(readlink -f "$pm_cwd" 2>/dev/null || true)"

  local cwd_ok=0
  if [[ "$pm_cwd" == "$desired" ]]; then
    cwd_ok=1
  elif [[ -n "$desired_real" && -n "$cwd_real" && "$cwd_real" == "$desired_real" ]]; then
    cwd_ok=1
  fi
  [[ "$cwd_ok" -eq 1 ]] || return 1

  local exec_ok=0
  if [[ -n "$pm_exec" ]]; then
    case "$pm_exec" in
      "$desired"/*|"$desired") exec_ok=1 ;;
    esac
    if [[ "$exec_ok" -eq 0 && -n "$desired_real" ]]; then
      case "$pm_exec" in
        "$desired_real"/*|"$desired_real") exec_ok=1 ;;
      esac
    fi
  fi
  [[ "$exec_ok" -eq 1 ]]
}

# Gera ecosystem e aplica start / migração única (delete+start) / startOrReload.
# IMPORTANTE: pm2 startOrReload/reload NÃO altera cwd nem script de um processo
# já existente — por isso a migração do layout plano exige delete+start uma vez.
# O ficheiro ecosystem DEVE conter ".config." no nome (ex.: ecosystem.api-v2.config.cjs);
# sem isso o pm2 trata o ficheiro como script e o processo fica com o nome do ficheiro.
api_release_pm2_reload() {
  local name="$1" cwd="$2" eco_file="${3:-}"
  local cleanup=0
  if [[ -z "$eco_file" ]]; then
    eco_file="$(mktemp --suffix=.config.cjs)"
    cleanup=1
  fi

  # Incidente KAN-133: órfão "ecosystem.api-v2" (ficheiro .cjs tratado como script).
  if api_release_pm2_inspect "ecosystem.api-v2" >/dev/null 2>&1; then
    pm2 delete "ecosystem.api-v2" >/dev/null 2>&1 || true
    echo "pm2 delete órfão ecosystem.api-v2"
  fi
  local old_eco
  old_eco="$(dirname "$eco_file")/ecosystem.api-v2.cjs"
  if [[ -f "$old_eco" ]]; then
    rm -f "$old_eco"
    echo "removido ecosystem antigo: $old_eco"
  fi

  local name_js cwd_js
  name_js="${name//\'/\\\'}"
  cwd_js="${cwd//\'/\\\'}"
  cat >"$eco_file" <<ECO
module.exports = {
  apps: [{
    name: '${name_js}',
    script: 'dist/main.js',
    cwd: '${cwd_js}',
    instances: 1,
    exec_mode: 'fork',
    env: { NODE_ENV: 'production' },
  }],
};
ECO

  local inspected="" pm_cwd="" pm_exec=""
  if inspected="$(api_release_pm2_inspect "$name")"; then
    pm_cwd="${inspected%%$'\t'*}"
    pm_exec="${inspected#*$'\t'}"
    if api_release_pm2_on_current "$cwd" "$pm_cwd" "$pm_exec"; then
      pm2 startOrReload "$eco_file" --update-env
      echo "pm2 startOrReload OK ($name cwd=$cwd)"
    else
      echo "AVISO: pm2 cwd/exec fora de $cwd (cwd=${pm_cwd:-vazio} exec=${pm_exec:-vazio}) — migração única: delete + start (restart único)" >&2
      pm2 delete "$name" >/dev/null 2>&1 || true
      pm2 start "$eco_file"
      echo "pm2 migração única OK ($name agora cwd=$cwd)"
    fi
  else
    pm2 start "$eco_file"
    echo "pm2 start OK ($name cwd=$cwd) — processo novo"
  fi

  pm2 save
  if [[ "$cleanup" -eq 1 ]]; then
    rm -f "$eco_file"
  fi
}

# Lista processos pm2 (nome + status) e falha se $name não estiver online.
api_release_pm2_assert_online() {
  local name="$1"
  local json
  json="$(pm2 jlist 2>/dev/null || echo '[]')"
  echo "pm2 processos (nome status):"
  if command -v jq >/dev/null 2>&1; then
    printf '%s' "$json" | jq -r '.[] | "  \(.name) \(.pm2_env.status // "unknown")"'
    local st
    st="$(printf '%s' "$json" | jq -r --arg n "$name" '
      .[] | select(.name == $n) | .pm2_env.status // empty
    ' | head -1)"
    if [[ "$st" != "online" ]]; then
      echo "ERRO: processo pm2 '$name' não está online (status=${st:-ausente})" >&2
      return 1
    fi
  else
    if ! node -e '
const name = process.argv[1];
let apps;
try { apps = JSON.parse(process.argv[2] || "[]"); } catch { process.exit(1); }
for (const a of apps || []) {
  if (!a) continue;
  const status = (a.pm2_env && a.pm2_env.status) || "unknown";
  process.stdout.write("  " + a.name + " " + status + "\n");
}
const app = (apps || []).find((a) => a && a.name === name);
if (!app || !app.pm2_env || app.pm2_env.status !== "online") {
  process.stderr.write("ERRO: processo pm2 \x27" + name + "\x27 não está online\n");
  process.exit(2);
}
' "$name" "$json"; then
      return 1
    fi
  fi
  echo "pm2 assert online OK ($name)"
}

# Healthcheck local após reload. Retenta ~30s. Em falha: mensagem de rollback e exit 1.
# Aceita HTTP 200–499 (API viva, ex.: 401 em /v1/trips). 000 ou >=500 = falha.
# Path: DEPLOY_HEALTH_PATH (default /v1/trips) — /docs só existe em development/test.
api_release_healthcheck_docs() {
  local port="${1:-3000}"
  local path="${DEPLOY_HEALTH_PATH:-/v1/trips}"
  local url="http://127.0.0.1:${port}${path}"
  local i code=000
  for i in $(seq 1 30); do
    code="$(curl -sS -o /dev/null -w '%{http_code}' "$url" 2>/dev/null || echo 000)"
    if [[ "$code" =~ ^[2-4][0-9][0-9]$ ]]; then
      echo "healthcheck=ok code=$code path=$path attempt=$i"
      return 0
    fi
    sleep 1
  done
  echo "ERRO: healthcheck falhou em $url (último HTTP $code) após ~30s." >&2
  echo "A API pode estar em mau estado. Faça rollback:" >&2
  echo "  ./scripts/rollback-teste.sh" >&2
  echo "Ou na VPS: apontar current para a release anterior e pm2 startOrReload do ecosystem." >&2
  return 1
}
