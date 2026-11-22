# seederCountriesRegionsCities

Geografia MayahTrip: continentes, países, regiões (SQL concreto + i18n) e cidades via JSON externo (GeoNames cities500).

## Modelo (opção A)

| Entidade | Como entra | i18n |
| --- | --- | --- |
| Continentes / países / regiões | SQL em `sql/` | `geographic_translations` (`en`, `es`, `pt-BR`, `pt-PT`) |
| Cidades | JSON → `import-cities.sh` | translations + `geographic_aliases` (Londres/London, Lisboa/Lisbon, …) |

Aliases alimentam a busca (`geografia-pg.repositorio` já consulta `geographic_aliases`).

## Layout

```
seederCountriesRegionsCities/
  sql/
    00-continents.sql
    01-countries.sql          # ~252 países (GeoNames + umpirsky)
    02-regions.sql            # ~3865 admin1
    03-cities.generated.sql   # gerado pelo import (não versionar o full)
  data/
    cities500.sample.json     # 5 cidades com translations + aliases
    cities500.source.json     # ponteiro das fontes
    cities500.mayahtrip.json  # gerado por build-cities500-json.sh (gitignore)
  import-cities.sh
  seed-countries-regions.sh
  build-cities500-json.sh
```

## Teste com 5 cidades (sem gravar no banco)

```bash
cd mayahtrip-backend/scripts/seeders/seederCountriesRegionsCities
chmod +x *.sh
DRY_RUN=1 ./seed-countries-regions.sh
DRY_RUN=1 ./import-cities.sh
# ou: CITIES_JSON=./data/cities500.sample.json DRY_RUN=1 ./import-cities.sh
```

Confira no SQL gerado linhas com `Londres`, `Lisboa`, `Madri`.

## Aplicar no Postgres (quando for a hora)

```bash
# .env do backend: DB_HOST/DB_PORT/DB_NAME/DB_USERNAME/DB_PASSWORD
DRY_RUN=0 ./seed-countries-regions.sh
DRY_RUN=0 ./import-cities.sh
```

## Dump completo de cidades

```bash
./build-cities500-json.sh   # baixa GeoNames (~centenas de MB) → data/cities500.mayahtrip.json
CITIES_JSON=./data/cities500.mayahtrip.json DRY_RUN=0 ./import-cities.sh
```

Ou apontar um JSON já hospedado:

```bash
CITIES_JSON_URL=https://raw.githubusercontent.com/.../cities500.mayahtrip.json DRY_RUN=1 ./import-cities.sh
```

## Licença dos dados

GeoNames — [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Creditar GeoNames.
Nomes de países (traduções): [umpirsky/country-list](https://github.com/umpirsky/country-list).

## Nota sobre regiões

As traduções de regiões admin1 hoje espelham o nome EN do GeoNames (não há dump leve completo pt/es). Dá para enriquecer depois com `alternateNamesV2` filtrado por geonameId de admin1.
