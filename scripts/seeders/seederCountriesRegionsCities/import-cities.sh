#!/usr/bin/env bash
# Importa cidades do JSON cities500 hospedado no GitHub para geography.cities
# (+ translations + aliases). Baixa para arquivo temporário, aplica no Postgres
# e apaga — nada fica no repositório.
#
# Uso:
#   DRY_RUN=0 ./import-cities.sh
#   DRY_RUN=1 ./import-cities.sh          # só baixa, conta e mostra amostra
#   LIMIT=1000 DRY_RUN=0 ./import-cities.sh
#   CITIES_JSON_URL=https://... ./import-cities.sh
#
# Requer: curl, python3, psql
set -euo pipefail

ROOT="$(cd "$(dirname "$0")" && pwd)"
DRY_RUN="${DRY_RUN:-1}"
LIMIT="${LIMIT:-0}"
# Mirror público do cities500 (GeoNames → JSON). CC BY 4.0 GeoNames.
CITIES_JSON_URL="${CITIES_JSON_URL:-https://raw.githubusercontent.com/JulienChebance/geonames-cities-json/master/geonames.json}"

DB_HOST="${DB_HOST:-127.0.0.1}"
DB_PORT="${DB_PORT:-5432}"
DB_NAME="${DB_NAME:-mayahtrip}"
DB_USERNAME="${DB_USERNAME:-mayahtrip}"
DB_PASSWORD="${DB_PASSWORD:-mayahtrip}"

need() { command -v "$1" >/dev/null 2>&1 || { echo "faltando: $1" >&2; exit 1; }; }
need curl
need python3
need psql

TMP_JSON="$(mktemp -t mayahtrip-citiesXXXXXX.json)"
cleanup() { rm -f "$TMP_JSON"; }
trap cleanup EXIT

echo "baixando cities500 JSON (temporário)…"
echo "  $CITIES_JSON_URL"
curl -fL --retry 3 --retry-delay 2 "$CITIES_JSON_URL" -o "$TMP_JSON"
ls -lh "$TMP_JSON"

export TMP_JSON LIMIT DRY_RUN DB_HOST DB_PORT DB_NAME DB_USERNAME DB_PASSWORD

python3 <<'PY'
import json, os, subprocess, sys, uuid
from pathlib import Path

tmp = Path(os.environ["TMP_JSON"])
limit = int(os.environ.get("LIMIT") or "0")
dry = os.environ.get("DRY_RUN", "1") == "1"
db = dict(
    host=os.environ["DB_HOST"],
    port=os.environ["DB_PORT"],
    name=os.environ["DB_NAME"],
    user=os.environ["DB_USERNAME"],
    password=os.environ["DB_PASSWORD"],
)

print("lendo JSON…", flush=True)
cities = json.loads(tmp.read_text(encoding="utf-8"))
if limit > 0:
    cities = cities[:limit]
    print(f"LIMIT={limit} → {len(cities)} cidades", flush=True)
else:
    print(f"{len(cities)} cidades no dump", flush=True)

# Amostra
print("amostra:", cities[0] if cities else None, flush=True)

if dry:
    print("DRY_RUN=1 — nada aplicado. Use DRY_RUN=0 para gravar no banco.")
    sys.exit(0)

# Aliases de nome de país (JSON GitHub → name no nosso seed)
COUNTRY_ALIASES = {
    "cape verde": "cabo verde",
    "czech republic": "czechia",
    "ivory coast": "cote d'ivoire",
    "côte d'ivoire": "cote d'ivoire",
    "macedonia": "north macedonia",
    "republic of macedonia": "north macedonia",
    "swaziland": "eswatini",
    "east timor": "timor-leste",
    "brunei darussalam": "brunei",
    "russia": "russia",
    "russian federation": "russia",
    "south korea": "south korea",
    "korea, south": "south korea",
    "north korea": "north korea",
    "korea, north": "north korea",
    "vietnam": "vietnam",
    "viet nam": "vietnam",
    "syria": "syria",
    "syrian arab republic": "syria",
    "iran": "iran",
    "iran, islamic republic of": "iran",
    "laos": "laos",
    "lao people's democratic republic": "laos",
    "moldova": "moldova",
    "republic of moldova": "moldova",
    "tanzania": "tanzania",
    "united republic of tanzania": "tanzania",
    "venezuela": "venezuela",
    "venezuela, bolivarian republic of": "venezuela",
    "bolivia": "bolivia",
    "bolivia, plurinational state of": "bolivia",
    "palestine": "palestine",
    "state of palestine": "palestine",
    "micronesia": "micronesia",
    "federated states of micronesia": "micronesia",
    "congo": "republic of the congo",
    "republic of congo": "republic of the congo",
    "democratic republic of congo": "democratic republic of the congo",
    "dr congo": "democratic republic of the congo",
    "the netherlands": "netherlands",
    "holland": "netherlands",
    "vatican": "vatican",
    "holy see": "vatican",
    "vatican city": "vatican",
}


def norm(s: str) -> str:
    return " ".join((s or "").strip().lower().replace("’", "'").split())


def uid(key: str) -> str:
    return str(uuid.uuid5(uuid.NAMESPACE_URL, f"mayahtrip:geo:{key}"))


def sql_str(s: str) -> str:
    return "'" + str(s).replace("'", "''") + "'"


def psql(sql: str) -> str:
    env = os.environ.copy()
    env["PGPASSWORD"] = db["password"]
    r = subprocess.run(
        [
            "psql",
            "-h", db["host"],
            "-p", db["port"],
            "-U", db["user"],
            "-d", db["name"],
            "-v", "ON_ERROR_STOP=1",
            "-At",
            "-c", sql,
        ],
        env=env,
        check=True,
        capture_output=True,
        text=True,
    )
    return r.stdout


