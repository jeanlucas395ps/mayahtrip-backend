-- Seed mínimo HML: países FR/IT/GB + cidades Paris, Rome, London.
-- Extraído do seed-top30-lugares-myiatrip.sql (só geografia, sem lugares).
BEGIN;

INSERT INTO geography.countries (id, name, iso2, iso3)
SELECT 'd87bbc3c-f725-5171-a64a-3eefc69e48a8', 'France', 'FR', 'FRA'
WHERE NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'FR');

INSERT INTO geography.countries (id, name, iso2, iso3)
SELECT '1cdef1a9-8371-5d38-a9e9-03f0f4e684fa', 'Italy', 'IT', 'ITA'
WHERE NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'IT');

INSERT INTO geography.countries (id, name, iso2, iso3)
SELECT 'd829ecb8-3ce8-563e-878c-d9f4aa124eff', 'United Kingdom', 'GB', 'GBR'
WHERE NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'GB');

INSERT INTO geography.cities (id, country_id, name, latitude, longitude)
SELECT '1b8e3e48-7f89-5361-bddf-1f3f420dc36b', c.id, 'Paris', 48.8583701, 2.2944813
FROM geography.countries c
WHERE c.iso2 = 'FR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.cities ci
    WHERE ci.country_id = c.id AND lower(ci.name) = lower('Paris')
  );

INSERT INTO geography.cities (id, country_id, name, latitude, longitude)
SELECT '21adb2c4-7b69-50ae-8ca0-dec52ec7ff91', c.id, 'Rome', 41.902782, 12.496366
FROM geography.countries c
WHERE c.iso2 = 'IT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.cities ci
    WHERE ci.country_id = c.id AND lower(ci.name) = lower('Rome')
  );

INSERT INTO geography.cities (id, country_id, name, latitude, longitude)
SELECT '97bc6735-42c1-59c0-a87a-78fe797dfd30', c.id, 'London', 51.503324, -0.1195
FROM geography.countries c
WHERE c.iso2 = 'GB'
  AND NOT EXISTS (
    SELECT 1 FROM geography.cities ci
    WHERE ci.country_id = c.id AND lower(ci.name) = lower('London')
  );

-- Traduções (pt-BR / en / es) — país e cidade
INSERT INTO geography.geographic_translations (entity_type, entity_id, locale, translated_name)
SELECT 'country', id, 'pt-BR', 'França' FROM geography.countries WHERE iso2 = 'FR'
ON CONFLICT (entity_type, entity_id, locale) DO UPDATE SET translated_name = EXCLUDED.translated_name;

INSERT INTO geography.geographic_translations (entity_type, entity_id, locale, translated_name)
SELECT 'country', id, 'en', 'France' FROM geography.countries WHERE iso2 = 'FR'
ON CONFLICT (entity_type, entity_id, locale) DO UPDATE SET translated_name = EXCLUDED.translated_name;

INSERT INTO geography.geographic_translations (entity_type, entity_id, locale, translated_name)
SELECT 'country', id, 'es', 'Francia' FROM geography.countries WHERE iso2 = 'FR'
ON CONFLICT (entity_type, entity_id, locale) DO UPDATE SET translated_name = EXCLUDED.translated_name;

INSERT INTO geography.geographic_translations (entity_type, entity_id, locale, translated_name)
SELECT 'country', id, 'pt-BR', 'Itália' FROM geography.countries WHERE iso2 = 'IT'
ON CONFLICT (entity_type, entity_id, locale) DO UPDATE SET translated_name = EXCLUDED.translated_name;

INSERT INTO geography.geographic_translations (entity_type, entity_id, locale, translated_name)
SELECT 'country', id, 'en', 'Italy' FROM geography.countries WHERE iso2 = 'IT'
ON CONFLICT (entity_type, entity_id, locale) DO UPDATE SET translated_name = EXCLUDED.translated_name;

INSERT INTO geography.geographic_translations (entity_type, entity_id, locale, translated_name)
SELECT 'country', id, 'es', 'Italia' FROM geography.countries WHERE iso2 = 'IT'
ON CONFLICT (entity_type, entity_id, locale) DO UPDATE SET translated_name = EXCLUDED.translated_name;

INSERT INTO geography.geographic_translations (entity_type, entity_id, locale, translated_name)
SELECT 'country', id, 'pt-BR', 'Reino Unido' FROM geography.countries WHERE iso2 = 'GB'
ON CONFLICT (entity_type, entity_id, locale) DO UPDATE SET translated_name = EXCLUDED.translated_name;

INSERT INTO geography.geographic_translations (entity_type, entity_id, locale, translated_name)
SELECT 'country', id, 'en', 'United Kingdom' FROM geography.countries WHERE iso2 = 'GB'
ON CONFLICT (entity_type, entity_id, locale) DO UPDATE SET translated_name = EXCLUDED.translated_name;

