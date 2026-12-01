#!/usr/bin/env bash
# Aplica geo + places relevantes (Overpass).
# NÃO rode o pacote completo (200 cidades / 5k places) no Postgres local —
# estoura disco/memória. Em local use no máximo --limit-cities 10.
# Gere antes: python3 generate-places-relevant.py --limit-cities 10
set -euo pipefail

ROOT="$(cd "$(dirname "$0")" && pwd)"
SQL_GEO="$ROOT/sql/05-geo-relevant-cities.sql"
SQL_PLACES="$ROOT/sql/06-places-relevant.sql"
DRY_RUN="${DRY_RUN:-1}"
DB_HOST="${DB_HOST:-127.0.0.1}"
DB_PORT="${DB_PORT:-5432}"
DB_NAME="${DB_NAME:-mayahtrip}"
DB_USERNAME="${DB_USERNAME:-mayahtrip}"
DB_PASSWORD="${DB_PASSWORD:-mayahtrip}"

psql_run() {
  local file="$1"
  if command -v psql >/dev/null; then
    PGPASSWORD="$DB_PASSWORD" psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USERNAME" -d "$DB_NAME" -v ON_ERROR_STOP=1 -f "$file"
  elif command -v docker >/dev/null && docker ps --format '{{.Names}}' | grep -qx 'mayahtrip-postgres-1'; then
    docker exec -i mayahtrip-postgres-1 psql -U "$DB_USERNAME" -d "$DB_NAME" -v ON_ERROR_STOP=1 < "$file"
  else
    echo "faltando psql (ou container mayahtrip-postgres-1)" >&2
    exit 1
  fi
}

[[ -f "$SQL_GEO" ]] || { echo "gere antes: python3 generate-places-relevant.py" >&2; exit 1; }
[[ -f "$SQL_PLACES" ]] || { echo "faltando $SQL_PLACES — rode o generate até o fim" >&2; exit 1; }

echo "— geo $(wc -c < "$SQL_GEO") bytes —"
echo "— places $(wc -c < "$SQL_PLACES") bytes —"

if [[ "$DRY_RUN" == "1" ]]; then
  echo "DRY_RUN=1 — nada aplicado. Use DRY_RUN=0 para gravar."
  exit 0
fi

echo "aplicando geo…"
psql_run "$SQL_GEO"
echo "aplicando places…"
psql_run "$SQL_PLACES"
echo "seed places relevantes ok."
