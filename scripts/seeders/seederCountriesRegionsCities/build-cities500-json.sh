#!/usr/bin/env bash
# Baixa GeoNames cities500 + alternateNamesV2 e gera data/cities500.mayahtrip.json
# no formato consumido por import-cities.sh (translations en/es/pt-BR/pt-PT + aliases).
#
# Não precisa rodar agora; use quando for gerar o dump completo.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")" && pwd)"
CACHE="${CACHE_DIR:-$ROOT/.cache}"
OUT="${OUT_JSON:-$ROOT/data/cities500.mayahtrip.json}"
MIN_POP="${MIN_POP:-500}"

mkdir -p "$CACHE"
need() { command -v "$1" >/dev/null 2>&1 || { echo "faltando: $1" >&2; exit 1; }; }
need curl
need python3
need unzip

echo "baixando dumps GeoNames → $CACHE"
curl -fL --continue-at - "https://download.geonames.org/export/dump/cities500.zip" -o "$CACHE/cities500.zip"
curl -fL --continue-at - "https://download.geonames.org/export/dump/alternateNamesV2.zip" -o "$CACHE/alternateNamesV2.zip"
curl -fL "https://download.geonames.org/export/dump/admin1CodesASCII.txt" -o "$CACHE/admin1CodesASCII.txt"

unzip -o -q "$CACHE/cities500.zip" -d "$CACHE"
unzip -o -q "$CACHE/alternateNamesV2.zip" -d "$CACHE"

python3 - "$CACHE" "$OUT" "$MIN_POP" <<'PY'
import json, sys
from pathlib import Path
from collections import defaultdict

cache, out, min_pop = Path(sys.argv[1]), Path(sys.argv[2]), int(sys.argv[3])

admin1 = {}
for line in (cache / "admin1CodesASCII.txt").read_text(encoding="utf-8").splitlines():
    if not line.strip():
        continue
    code, name, *_ = line.split("\t")
    admin1[code] = name

# geonameId -> lang -> preferred name
tr = defaultdict(dict)
aliases = defaultdict(set)
alt_file = cache / "alternateNamesV2.txt"
if not alt_file.exists():
    # alguns zips extraem com nome sem V2
    cands = list(cache.glob("alternateNames*.txt"))
    alt_file = cands[0] if cands else alt_file

wanted = {"en", "es", "pt", "pt-BR", "pt-PT"}
print("lendo alternate names...", flush=True)
with alt_file.open(encoding="utf-8", errors="replace") as f:
    for line in f:
        p = line.rstrip("\n").split("\t")
        if len(p) < 4:
            continue
        _aid, gid, lang, name = p[0], p[1], p[2], p[3]
        if not name:
            continue
        prefer = len(p) > 4 and p[4] == "1"
        if lang in wanted:
            key = "pt-BR" if lang == "pt" else lang
            if key == "pt":
                key = "pt-BR"
            if key not in tr[gid] or prefer:
                tr[gid][key] = name
            if lang == "pt":
                tr[gid].setdefault("pt-PT", name)
            aliases[gid].add(name)
        elif lang in ("", "abbr", "iata") or lang is None:
            aliases[gid].add(name)
        else:
            # ainda guarda alias sem locale (busca)
            if len(name) <= 80 and not name.startswith("http"):
                aliases[gid].add(name)

print("lendo cities500...", flush=True)
cities = []
with (cache / "cities500.txt").open(encoding="utf-8", errors="replace") as f:
    for line in f:
        p = line.rstrip("\n").split("\t")
        if len(p) < 19:
            continue
        gid = p[0]
        name = p[1]
        ascii_name = p[2]
        alt_csv = p[3]
        lat, lon = float(p[4]), float(p[5])
        iso2 = p[8]
        adm1 = p[10]
        pop = int(p[14] or 0)
        tz = p[17]
        if pop < min_pop and p[7] not in ("PPLC", "PPLA", "PPLA2", "PPLA3", "PPLA4"):
            continue
        region = admin1.get(f"{iso2}.{adm1}")
        translations = {"en": name}
        translations.update(tr.get(gid, {}))
        translations.setdefault("en", name)
        # pt-PT espelha pt-BR se só veio pt
        if "pt-BR" in translations and "pt-PT" not in translations:
            translations["pt-PT"] = translations["pt-BR"]
        als = set(aliases.get(gid, set()))
        if alt_csv:
            for a in alt_csv.split(","):
                a = a.strip()
                if a:
                    als.add(a)
        if ascii_name:
            als.add(ascii_name)
        als.discard(name)
        cities.append({
            "geonameId": int(gid),
            "name": name,
            "iso2": iso2,
            "regionName": region,
            "latitude": lat,
            "longitude": lon,
            "timezone": tz or None,
            "population": pop,
            "translations": translations,
            "aliases": sorted(als)[:40],  # evita explosão de aliases
        })

cities.sort(key=lambda c: (-c["population"], c["name"]))
out.write_text(json.dumps(cities, ensure_ascii=False), encoding="utf-8")
print(f"gerado {len(cities)} cidades → {out}")
PY
