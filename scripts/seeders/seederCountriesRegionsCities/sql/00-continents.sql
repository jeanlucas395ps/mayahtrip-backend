-- Continentes MayahTrip (GeoNames codes). Idempotente.
BEGIN;
INSERT INTO geography.continents (id, name, code)
SELECT '74899af2-3496-5ae3-9682-e0c453c9ecb1', 'Africa', 'AF'
WHERE NOT EXISTS (SELECT 1 FROM geography.continents WHERE code = 'AF');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '623cf9b7-b855-5280-971e-8c8a8561947d', 'continent', c.id, 'en', 'Africa'
FROM geography.continents c
WHERE c.code = 'AF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'continent' AND t.entity_id = c.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '309098a9-db7b-516d-8f49-80998e2f9efb', 'continent', c.id, 'pt-BR', 'África'
FROM geography.continents c
WHERE c.code = 'AF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'continent' AND t.entity_id = c.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '228c3436-b7aa-5cfc-9063-61a12ac9ac84', 'continent', c.id, 'es', 'Africa'
FROM geography.continents c
WHERE c.code = 'AF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'continent' AND t.entity_id = c.id AND t.locale = 'es'
  );
INSERT INTO geography.continents (id, name, code)
SELECT '1f2d2f56-e5e5-508e-ba01-21671958ff72', 'Asia', 'AS'
WHERE NOT EXISTS (SELECT 1 FROM geography.continents WHERE code = 'AS');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'a58695b8-20e7-5998-839d-cc8b361b6efb', 'continent', c.id, 'en', 'Asia'
FROM geography.continents c
WHERE c.code = 'AS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'continent' AND t.entity_id = c.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '70388c10-6e33-5e44-a06c-f9d1d625f1d8', 'continent', c.id, 'pt-BR', 'Ásia'
FROM geography.continents c
WHERE c.code = 'AS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'continent' AND t.entity_id = c.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'a7e23ec2-1733-5edd-a32e-870445e0babf', 'continent', c.id, 'es', 'Asia'
FROM geography.continents c
WHERE c.code = 'AS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'continent' AND t.entity_id = c.id AND t.locale = 'es'
  );
INSERT INTO geography.continents (id, name, code)
SELECT 'a491a073-0bb8-53ea-9618-ed28f23fa0ba', 'Europe', 'EU'
WHERE NOT EXISTS (SELECT 1 FROM geography.continents WHERE code = 'EU');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '46553c04-7c35-5d0f-8573-33c8daab7ed9', 'continent', c.id, 'en', 'Europe'
FROM geography.continents c
WHERE c.code = 'EU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'continent' AND t.entity_id = c.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '1e6a09ec-f6e8-560c-8e33-0eedc05543d2', 'continent', c.id, 'pt-BR', 'Europa'
FROM geography.continents c
WHERE c.code = 'EU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'continent' AND t.entity_id = c.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '0c85de55-ae10-502c-8585-11e7ac82a545', 'continent', c.id, 'es', 'Europe'
FROM geography.continents c
WHERE c.code = 'EU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'continent' AND t.entity_id = c.id AND t.locale = 'es'
  );
INSERT INTO geography.continents (id, name, code)
SELECT '4eac62f5-0b04-5556-93d1-469a9612833e', 'North America', 'NA'
WHERE NOT EXISTS (SELECT 1 FROM geography.continents WHERE code = 'NA');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '74aa78fc-375e-5fed-b9f7-1719eae00a33', 'continent', c.id, 'en', 'North America'
FROM geography.continents c
WHERE c.code = 'NA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'continent' AND t.entity_id = c.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'a7352118-8de6-543f-bdb5-55b43d72f5ff', 'continent', c.id, 'pt-BR', 'América do Norte'
FROM geography.continents c
WHERE c.code = 'NA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'continent' AND t.entity_id = c.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '641959a7-a9d8-583b-bfeb-9232399fdb09', 'continent', c.id, 'es', 'América del Norte'
FROM geography.continents c
WHERE c.code = 'NA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'continent' AND t.entity_id = c.id AND t.locale = 'es'
  );
INSERT INTO geography.continents (id, name, code)
SELECT '2a001ad0-2ca0-5e09-a382-179159231ca2', 'South America', 'SA'
WHERE NOT EXISTS (SELECT 1 FROM geography.continents WHERE code = 'SA');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'd075770e-77cc-5f86-a134-3c8560037a22', 'continent', c.id, 'en', 'South America'
FROM geography.continents c
WHERE c.code = 'SA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'continent' AND t.entity_id = c.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '79b64289-c6ce-5467-a576-e7c8be125fbd', 'continent', c.id, 'pt-BR', 'América do Sul'
FROM geography.continents c
WHERE c.code = 'SA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'continent' AND t.entity_id = c.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '7ff51e03-ed5d-55cf-bac9-fe15f7a88e67', 'continent', c.id, 'es', 'América del Sur'
FROM geography.continents c
WHERE c.code = 'SA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'continent' AND t.entity_id = c.id AND t.locale = 'es'
  );
INSERT INTO geography.continents (id, name, code)
SELECT '3bdbd87d-c296-5c54-8ed2-19d282f09a29', 'Oceania', 'OC'
WHERE NOT EXISTS (SELECT 1 FROM geography.continents WHERE code = 'OC');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '670bdd9b-ad92-5f2c-8c88-be5b42a6febb', 'continent', c.id, 'en', 'Oceania'
FROM geography.continents c
WHERE c.code = 'OC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'continent' AND t.entity_id = c.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '180eae7c-30e5-5898-a8ae-62ae2db6fe68', 'continent', c.id, 'pt-BR', 'Oceania'
FROM geography.continents c
WHERE c.code = 'OC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'continent' AND t.entity_id = c.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '495d86be-0365-5a22-95c5-e53871b7c97d', 'continent', c.id, 'es', 'Oceanía'
FROM geography.continents c
WHERE c.code = 'OC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'continent' AND t.entity_id = c.id AND t.locale = 'es'
  );
INSERT INTO geography.continents (id, name, code)
SELECT 'f98a7a22-ac91-5971-8b6a-3cb052b30aaf', 'Antarctica', 'AN'
WHERE NOT EXISTS (SELECT 1 FROM geography.continents WHERE code = 'AN');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'b4d74364-27b7-52e7-88c0-b27d30585e4b', 'continent', c.id, 'en', 'Antarctica'
FROM geography.continents c
WHERE c.code = 'AN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'continent' AND t.entity_id = c.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '0990ab00-3a05-530e-8777-024077da5500', 'continent', c.id, 'pt-BR', 'Antártida'
FROM geography.continents c
WHERE c.code = 'AN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'continent' AND t.entity_id = c.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'c7f8640e-7a50-5922-8e80-ff79421f9f7e', 'continent', c.id, 'es', 'Antártida'
FROM geography.continents c
WHERE c.code = 'AN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'continent' AND t.entity_id = c.id AND t.locale = 'es'
  );
COMMIT;
