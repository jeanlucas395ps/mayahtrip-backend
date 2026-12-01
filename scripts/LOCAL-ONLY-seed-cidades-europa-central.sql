-- Seed: Hungria/Budapeste, Áustria/Viena, Eslováquia/Bratislava,
-- República Tcheca/Praga, Alemanha/Berlim.
BEGIN;

INSERT INTO geography.countries (id, name, iso2, iso3)
SELECT 'd2ee9847-90f6-4a90-a1fc-4f1db779e371', 'Hungary', 'HU', 'HUN'
WHERE NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'HU');

INSERT INTO geography.countries (id, name, iso2, iso3)
SELECT '4d845889-19a0-4bb1-917d-901127c37f5e', 'Austria', 'AT', 'AUT'
WHERE NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'AT');

INSERT INTO geography.countries (id, name, iso2, iso3)
SELECT '7b888e95-00ec-438e-b463-4c4de8527b4b', 'Slovakia', 'SK', 'SVK'
WHERE NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'SK');

INSERT INTO geography.countries (id, name, iso2, iso3)
SELECT 'bf2f059d-661c-4ed8-a91d-a65cceebd129', 'Czech Republic', 'CZ', 'CZE'
WHERE NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'CZ');

INSERT INTO geography.countries (id, name, iso2, iso3)
SELECT 'ec4f71e5-ec1e-46c5-80c3-2b7e85452eb3', 'Germany', 'DE', 'DEU'
WHERE NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'DE');

INSERT INTO geography.cities (id, country_id, name, latitude, longitude)
SELECT '41c5a883-5ad4-4aa6-8090-aa4cb2be8a66', c.id, 'Budapest', 47.4979, 19.0402
FROM geography.countries c
WHERE c.iso2 = 'HU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.cities ci
    WHERE ci.country_id = c.id AND lower(ci.name) = lower('Budapest')
  );

INSERT INTO geography.cities (id, country_id, name, latitude, longitude)
SELECT '97c559e6-c97a-4ecd-bc57-729c3902df16', c.id, 'Vienna', 48.2082, 16.3738
FROM geography.countries c
WHERE c.iso2 = 'AT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.cities ci
    WHERE ci.country_id = c.id AND lower(ci.name) = lower('Vienna')
  );

INSERT INTO geography.cities (id, country_id, name, latitude, longitude)
SELECT '27d7496f-19b3-49bb-8596-83a3af76a4eb', c.id, 'Bratislava', 48.1486, 17.1077
FROM geography.countries c
WHERE c.iso2 = 'SK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.cities ci
    WHERE ci.country_id = c.id AND lower(ci.name) = lower('Bratislava')
  );

INSERT INTO geography.cities (id, country_id, name, latitude, longitude)
SELECT '333d6259-52f2-4bba-9179-c58527250233', c.id, 'Prague', 50.0755, 14.4378
FROM geography.countries c
WHERE c.iso2 = 'CZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.cities ci
    WHERE ci.country_id = c.id AND lower(ci.name) = lower('Prague')
  );

INSERT INTO geography.cities (id, country_id, name, latitude, longitude)
SELECT '0c18a8c5-8c6a-48fa-91c7-170f7b7c8d55', c.id, 'Berlin', 52.52, 13.405
FROM geography.countries c
WHERE c.iso2 = 'DE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.cities ci
    WHERE ci.country_id = c.id AND lower(ci.name) = lower('Berlin')
  );

-- Traduções de país (pt-BR / en / es)
INSERT INTO geography.geographic_translations (entity_type, entity_id, locale, translated_name)
SELECT 'country', id, 'pt-BR', 'Hungria' FROM geography.countries WHERE iso2 = 'HU'
ON CONFLICT (entity_type, entity_id, locale) DO UPDATE SET translated_name = EXCLUDED.translated_name;

INSERT INTO geography.geographic_translations (entity_type, entity_id, locale, translated_name)
SELECT 'country', id, 'en', 'Hungary' FROM geography.countries WHERE iso2 = 'HU'
ON CONFLICT (entity_type, entity_id, locale) DO UPDATE SET translated_name = EXCLUDED.translated_name;

