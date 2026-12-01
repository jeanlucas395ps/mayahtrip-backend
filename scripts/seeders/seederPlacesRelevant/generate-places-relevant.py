#!/usr/bin/env python3
"""
Gera seeder ~5k lugares relevantes (landmarks) nas 200 cidades is_relevant.

Critério (combinado com o plano OSM):
- Fonte: Overpass (tourism/historic/igrejas·parques com wikidata) num raio ~12 km
- Score: wikidata/wikipedia + tipo landmark + nome
- Cota por cidade: top 40 → 40; 41–120 → 25; resto → 15 (~5k)
- IDs estáveis: mayahtrip:osm:{type}:{id} (mesmo hash do backend)
- Sem fotos; categorySlug via tags OSM → 11 categorias MayahTrip

Uso:
  python3 generate-places-relevant.py          # fetch + SQL
  python3 generate-places-relevant.py --sql-only
"""

from __future__ import annotations

import argparse
import hashlib
import json
import re
import subprocess
import tempfile
import time
import uuid
from pathlib import Path

ROOT = Path(__file__).resolve().parent
DATA = ROOT / "data" / "cities-200.json"
CACHE = ROOT / "cache"
SQL_GEO = ROOT / "sql" / "05-geo-relevant-cities.sql"
SQL_PLACES = ROOT / "sql" / "06-places-relevant.sql"
# Mirrors públicos; curl (Python 3.9 urllib falha SSL neste host).
OVERPASS_URLS = [
    "https://overpass-api.de/api/interpreter",
    "https://lz4.overpass-api.de/api/interpreter",
]
UA = "MayahTrip/1.0 (places-seed; https://mayahtrip.com)"


def id_estavel(chave: str) -> str:
    h = bytearray(hashlib.sha1(chave.encode()).digest()[:16])
    h[6] = (h[6] & 0x0F) | 0x50
    h[8] = (h[8] & 0x3F) | 0x80
    return str(uuid.UUID(bytes=bytes(h)))


def id_osm(osm_type: str, osm_id: int | str) -> str:
    return id_estavel(f"mayahtrip:osm:{osm_type}:{osm_id}")


def id_categoria(slug: str) -> str:
    return id_estavel(f"mayahtrip:place-category:{slug}")


def id_pais(iso2: str) -> str:
    return str(uuid.uuid5(uuid.NAMESPACE_URL, f"mayahtrip:geo:country:{iso2}"))


def esc(s: str | None) -> str:
    if s is None:
        return "NULL"
    return "'" + str(s).replace("'", "''") + "'"


def slugify(name: str, osm_type: str, osm_id: int | str) -> str:
    base = re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")[:120] or "lugar"
    return f"osm-{osm_type}-{osm_id}-{base}"[:180]


def cota(sort: int) -> int:
    if sort <= 40:
        return 40
    if sort <= 120:
        return 25
    return 15


def slug_categoria(tags: dict) -> str:
    tourism = (tags.get("tourism") or "").lower()
    historic = (tags.get("historic") or "").lower()
    amenity = (tags.get("amenity") or "").lower()
    leisure = (tags.get("leisure") or "").lower()
    natural = (tags.get("natural") or "").lower()
    shop = (tags.get("shop") or "").lower()
    building = (tags.get("building") or "").lower()

    if tourism in ("museum", "gallery", "arts_centre"):
        return "museu-e-arte"
    if tourism == "viewpoint" or natural in ("peak", "cliff", "volcano"):
        return "mirante"
    if tourism in ("attraction", "artwork", "theme_park", "zoo", "aquarium") or historic:
        return "monumento-e-historia"
    if amenity == "place_of_worship" or building in ("church", "cathedral", "chapel", "mosque", "synagogue", "temple", "monastery"):
        return "igreja-e-religioso"
    if leisure in ("park", "garden", "nature_reserve") or natural in ("wood", "forest"):
        return "parque-e-natureza"
    if natural == "beach" or leisure == "beach_resort":
        return "praia-e-mar"
    if amenity in ("restaurant", "fast_food", "food_court"):
        return "restaurante"
    if amenity in ("cafe", "bakery", "ice_cream") or shop in ("bakery", "pastry", "confectionery"):
        return "cafe-e-doces"
    if amenity in ("bar", "pub", "nightclub"):
        return "bar-e-vida-noturna"
    if shop or amenity in ("marketplace", "mall"):
        return "compras-e-mercado"
    return "outros"


