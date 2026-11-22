#!/usr/bin/env node
/**
 * Regenera sql/00-continents.sql, 01-countries.sql, 02-regions.sql
 * a partir de GeoNames countryInfo + admin1 + umpirsky/country-list.
 *
 * Uso: node generate-countries-regions.mjs
 */
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const cache = join(__dirname, '.cache');
const outDir = join(__dirname, 'sql');
mkdirSync(cache, { recursive: true });
mkdirSync(outDir, { recursive: true });

async function download(url, dest) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url} → ${res.status}`);
  writeFileSync(dest, Buffer.from(await res.arrayBuffer()));
  console.log('ok', dest);
}

function sqlStr(s) {
  return `'${String(s).replaceAll("'", "''")}'`;
}

function stableUuid(key) {
  // UUID v5 via crypto subtle not in sync node easily — use namespace URL hash shaped as UUID
  const h = createHash('sha1').update(`mayahtrip:geo:${key}`).digest();
  h[6] = (h[6] & 0x0f) | 0x50;
  h[8] = (h[8] & 0x3f) | 0x80;
  const hex = h.subarray(0, 16).toString('hex');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

const contMap = {
  AF: ['Africa', 'África', 'África', 'Africa'],
  AS: ['Asia', 'Ásia', 'Ásia', 'Asia'],
  EU: ['Europe', 'Europa', 'Europa', 'Europe'],
  NA: ['North America', 'América do Norte', 'América do Norte', 'América del Norte'],
  SA: ['South America', 'América do Sul', 'América do Sul', 'América del Sur'],
  OC: ['Oceania', 'Oceania', 'Oceânia', 'Oceanía'],
  AN: ['Antarctica', 'Antártida', 'Antártida', 'Antártida'],
};

const base = 'https://raw.githubusercontent.com/umpirsky/country-list/master/data';
await download('https://download.geonames.org/export/dump/countryInfo.txt', join(cache, 'countryInfo.txt'));
await download('https://download.geonames.org/export/dump/admin1CodesASCII.txt', join(cache, 'admin1CodesASCII.txt'));
await download(`${base}/en/country.json`, join(cache, 'en.json'));
await download(`${base}/es/country.json`, join(cache, 'es.json'));
await download(`${base}/pt_BR/country.json`, join(cache, 'pt_BR.json'));
await download(`${base}/pt_PT/country.json`, join(cache, 'pt_PT.json'));

const en = JSON.parse(readFileSync(join(cache, 'en.json'), 'utf8'));
const es = JSON.parse(readFileSync(join(cache, 'es.json'), 'utf8'));
const ptBr = JSON.parse(readFileSync(join(cache, 'pt_BR.json'), 'utf8'));
const ptPt = JSON.parse(readFileSync(join(cache, 'pt_PT.json'), 'utf8'));

const countries = [];
for (const line of readFileSync(join(cache, 'countryInfo.txt'), 'utf8').split('\n')) {
  if (!line || line.startsWith('#')) continue;
  const p = line.split('\t');
  if (p.length < 17) continue;
  const [iso2, iso3, , , name, , , , continent, , , , phone] = p;
  if (!iso2 || iso2.length !== 2 || !(continent in contMap) || !iso3?.match(/^[A-Z]{3}$/)) continue;
  countries.push({ iso2, iso3, name, continent, phone: phone || null });
}

const regions = [];
for (const line of readFileSync(join(cache, 'admin1CodesASCII.txt'), 'utf8').split('\n')) {
  if (!line.trim()) continue;
  const [code, name] = line.split('\t');
  const [iso2, admin] = code.split('.');
  regions.push({ iso2, admin, name });
}
const isoSet = new Set(countries.map((c) => c.iso2));
const regionsF = regions.filter((r) => isoSet.has(r.iso2));

let lines = ['-- Continentes MayahTrip (GeoNames codes). Idempotente.\nBEGIN;\n'];
for (const [code, [enN, ptbr, ptpt, esN]] of Object.entries(contMap)) {
  const cid = stableUuid(`continent:${code}`);
  lines.push(`INSERT INTO geography.continents (id, name, code)
SELECT ${sqlStr(cid)}, ${sqlStr(enN)}, ${sqlStr(code)}
WHERE NOT EXISTS (SELECT 1 FROM geography.continents WHERE code = ${sqlStr(code)});
`);
  for (const [loc, nm] of [
    ['en', enN],
    ['pt-BR', ptbr],
    ['pt-PT', ptpt],
    ['es', esN],
  ]) {
    lines.push(`INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT ${sqlStr(stableUuid(`cont-tr:${code}:${loc}`))}, 'continent', c.id, ${sqlStr(loc)}, ${sqlStr(nm)}
FROM geography.continents c
WHERE c.code = ${sqlStr(code)}
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'continent' AND t.entity_id = c.id AND t.locale = ${sqlStr(loc)}
  );
`);
  }
}
lines.push('COMMIT;\n');
writeFileSync(join(outDir, '00-continents.sql'), lines.join(''));

lines = [
  '-- Países + traduções en/es/pt-BR/pt-PT. Fonte: GeoNames countryInfo + umpirsky/country-list.\nBEGIN;\n',
];
for (const c of countries) {
  const phone = c.phone ? sqlStr(String(c.phone).slice(0, 10)) : 'NULL';
  lines.push(`INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT ${sqlStr(stableUuid(`country:${c.iso2}`))}, cont.id, ${sqlStr(c.name)}, ${sqlStr(c.iso2)}, ${sqlStr(c.iso3)}, ${phone}
FROM geography.continents cont
WHERE cont.code = ${sqlStr(c.continent)}
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = ${sqlStr(c.iso2)});
`);
  const names = {
    en: en[c.iso2] || c.name,
    es: es[c.iso2] || c.name,
    'pt-BR': ptBr[c.iso2] || c.name,
    'pt-PT': ptPt[c.iso2] || c.name,
  };
  for (const [loc, nm] of Object.entries(names)) {
    lines.push(`INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT ${sqlStr(stableUuid(`country-tr:${c.iso2}:${loc}`))}, 'country', p.id, ${sqlStr(loc)}, ${sqlStr(nm)}
FROM geography.countries p
WHERE p.iso2 = ${sqlStr(c.iso2)}
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = ${sqlStr(loc)}
  );
`);
  }
  const aliases = [...new Set([c.name, ...Object.values(names)].filter((n) => n && n !== c.name))];
  aliases.forEach((alias, i) => {
    lines.push(`INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT ${sqlStr(stableUuid(`country-al:${c.iso2}:${i}:${alias}`))}, 'country', p.id, ${sqlStr(alias)}, NULL
FROM geography.countries p
WHERE p.iso2 = ${sqlStr(c.iso2)}
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower(${sqlStr(alias)})
  );
`);
  });
}
lines.push('COMMIT;\n');
writeFileSync(join(outDir, '01-countries.sql'), lines.join(''));

lines = [
  '-- Regiões admin1 (GeoNames). Traduções espelham EN até enriquecermos com alternateNames.\nBEGIN;\n',
];
for (const r of regionsF) {
  lines.push(`INSERT INTO geography.regions (id, country_id, name, region_type)
SELECT ${sqlStr(stableUuid(`region:${r.iso2}:${r.admin}`))}, p.id, ${sqlStr(r.name)}, 'admin1'
FROM geography.countries p
WHERE p.iso2 = ${sqlStr(r.iso2)}
  AND NOT EXISTS (
    SELECT 1 FROM geography.regions rg
    WHERE rg.country_id = p.id AND rg.name = ${sqlStr(r.name)} AND rg.region_type = 'admin1'
  );
`);
  for (const loc of ['en', 'es', 'pt-BR', 'pt-PT']) {
    lines.push(`INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT ${sqlStr(stableUuid(`region-tr:${r.iso2}:${r.admin}:${loc}`))}, 'region', rg.id, ${sqlStr(loc)}, ${sqlStr(r.name)}
FROM geography.regions rg
JOIN geography.countries p ON p.id = rg.country_id
WHERE p.iso2 = ${sqlStr(r.iso2)} AND rg.name = ${sqlStr(r.name)} AND rg.region_type = 'admin1'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'region' AND t.entity_id = rg.id AND t.locale = ${sqlStr(loc)}
  );
`);
  }
}
lines.push('COMMIT;\n');
writeFileSync(join(outDir, '02-regions.sql'), lines.join(''));

console.log(`países=${countries.length} regiões=${regionsF.length}`);
console.log('escrito em', outDir);