INSERT INTO geography.geographic_translations (entity_type, entity_id, locale, translated_name)
SELECT 'country', id, 'es', 'Hungría' FROM geography.countries WHERE iso2 = 'HU'
ON CONFLICT (entity_type, entity_id, locale) DO UPDATE SET translated_name = EXCLUDED.translated_name;

INSERT INTO geography.geographic_translations (entity_type, entity_id, locale, translated_name)
SELECT 'country', id, 'pt-BR', 'Áustria' FROM geography.countries WHERE iso2 = 'AT'
ON CONFLICT (entity_type, entity_id, locale) DO UPDATE SET translated_name = EXCLUDED.translated_name;

INSERT INTO geography.geographic_translations (entity_type, entity_id, locale, translated_name)
SELECT 'country', id, 'en', 'Austria' FROM geography.countries WHERE iso2 = 'AT'
ON CONFLICT (entity_type, entity_id, locale) DO UPDATE SET translated_name = EXCLUDED.translated_name;

INSERT INTO geography.geographic_translations (entity_type, entity_id, locale, translated_name)
SELECT 'country', id, 'es', 'Austria' FROM geography.countries WHERE iso2 = 'AT'
ON CONFLICT (entity_type, entity_id, locale) DO UPDATE SET translated_name = EXCLUDED.translated_name;

INSERT INTO geography.geographic_translations (entity_type, entity_id, locale, translated_name)
SELECT 'country', id, 'pt-BR', 'Eslováquia' FROM geography.countries WHERE iso2 = 'SK'
ON CONFLICT (entity_type, entity_id, locale) DO UPDATE SET translated_name = EXCLUDED.translated_name;

INSERT INTO geography.geographic_translations (entity_type, entity_id, locale, translated_name)
SELECT 'country', id, 'en', 'Slovakia' FROM geography.countries WHERE iso2 = 'SK'
ON CONFLICT (entity_type, entity_id, locale) DO UPDATE SET translated_name = EXCLUDED.translated_name;

INSERT INTO geography.geographic_translations (entity_type, entity_id, locale, translated_name)
SELECT 'country', id, 'es', 'Eslovaquia' FROM geography.countries WHERE iso2 = 'SK'
ON CONFLICT (entity_type, entity_id, locale) DO UPDATE SET translated_name = EXCLUDED.translated_name;

INSERT INTO geography.geographic_translations (entity_type, entity_id, locale, translated_name)
SELECT 'country', id, 'pt-BR', 'República Tcheca' FROM geography.countries WHERE iso2 = 'CZ'
ON CONFLICT (entity_type, entity_id, locale) DO UPDATE SET translated_name = EXCLUDED.translated_name;

INSERT INTO geography.geographic_translations (entity_type, entity_id, locale, translated_name)
SELECT 'country', id, 'en', 'Czech Republic' FROM geography.countries WHERE iso2 = 'CZ'
ON CONFLICT (entity_type, entity_id, locale) DO UPDATE SET translated_name = EXCLUDED.translated_name;

INSERT INTO geography.geographic_translations (entity_type, entity_id, locale, translated_name)
SELECT 'country', id, 'es', 'República Checa' FROM geography.countries WHERE iso2 = 'CZ'
ON CONFLICT (entity_type, entity_id, locale) DO UPDATE SET translated_name = EXCLUDED.translated_name;

INSERT INTO geography.geographic_translations (entity_type, entity_id, locale, translated_name)
SELECT 'country', id, 'pt-BR', 'Alemanha' FROM geography.countries WHERE iso2 = 'DE'
ON CONFLICT (entity_type, entity_id, locale) DO UPDATE SET translated_name = EXCLUDED.translated_name;

INSERT INTO geography.geographic_translations (entity_type, entity_id, locale, translated_name)
SELECT 'country', id, 'en', 'Germany' FROM geography.countries WHERE iso2 = 'DE'
ON CONFLICT (entity_type, entity_id, locale) DO UPDATE SET translated_name = EXCLUDED.translated_name;

