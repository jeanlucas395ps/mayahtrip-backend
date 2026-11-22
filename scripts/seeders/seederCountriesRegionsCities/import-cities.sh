#!/usr/bin/env bash
# Importa cidades do JSON MayahTrip (cities500.sample.json ou cities500.mayahtrip.json)
# para geography.cities + geographic_translations + geographic_aliases.
#
# Uso:
#   ./import-cities.sh                         # sample de 5 cidades, DRY_RUN=1
#   DRY_RUN=0 ./import-cities.sh               # aplica no Postgres local
#   CITIES_JSON=./data/cities500.mayahtrip.json LIMIT=100 ./import-cities.sh
#   CITIES_JSON_URL=https://... ./import-cities.sh
#
# Requer: jq, psql (só se DRY_RUN=0), uuidgen ou python3
set -euo pipefail

ROOT="$(cd "$(dirname "$0")" && pwd)"
DRY_RUN="${DRY_RUN:-1}"
LIMIT="${LIMIT:-0}"
CITIES_JSON="${CITIES_JSON:-$ROOT/data/cities500.sample.json}"
CITIES_JSON_URL="${CITIES_JSON_URL:-}"
OUT_SQL="${OUT_SQL:-$ROOT/sql/03-cities.generated.sql}"

DB_HOST="${DB_HOST:-127.0.0.1}"
DB_PORT="${DB_PORT:-5432}"
DB_NAME="${DB_NAME:-mayahtrip}"
DB_USERNAME="${DB_USERNAME:-mayahtrip}"
DB_PASSWORD="${DB_PASSWORD:-mayahtrip}"

need() { command -v "$1" >/dev/null 2>&1 || { echo "faltando: $1" >&2; exit 1; }; }
need jq
need python3

TMP_JSON="$(mktemp)"
cleanup() { rm -f "$TMP_JSON"; }
trap cleanup EXIT

if [[ -n "$CITIES_JSON_URL" ]]; then
  echo "baixando $CITIES_JSON_URL ..."
  curl -fsSL "$CITIES_JSON_URL" -o "$TMP_JSON"
else
  cp "$CITIES_JSON" "$TMP_JSON"
fi

COUNT="$(jq 'length' "$TMP_JSON")"
if [[ "$LIMIT" != "0" ]]; then
  python3 - "$TMP_JSON" "$LIMIT" <<'PY'