def psql_file(path: Path) -> None:
    env = os.environ.copy()
    env["PGPASSWORD"] = db["password"]
    subprocess.run(
        [
            "psql",
            "-h", db["host"],
            "-p", db["port"],
            "-U", db["user"],
            "-d", db["name"],
            "-v", "ON_ERROR_STOP=1",
            "-f", str(path),
        ],
        env=env,
        check=True,
    )


print("carregando países/regiões do banco…", flush=True)
country_rows = psql("SELECT id::text, name FROM geography.countries")
countries_by_name = {}
for line in country_rows.splitlines():
    if not line.strip() or "|" not in line:
        continue
    cid, name = line.split("|", 1)
    countries_by_name[norm(name)] = cid

# aplica aliases
for alias, target in COUNTRY_ALIASES.items():
    if target in countries_by_name:
        countries_by_name[alias] = countries_by_name[target]

region_rows = psql(
    "SELECT id::text, country_id::text, name FROM geography.regions WHERE region_type = 'admin1'"
)
regions = {}  # (country_id, norm(name)) -> id
for line in region_rows.splitlines():
    if not line.strip() or line.count("|") < 2:
        continue
    rid, cid, name = line.split("|", 2)
    regions[(cid, norm(name))] = rid

print(f"países indexados: {len(countries_by_name)} | regiões: {len(regions)}", flush=True)

batch_size = 200
batch = []
stats = {"ok": 0, "skip_country": 0, "batches": 0}
missing_countries = set()


def flush():
    global batch, stats
    if not batch:
        return
    tmp_sql = Path(os.environ["TMP_JSON"] + f".batch{stats['batches']}.sql")
    tmp_sql.write_text("BEGIN;\n" + "".join(batch) + "COMMIT;\n", encoding="utf-8")
    try:
        psql_file(tmp_sql)
        stats["batches"] += 1
        if stats["batches"] % 50 == 0:
            print(f"  … {stats['ok']} cidades aplicadas ({stats['batches']} lotes)", flush=True)
    finally:
        tmp_sql.unlink(missing_ok=True)
    batch = []


for idx, c in enumerate(cities, 1):
    name = (c.get("name") or "").strip()
    if not name:
        continue
    country_name = c.get("country") or ""
    key = norm(country_name)
    key = COUNTRY_ALIASES.get(key, key)
    country_id = countries_by_name.get(key) or countries_by_name.get(norm(country_name))
    if not country_id:
        stats["skip_country"] += 1
        if len(missing_countries) < 40:
            missing_countries.add(country_name)
        continue

    lat = c.get("lat")
    lon = c.get("lon")
    try:
        lat_sql = "NULL" if lat in (None, "") else str(float(lat))
        lon_sql = "NULL" if lon in (None, "") else str(float(lon))
    except ValueError:
        lat_sql, lon_sql = "NULL", "NULL"

    division = (c.get("division") or "").strip()
    region_id = regions.get((country_id, norm(division))) if division else None

    # geonameId estável a partir de nome+país+coords (espelha UUID v5 do dump)
    stable = f"gh-cities500:{country_name}:{name}:{lat}:{lon}"
    city_id = uid(f"city:{stable}")

    if region_id:
        region_sql = sql_str(region_id)
    else:
        region_sql = "NULL"

    batch.append(
        f"""INSERT INTO geography.cities (id, country_id, region_id, name, latitude, longitude)
SELECT {sql_str(city_id)}, {sql_str(country_id)}, {region_sql}, {sql_str(name)}, {lat_sql}, {lon_sql}
WHERE NOT EXISTS (
  SELECT 1 FROM geography.cities ci
  WHERE ci.id = {sql_str(city_id)}
     OR (ci.country_id = {sql_str(country_id)} AND lower(ci.name) = lower({sql_str(name)}))
);
"""
    )

    # translation en = nome canônico
    batch.append(
        f"""INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT {sql_str(uid(f"city-tr:{stable}:en"))}, 'city', {sql_str(city_id)}, 'en', {sql_str(name)}
WHERE EXISTS (SELECT 1 FROM geography.cities WHERE id = {sql_str(city_id)})
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'city' AND t.entity_id = {sql_str(city_id)} AND t.locale = 'en'
  );
"""
    )

    seen = {name.lower()}
    aliases = []
    for a in c.get("alternatenames") or []:
        a = (a or "").strip()
        if not a or a.lower() in seen or len(a) > 200:
            continue
        seen.add(a.lower())
        aliases.append(a)
        if len(aliases) >= 15:
            break

    for i, alias in enumerate(aliases):
        batch.append(
            f"""INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT {sql_str(uid(f"city-al:{stable}:{i}:{alias}"))}, 'city', {sql_str(city_id)}, {sql_str(alias)}, NULL
WHERE EXISTS (SELECT 1 FROM geography.cities WHERE id = {sql_str(city_id)})
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'city' AND a.entity_id = {sql_str(city_id)} AND lower(a.alias) = lower({sql_str(alias)})
  );
"""
        )

    stats["ok"] += 1
    if len(batch) >= batch_size * 3:  # city+tr+aliases
        flush()

flush()
print(
    f"import concluído: {stats['ok']} cidades | "
    f"sem país={stats['skip_country']} | lotes={stats['batches']}",
    flush=True,
)
if missing_countries:
    print("países não casados (amostra):", sorted(missing_countries)[:30], flush=True)
PY

echo "JSON temporário removido ao sair."
