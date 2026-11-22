-- Continentes MayahTrip (GeoNames codes). Idempotente.
BEGIN;
INSERT INTO geography.continents (id, name, code)
SELECT '07521731-e2bb-5a59-bfbb-1fb89a528ca6', 'Africa', 'AF'
WHERE NOT EXISTS (SELECT 1 FROM geography.continents WHERE code = 'AF');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '4c88b325-02ec-5208-9dcc-4ecbbd026040', 'continent', c.id, 'en', 'Africa'
FROM geography.continents c
WHERE c.code = 'AF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'continent' AND t.entity_id = c.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '941f0439-7b87-5c2c-850c-c65d7e1d7fc2', 'continent', c.id, 'pt-BR', 'África'
FROM geography.continents c
WHERE c.code = 'AF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'continent' AND t.entity_id = c.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '5ee809a5-96aa-5748-80f6-e6c72460ea5a', 'continent', c.id, 'pt-PT', 'África'
FROM geography.continents c
WHERE c.code = 'AF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'continent' AND t.entity_id = c.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'b7a07c9b-00f2-51b8-a826-936a59f5fe3a', 'continent', c.id, 'es', 'Africa'
FROM geography.continents c
WHERE c.code = 'AF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'continent' AND t.entity_id = c.id AND t.locale = 'es'
  );
INSERT INTO geography.continents (id, name, code)
SELECT 'e955aaa6-591e-5b27-8260-3f1dae29a227', 'Asia', 'AS'
WHERE NOT EXISTS (SELECT 1 FROM geography.continents WHERE code = 'AS');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '7e470870-d632-599e-a5f7-b85df2ebb382', 'continent', c.id, 'en', 'Asia'
FROM geography.continents c
WHERE c.code = 'AS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'continent' AND t.entity_id = c.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '01ed4029-aa8b-5e36-b9c4-914808b93f7e', 'continent', c.id, 'pt-BR', 'Ásia'
FROM geography.continents c
WHERE c.code = 'AS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'continent' AND t.entity_id = c.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'f09a0cce-d983-547e-8934-9a1736989cec', 'continent', c.id, 'pt-PT', 'Ásia'
FROM geography.continents c
WHERE c.code = 'AS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'continent' AND t.entity_id = c.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '87c43f01-4254-53c2-92bf-f3c611b53f88', 'continent', c.id, 'es', 'Asia'
FROM geography.continents c
WHERE c.code = 'AS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'continent' AND t.entity_id = c.id AND t.locale = 'es'
  );
INSERT INTO geography.continents (id, name, code)
SELECT '0c8c70b3-b4a1-5c9a-becb-dbf57b9c94e0', 'Europe', 'EU'
WHERE NOT EXISTS (SELECT 1 FROM geography.continents WHERE code = 'EU');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '7cf5eb5a-8b24-5a6a-86d3-8a8b35ba647b', 'continent', c.id, 'en', 'Europe'
FROM geography.continents c
WHERE c.code = 'EU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'continent' AND t.entity_id = c.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '6224385e-8077-52ab-8207-b63f61deb97f', 'continent', c.id, 'pt-BR', 'Europa'
FROM geography.continents c
WHERE c.code = 'EU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'continent' AND t.entity_id = c.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '08984ed7-dc6d-552f-a531-1f1850a5caa1', 'continent', c.id, 'pt-PT', 'Europa'
FROM geography.continents c
WHERE c.code = 'EU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'continent' AND t.entity_id = c.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '1a7efe75-d2cf-5d5c-956a-c15cb7601a26', 'continent', c.id, 'es', 'Europe'
FROM geography.continents c
WHERE c.code = 'EU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'continent' AND t.entity_id = c.id AND t.locale = 'es'
  );
