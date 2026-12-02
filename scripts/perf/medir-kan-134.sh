#!/usr/bin/env bash
# Medição local KAN-136 / KAN-137 (mesmo método antes/depois).
# Uso: BASE_URL=http://127.0.0.1:3000 LABEL=antes ./scripts/perf/medir-kan-134.sh
# Não imprime segredos. Requer API local + seed geográfica.
set -euo pipefail

BASE_URL="${BASE_URL:-http://127.0.0.1:3000}"
LABEL="${LABEL:-medicao}"
OUT_DIR="${OUT_DIR:-scripts/perf/out}"
N="${N:-10}"
mkdir -p "$OUT_DIR"

percentil() {
  local p="$1"
  shift
  printf '%s\n' "$@" | sort -n | awk -v p="$p" '
    { a[NR]=$1 }
    END {
      if (NR==0) { print "nan"; exit }
      idx = (p/100)*(NR-1)+1
      lo = int(idx); hi = lo+1
      if (hi>NR) { print a[NR]; exit }
      frac = idx-lo
      print a[lo]*(1-frac)+a[hi]*frac
    }'
}

medir_latencia() {
  local path="$1"
  local nome="$2"
  local frio quente
  frio=$(curl -sS -o /dev/null -w '%{time_total}' "$BASE_URL$path")
  local times=()
  local i
  for i in $(seq 1 "$N"); do
    times+=("$(curl -sS -o /dev/null -w '%{time_total}' "$BASE_URL$path")")
  done
  local ms=()
  local t
  for t in "${times[@]}"; do
    ms+=("$(awk -v s="$t" 'BEGIN{printf "%.0f", s*1000}')")
  done
  local p50 p95
  p50=$(percentil 50 "${ms[@]}")
  p95=$(percentil 95 "${ms[@]}")
  printf '%s\t%s\tfrio_s=%s\tp50_ms=%s\tp95_ms=%s\tn=%s\n' "$LABEL" "$nome" "$frio" "$p50" "$p95" "$N" \
    | tee -a "$OUT_DIR/${LABEL}-latencia.tsv"
}

medir_headers() {
  local path="$1"
  local nome="$2"
  local accept="${3:-}"
  local hdrs bodyf
  hdrs=$(mktemp)
  bodyf=$(mktemp)
  if [[ -n "$accept" ]]; then
    curl -sS -D "$hdrs" -o "$bodyf" -H "Accept-Encoding: $accept" -w 'size_download=%{size_download}\n' "$BASE_URL$path" >>"$hdrs"
  else
    curl -sS -D "$hdrs" -o "$bodyf" -w 'size_download=%{size_download}\n' "$BASE_URL$path" >>"$hdrs"
  fi
  local size enc cache etag status
  size=$(grep -E '^size_download=' "$hdrs" | tail -1 | cut -d= -f2)
  enc=$(grep -i '^content-encoding:' "$hdrs" | awk '{print $2}' | tr -d '\r' || true)
  cache=$(grep -i '^cache-control:' "$hdrs" | sed 's/[Cc]ache-[Cc]ontrol: //' | tr -d '\r' || true)
  etag=$(grep -i '^etag:' "$hdrs" | sed 's/[Ee][Tt]ag: //' | tr -d '\r' || true)
  status=$(grep -E '^HTTP/' "$hdrs" | tail -1 | awk '{print $2}')
  printf '%s\t%s\tstatus=%s\tsize=%s\tencoding=%s\tcache=%s\tetag=%s\n' \
    "$LABEL" "$nome" "${status:-?}" "$size" "${enc:--}" "${cache:--}" "${etag:--}" \
    | tee -a "$OUT_DIR/${LABEL}-headers.tsv"
  rm -f "$hdrs" "$bodyf"
}

echo "# $LABEL @ $BASE_URL ($(date -u +%Y-%m-%dT%H:%M:%SZ))" | tee "$OUT_DIR/${LABEL}-latencia.tsv" > "$OUT_DIR/${LABEL}-headers.tsv"

medir_latencia '/v1/geography/cities?q=lisb&idioma=pt-BR' 'cities?q=lisb'
medir_latencia '/v1/geography/cities?q=paris&idioma=pt-BR' 'cities?q=paris'
medir_latencia '/v1/geography/destinations?q=rom&idioma=pt-BR' 'destinations?q=rom'

medir_headers '/v1/geography/countries?idioma=pt-BR' 'countries+gzip' 'gzip, br'
medir_headers '/v1/geography/countries?idioma=pt-BR' 'countries-sem-ae' ''
medir_headers '/v1/geography/destinations?q=rom&idioma=pt-BR' 'destinations?q=rom+gzip' 'gzip, br'
medir_headers '/v1/catalog/places?q=museu&idioma=pt-BR' 'catalog/places?q=museu+gzip' 'gzip, br'

# Capa: tenta a primeira cidade com id conhecido da seed Lisboa; 404 é registado.
CAPA_ID="${CAPA_CITY_ID:-aaaaaaaa-bbbb-4ccc-8ddd-111111111111}"
medir_headers "/v1/geography/cities/${CAPA_ID}/cover" 'cities/:id/cover' 'gzip, br'

PLACE_ID="${PLACE_ID:-}"
if [[ -n "$PLACE_ID" ]]; then
  medir_headers "/v1/catalog/places/${PLACE_ID}" "catalog/places/:id+gzip" 'gzip, br'
fi

echo "OK $LABEL → $OUT_DIR/${LABEL}-*.tsv"