def score(tags: dict) -> int:
    s = 0
    if tags.get("wikidata"):
        s += 100
    if tags.get("wikipedia"):
        s += 40
    tourism = (tags.get("tourism") or "").lower()
    historic = (tags.get("historic") or "").lower()
    if tourism in ("attraction", "museum", "gallery", "theme_park", "zoo", "aquarium"):
        s += 50
    elif tourism == "viewpoint":
        s += 35
    elif tourism == "artwork":
        s += 25
    if historic in ("monument", "castle", "ruins", "archaeological_site", "fort", "palace"):
        s += 45
    elif historic:
        s += 20
    if tags.get("amenity") == "place_of_worship" and tags.get("wikidata"):
        s += 30
    if tags.get("leisure") in ("park", "garden") and tags.get("wikidata"):
        s += 25
    name = tags.get("name") or ""
    if len(name) >= 4:
        s += 5
    return s


def overpass_query(lat: float, lng: float) -> str:
    # Só nodes + raio 7 km: bem mais rápido nos mirrors públicos.
    return f"""
[out:json][timeout:35];
(
  node["tourism"~"^(attraction|museum|gallery|theme_park|zoo|aquarium|viewpoint|artwork)$"]["name"](around:7000,{lat},{lng});
  node["historic"~"^(monument|memorial|castle|ruins|archaeological_site|fort|palace)$"]["name"](around:7000,{lat},{lng});
  node["amenity"="place_of_worship"]["name"]["wikidata"](around:5000,{lat},{lng});
  node["leisure"~"^(park|garden)$"]["name"]["wikidata"](around:5000,{lat},{lng});
  node["natural"="beach"]["name"](around:7000,{lat},{lng});
);
out body 120;
""".strip()

def fetch_city(city: dict, retries: int = 5) -> list[dict]:
    CACHE.mkdir(parents=True, exist_ok=True)
    cache_file = CACHE / f"{city['geonameId']}.json"
    if cache_file.exists() and cache_file.stat().st_size > 2:
        return json.loads(cache_file.read_text())

    query = overpass_query(city["lat"], city["lng"])
    for attempt in range(retries):
        url = OVERPASS_URLS[attempt % len(OVERPASS_URLS)]
        try:
            with tempfile.NamedTemporaryFile("w", suffix=".overpass", delete=False) as tmp:
                tmp.write(query)
                qpath = tmp.name
            result = subprocess.run(
                [
                    "curl",
                    "-sS",
                    "-m",
                    "90",
                    "-A",
                    UA,
                    "--data-urlencode",
                    f"data@{qpath}",
                    url,
                ],
                capture_output=True,
                text=True,
                check=False,
            )
            Path(qpath).unlink(missing_ok=True)
            raw = result.stdout or ""
            if result.returncode != 0 or "Gateway Timeout" in raw or "capacity" in raw.lower() or not raw.strip().startswith("{"):
                raise RuntimeError((result.stderr or raw or "empty")[:180])
            payload = json.loads(raw)
            elements = payload.get("elements") or []
            cache_file.write_text(json.dumps(elements, ensure_ascii=False))
            return elements
        except Exception as err:  # noqa: BLE001
            wait = 10 * (attempt + 1)
            print(f"  ! {city['name']}: {err} — retry in {wait}s")
            time.sleep(wait)
    print(f"  x falhou {city['name']}")
    cache_file.write_text("[]")
    return []


def pick_places(city: dict, elements: list[dict]) -> list[dict]:
    seen: set[str] = set()
    ranked: list[tuple[int, dict]] = []
    for el in elements:
        tags = el.get("tags") or {}
        name = (tags.get("name") or "").strip()
        if len(name) < 2:
            continue
        osm_type = el.get("type")
        osm_id = el.get("id")
        if osm_type not in ("node", "way", "relation") or osm_id is None:
            continue
        key = f"{osm_type}/{osm_id}"
        if key in seen:
            continue
        seen.add(key)
        lat = el.get("lat") or (el.get("center") or {}).get("lat")
        lng = el.get("lon") or (el.get("center") or {}).get("lon")
        if lat is None or lng is None:
            continue
        ranked.append(
            (
                score(tags),
                {
                    "osmType": osm_type,
                    "osmId": osm_id,
                    "name": name,
                    "lat": float(lat),
                    "lng": float(lng),
                    "tags": tags,
                    "categorySlug": slug_categoria(tags),
                    "cityId": city["id"],
                    "cityName": city["name"],
                    "iso2": city["iso2"],
                    "citySort": city["sort"],
                },
            )
        )
    ranked.sort(key=lambda x: (-x[0], x[1]["name"]))
    return [p for _, p in ranked[: cota(city["sort"])]]


