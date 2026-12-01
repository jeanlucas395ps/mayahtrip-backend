#!/usr/bin/env bash
# Garante SVG de bandeira em mayahtrip-app/assets/flags/{iso2}.svg
# para cada país do sql/01-countries.sql (fonte: flagcdn.com).
set -euo pipefail

ROOT="$(cd "$(dirname "$0")" && pwd)"
FLAGS_DIR="${FLAGS_DIR:-$ROOT/../../../mayahtrip-app/assets/flags}"
# path relative from scripts/seeders/... → app is ../../../.. wait
# ROOT = .../mayahtrip-backend/scripts/seeders/seederCountriesRegionsCities
# app = .../mayahtrip-app
APP_FLAGS="$(cd "$ROOT/../../../../mayahtrip-app/assets/flags" && pwd)"
SQL="$ROOT/sql/01-countries.sql"

mkdir -p "$APP_FLAGS"
python3 - "$SQL" "$APP_FLAGS" <<'PY'
import re, sys, urllib.request
from pathlib import Path

sql_path, flags_dir = Path(sys.argv[1]), Path(sys.argv[2])
isos = sorted(set(re.findall(r", '([A-Z]{2})', '[A-Z]{3}'", sql_path.read_text())))
# ISO obsoletos sem bandeira pública
skip = {"AN", "CS"}
ok = skip_n = fail = 0
failed = []
for iso in isos:
    if iso in skip:
        skip_n += 1
        continue
    dest = flags_dir / f"{iso.lower()}.svg"
    if dest.exists() and dest.stat().st_size > 100:
        ok += 1
        continue
    url = f"https://flagcdn.com/{iso.lower()}.svg"
    try:
        with urllib.request.urlopen(url, timeout=20) as r:
            data = r.read()
        if b"<svg" not in data[:300].lower() and b"<?xml" not in data[:80].lower():
            failed.append(iso)
            fail += 1
            continue
        dest.write_bytes(data)
        print("baixou", iso)
        ok += 1
    except Exception as e:
        failed.append(f"{iso}:{e}")
        fail += 1

print(f"ok={ok} skipped_obsolete={skip_n} fail={fail} total_svg={len(list(flags_dir.glob('*.svg')))}")
if failed:
    print("falhas:", ", ".join(failed))
    sys.exit(1)
PY