INSERT INTO geography.geographic_translations (entity_type, entity_id, locale, translated_name)
SELECT 'country', id, 'es', 'Alemania' FROM geography.countries WHERE iso2 = 'DE'
ON CONFLICT (entity_type, entity_id, locale) DO UPDATE SET translated_name = EXCLUDED.translated_name;

-- Traduções de cidade
INSERT INTO geography.geographic_translations (entity_type, entity_id, locale, translated_name)
SELECT 'city', id, 'pt-BR', 'Budapeste' FROM geography.cities WHERE lower(name) = 'budapest'
ON CONFLICT (entity_type, entity_id, locale) DO UPDATE SET translated_name = EXCLUDED.translated_name;

INSERT INTO geography.geographic_translations (entity_type, entity_id, locale, translated_name)
SELECT 'city', id, 'en', 'Budapest' FROM geography.cities WHERE lower(name) = 'budapest'
ON CONFLICT (entity_type, entity_id, locale) DO UPDATE SET translated_name = EXCLUDED.translated_name;

INSERT INTO geography.geographic_translations (entity_type, entity_id, locale, translated_name)
SELECT 'city', id, 'es', 'Budapest' FROM geography.cities WHERE lower(name) = 'budapest'
ON CONFLICT (entity_type, entity_id, locale) DO UPDATE SET translated_name = EXCLUDED.translated_name;

INSERT INTO geography.geographic_translations (entity_type, entity_id, locale, translated_name)
SELECT 'city', id, 'pt-BR', 'Viena' FROM geography.cities WHERE lower(name) = 'vienna'
ON CONFLICT (entity_type, entity_id, locale) DO UPDATE SET translated_name = EXCLUDED.translated_name;

INSERT INTO geography.geographic_translations (entity_type, entity_id, locale, translated_name)
SELECT 'city', id, 'en', 'Vienna' FROM geography.cities WHERE lower(name) = 'vienna'
ON CONFLICT (entity_type, entity_id, locale) DO UPDATE SET translated_name = EXCLUDED.translated_name;

INSERT INTO geography.geographic_translations (entity_type, entity_id, locale, translated_name)
SELECT 'city', id, 'es', 'Viena' FROM geography.cities WHERE lower(name) = 'vienna'
ON CONFLICT (entity_type, entity_id, locale) DO UPDATE SET translated_name = EXCLUDED.translated_name;

INSERT INTO geography.geographic_translations (entity_type, entity_id, locale, translated_name)
SELECT 'city', id, 'pt-BR', 'Bratislava' FROM geography.cities WHERE lower(name) = 'bratislava'
ON CONFLICT (entity_type, entity_id, locale) DO UPDATE SET translated_name = EXCLUDED.translated_name;

INSERT INTO geography.geographic_translations (entity_type, entity_id, locale, translated_name)
SELECT 'city', id, 'en', 'Bratislava' FROM geography.cities WHERE lower(name) = 'bratislava'
ON CONFLICT (entity_type, entity_id, locale) DO UPDATE SET translated_name = EXCLUDED.translated_name;

INSERT INTO geography.geographic_translations (entity_type, entity_id, locale, translated_name)
SELECT 'city', id, 'es', 'Bratislava' FROM geography.cities WHERE lower(name) = 'bratislava'
ON CONFLICT (entity_type, entity_id, locale) DO UPDATE SET translated_name = EXCLUDED.translated_name;

INSERT INTO geography.geographic_translations (entity_type, entity_id, locale, translated_name)
SELECT 'city', id, 'pt-BR', 'Praga' FROM geography.cities WHERE lower(name) = 'prague'
ON CONFLICT (entity_type, entity_id, locale) DO UPDATE SET translated_name = EXCLUDED.translated_name;

INSERT INTO geography.geographic_translations (entity_type, entity_id, locale, translated_name)
SELECT 'city', id, 'en', 'Prague' FROM geography.cities WHERE lower(name) = 'prague'
ON CONFLICT (entity_type, entity_id, locale) DO UPDATE SET translated_name = EXCLUDED.translated_name;

