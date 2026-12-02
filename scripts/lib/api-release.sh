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

# Gera ecosystem e faz startOrReload (graceful). Fallback: pm2 reload / start.
api_release_pm2_reload() {
  local name="$1" cwd="$2" eco_file="${3:-}"
  local cleanup=0
  if [[ -z "$eco_file" ]]; then
    eco_file="$(mktemp --suffix=.cjs)"
    cleanup=1
  fi
  # Escapar aspas simples para literal JS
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
  if pm2 startOrReload "$eco_file" --update-env; then
    echo "pm2 startOrReload OK ($name cwd=$cwd)"
  else
    echo "AVISO: startOrReload falhou — tentando pm2 reload / start" >&2
    if pm2 describe "$name" >/dev/null 2>&1; then
      pm2 reload "$name" --update-env
    else
      pm2 start dist/main.js --name "$name" --cwd "$cwd"
    fi
  fi
  pm2 save
  if [[ "$cleanup" -eq 1 ]]; then
    rm -f "$eco_file"
  fi
}