CATEGORIAS = [
    ("restaurante", "Restaurante", "Restaurant", "Restaurante"),
    ("cafe-e-doces", "Café e doces", "Café & sweets", "Café y dulces"),
    ("bar-e-vida-noturna", "Bar e vida noturna", "Bar & nightlife", "Bar y vida nocturna"),
    ("museu-e-arte", "Museu e arte", "Museum & art", "Museo y arte"),
    ("monumento-e-historia", "Monumento e história", "Monument & history", "Monumento e historia"),
    ("igreja-e-religioso", "Igreja e religioso", "Church & religious", "Iglesia y religioso"),
    ("parque-e-natureza", "Parque e natureza", "Park & nature", "Parque y naturaleza"),
    ("praia-e-mar", "Praia e mar", "Beach & sea", "Playa y mar"),
    ("mirante", "Mirante", "Viewpoint", "Mirador"),
    ("compras-e-mercado", "Compras e mercado", "Shopping & market", "Compras y mercado"),
    ("outros", "Outros e não identificados", "Other / unidentified", "Otros / no identificados"),
]


def write_geo_sql(cities: list[dict]) -> None:
    lines = [
        "-- Países + 200 cidades relevantes (coords GeoNames) para o seed de places.",
        "BEGIN;",
    ]
    paises = {}
    for c in cities:
        iso = c["iso2"]
        if iso in paises:
            continue
        paises[iso] = c
        cid = id_pais(iso)
        lines.append(
            f"""
INSERT INTO geography.countries (id, name, iso2, iso3)
SELECT {esc(cid)}, {esc(c['countryName'])}, {esc(iso)}, {esc(c.get('iso3'))}
WHERE NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = {esc(iso)});
""".strip()
        )

    for c in cities:
        lines.append(
            f"""
INSERT INTO geography.cities (id, country_id, name, latitude, longitude, timezone, is_relevant, relevant_sort)
SELECT {esc(c['id'])}, p.id, {esc(c['name'])}, {c['lat']}, {c['lng']}, {esc(c.get('timezone'))}, true, {c['sort']}
FROM geography.countries p
WHERE UPPER(p.iso2) = {esc(c['iso2'])}
  AND NOT EXISTS (
    SELECT 1 FROM geography.cities ci
    WHERE ci.id = {esc(c['id'])}
       OR (ci.country_id = p.id AND lower(ci.name) = lower({esc(c['name'])}))
  );

UPDATE geography.cities AS ci
SET is_relevant = true, relevant_sort = {c['sort']},
    latitude = COALESCE(ci.latitude, {c['lat']}),
    longitude = COALESCE(ci.longitude, {c['lng']})
FROM geography.countries p
WHERE p.id = ci.country_id AND UPPER(p.iso2) = {esc(c['iso2'])}
  AND (ci.id = {esc(c['id'])} OR lower(ci.name) = lower({esc(c['name'])}));
""".strip()
        )
    lines.append("COMMIT;")
    SQL_GEO.parent.mkdir(parents=True, exist_ok=True)
    SQL_GEO.write_text("\n\n".join(lines) + "\n")
    print(f"wrote {SQL_GEO} ({SQL_GEO.stat().st_size} bytes)")