INSERT INTO geography.geographic_translations (entity_type, entity_id, locale, translated_name)
SELECT 'country', id, 'es', 'Reino Unido' FROM geography.countries WHERE iso2 = 'GB'
ON CONFLICT (entity_type, entity_id, locale) DO UPDATE SET translated_name = EXCLUDED.translated_name;

INSERT INTO geography.geographic_translations (entity_type, entity_id, locale, translated_name)
SELECT 'city', id, 'pt-BR', 'Paris' FROM geography.cities WHERE lower(name) = 'paris'
ON CONFLICT (entity_type, entity_id, locale) DO UPDATE SET translated_name = EXCLUDED.translated_name;

INSERT INTO geography.geographic_translations (entity_type, entity_id, locale, translated_name)
SELECT 'city', id, 'en', 'Paris' FROM geography.cities WHERE lower(name) = 'paris'
ON CONFLICT (entity_type, entity_id, locale) DO UPDATE SET translated_name = EXCLUDED.translated_name;

INSERT INTO geography.geographic_translations (entity_type, entity_id, locale, translated_name)
SELECT 'city', id, 'es', 'París' FROM geography.cities WHERE lower(name) = 'paris'
ON CONFLICT (entity_type, entity_id, locale) DO UPDATE SET translated_name = EXCLUDED.translated_name;

INSERT INTO geography.geographic_translations (entity_type, entity_id, locale, translated_name)
SELECT 'city', id, 'pt-BR', 'Roma' FROM geography.cities WHERE lower(name) = 'rome'
ON CONFLICT (entity_type, entity_id, locale) DO UPDATE SET translated_name = EXCLUDED.translated_name;

INSERT INTO geography.geographic_translations (entity_type, entity_id, locale, translated_name)
SELECT 'city', id, 'en', 'Rome' FROM geography.cities WHERE lower(name) = 'rome'
ON CONFLICT (entity_type, entity_id, locale) DO UPDATE SET translated_name = EXCLUDED.translated_name;

INSERT INTO geography.geographic_translations (entity_type, entity_id, locale, translated_name)
SELECT 'city', id, 'es', 'Roma' FROM geography.cities WHERE lower(name) = 'rome'
ON CONFLICT (entity_type, entity_id, locale) DO UPDATE SET translated_name = EXCLUDED.translated_name;

INSERT INTO geography.geographic_translations (entity_type, entity_id, locale, translated_name)
SELECT 'city', id, 'pt-BR', 'Londres' FROM geography.cities WHERE lower(name) = 'london'
ON CONFLICT (entity_type, entity_id, locale) DO UPDATE SET translated_name = EXCLUDED.translated_name;

INSERT INTO geography.geographic_translations (entity_type, entity_id, locale, translated_name)
SELECT 'city', id, 'en', 'London' FROM geography.cities WHERE lower(name) = 'london'
ON CONFLICT (entity_type, entity_id, locale) DO UPDATE SET translated_name = EXCLUDED.translated_name;

INSERT INTO geography.geographic_translations (entity_type, entity_id, locale, translated_name)
SELECT 'city', id, 'es', 'Londres' FROM geography.cities WHERE lower(name) = 'london'
ON CONFLICT (entity_type, entity_id, locale) DO UPDATE SET translated_name = EXCLUDED.translated_name;

-- Alias pt-BR para busca por "Roma" / "Londres"
INSERT INTO geography.geographic_aliases (entity_type, entity_id, locale, alias)
SELECT 'city', id, 'pt-BR', 'Roma' FROM geography.cities WHERE lower(name) = 'rome'
AND NOT EXISTS (
  SELECT 1 FROM geography.geographic_aliases a
  WHERE a.entity_type = 'city' AND a.entity_id = geography.cities.id AND a.alias = 'Roma'
);

INSERT INTO geography.geographic_aliases (entity_type, entity_id, locale, alias)
SELECT 'city', id, 'pt-BR', 'Londres' FROM geography.cities WHERE lower(name) = 'london'
AND NOT EXISTS (
  SELECT 1 FROM geography.geographic_aliases a
  WHERE a.entity_type = 'city' AND a.entity_id = geography.cities.id AND a.alias = 'Londres'
);

-- Popularidade (mesma ordem da migration GeografiaMidiaPopular)
UPDATE geography.countries SET is_popular = true, popular_sort = v.sort
FROM (VALUES ('IT', 1), ('FR', 2), ('GB', 6)) AS v(iso2, sort)
WHERE UPPER(geography.countries.iso2) = v.iso2;

UPDATE geography.cities c
SET is_popular = true, popular_sort = v.sort
FROM geography.countries p,
(VALUES ('rome', 'IT', 1), ('paris', 'FR', 2), ('london', 'GB', 5)) AS v(nome, iso2, sort)
WHERE c.country_id = p.id
  AND UPPER(p.iso2) = v.iso2
  AND lower(c.name) = v.nome;

COMMIT;