import json, sys
path, limit = sys.argv[1], int(sys.argv[2])
data = json.load(open(path, encoding='utf-8'))
json.dump(data[:limit], open(path, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
print(f"limitando a {min(limit, len(data))} de {len(data)} cidades", file=sys.stderr)
PY
  COUNT="$(jq 'length' "$TMP_JSON")"
fi

echo "gerando SQL para $COUNT cidades → $OUT_SQL"

python3 - "$TMP_JSON" "$OUT_SQL" <<'PY'
import json, sys, uuid
from pathlib import Path

src, out = Path(sys.argv[1]), Path(sys.argv[2])
cities = json.loads(src.read_text(encoding='utf-8'))

def sql_str(s: str) -> str:
    return "'" + str(s).replace("'", "''") + "'"

def uid(key: str) -> str:
    return str(uuid.uuid5(uuid.NAMESPACE_URL, f"mayahtrip:geo:{key}"))

lines = [
    "-- Cidades geradas a partir do JSON MayahTrip (cities500 + alternate names).\n",
    "-- Idempotente por geonameId estável (UUID v5) + nome/país.\n",
    "BEGIN;\n",
]

for c in cities:
    gid = c["geonameId"]
    name = c["name"]
    iso2 = c["iso2"]
    region = c.get("regionName")
    lat = c.get("latitude")
    lon = c.get("longitude")
    tz = c.get("timezone")
    city_id = uid(f"city:{gid}")

    lat_sql = "NULL" if lat is None else str(lat)
    lon_sql = "NULL" if lon is None else str(lon)
    tz_sql = "NULL" if not tz else sql_str(tz)

    if region:
        lines.append(f"""INSERT INTO geography.cities (id, country_id, region_id, name, latitude, longitude, timezone)
SELECT {sql_str(city_id)}, p.id, rg.id, {sql_str(name)}, {lat_sql}, {lon_sql}, {tz_sql}
FROM geography.countries p
LEFT JOIN geography.regions rg
  ON rg.country_id = p.id AND rg.name = {sql_str(region)} AND rg.region_type = 'admin1'
WHERE p.iso2 = {sql_str(iso2)}
  AND NOT EXISTS (
    SELECT 1 FROM geography.cities ci
    WHERE ci.id = {sql_str(city_id)}
       OR (ci.country_id = p.id AND lower(ci.name) = lower({sql_str(name)}))
  );
""")
    else:
        lines.append(f"""INSERT INTO geography.cities (id, country_id, region_id, name, latitude, longitude, timezone)
SELECT {sql_str(city_id)}, p.id, NULL, {sql_str(name)}, {lat_sql}, {lon_sql}, {tz_sql}
FROM geography.countries p
WHERE p.iso2 = {sql_str(iso2)}
  AND NOT EXISTS (
    SELECT 1 FROM geography.cities ci
    WHERE ci.id = {sql_str(city_id)}
       OR (ci.country_id = p.id AND lower(ci.name) = lower({sql_str(name)}))
  );
""")

    translations = c.get("translations") or {}
    for loc, translated in translations.items():
        if not translated:
            continue
        lines.append(f"""INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT {sql_str(uid(f"city-tr:{gid}:{loc}"))}, 'city', ci.id, {sql_str(loc)}, {sql_str(translated)}
FROM geography.cities ci
WHERE ci.id = {sql_str(city_id)}
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'city' AND t.entity_id = ci.id AND t.locale = {sql_str(loc)}
  );
""")

    seen = {name.lower()}
    for i, alias in enumerate(c.get("aliases") or []):
        if not alias or alias.lower() in seen:
            continue
        seen.add(alias.lower())
        lines.append(f"""INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT {sql_str(uid(f"city-al:{gid}:{i}:{alias}"))}, 'city', ci.id, {sql_str(alias)}, NULL
FROM geography.cities ci
WHERE ci.id = {sql_str(city_id)}
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'city' AND a.entity_id = ci.id AND lower(a.alias) = lower({sql_str(alias)})
  );
""")
    # aliases também a partir das translations (Londres ↔ London)
    for loc, translated in translations.items():
        if not translated or translated.lower() in seen:
            continue
        seen.add(translated.lower())
        lines.append(f"""INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT {sql_str(uid(f"city-al-tr:{gid}:{loc}:{translated}"))}, 'city', ci.id, {sql_str(translated)}, {sql_str(loc)}
FROM geography.cities ci
WHERE ci.id = {sql_str(city_id)}
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'city' AND a.entity_id = ci.id AND lower(a.alias) = lower({sql_str(translated)})
  );
""")

lines.append("COMMIT;\n")
out.write_text("".join(lines), encoding="utf-8")
print(f"ok: {len(cities)} cidades → {out}")
PY

if [[ "$DRY_RUN" == "1" ]]; then
  echo "DRY_RUN=1 — SQL gerado, não aplicado no banco."
  echo "primeiras linhas:"
  head -n 40 "$OUT_SQL"
  echo "..."
  echo "aliases Londres/London presentes?"
  grep -n "Londres\|London\|Lisboa\|Lisbon\|Madri\|Madrid" "$OUT_SQL" | head -n 30
  exit 0
fi

need psql
echo "aplicando $OUT_SQL em $DB_NAME@$DB_HOST ..."
PGPASSWORD="$DB_PASSWORD" psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USERNAME" -d "$DB_NAME" -v ON_ERROR_STOP=1 -f "$OUT_SQL"
echo "import concluído."