INSERT INTO geography.geographic_translations (entity_type, entity_id, locale, translated_name)
SELECT 'city', id, 'es', 'Praga' FROM geography.cities WHERE lower(name) = 'prague'
ON CONFLICT (entity_type, entity_id, locale) DO UPDATE SET translated_name = EXCLUDED.translated_name;

INSERT INTO geography.geographic_translations (entity_type, entity_id, locale, translated_name)
SELECT 'city', id, 'pt-BR', 'Berlim' FROM geography.cities WHERE lower(name) = 'berlin'
ON CONFLICT (entity_type, entity_id, locale) DO UPDATE SET translated_name = EXCLUDED.translated_name;

INSERT INTO geography.geographic_translations (entity_type, entity_id, locale, translated_name)
SELECT 'city', id, 'en', 'Berlin' FROM geography.cities WHERE lower(name) = 'berlin'
ON CONFLICT (entity_type, entity_id, locale) DO UPDATE SET translated_name = EXCLUDED.translated_name;

INSERT INTO geography.geographic_translations (entity_type, entity_id, locale, translated_name)
SELECT 'city', id, 'es', 'Berlín' FROM geography.cities WHERE lower(name) = 'berlin'
ON CONFLICT (entity_type, entity_id, locale) DO UPDATE SET translated_name = EXCLUDED.translated_name;

-- Alias pt-BR para busca pelos nomes locais
INSERT INTO geography.geographic_aliases (entity_type, entity_id, locale, alias)
SELECT 'city', id, 'pt-BR', 'Budapeste' FROM geography.cities WHERE lower(name) = 'budapest'
AND NOT EXISTS (
  SELECT 1 FROM geography.geographic_aliases a
  WHERE a.entity_type = 'city' AND a.entity_id = geography.cities.id AND a.alias = 'Budapeste'
);

INSERT INTO geography.geographic_aliases (entity_type, entity_id, locale, alias)
SELECT 'city', id, 'pt-BR', 'Viena' FROM geography.cities WHERE lower(name) = 'vienna'
AND NOT EXISTS (
  SELECT 1 FROM geography.geographic_aliases a
  WHERE a.entity_type = 'city' AND a.entity_id = geography.cities.id AND a.alias = 'Viena'
);

INSERT INTO geography.geographic_aliases (entity_type, entity_id, locale, alias)
SELECT 'city', id, 'pt-BR', 'Praga' FROM geography.cities WHERE lower(name) = 'prague'
AND NOT EXISTS (
  SELECT 1 FROM geography.geographic_aliases a
  WHERE a.entity_type = 'city' AND a.entity_id = geography.cities.id AND a.alias = 'Praga'
);

INSERT INTO geography.geographic_aliases (entity_type, entity_id, locale, alias)
SELECT 'city', id, 'pt-BR', 'Berlim' FROM geography.cities WHERE lower(name) = 'berlin'
AND NOT EXISTS (
  SELECT 1 FROM geography.geographic_aliases a
  WHERE a.entity_type = 'city' AND a.entity_id = geography.cities.id AND a.alias = 'Berlim'
);

UPDATE geography.countries SET is_popular = true, popular_sort = v.sort
FROM (VALUES
  ('DE', 7), ('AT', 8), ('CZ', 9), ('HU', 10), ('SK', 11)
) AS v(iso2, sort)
WHERE UPPER(geography.countries.iso2) = v.iso2;

UPDATE geography.cities c
SET is_popular = true, popular_sort = v.sort
FROM geography.countries p,
(VALUES
  ('berlin', 'DE', 9), ('vienna', 'AT', 10), ('prague', 'CZ', 11),
  ('budapest', 'HU', 12), ('bratislava', 'SK', 13)
) AS v(nome, iso2, sort)
WHERE c.country_id = p.id
  AND UPPER(p.iso2) = v.iso2
  AND lower(c.name) = v.nome;

COMMIT;
