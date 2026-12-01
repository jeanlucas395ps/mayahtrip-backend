#!/usr/bin/env bash
# Marca as 200 cidades mais relevantes (is_relevant + relevant_sort).
# Requer: migration CidadesRelevantes + cidades já importadas.
# DRY_RUN=1 só lista; DRY_RUN=0 aplica.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")" && pwd)"
SQL="$ROOT/sql/04-cities-relevant.sql"
DRY_RUN="${DRY_RUN:-1}"
DB_HOST="${DB_HOST:-127.0.0.1}"
DB_PORT="${DB_PORT:-5432}"
DB_NAME="${DB_NAME:-mayahtrip}"
DB_USERNAME="${DB_USERNAME:-mayahtrip}"
DB_PASSWORD="${DB_PASSWORD:-mayahtrip}"

[[ -f "$SQL" ]] || { echo "faltando $SQL" >&2; exit 1; }
echo "— $(basename "$SQL") ($(wc -c < "$SQL") bytes) — 200 cidades via geonameId"

if [[ "$DRY_RUN" == "1" ]]; then
  echo "DRY_RUN=1 — nada aplicado. Use DRY_RUN=0 para gravar no banco."
  exit 0
fi

echo "aplicando $SQL ..."
if command -v psql >/dev/null; then
  PGPASSWORD="$DB_PASSWORD" psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USERNAME" -d "$DB_NAME" -v ON_ERROR_STOP=1 -f "$SQL"
elif command -v docker >/dev/null && docker ps --format '{{.Names}}' | grep -qx 'mayahtrip-postgres-1'; then
  docker exec -i mayahtrip-postgres-1 psql -U "$DB_USERNAME" -d "$DB_NAME" -v ON_ERROR_STOP=1 < "$SQL"
else
  echo "faltando psql (ou container mayahtrip-postgres-1)" >&2
  exit 1
fi
echo "cidades relevantes ok."