def write_places_sql(places: list[dict]) -> None:
    lines = [
        "-- ~5k landmarks OSM nas 200 cidades relevantes (idempotente).",
        "BEGIN;",
    ]
    for slug, pt, en, es in CATEGORIAS:
        cid = id_categoria(slug)
        lines.append(
            f"INSERT INTO catalog.place_categories (id, slug) VALUES ({esc(cid)}, {esc(slug)}) ON CONFLICT (slug) DO NOTHING;"
        )
        for loc, nome in (("pt-BR", pt), ("en", en), ("es", es)):
            lines.append(
                f"""INSERT INTO catalog.place_category_translations (category_id, locale, name)
SELECT id, {esc(loc)}, {esc(nome)} FROM catalog.place_categories WHERE slug = {esc(slug)}
ON CONFLICT (category_id, locale) DO UPDATE SET name = EXCLUDED.name;"""
            )

    # global sort for relevant_places
    places_sorted = sorted(places, key=lambda p: (p["citySort"], p["name"]))
    for i, p in enumerate(places_sorted, start=1):
        place_id = id_osm(p["osmType"], p["osmId"])
        slug = slugify(p["name"], p["osmType"], p["osmId"])
        cat_id = id_categoria(p["categorySlug"])
        external = f"{p['osmType']}/{p['osmId']}"
        meta = json.dumps(
            {
                "osmType": p["osmType"],
                "osmId": p["osmId"],
                "wikidata": (p["tags"] or {}).get("wikidata"),
                "wikipedia": (p["tags"] or {}).get("wikipedia"),
                "cityName": p["cityName"],
                "seed": "places-relevant-5k",
            },
            ensure_ascii=False,
        )
        lines.append(
            f"""
INSERT INTO catalog.places (id, city_id, slug, name, latitude, longitude, status)
SELECT {esc(place_id)},
       (SELECT id FROM geography.cities WHERE id = {esc(p['cityId'])}
          OR (lower(name) = lower({esc(p['cityName'])}) AND country_id IN (
                SELECT id FROM geography.countries WHERE UPPER(iso2) = {esc(p['iso2'])}
              ))
        LIMIT 1),
       {esc(slug)}, {esc(p['name'])}, {p['lat']}, {p['lng']}, 'active'
WHERE NOT EXISTS (
  SELECT 1 FROM catalog.place_external_references
  WHERE provider = 'osm' AND external_id = {esc(external)}
)
ON CONFLICT (id) DO UPDATE
  SET name = EXCLUDED.name,
      latitude = EXCLUDED.latitude,
      longitude = EXCLUDED.longitude,
      city_id = COALESCE(catalog.places.city_id, EXCLUDED.city_id),
      updated_at = clock_timestamp();

INSERT INTO catalog.place_external_references
  (place_id, provider, external_id, external_url, provider_metadata, last_synced_at)
VALUES (
  {esc(place_id)}, 'osm', {esc(external)},
  {esc(f"https://www.openstreetmap.org/{p['osmType']}/{p['osmId']}")},
  {esc(meta)}::jsonb, clock_timestamp()
)
ON CONFLICT (provider, external_id) DO UPDATE
  SET place_id = EXCLUDED.place_id,
      provider_metadata = EXCLUDED.provider_metadata,
      last_synced_at = clock_timestamp();

INSERT INTO catalog.place_category_relations (place_id, category_id)
VALUES ({esc(place_id)}, {esc(cat_id)})
ON CONFLICT DO NOTHING;

INSERT INTO catalog.relevant_places (place_id, sort_order)
VALUES ({esc(place_id)}, {i})
ON CONFLICT (place_id) DO UPDATE SET sort_order = EXCLUDED.sort_order;
""".strip()
        )

    lines.append("COMMIT;")
    SQL_PLACES.write_text("\n\n".join(lines) + "\n")
    print(f"wrote {SQL_PLACES} ({SQL_PLACES.stat().st_size} bytes) — {len(places)} places")


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--sql-only", action="store_true")
    ap.add_argument("--limit-cities", type=int, default=0)
    ap.add_argument("--workers", type=int, default=3)
    args = ap.parse_args()

    cities = json.loads(DATA.read_text())
    cities = sorted(cities, key=lambda c: c["sort"])
    if args.limit_cities:
        cities = cities[: args.limit_cities]

    write_geo_sql(cities)

    if not args.sql_only:
        from concurrent.futures import ThreadPoolExecutor, as_completed

        pending = [c for c in cities if not (CACHE / f"{c['geonameId']}.json").exists()]
        print(f"fetch Overpass: {len(pending)} cidades pendentes / {len(cities)} (workers={args.workers})")

        def job(city: dict) -> tuple[str, int]:
            els = fetch_city(city)
            time.sleep(0.8)
            return city["name"], len(els)

        done = 0
        with ThreadPoolExecutor(max_workers=max(1, args.workers)) as pool:
            futs = {pool.submit(job, c): c for c in pending}
            for fut in as_completed(futs):
                done += 1
                name, n = fut.result()
                print(f"[{done}/{len(pending)}] {name} → {n}")

    places: list[dict] = []
    global_seen: set[str] = set()
    for city in cities:
        cache_file = CACHE / f"{city['geonameId']}.json"
        elements = json.loads(cache_file.read_text()) if cache_file.exists() else []
        for p in pick_places(city, elements):
            key = f"{p['osmType']}/{p['osmId']}"
            if key in global_seen:
                continue
            global_seen.add(key)
            places.append(p)

    print(f"total únicos: {len(places)}")
    write_places_sql(places)
    (ROOT / "data" / "places-picked.json").write_text(json.dumps(places, ensure_ascii=False))


if __name__ == "__main__":
    main()