INSERT INTO geography.continents (id, name, code)
SELECT 'da1153b6-e2ae-5553-8fbd-dd403fdb809b', 'North America', 'NA'
WHERE NOT EXISTS (SELECT 1 FROM geography.continents WHERE code = 'NA');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'bf851286-3204-5d00-8f31-ffff7aa0722c', 'continent', c.id, 'en', 'North America'
FROM geography.continents c
WHERE c.code = 'NA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'continent' AND t.entity_id = c.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'dc29567c-6fbf-5a1b-9872-c448bcf27eae', 'continent', c.id, 'pt-BR', 'América do Norte'
FROM geography.continents c
WHERE c.code = 'NA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'continent' AND t.entity_id = c.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'e3cbffa1-9b7b-5b56-9269-a634c793826e', 'continent', c.id, 'pt-PT', 'América do Norte'
FROM geography.continents c
WHERE c.code = 'NA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'continent' AND t.entity_id = c.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'd0c0a5f7-d15e-517e-b53e-662efc565ce5', 'continent', c.id, 'es', 'América del Norte'
FROM geography.continents c
WHERE c.code = 'NA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'continent' AND t.entity_id = c.id AND t.locale = 'es'
  );
INSERT INTO geography.continents (id, name, code)
SELECT '74c75481-75b0-5eb6-9b4e-e1652237cfa2', 'South America', 'SA'
WHERE NOT EXISTS (SELECT 1 FROM geography.continents WHERE code = 'SA');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'c5aec6ae-e4d2-5ba7-a25f-3f1577f73189', 'continent', c.id, 'en', 'South America'
FROM geography.continents c
WHERE c.code = 'SA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'continent' AND t.entity_id = c.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '36b32d79-3997-5be2-9388-7f722e00cc4c', 'continent', c.id, 'pt-BR', 'América do Sul'
FROM geography.continents c
WHERE c.code = 'SA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'continent' AND t.entity_id = c.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'dc9e27da-106c-5867-a9cb-876d5fa8f8cc', 'continent', c.id, 'pt-PT', 'América do Sul'
FROM geography.continents c
WHERE c.code = 'SA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'continent' AND t.entity_id = c.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '9ba88a1e-002c-5af5-a6d3-b85a78fdf956', 'continent', c.id, 'es', 'América del Sur'
FROM geography.continents c
WHERE c.code = 'SA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'continent' AND t.entity_id = c.id AND t.locale = 'es'
  );
INSERT INTO geography.continents (id, name, code)
SELECT 'f3866685-2d3b-5360-8d39-23014c384de7', 'Oceania', 'OC'
WHERE NOT EXISTS (SELECT 1 FROM geography.continents WHERE code = 'OC');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'f498f6f6-d459-5704-9718-c6d629710a03', 'continent', c.id, 'en', 'Oceania'
FROM geography.continents c
WHERE c.code = 'OC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'continent' AND t.entity_id = c.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'acc3b879-1bc1-50f2-b5b1-110654951fb8', 'continent', c.id, 'pt-BR', 'Oceania'
FROM geography.continents c
WHERE c.code = 'OC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'continent' AND t.entity_id = c.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '6bfca61f-3353-545d-ac5b-bc1ab3f27ab3', 'continent', c.id, 'pt-PT', 'Oceânia'
FROM geography.continents c
WHERE c.code = 'OC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'continent' AND t.entity_id = c.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '14715739-06d9-5682-858f-d1cfb4a40ff9', 'continent', c.id, 'es', 'Oceanía'
FROM geography.continents c
WHERE c.code = 'OC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'continent' AND t.entity_id = c.id AND t.locale = 'es'
  );
INSERT INTO geography.continents (id, name, code)
SELECT '7dde638a-78ea-54e8-8fc0-0553ca872d3a', 'Antarctica', 'AN'
WHERE NOT EXISTS (SELECT 1 FROM geography.continents WHERE code = 'AN');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'd03f5d2b-3b24-5f4d-82f8-9bda5df21042', 'continent', c.id, 'en', 'Antarctica'
FROM geography.continents c
WHERE c.code = 'AN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'continent' AND t.entity_id = c.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '1556a26d-0149-5956-ba95-a9c40cea4311', 'continent', c.id, 'pt-BR', 'Antártida'
FROM geography.continents c
WHERE c.code = 'AN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'continent' AND t.entity_id = c.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '9597e3ee-8ebd-5b74-9393-3a1c7b8c0007', 'continent', c.id, 'pt-PT', 'Antártida'
FROM geography.continents c
WHERE c.code = 'AN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'continent' AND t.entity_id = c.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '10d71746-198d-5039-ad4d-7ce5f508effb', 'continent', c.id, 'es', 'Antártida'
FROM geography.continents c
WHERE c.code = 'AN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'continent' AND t.entity_id = c.id AND t.locale = 'es'
  );
COMMIT;
