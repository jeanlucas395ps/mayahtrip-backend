# seederCountriesRegionsCities

Geografia MayahTrip: continentes, países, regiões (SQL concreto + i18n) e cidades via JSON externo (GeoNames cities500).

## Modelo (opção A)

| Entidade | Como entra | i18n |
| --- | --- | --- |
| Continentes / países / regiões | SQL em `sql/` | `geographic_translations` (`en`, `es`, `pt-BR`) |
| Cidades | JSON → `import-cities.sh` | translations + `geographic_aliases` (Londres/London, Lisboa/Lisbon, …) |

Aliases alimentam a busca (`geografia-pg.repositorio`), **somente com `locale` preenchido** (traduções). Aliases GeoNames sem locale são ignorados — evitam falsos positivos (ex.: Beresford/US com alias “Paris”).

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
  seed-cities-relevant.sh   # marca top 200 is_relevant
  generate-cities-relevant.py
  build-cities500-json.sh
  sql/04-cities-relevant.sql
  data/cities-relevant-200.json  # geonameId + ordem das 200
```

## Cidades relevantes (busca)

Campo `geography.cities.is_relevant` (+ `relevant_sort`), **separado** de `is_popular` (Em alta).

Na busca do app, matches relevantes vêm primeiro; demais em A–Z. Ex.: `lon` → Londres (relevante), Lagos, Londrina.

```bash
# 1) migration CidadesRelevantes (is_relevant)
# 2) cidades já importadas no banco
DRY_RUN=0 ./seed-cities-relevant.sh
```

Para regenerar a lista a partir de `cities500.mayahtrip.json`:

```bash
./build-cities500-json.sh   # se ainda não tiver o JSON
python3 generate-cities-relevant.py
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

## Dump completo de cidades (padrão HML)

O `import-cities.sh` baixa o JSON do GitHub em tempo de execução (temporário),
grava no Postgres e apaga o arquivo. Nada de cities500 fica no repo.

```bash
# ~196k cidades do mirror GeoNames no GitHub
DRY_RUN=0 ./import-cities.sh

# URL padrão (pode sobrescrever):
# CITIES_JSON_URL=https://raw.githubusercontent.com/JulienChebance/geonames-cities-json/master/geonames.json
```

Opcional: gerar um JSON MayahTrip local com i18n tipado (`build-cities500-json.sh`)
só se precisar do formato próprio — não é necessário para o HML.

## Bandeiras (obrigatório na listagem de cidades)

Cada cidade carrega `countryIso2` da API. O app usa `assets/flags/{iso}.svg`
(`BandeiraIso2`). O painel usa `https://flagcdn.com/w40/{iso}.png` como fallback CDN.

```bash
./sync-flags.sh   # baixa SVGs faltantes do flagcdn → mayahtrip-app/assets/flags
```

ISO obsoletos `AN`/`CS` não entram na seed de países (sem bandeira pública).

## Licença dos dados

GeoNames — [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Creditar GeoNames.
Nomes de países (traduções): [umpirsky/country-list](https://github.com/umpirsky/country-list).
Bandeiras SVG: [flagcdn.com](https://flagcdn.com) (uso conforme termos do CDN).

## Nota sobre regiões

As traduções de regiões admin1 hoje espelham o nome EN do GeoNames (não há dump leve completo pt/es). Dá para enriquecer depois com `alternateNamesV2` filtrado por geonameId de admin1.
