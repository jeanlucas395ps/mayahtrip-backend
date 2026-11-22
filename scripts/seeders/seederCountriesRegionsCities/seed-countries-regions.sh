#!/usr/bin/env bash
# Aplica continentes + países + regiões (SQL concreto com i18n).
# DRY_RUN=1 só lista; DRY_RUN=0 aplica no Postgres.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")" && pwd)"
DRY_RUN="${DRY_RUN:-1}"
DB_HOST="${DB_HOST:-127.0.0.1}"
DB_PORT="${DB_PORT:-5432}"
DB_NAME="${DB_NAME:-mayahtrip}"
DB_USERNAME="${DB_USERNAME:-mayahtrip}"
DB_PASSWORD="${DB_PASSWORD:-mayahtrip}"

FILES=(
  "$ROOT/sql/00-continents.sql"
  "$ROOT/sql/01-countries.sql"
  "$ROOT/sql/02-regions.sql"
)

for f in "${FILES[@]}"; do
  [[ -f "$f" ]] || { echo "faltando $f" >&2; exit 1; }
  echo "— $(basename "$f") ($(wc -c < "$f") bytes)"
done

if [[ "$DRY_RUN" == "1" ]]; then
  echo "DRY_RUN=1 — nada aplicado. Use DRY_RUN=0 para gravar no banco."
  exit 0
fi

command -v psql >/dev/null || { echo "faltando psql" >&2; exit 1; }
for f in "${FILES[@]}"; do
  echo "aplicando $f ..."
  PGPASSWORD="$DB_PASSWORD" psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USERNAME" -d "$DB_NAME" -v ON_ERROR_STOP=1 -f "$f"
done
echo "países/regiões ok."
