-- Países (~ISO) + traduções en/es/pt-BR/pt-PT. Fonte: GeoNames countryInfo + umpirsky/country-list.
BEGIN;
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'ce0db4cf-4408-51e8-8581-61e456e6ec92', cont.id, 'Andorra', 'AD', 'AND', '376'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'AD');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'c7d6c1ad-bb2d-5826-a103-f94da2325816', 'country', p.id, 'en', 'Andorra'
FROM geography.countries p
WHERE p.iso2 = 'AD'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'a4f1199e-ff8e-5919-bbbe-0c2b55f3e9f9', 'country', p.id, 'es', 'Andorra'
FROM geography.countries p
WHERE p.iso2 = 'AD'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '54f994c2-c62c-56d3-8b3c-e2be72241b35', 'country', p.id, 'pt-BR', 'Andorra'
FROM geography.countries p
WHERE p.iso2 = 'AD'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '49b92c70-999f-5c24-b494-03afc06481e5', 'country', p.id, 'pt-PT', 'Andorra'
FROM geography.countries p
WHERE p.iso2 = 'AD'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '9a8dc123-a002-5b9f-8998-a90e6bacbfc0', cont.id, 'United Arab Emirates', 'AE', 'ARE', '971'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'AE');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'a9b5d548-c158-5f14-85a9-4f5765da63f0', 'country', p.id, 'en', 'United Arab Emirates'
FROM geography.countries p
WHERE p.iso2 = 'AE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'ecd40f06-d907-5950-a6c4-21c30f50747d', 'country', p.id, 'es', 'Emiratos Árabes Unidos'
FROM geography.countries p
WHERE p.iso2 = 'AE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '1394f5de-0409-53b7-9561-af860dcfdf70', 'country', p.id, 'pt-BR', 'Emirados Árabes Unidos'
FROM geography.countries p
WHERE p.iso2 = 'AE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '0a266478-68e8-58c3-9409-48ee67458b81', 'country', p.id, 'pt-PT', 'Emirados Árabes Unidos'
FROM geography.countries p
WHERE p.iso2 = 'AE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '67b0350d-f214-52fe-9d6e-58a9f022bc82', 'country', p.id, 'Emirados Árabes Unidos', NULL
FROM geography.countries p
WHERE p.iso2 = 'AE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Emirados Árabes Unidos')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '8b3ec70b-474d-531d-9ea2-b4a6190f6e47', 'country', p.id, 'Emiratos Árabes Unidos', NULL
FROM geography.countries p
WHERE p.iso2 = 'AE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Emiratos Árabes Unidos')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '0b677ed8-036e-58d5-98cb-09264228055c', cont.id, 'Afghanistan', 'AF', 'AFG', '93'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'AF');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '096b7081-4dff-525c-a423-54f2ebe433db', 'country', p.id, 'en', 'Afghanistan'
FROM geography.countries p
WHERE p.iso2 = 'AF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '488e3fee-e5f9-58c4-8df9-4a9481c6bc80', 'country', p.id, 'es', 'Afganistán'
FROM geography.countries p
WHERE p.iso2 = 'AF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '3da5d95a-8dd8-5887-8599-6bfa45b41b39', 'country', p.id, 'pt-BR', 'Afeganistão'
FROM geography.countries p
WHERE p.iso2 = 'AF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'efba9581-826a-50dd-ae18-8a14856ea868', 'country', p.id, 'pt-PT', 'Afeganistão'
FROM geography.countries p
WHERE p.iso2 = 'AF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '19cd7a7b-0bfa-543f-ac72-ddf7477933a0', 'country', p.id, 'Afeganistão', NULL
FROM geography.countries p
WHERE p.iso2 = 'AF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Afeganistão')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '03392a95-ff8b-5ae8-b051-3c0a58d84aa7', 'country', p.id, 'Afganistán', NULL
FROM geography.countries p
WHERE p.iso2 = 'AF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Afganistán')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '58c7379f-b2e2-5633-a3aa-36fd0375c23b', cont.id, 'Antigua and Barbuda', 'AG', 'ATG', '+1-268'
FROM geography.continents cont
WHERE cont.code = 'NA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'AG');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '801bfc60-9d71-5462-8bd4-9022893bcf70', 'country', p.id, 'en', 'Antigua & Barbuda'
FROM geography.countries p
WHERE p.iso2 = 'AG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'c1bd88e4-bf56-5a0d-a523-a21c95dca99a', 'country', p.id, 'es', 'Antigua y Barbuda'
FROM geography.countries p
WHERE p.iso2 = 'AG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '8a6aee48-d38c-5e42-a078-360b2ef74be0', 'country', p.id, 'pt-BR', 'Antígua e Barbuda'
FROM geography.countries p
WHERE p.iso2 = 'AG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '8fa09e30-3917-5b2e-9a79-77fca18b85eb', 'country', p.id, 'pt-PT', 'Antígua e Barbuda'
FROM geography.countries p
WHERE p.iso2 = 'AG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '086d6b49-ad54-5bbb-b51b-4e3fe90cb770', 'country', p.id, 'Antigua & Barbuda', NULL
FROM geography.countries p
WHERE p.iso2 = 'AG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Antigua & Barbuda')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'a7c278d9-15f1-5963-93b1-35232d391892', 'country', p.id, 'Antigua y Barbuda', NULL
FROM geography.countries p
WHERE p.iso2 = 'AG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Antigua y Barbuda')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '072141d4-d4d5-513c-becb-a9f9c60fdb23', 'country', p.id, 'Antígua e Barbuda', NULL
FROM geography.countries p
WHERE p.iso2 = 'AG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Antígua e Barbuda')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'a208b43e-4727-5696-b2ac-f2924efef49f', cont.id, 'Anguilla', 'AI', 'AIA', '+1-264'
FROM geography.continents cont
WHERE cont.code = 'NA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'AI');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'c39861bb-e643-553d-8f18-f0679841270a', 'country', p.id, 'en', 'Anguilla'
FROM geography.countries p
WHERE p.iso2 = 'AI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'b4e7f6e5-43ba-5c83-a5a7-86a625646466', 'country', p.id, 'es', 'Anguila'
FROM geography.countries p
WHERE p.iso2 = 'AI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '33e6cca4-936d-5ac5-a960-9d4691a2131f', 'country', p.id, 'pt-BR', 'Anguila'
FROM geography.countries p
WHERE p.iso2 = 'AI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'fc815365-40ba-535c-ba8c-14c80e6e932f', 'country', p.id, 'pt-PT', 'Anguila'
FROM geography.countries p
WHERE p.iso2 = 'AI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '6a0e039e-6f5f-57bf-9d6d-78282770a966', 'country', p.id, 'Anguila', NULL
FROM geography.countries p
WHERE p.iso2 = 'AI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Anguila')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '36bef26a-6248-5645-91da-dbe4ed05249b', cont.id, 'Albania', 'AL', 'ALB', '355'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'AL');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '4b25ed6c-2fcd-5f4e-b81c-bb23b7d265df', 'country', p.id, 'en', 'Albania'
FROM geography.countries p
WHERE p.iso2 = 'AL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '63572d4f-f1fc-58ab-ac59-c3b000cbb8cc', 'country', p.id, 'es', 'Albania'
FROM geography.countries p
WHERE p.iso2 = 'AL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '98329d4f-0ca1-5d8b-ae0d-ab88ce68f39f', 'country', p.id, 'pt-BR', 'Albânia'
FROM geography.countries p
WHERE p.iso2 = 'AL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'a83fc5e5-5325-51df-8089-e21256d5bd01', 'country', p.id, 'pt-PT', 'Albânia'
FROM geography.countries p
WHERE p.iso2 = 'AL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '59bc63fe-abe1-5492-a146-cfa604ff8011', 'country', p.id, 'Albânia', NULL
FROM geography.countries p
WHERE p.iso2 = 'AL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Albânia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'df93e43e-f67b-5627-b9be-210a4a70bdd8', cont.id, 'Armenia', 'AM', 'ARM', '374'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'AM');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'cf609852-3aa4-521e-be1a-aaf25def2a9b', 'country', p.id, 'en', 'Armenia'
FROM geography.countries p
WHERE p.iso2 = 'AM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '2c6d40e9-640e-59df-a18d-4385a1b8b5f5', 'country', p.id, 'es', 'Armenia'
FROM geography.countries p
WHERE p.iso2 = 'AM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'd64ea2a5-0be5-5ccf-ad9f-983869ef7986', 'country', p.id, 'pt-BR', 'Armênia'
FROM geography.countries p
WHERE p.iso2 = 'AM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'f7466df3-0b2e-5b44-a51f-e8ba00316fc8', 'country', p.id, 'pt-PT', 'Arménia'
FROM geography.countries p
WHERE p.iso2 = 'AM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '6658387a-b685-576a-a8a2-fa965a2c267c', 'country', p.id, 'Arménia', NULL
FROM geography.countries p
WHERE p.iso2 = 'AM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Arménia')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '2926c1cc-fdfc-541f-9a95-b5ef1c11d845', 'country', p.id, 'Armênia', NULL
FROM geography.countries p
WHERE p.iso2 = 'AM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Armênia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '5d2144e0-6da4-5214-8354-4a904e3ef225', cont.id, 'Angola', 'AO', 'AGO', '244'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'AO');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'd94e31eb-15ca-5821-a3ee-3ec70a668586', 'country', p.id, 'en', 'Angola'
FROM geography.countries p
WHERE p.iso2 = 'AO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '9f23e9f2-2dac-55d3-8855-96e84d60bc13', 'country', p.id, 'es', 'Angola'
FROM geography.countries p
WHERE p.iso2 = 'AO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '50552900-b13d-53b0-baf0-1c3209ba0698', 'country', p.id, 'pt-BR', 'Angola'
FROM geography.countries p
WHERE p.iso2 = 'AO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '693392da-f8d0-536b-84b8-a0c07b05f206', 'country', p.id, 'pt-PT', 'Angola'
FROM geography.countries p
WHERE p.iso2 = 'AO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'd2edca75-af89-5cf4-b3a7-5318d68570b3', cont.id, 'Antarctica', 'AQ', 'ATA', NULL
FROM geography.continents cont
WHERE cont.code = 'AN'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'AQ');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'd1fe8cd5-d4f2-53ed-83a9-db8878ad5175', 'country', p.id, 'en', 'Antarctica'
FROM geography.countries p
WHERE p.iso2 = 'AQ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'ad0233ca-f9c1-5e1d-8384-ac7960327a97', 'country', p.id, 'es', 'Antártida'
FROM geography.countries p
WHERE p.iso2 = 'AQ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '35e503e6-8081-5e3c-9b8f-6f3d5c865e3f', 'country', p.id, 'pt-BR', 'Antártida'
FROM geography.countries p
WHERE p.iso2 = 'AQ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '82864ecd-a283-5dd8-bb00-13c21a833ff0', 'country', p.id, 'pt-PT', 'Antártida'
FROM geography.countries p
WHERE p.iso2 = 'AQ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '22e0d6eb-ca2a-5ab5-ad60-a77c73c7503a', 'country', p.id, 'Antártida', NULL
FROM geography.countries p
WHERE p.iso2 = 'AQ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Antártida')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '831dcd61-04dc-5159-962b-992759bb1e80', cont.id, 'Argentina', 'AR', 'ARG', '54'
FROM geography.continents cont
WHERE cont.code = 'SA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'AR');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '88cc0d59-2b98-5deb-b81c-b0eb0f4e6a47', 'country', p.id, 'en', 'Argentina'
FROM geography.countries p
WHERE p.iso2 = 'AR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '1923162f-b7d7-5b2a-ba1d-dbb6bcb55b30', 'country', p.id, 'es', 'Argentina'
FROM geography.countries p
WHERE p.iso2 = 'AR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '24814709-db2a-5b6b-971a-e0909aeb2472', 'country', p.id, 'pt-BR', 'Argentina'
FROM geography.countries p
WHERE p.iso2 = 'AR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '92f6ba01-4019-5b0d-bf89-1259edfedf72', 'country', p.id, 'pt-PT', 'Argentina'
FROM geography.countries p
WHERE p.iso2 = 'AR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '6f0ae236-bd09-5646-98a3-8e98570aeb82', cont.id, 'American Samoa', 'AS', 'ASM', '+1-684'
FROM geography.continents cont
WHERE cont.code = 'OC'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'AS');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '352be0fb-ea0a-50e2-b48e-9f3b2ec87935', 'country', p.id, 'en', 'American Samoa'
FROM geography.countries p
WHERE p.iso2 = 'AS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '8db557ba-3790-5947-be0e-2272738843e4', 'country', p.id, 'es', 'Samoa Americana'
FROM geography.countries p
WHERE p.iso2 = 'AS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'd2c739ea-4dbb-5c78-a3ff-10ef6e264aed', 'country', p.id, 'pt-BR', 'Samoa Americana'
FROM geography.countries p
WHERE p.iso2 = 'AS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'a21dd6b4-cf53-574c-9571-96da83993254', 'country', p.id, 'pt-PT', 'Samoa Americana'
FROM geography.countries p
WHERE p.iso2 = 'AS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'c21d88dc-deea-5598-9442-72896a673790', 'country', p.id, 'Samoa Americana', NULL
FROM geography.countries p
WHERE p.iso2 = 'AS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Samoa Americana')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '45486fc6-e227-5e0c-95bd-12c1239dec50', cont.id, 'Austria', 'AT', 'AUT', '43'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'AT');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '150c94a7-c9be-5e72-a233-e31f65d5e119', 'country', p.id, 'en', 'Austria'
FROM geography.countries p
WHERE p.iso2 = 'AT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '32afea5f-4481-5a08-9aae-cf7302171c49', 'country', p.id, 'es', 'Austria'
FROM geography.countries p
WHERE p.iso2 = 'AT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '100effe8-8538-5a95-b99c-f9a8ccd35fcc', 'country', p.id, 'pt-BR', 'Áustria'
FROM geography.countries p
WHERE p.iso2 = 'AT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'dea73c13-d17b-56a3-bc12-2b26b7e0f874', 'country', p.id, 'pt-PT', 'Áustria'
FROM geography.countries p
WHERE p.iso2 = 'AT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'c34df6cf-096d-528b-adde-91b7afe64701', 'country', p.id, 'Áustria', NULL
FROM geography.countries p
WHERE p.iso2 = 'AT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Áustria')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '6614d174-be9f-58f4-8883-f38e9ccf5c57', cont.id, 'Australia', 'AU', 'AUS', '61'
FROM geography.continents cont
WHERE cont.code = 'OC'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'AU');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '823dd039-fce1-5d64-9f49-2f40313b2c83', 'country', p.id, 'en', 'Australia'
FROM geography.countries p
WHERE p.iso2 = 'AU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'cbd42a7f-295f-51dc-9f9f-135818c53c28', 'country', p.id, 'es', 'Australia'
FROM geography.countries p
WHERE p.iso2 = 'AU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'f9e30be7-542b-5334-bb84-60fc5ee75229', 'country', p.id, 'pt-BR', 'Austrália'
FROM geography.countries p
WHERE p.iso2 = 'AU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'ed01b8ff-a5cb-536d-83dc-9d34a928cbdc', 'country', p.id, 'pt-PT', 'Austrália'
FROM geography.countries p
WHERE p.iso2 = 'AU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '85e70ea3-d182-59a8-a7af-c05d309d01ab', 'country', p.id, 'Austrália', NULL
FROM geography.countries p
WHERE p.iso2 = 'AU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Austrália')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'f7f7ae3f-0cd8-505d-961d-d5df17a15531', cont.id, 'Aruba', 'AW', 'ABW', '297'
FROM geography.continents cont
WHERE cont.code = 'NA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'AW');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '26639989-9a23-5f25-b66b-685b7b3ba11c', 'country', p.id, 'en', 'Aruba'
FROM geography.countries p
WHERE p.iso2 = 'AW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'f9db05c7-e3c3-5b34-81c3-643003c92527', 'country', p.id, 'es', 'Aruba'
FROM geography.countries p
WHERE p.iso2 = 'AW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '8a5eda7f-cc46-599e-a578-65c223515310', 'country', p.id, 'pt-BR', 'Aruba'
FROM geography.countries p
WHERE p.iso2 = 'AW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '15cd694e-ca2b-5b82-b409-60a3eff984ad', 'country', p.id, 'pt-PT', 'Aruba'
FROM geography.countries p
WHERE p.iso2 = 'AW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'f618498b-191b-5578-9606-c3a885b53e46', cont.id, 'Aland Islands', 'AX', 'ALA', '+358-18'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'AX');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '0fbcb1ef-cc1d-5572-8398-046bd4b92d12', 'country', p.id, 'en', 'Åland Islands'
FROM geography.countries p
WHERE p.iso2 = 'AX'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '5d50cd66-3bf7-5a96-bca7-2790b3f3f5cb', 'country', p.id, 'es', 'Islas Åland'
FROM geography.countries p
WHERE p.iso2 = 'AX'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '7faf707e-14c0-5059-8c9b-91516a51a02a', 'country', p.id, 'pt-BR', 'Ilhas Aland'
FROM geography.countries p
WHERE p.iso2 = 'AX'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'f6818e6f-ed16-54b8-8186-fdb586173da4', 'country', p.id, 'pt-PT', 'Alanda'
FROM geography.countries p
WHERE p.iso2 = 'AX'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'b4d35060-ed42-58d2-b990-6b4c5878ea27', 'country', p.id, 'Alanda', NULL
FROM geography.countries p
WHERE p.iso2 = 'AX'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Alanda')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '1ca38b37-c437-5387-9c10-6157f8ea44d1', 'country', p.id, 'Ilhas Aland', NULL
FROM geography.countries p
WHERE p.iso2 = 'AX'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Ilhas Aland')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'c943cd94-184c-5a14-b840-e30903938559', 'country', p.id, 'Islas Åland', NULL
FROM geography.countries p
WHERE p.iso2 = 'AX'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Islas Åland')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '5912468b-eb5e-53e0-9988-33d33191f8eb', 'country', p.id, 'Åland Islands', NULL
FROM geography.countries p
WHERE p.iso2 = 'AX'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Åland Islands')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '0aebbddf-7cd4-5339-b2c3-909edfc1b52d', cont.id, 'Azerbaijan', 'AZ', 'AZE', '994'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'AZ');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '6242c8c4-20ad-55cf-b9bd-0f5f0e51bbfc', 'country', p.id, 'en', 'Azerbaijan'
FROM geography.countries p
WHERE p.iso2 = 'AZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '8a3c4e9f-d363-5683-b8be-3ce3a88a15f0', 'country', p.id, 'es', 'Azerbaiyán'
FROM geography.countries p
WHERE p.iso2 = 'AZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'e45e58ed-5744-5f81-93ec-8433522d51c8', 'country', p.id, 'pt-BR', 'Azerbaijão'
FROM geography.countries p
WHERE p.iso2 = 'AZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'bf2eca67-0bab-519c-abf2-24a97abf9eca', 'country', p.id, 'pt-PT', 'Azerbaijão'
FROM geography.countries p
WHERE p.iso2 = 'AZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'ed9e6bd0-a86f-578a-a951-b729c778c924', 'country', p.id, 'Azerbaijão', NULL
FROM geography.countries p
WHERE p.iso2 = 'AZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Azerbaijão')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '5cd7806b-eacb-5619-aa9e-7024b6972218', 'country', p.id, 'Azerbaiyán', NULL
FROM geography.countries p
WHERE p.iso2 = 'AZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Azerbaiyán')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '01f80c70-726d-5b5f-bd41-f6f57e1da612', cont.id, 'Bosnia and Herzegovina', 'BA', 'BIH', '387'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'BA');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'f2411e40-e827-5367-ae50-3b344eef68fa', 'country', p.id, 'en', 'Bosnia & Herzegovina'
FROM geography.countries p
WHERE p.iso2 = 'BA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '07457f6d-bf76-5713-8ec1-6551c518071e', 'country', p.id, 'es', 'Bosnia y Herzegovina'
FROM geography.countries p
WHERE p.iso2 = 'BA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '2a57381c-c122-5e87-9ecc-37d245efe4dc', 'country', p.id, 'pt-BR', 'Bósnia e Herzegovina'
FROM geography.countries p
WHERE p.iso2 = 'BA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '4a022f98-e322-5c16-9039-497a9d506c8e', 'country', p.id, 'pt-PT', 'Bósnia e Herzegovina'
FROM geography.countries p
WHERE p.iso2 = 'BA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'a9eed173-760b-5461-b25b-220f7cd69537', 'country', p.id, 'Bosnia & Herzegovina', NULL
FROM geography.countries p
WHERE p.iso2 = 'BA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Bosnia & Herzegovina')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'd1a2e3d8-8688-5b76-9c62-cc61a605735f', 'country', p.id, 'Bosnia y Herzegovina', NULL
FROM geography.countries p
WHERE p.iso2 = 'BA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Bosnia y Herzegovina')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'a406a056-7a58-5941-aab1-cbb2960008b2', 'country', p.id, 'Bósnia e Herzegovina', NULL
FROM geography.countries p
WHERE p.iso2 = 'BA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Bósnia e Herzegovina')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '509b3a1f-4125-556e-9c3c-a1bf001736bd', cont.id, 'Barbados', 'BB', 'BRB', '+1-246'
FROM geography.continents cont
WHERE cont.code = 'NA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'BB');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'a6da67a9-e2ff-531d-86bb-786a54bdcb1f', 'country', p.id, 'en', 'Barbados'
FROM geography.countries p
WHERE p.iso2 = 'BB'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'e0b43152-d189-5790-b0e6-d95e01a7067c', 'country', p.id, 'es', 'Barbados'
FROM geography.countries p
WHERE p.iso2 = 'BB'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '04042495-2caa-5d68-a42d-fecbd984919f', 'country', p.id, 'pt-BR', 'Barbados'
FROM geography.countries p
WHERE p.iso2 = 'BB'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '4ce1905a-a0fc-59b9-9fe9-8b59abb29cca', 'country', p.id, 'pt-PT', 'Barbados'
FROM geography.countries p
WHERE p.iso2 = 'BB'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '908fee90-5ffc-5b4f-8e2b-27190836c288', cont.id, 'Bangladesh', 'BD', 'BGD', '880'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'BD');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '88c2f8a1-4d66-576e-a62e-f2e15ffd34a0', 'country', p.id, 'en', 'Bangladesh'
FROM geography.countries p
WHERE p.iso2 = 'BD'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '493a2360-2874-5d67-9693-c7187990c2e3', 'country', p.id, 'es', 'Bangladés'
FROM geography.countries p
WHERE p.iso2 = 'BD'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '3df4bff9-0a4f-5d00-a0bb-28727d05fb95', 'country', p.id, 'pt-BR', 'Bangladesh'
FROM geography.countries p
WHERE p.iso2 = 'BD'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '0d293245-91ee-59cd-ac6b-a1d03b2e2972', 'country', p.id, 'pt-PT', 'Bangladeche'
FROM geography.countries p
WHERE p.iso2 = 'BD'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '2c13335a-62e6-5dd0-b529-2646a44697bd', 'country', p.id, 'Bangladeche', NULL
FROM geography.countries p
WHERE p.iso2 = 'BD'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Bangladeche')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'f4e6d35a-42e0-5749-ae54-de8160323dcc', 'country', p.id, 'Bangladés', NULL
FROM geography.countries p
WHERE p.iso2 = 'BD'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Bangladés')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'cda035c0-602c-5ba5-b114-b6b98db8dad5', cont.id, 'Belgium', 'BE', 'BEL', '32'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'BE');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '922fa154-09d7-54d1-b894-a148e7202733', 'country', p.id, 'en', 'Belgium'
FROM geography.countries p
WHERE p.iso2 = 'BE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '0f2dcf21-c433-501d-9add-d8ee91cc16e7', 'country', p.id, 'es', 'Bélgica'
FROM geography.countries p
WHERE p.iso2 = 'BE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '14dc4c42-db0c-59d1-a6f0-0a8039c51810', 'country', p.id, 'pt-BR', 'Bélgica'
FROM geography.countries p
WHERE p.iso2 = 'BE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'aa0a81bd-4c42-55e7-b9a1-63574359725f', 'country', p.id, 'pt-PT', 'Bélgica'
FROM geography.countries p
WHERE p.iso2 = 'BE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '5b1fff3f-1a1f-5b5b-b310-1c13402b6a55', 'country', p.id, 'Bélgica', NULL
FROM geography.countries p
WHERE p.iso2 = 'BE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Bélgica')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '800eaa0a-547f-5250-8ee7-a9b2cc5e42fc', cont.id, 'Burkina Faso', 'BF', 'BFA', '226'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'BF');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '71be8e77-3ad1-5322-980a-3a7952c736d1', 'country', p.id, 'en', 'Burkina Faso'
FROM geography.countries p
WHERE p.iso2 = 'BF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '931bf159-fc91-5ff9-b4c0-abfe9d51ffaf', 'country', p.id, 'es', 'Burkina Faso'
FROM geography.countries p
WHERE p.iso2 = 'BF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'a4b03496-4d98-5a71-b066-f329868c95f7', 'country', p.id, 'pt-BR', 'Burquina Faso'
FROM geography.countries p
WHERE p.iso2 = 'BF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'b5f61fe0-90eb-55e5-9e8c-ec61576af45d', 'country', p.id, 'pt-PT', 'Burquina Faso'
FROM geography.countries p
WHERE p.iso2 = 'BF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '8fb1b2ab-1899-5afc-9dec-093c3f53d4bb', 'country', p.id, 'Burquina Faso', NULL
FROM geography.countries p
WHERE p.iso2 = 'BF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Burquina Faso')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '4cbfccfe-44bf-5cfa-b7bf-914ec7769d69', cont.id, 'Bulgaria', 'BG', 'BGR', '359'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'BG');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '1a630632-8baa-516a-a904-cbeebe07cd82', 'country', p.id, 'en', 'Bulgaria'
FROM geography.countries p
WHERE p.iso2 = 'BG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '7d48c022-23c7-5b90-a341-02cb7adea135', 'country', p.id, 'es', 'Bulgaria'
FROM geography.countries p
WHERE p.iso2 = 'BG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'c0e73154-7255-50b2-a184-c40ad27f7440', 'country', p.id, 'pt-BR', 'Bulgária'
FROM geography.countries p
WHERE p.iso2 = 'BG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '2e487e73-79d7-5374-ae63-e3b4ff8d963c', 'country', p.id, 'pt-PT', 'Bulgária'
FROM geography.countries p
WHERE p.iso2 = 'BG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'e042d1bd-df34-5e48-bbb0-0a2c3573627a', 'country', p.id, 'Bulgária', NULL
FROM geography.countries p
WHERE p.iso2 = 'BG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Bulgária')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'e3191636-61f6-5bd9-872d-eb64a3d863a1', cont.id, 'Bahrain', 'BH', 'BHR', '973'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'BH');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '13c01852-7ef9-5bef-9101-2753f383ac70', 'country', p.id, 'en', 'Bahrain'
FROM geography.countries p
WHERE p.iso2 = 'BH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '7b9cb1bf-a7c7-5942-a0f4-f2d062fe6dc4', 'country', p.id, 'es', 'Baréin'
FROM geography.countries p
WHERE p.iso2 = 'BH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '4feecaa5-f92e-58cb-ae3d-822624d53be7', 'country', p.id, 'pt-BR', 'Bahrein'
FROM geography.countries p
WHERE p.iso2 = 'BH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'd28018d6-3f78-520d-a8f8-3b28a47dc02c', 'country', p.id, 'pt-PT', 'Barém'
FROM geography.countries p
WHERE p.iso2 = 'BH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '299d9b11-5da1-5f0f-9f50-577a5250714d', 'country', p.id, 'Bahrein', NULL
FROM geography.countries p
WHERE p.iso2 = 'BH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Bahrein')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '289fb428-0604-528f-89d6-c9e3380f7973', 'country', p.id, 'Baréin', NULL
FROM geography.countries p
WHERE p.iso2 = 'BH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Baréin')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'a2b1b92a-00f3-5c60-b67d-4f7f44c34e5b', 'country', p.id, 'Barém', NULL
FROM geography.countries p
WHERE p.iso2 = 'BH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Barém')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '7437e869-6da4-5b91-b65f-813cbbbd37a3', cont.id, 'Burundi', 'BI', 'BDI', '257'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'BI');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'fa7bcee8-b35e-5184-918e-3f042256db96', 'country', p.id, 'en', 'Burundi'
FROM geography.countries p
WHERE p.iso2 = 'BI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '29bd7792-50fd-53fe-9649-e9695c8af805', 'country', p.id, 'es', 'Burundi'
FROM geography.countries p
WHERE p.iso2 = 'BI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'c5b315d2-21d4-5a8e-a8a7-985415da46a1', 'country', p.id, 'pt-BR', 'Burundi'
FROM geography.countries p
WHERE p.iso2 = 'BI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '2a114e34-246e-5318-9bb7-915504cfb69e', 'country', p.id, 'pt-PT', 'Burundi'
FROM geography.countries p
WHERE p.iso2 = 'BI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '448393c7-f0d7-57a7-a629-5c58689e1058', cont.id, 'Benin', 'BJ', 'BEN', '229'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'BJ');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'cbcf5bc6-7608-54a5-a506-ce42d736d9c5', 'country', p.id, 'en', 'Benin'
FROM geography.countries p
WHERE p.iso2 = 'BJ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'd4545bdc-2de4-56ea-a640-9dd6fbf200b2', 'country', p.id, 'es', 'Benín'
FROM geography.countries p
WHERE p.iso2 = 'BJ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '173ce4eb-3efc-57fb-aa9f-2e33b042ab63', 'country', p.id, 'pt-BR', 'Benin'
FROM geography.countries p
WHERE p.iso2 = 'BJ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '17657068-b7fd-542a-919e-19864ecf29d1', 'country', p.id, 'pt-PT', 'Benim'
FROM geography.countries p
WHERE p.iso2 = 'BJ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '36c77093-13a4-5d64-af04-6df4c7c40d32', 'country', p.id, 'Benim', NULL
FROM geography.countries p
WHERE p.iso2 = 'BJ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Benim')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '1d6a9b2d-b32a-57ad-8b53-e90db5f56f88', 'country', p.id, 'Benín', NULL
FROM geography.countries p
WHERE p.iso2 = 'BJ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Benín')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '8dd182dc-cb8b-5906-a514-c43dadb41765', cont.id, 'Saint Barthelemy', 'BL', 'BLM', '590'
FROM geography.continents cont
WHERE cont.code = 'NA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'BL');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '7fa27f27-30ac-562b-9523-4f31c7c2020c', 'country', p.id, 'en', 'St. Barthélemy'
FROM geography.countries p
WHERE p.iso2 = 'BL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '67aa7053-1b1e-5212-8793-eadba68877fd', 'country', p.id, 'es', 'San Bartolomé'
FROM geography.countries p
WHERE p.iso2 = 'BL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '74fe7450-1899-574b-9971-ab45c1a26248', 'country', p.id, 'pt-BR', 'São Bartolomeu'
FROM geography.countries p
WHERE p.iso2 = 'BL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '87cfced2-b7fd-571f-811d-615508dd5a2a', 'country', p.id, 'pt-PT', 'São Bartolomeu'
FROM geography.countries p
WHERE p.iso2 = 'BL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'c20b8f64-f62a-5cc8-af0f-4abfe34758a2', 'country', p.id, 'San Bartolomé', NULL
FROM geography.countries p
WHERE p.iso2 = 'BL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('San Bartolomé')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '3932549f-18eb-5d7a-a84b-cf2017cbc32f', 'country', p.id, 'St. Barthélemy', NULL
FROM geography.countries p
WHERE p.iso2 = 'BL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('St. Barthélemy')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '5d804ca3-f572-5711-8adc-6ed93a36311c', 'country', p.id, 'São Bartolomeu', NULL
FROM geography.countries p
WHERE p.iso2 = 'BL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('São Bartolomeu')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'b47adddb-cd55-5d03-8e2e-720849a83e2c', cont.id, 'Bermuda', 'BM', 'BMU', '+1-441'
FROM geography.continents cont
WHERE cont.code = 'NA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'BM');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '3db61f9d-5c03-590a-a1a6-2b0a43533ae3', 'country', p.id, 'en', 'Bermuda'
FROM geography.countries p
WHERE p.iso2 = 'BM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'bcb308e7-92df-5eef-82e7-6b38a5beb727', 'country', p.id, 'es', 'Bermudas'
FROM geography.countries p
WHERE p.iso2 = 'BM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '8b525f1f-4eaf-5436-89a7-79522e2ae156', 'country', p.id, 'pt-BR', 'Bermudas'
FROM geography.countries p
WHERE p.iso2 = 'BM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '4eb4aa4b-097e-5b7f-a58b-954d9c8ec14d', 'country', p.id, 'pt-PT', 'Bermudas'
FROM geography.countries p
WHERE p.iso2 = 'BM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '7e6da8bd-0c62-5f13-9eff-d74742515751', 'country', p.id, 'Bermudas', NULL
FROM geography.countries p
WHERE p.iso2 = 'BM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Bermudas')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '3146a373-6051-5b3d-87f6-b7939d866991', cont.id, 'Brunei', 'BN', 'BRN', '673'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'BN');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'e53d186f-c284-5372-9b99-426f12e4122a', 'country', p.id, 'en', 'Brunei'
FROM geography.countries p
WHERE p.iso2 = 'BN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '7ed5dac9-ba5a-57aa-ad8b-b3ed87d03579', 'country', p.id, 'es', 'Brunéi'
FROM geography.countries p
WHERE p.iso2 = 'BN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'ae35d0a1-ae82-5a87-8bc1-8791a7ba551d', 'country', p.id, 'pt-BR', 'Brunei'
FROM geography.countries p
WHERE p.iso2 = 'BN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '9bb1e6e2-59e0-5a5a-9b75-59e09ab5fb60', 'country', p.id, 'pt-PT', 'Brunei'
FROM geography.countries p
WHERE p.iso2 = 'BN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'c3206e81-af3a-5bf5-bd56-ff72e4a25b6a', 'country', p.id, 'Brunéi', NULL
FROM geography.countries p
WHERE p.iso2 = 'BN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Brunéi')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '34b90954-5e41-5b17-a58a-3f9d1f046037', cont.id, 'Bolivia', 'BO', 'BOL', '591'
FROM geography.continents cont
WHERE cont.code = 'SA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'BO');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '20d04b5e-7f92-53d8-8c39-e8c5536122b7', 'country', p.id, 'en', 'Bolivia'
FROM geography.countries p
WHERE p.iso2 = 'BO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '55f8d8a7-a117-5d70-8f5e-8b39df70cbff', 'country', p.id, 'es', 'Bolivia'
FROM geography.countries p
WHERE p.iso2 = 'BO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '35dfaa18-5bf4-5a2d-b1c0-55ed411ba4aa', 'country', p.id, 'pt-BR', 'Bolívia'
FROM geography.countries p
WHERE p.iso2 = 'BO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'cead9a99-f656-5196-af26-31cb93444986', 'country', p.id, 'pt-PT', 'Bolívia'
FROM geography.countries p
WHERE p.iso2 = 'BO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'bdf82c6e-5d15-5a81-b0b2-5accb613e820', 'country', p.id, 'Bolívia', NULL
FROM geography.countries p
WHERE p.iso2 = 'BO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Bolívia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'eda72152-2ca8-5e43-aed2-d6930aab60a3', cont.id, 'Bonaire, Saint Eustatius and Saba ', 'BQ', 'BES', '599'
FROM geography.continents cont
WHERE cont.code = 'NA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'BQ');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'cc5a3c4f-1bc6-5584-8b89-3bfaeeff86ce', 'country', p.id, 'en', 'Caribbean Netherlands'
FROM geography.countries p
WHERE p.iso2 = 'BQ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'a06fcf35-f1b8-5ae6-aaba-a62c59c31647', 'country', p.id, 'es', 'Caribe neerlandés'
FROM geography.countries p
WHERE p.iso2 = 'BQ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '1dd260d0-b4f3-55bf-9b7e-6679f51dd02b', 'country', p.id, 'pt-BR', 'Países Baixos Caribenhos'
FROM geography.countries p
WHERE p.iso2 = 'BQ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'd936a7a1-6e0c-5150-91d5-0a0b8c0ddb8e', 'country', p.id, 'pt-PT', 'Países Baixos Caribenhos'
FROM geography.countries p
WHERE p.iso2 = 'BQ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'ead23f3b-9848-53c4-833f-81eee0edf4b8', 'country', p.id, 'Caribbean Netherlands', NULL
FROM geography.countries p
WHERE p.iso2 = 'BQ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Caribbean Netherlands')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '315eeda3-dc0f-5c4e-9174-393b68a38468', 'country', p.id, 'Caribe neerlandés', NULL
FROM geography.countries p
WHERE p.iso2 = 'BQ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Caribe neerlandés')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'cd274679-bc53-5ee3-badc-5c4529c56a39', 'country', p.id, 'Países Baixos Caribenhos', NULL
FROM geography.countries p
WHERE p.iso2 = 'BQ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Países Baixos Caribenhos')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'd470d137-7d3d-5ee0-b02d-c5841f699a06', cont.id, 'Brazil', 'BR', 'BRA', '55'
FROM geography.continents cont
WHERE cont.code = 'SA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'BR');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '478c0255-72ca-55b2-a35c-1bb9050e655f', 'country', p.id, 'en', 'Brazil'
FROM geography.countries p
WHERE p.iso2 = 'BR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'a4a6e40d-ccf9-598c-83c7-69fec9395b07', 'country', p.id, 'es', 'Brasil'
FROM geography.countries p
WHERE p.iso2 = 'BR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '4b421add-62e7-5aeb-9ebb-510b8e408d83', 'country', p.id, 'pt-BR', 'Brasil'
FROM geography.countries p
WHERE p.iso2 = 'BR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '1685d23f-ff6e-5e70-a541-767ac33328e0', 'country', p.id, 'pt-PT', 'Brasil'
FROM geography.countries p
WHERE p.iso2 = 'BR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '3f3aa494-4e5d-52ae-9d00-3df646cb9a40', 'country', p.id, 'Brasil', NULL
FROM geography.countries p
WHERE p.iso2 = 'BR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Brasil')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'ba4da135-356b-5359-9b7a-e2c07a0d62ae', cont.id, 'Bahamas', 'BS', 'BHS', '+1-242'
FROM geography.continents cont
WHERE cont.code = 'NA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'BS');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '6ed63acf-09f9-5330-b7d8-72e90abb5552', 'country', p.id, 'en', 'Bahamas'
FROM geography.countries p
WHERE p.iso2 = 'BS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '97356e95-179c-5c09-b718-e1184c05bdc7', 'country', p.id, 'es', 'Bahamas'
FROM geography.countries p
WHERE p.iso2 = 'BS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'a8018ca8-b740-5f94-8ef3-5d0e77225e51', 'country', p.id, 'pt-BR', 'Bahamas'
FROM geography.countries p
WHERE p.iso2 = 'BS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '8a77c1f8-1f6a-599b-ab7f-9e3dea98527a', 'country', p.id, 'pt-PT', 'Baamas'
FROM geography.countries p
WHERE p.iso2 = 'BS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'fa664fe4-174b-50ad-b35c-e8d465408d47', 'country', p.id, 'Baamas', NULL
FROM geography.countries p
WHERE p.iso2 = 'BS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Baamas')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '3379f2d4-6f7d-509f-a08a-b96d334631e3', cont.id, 'Bhutan', 'BT', 'BTN', '975'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'BT');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '83867567-938a-5226-ad17-11dc4fb5aa5d', 'country', p.id, 'en', 'Bhutan'
FROM geography.countries p
WHERE p.iso2 = 'BT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '6a0dc4e3-e6de-5495-9864-ebf86fe7410b', 'country', p.id, 'es', 'Bután'
FROM geography.countries p
WHERE p.iso2 = 'BT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '575c130c-a8ea-5118-abc6-f92dec9f795f', 'country', p.id, 'pt-BR', 'Butão'
FROM geography.countries p
WHERE p.iso2 = 'BT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '29ce6f07-a8a7-5231-a7eb-fea07f4fa2ff', 'country', p.id, 'pt-PT', 'Butão'
FROM geography.countries p
WHERE p.iso2 = 'BT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'e8dc1898-bf67-50ec-81fd-fe53c0f62d36', 'country', p.id, 'Bután', NULL
FROM geography.countries p
WHERE p.iso2 = 'BT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Bután')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '907f9a1f-e9a0-549f-ad8b-91e0a4de8e26', 'country', p.id, 'Butão', NULL
FROM geography.countries p
WHERE p.iso2 = 'BT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Butão')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '1e53ebed-8d57-5c6e-893c-6cc548a510cf', cont.id, 'Bouvet Island', 'BV', 'BVT', NULL
FROM geography.continents cont
WHERE cont.code = 'AN'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'BV');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '7715d953-0eb3-5c82-85d8-0707a7e9ef24', 'country', p.id, 'en', 'Bouvet Island'
FROM geography.countries p
WHERE p.iso2 = 'BV'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '33492b90-a06e-5f95-a767-c916d92bdef3', 'country', p.id, 'es', 'Isla Bouvet'
FROM geography.countries p
WHERE p.iso2 = 'BV'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'bf45f084-89ba-5eb4-91b1-5d7da45bf90d', 'country', p.id, 'pt-BR', 'Ilha Bouvet'
FROM geography.countries p
WHERE p.iso2 = 'BV'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'fa194b66-d594-5602-ae69-4529e595fcfe', 'country', p.id, 'pt-PT', 'Ilha Bouvet'
FROM geography.countries p
WHERE p.iso2 = 'BV'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '03c30b22-48e1-5cc1-8b33-7dc4bc6560c0', 'country', p.id, 'Ilha Bouvet', NULL
FROM geography.countries p
WHERE p.iso2 = 'BV'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Ilha Bouvet')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'e5876a0d-42d5-5541-b482-57146a82efb5', 'country', p.id, 'Isla Bouvet', NULL
FROM geography.countries p
WHERE p.iso2 = 'BV'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Isla Bouvet')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'e63169e7-1e87-5efb-af1d-be8b79142e53', cont.id, 'Botswana', 'BW', 'BWA', '267'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'BW');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '376fa0db-f286-5607-bc2c-a2185c76b5a5', 'country', p.id, 'en', 'Botswana'
FROM geography.countries p
WHERE p.iso2 = 'BW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'd625da3b-b8a9-5fe0-abd9-f0688e772ced', 'country', p.id, 'es', 'Botsuana'
FROM geography.countries p
WHERE p.iso2 = 'BW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'bd9adef7-b90a-5c41-9e0b-cbe20832cf24', 'country', p.id, 'pt-BR', 'Botsuana'
FROM geography.countries p
WHERE p.iso2 = 'BW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '9840d95e-bb25-57c7-ab1d-c0c63113d390', 'country', p.id, 'pt-PT', 'Botsuana'
FROM geography.countries p
WHERE p.iso2 = 'BW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '986fc0ae-5d4a-5fd6-9ab0-1019a2ebcc06', 'country', p.id, 'Botsuana', NULL
FROM geography.countries p
WHERE p.iso2 = 'BW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Botsuana')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '90cbd68e-bb15-589c-8c7a-45ff5a676c83', cont.id, 'Belarus', 'BY', 'BLR', '375'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'BY');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '55cb2a8e-e1e8-5c86-8fa0-ad5cf21ee1e2', 'country', p.id, 'en', 'Belarus'
FROM geography.countries p
WHERE p.iso2 = 'BY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '54e1cab4-46d2-5a4d-81ec-4d09afe97e95', 'country', p.id, 'es', 'Bielorrusia'
FROM geography.countries p
WHERE p.iso2 = 'BY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '1a4a35d1-ca7a-5c1e-9a6e-f6192edbc430', 'country', p.id, 'pt-BR', 'Bielorrússia'
FROM geography.countries p
WHERE p.iso2 = 'BY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '86397f60-6ea2-52e7-ad9f-421500c8d563', 'country', p.id, 'pt-PT', 'Bielorrússia'
FROM geography.countries p
WHERE p.iso2 = 'BY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '88533cde-7a3e-54c2-8240-3322f7b887a7', 'country', p.id, 'Bielorrusia', NULL
FROM geography.countries p
WHERE p.iso2 = 'BY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Bielorrusia')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '3cfca7fc-5129-5ce1-8a5c-385010bba439', 'country', p.id, 'Bielorrússia', NULL
FROM geography.countries p
WHERE p.iso2 = 'BY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Bielorrússia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '549da76d-47c3-503b-bb6c-1dfeb5b80ec5', cont.id, 'Belize', 'BZ', 'BLZ', '501'
FROM geography.continents cont
WHERE cont.code = 'NA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'BZ');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '5fcaedae-4000-5aaf-802c-01fa137dda06', 'country', p.id, 'en', 'Belize'
FROM geography.countries p
WHERE p.iso2 = 'BZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '6f1d1c45-6ea6-5495-88d3-1c0782624aea', 'country', p.id, 'es', 'Belice'
FROM geography.countries p
WHERE p.iso2 = 'BZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '4711da08-96ef-54e9-9342-be49d1f5ff3c', 'country', p.id, 'pt-BR', 'Belize'
FROM geography.countries p
WHERE p.iso2 = 'BZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '63fabc22-d320-54fe-b994-66b2b561ae7e', 'country', p.id, 'pt-PT', 'Belize'
FROM geography.countries p
WHERE p.iso2 = 'BZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'dc8822ee-7468-5f78-a261-ecc17fd0c3a6', 'country', p.id, 'Belice', NULL
FROM geography.countries p
WHERE p.iso2 = 'BZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Belice')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'cebfe6be-f7f6-5c77-bb90-54321e04d1e6', cont.id, 'Canada', 'CA', 'CAN', '1'
FROM geography.continents cont
WHERE cont.code = 'NA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'CA');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '75894dc9-4d29-5f84-91d7-07e26c2f5303', 'country', p.id, 'en', 'Canada'
FROM geography.countries p
WHERE p.iso2 = 'CA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '8032bad7-9032-54cb-a976-7818042dd893', 'country', p.id, 'es', 'Canadá'
FROM geography.countries p
WHERE p.iso2 = 'CA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'fa7dc402-93dd-5ebe-b80d-d7d814166469', 'country', p.id, 'pt-BR', 'Canadá'
FROM geography.countries p
WHERE p.iso2 = 'CA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'edc8bef8-d648-5e13-845e-7ed9f220dff4', 'country', p.id, 'pt-PT', 'Canadá'
FROM geography.countries p
WHERE p.iso2 = 'CA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'e044877b-898c-5116-96b2-f2ea90caf3a4', 'country', p.id, 'Canadá', NULL
FROM geography.countries p
WHERE p.iso2 = 'CA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Canadá')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '990b620a-25f0-5a24-8169-d0f1e9e6b73f', cont.id, 'Cocos Islands', 'CC', 'CCK', '61'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'CC');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'ef5a08b4-0600-5a7e-874e-d563dd383669', 'country', p.id, 'en', 'Cocos (Keeling) Islands'
FROM geography.countries p
WHERE p.iso2 = 'CC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '6e00e079-1cb8-503a-ab21-3f2a0763725f', 'country', p.id, 'es', 'Islas Cocos'
FROM geography.countries p
WHERE p.iso2 = 'CC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'a84d1155-a92d-5b73-8dd2-e223ee3a2720', 'country', p.id, 'pt-BR', 'Ilhas Cocos (Keeling)'
FROM geography.countries p
WHERE p.iso2 = 'CC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '7b5d6cde-872f-548d-b36e-6229a092e6ef', 'country', p.id, 'pt-PT', 'Ilhas dos Cocos (Keeling)'
FROM geography.countries p
WHERE p.iso2 = 'CC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '8e67eedb-0a49-535f-a883-8bad15b2baaa', 'country', p.id, 'Cocos (Keeling) Islands', NULL
FROM geography.countries p
WHERE p.iso2 = 'CC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Cocos (Keeling) Islands')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'b2b9bf2d-db5a-52dc-a5c6-a01fd3f61651', 'country', p.id, 'Ilhas Cocos (Keeling)', NULL
FROM geography.countries p
WHERE p.iso2 = 'CC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Ilhas Cocos (Keeling)')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '751dcc0c-9c3b-53e7-890a-7b222783e050', 'country', p.id, 'Ilhas dos Cocos (Keeling)', NULL
FROM geography.countries p
WHERE p.iso2 = 'CC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Ilhas dos Cocos (Keeling)')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '96fa2d34-c220-55b0-a9d0-b52c6c28ce66', 'country', p.id, 'Islas Cocos', NULL
FROM geography.countries p
WHERE p.iso2 = 'CC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Islas Cocos')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '95e49a37-a8d6-562b-a518-fab4abdf38c2', cont.id, 'Democratic Republic of the Congo', 'CD', 'COD', '243'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'CD');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '05d124a8-8a3d-59c0-b53a-5634c9014829', 'country', p.id, 'en', 'Congo - Kinshasa'
FROM geography.countries p
WHERE p.iso2 = 'CD'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '10ece887-fa28-5356-9b64-26368b5ac6f8', 'country', p.id, 'es', 'República Democrática del Congo'
FROM geography.countries p
WHERE p.iso2 = 'CD'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '90a6a080-6d1b-58ab-ad76-614af619cd22', 'country', p.id, 'pt-BR', 'Congo - Kinshasa'
FROM geography.countries p
WHERE p.iso2 = 'CD'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'de958fad-5281-5d88-9eab-aa2ed758a431', 'country', p.id, 'pt-PT', 'Congo-Kinshasa'
FROM geography.countries p
WHERE p.iso2 = 'CD'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '5273b824-f644-548f-a65c-ba700b723fa9', 'country', p.id, 'Congo - Kinshasa', NULL
FROM geography.countries p
WHERE p.iso2 = 'CD'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Congo - Kinshasa')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '24273fb1-a6a9-5354-bf03-bc7dba5e37a9', 'country', p.id, 'Congo-Kinshasa', NULL
FROM geography.countries p
WHERE p.iso2 = 'CD'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Congo-Kinshasa')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'e60add17-a85e-59fa-be00-36b7f7d5d2cb', 'country', p.id, 'República Democrática del Congo', NULL
FROM geography.countries p
WHERE p.iso2 = 'CD'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('República Democrática del Congo')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'd0b2bd4b-0310-55c1-b887-e732b0b5107b', cont.id, 'Central African Republic', 'CF', 'CAF', '236'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'CF');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '3aa82d83-4434-5d48-bf24-49b2709ccd1a', 'country', p.id, 'en', 'Central African Republic'
FROM geography.countries p
WHERE p.iso2 = 'CF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '85be2ee1-ddef-54d3-9871-3eb52a0df70a', 'country', p.id, 'es', 'República Centroafricana'
FROM geography.countries p
WHERE p.iso2 = 'CF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '167cf99c-2d86-5bdf-a63e-145359a7c22b', 'country', p.id, 'pt-BR', 'República Centro-Africana'
FROM geography.countries p
WHERE p.iso2 = 'CF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '9f13d037-c7f1-5ddf-beaa-cd7d5a9405a4', 'country', p.id, 'pt-PT', 'República Centro-Africana'
FROM geography.countries p
WHERE p.iso2 = 'CF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'e2f7da14-61bc-5636-b416-9d18c77a8b5b', 'country', p.id, 'República Centro-Africana', NULL
FROM geography.countries p
WHERE p.iso2 = 'CF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('República Centro-Africana')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '12384c6d-5495-5f13-8992-94ee72824140', 'country', p.id, 'República Centroafricana', NULL
FROM geography.countries p
WHERE p.iso2 = 'CF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('República Centroafricana')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'ee537126-7f1a-5a0e-84dd-83e1233f6c86', cont.id, 'Republic of the Congo', 'CG', 'COG', '242'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'CG');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '5d58b837-d96d-5789-a470-48672a381f82', 'country', p.id, 'en', 'Congo - Brazzaville'
FROM geography.countries p
WHERE p.iso2 = 'CG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'df1a50a2-3e13-5a65-aae0-00fcde478f40', 'country', p.id, 'es', 'Congo'
FROM geography.countries p
WHERE p.iso2 = 'CG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'a87628ee-bcc3-5b53-b961-e2b8c5d57c44', 'country', p.id, 'pt-BR', 'República do Congo'
FROM geography.countries p
WHERE p.iso2 = 'CG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'afb62f27-41e3-5e0a-9669-9581c58380ad', 'country', p.id, 'pt-PT', 'Congo-Brazzaville'
FROM geography.countries p
WHERE p.iso2 = 'CG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '9dd49a72-321b-53e4-948e-9bcb3ba65df1', 'country', p.id, 'Congo', NULL
FROM geography.countries p
WHERE p.iso2 = 'CG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Congo')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '2aaa42d1-50c3-5bd6-9ce9-f25b204efd88', 'country', p.id, 'Congo - Brazzaville', NULL
FROM geography.countries p
WHERE p.iso2 = 'CG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Congo - Brazzaville')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '2490090e-3fe9-5ca0-8357-6821f8d7b4ee', 'country', p.id, 'Congo-Brazzaville', NULL
FROM geography.countries p
WHERE p.iso2 = 'CG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Congo-Brazzaville')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '69647291-5fec-5616-bce1-80aebc4990c2', 'country', p.id, 'República do Congo', NULL
FROM geography.countries p
WHERE p.iso2 = 'CG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('República do Congo')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '430960af-5a18-510c-9678-d03b7f0ee8ce', cont.id, 'Switzerland', 'CH', 'CHE', '41'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'CH');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'f8265863-3ca3-5233-b90c-a34cdf0494bf', 'country', p.id, 'en', 'Switzerland'
FROM geography.countries p
WHERE p.iso2 = 'CH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '5c6ba0da-427d-5522-b2f1-b47dbeb8f278', 'country', p.id, 'es', 'Suiza'
FROM geography.countries p
WHERE p.iso2 = 'CH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'cfe42b51-16ca-50bf-b8be-175107d34f63', 'country', p.id, 'pt-BR', 'Suíça'
FROM geography.countries p
WHERE p.iso2 = 'CH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '11af00a8-33c5-5058-ad42-c3e8914319ce', 'country', p.id, 'pt-PT', 'Suíça'
FROM geography.countries p
WHERE p.iso2 = 'CH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '66562269-7743-508b-96b0-f3d67b60f6dd', 'country', p.id, 'Suiza', NULL
FROM geography.countries p
WHERE p.iso2 = 'CH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Suiza')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '682b8fea-6cbf-5fae-ac65-d1766f254b78', 'country', p.id, 'Suíça', NULL
FROM geography.countries p
WHERE p.iso2 = 'CH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Suíça')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '0a8441e8-f5e1-5c87-9311-2709c7f8d0b4', cont.id, 'Ivory Coast', 'CI', 'CIV', '225'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'CI');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '992b0677-63c1-58b9-b343-82c74b421240', 'country', p.id, 'en', 'Côte d’Ivoire'
FROM geography.countries p
WHERE p.iso2 = 'CI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'd91c5101-4efa-5149-8b91-2b2a0a536809', 'country', p.id, 'es', 'Côte d’Ivoire'
FROM geography.countries p
WHERE p.iso2 = 'CI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '0522aade-4290-522b-8785-ded269a96d25', 'country', p.id, 'pt-BR', 'Costa do Marfim'
FROM geography.countries p
WHERE p.iso2 = 'CI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '73c11322-d32c-54f6-a073-1835863305e1', 'country', p.id, 'pt-PT', 'Côte d’Ivoire (Costa do Marfim)'
FROM geography.countries p
WHERE p.iso2 = 'CI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '8af285fd-a644-5a4e-8aee-24a98146274d', 'country', p.id, 'Costa do Marfim', NULL
FROM geography.countries p
WHERE p.iso2 = 'CI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Costa do Marfim')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '14c744d0-b968-5635-a6a2-42724c5d9179', 'country', p.id, 'Côte d’Ivoire', NULL
FROM geography.countries p
WHERE p.iso2 = 'CI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Côte d’Ivoire')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '516f6d78-1bee-561d-a833-4e91c5cbd6af', 'country', p.id, 'Côte d’Ivoire (Costa do Marfim)', NULL
FROM geography.countries p
WHERE p.iso2 = 'CI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Côte d’Ivoire (Costa do Marfim)')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'c6b8d068-d805-5f1c-8c41-a27f56aa08c6', cont.id, 'Cook Islands', 'CK', 'COK', '682'
FROM geography.continents cont
WHERE cont.code = 'OC'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'CK');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'f2b5f384-037b-5516-81d2-a40e981b0688', 'country', p.id, 'en', 'Cook Islands'
FROM geography.countries p
WHERE p.iso2 = 'CK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'b2083f57-22d9-5a50-862a-f993cfdbbf71', 'country', p.id, 'es', 'Islas Cook'
FROM geography.countries p
WHERE p.iso2 = 'CK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '03666155-58e0-5024-a8ad-b966a79379cc', 'country', p.id, 'pt-BR', 'Ilhas Cook'
FROM geography.countries p
WHERE p.iso2 = 'CK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'd57e4606-208c-5692-8187-d38911b0abe7', 'country', p.id, 'pt-PT', 'Ilhas Cook'
FROM geography.countries p
WHERE p.iso2 = 'CK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'b6237902-5df9-52ed-a3c5-aa91b2882528', 'country', p.id, 'Ilhas Cook', NULL
FROM geography.countries p
WHERE p.iso2 = 'CK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Ilhas Cook')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'c178984c-a2b7-51a7-9345-db8ccb7abf4c', 'country', p.id, 'Islas Cook', NULL
FROM geography.countries p
WHERE p.iso2 = 'CK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Islas Cook')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'c463eb1e-2f11-57a3-83c4-10438c0aea62', cont.id, 'Chile', 'CL', 'CHL', '56'
FROM geography.continents cont
WHERE cont.code = 'SA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'CL');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '11ce8707-9fd8-5ef0-a213-871fe2ef6610', 'country', p.id, 'en', 'Chile'
FROM geography.countries p
WHERE p.iso2 = 'CL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '1a99c168-5046-54aa-b663-f95dae39a599', 'country', p.id, 'es', 'Chile'
FROM geography.countries p
WHERE p.iso2 = 'CL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '746c9b1f-9eaf-5c41-aeb6-8f593f97883d', 'country', p.id, 'pt-BR', 'Chile'
FROM geography.countries p
WHERE p.iso2 = 'CL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '0d41d50f-a980-5154-942a-75c66020d83d', 'country', p.id, 'pt-PT', 'Chile'
FROM geography.countries p
WHERE p.iso2 = 'CL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '0ce929cb-7833-590d-8d4f-493a10924c63', cont.id, 'Cameroon', 'CM', 'CMR', '237'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'CM');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '3f6140e0-3082-5ef0-bc84-72bb36723f13', 'country', p.id, 'en', 'Cameroon'
FROM geography.countries p
WHERE p.iso2 = 'CM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '1f28bd64-41eb-5806-8fcb-62a8bfcc8ccb', 'country', p.id, 'es', 'Camerún'
FROM geography.countries p
WHERE p.iso2 = 'CM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'fbc42114-2b75-5537-bed0-ad3dc74720b9', 'country', p.id, 'pt-BR', 'Camarões'
FROM geography.countries p
WHERE p.iso2 = 'CM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '752e70c4-0437-5254-80b5-278c138d781d', 'country', p.id, 'pt-PT', 'Camarões'
FROM geography.countries p
WHERE p.iso2 = 'CM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '89122328-72e1-58cb-8d3d-c520db523f3b', 'country', p.id, 'Camarões', NULL
FROM geography.countries p
WHERE p.iso2 = 'CM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Camarões')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '50d4b6d6-73c4-59ed-b1dc-654d05440c87', 'country', p.id, 'Camerún', NULL
FROM geography.countries p
WHERE p.iso2 = 'CM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Camerún')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'd555180b-a01e-5458-a4d3-86a2bf298abc', cont.id, 'China', 'CN', 'CHN', '86'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'CN');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'e49e200d-97fa-5aac-8c39-df78c94057ce', 'country', p.id, 'en', 'China'
FROM geography.countries p
WHERE p.iso2 = 'CN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '1dc962f1-3369-5de1-897d-930fed9bbcea', 'country', p.id, 'es', 'China'
FROM geography.countries p
WHERE p.iso2 = 'CN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '21fb409a-2a3d-576b-bfcd-9c9e0a1b0502', 'country', p.id, 'pt-BR', 'China'
FROM geography.countries p
WHERE p.iso2 = 'CN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '9cd90584-e1d5-58dc-91ac-5cca6fb2b462', 'country', p.id, 'pt-PT', 'China'
FROM geography.countries p
WHERE p.iso2 = 'CN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '4121b67e-44cf-52aa-a485-eb8ff9b60851', cont.id, 'Colombia', 'CO', 'COL', '57'
FROM geography.continents cont
WHERE cont.code = 'SA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'CO');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '6bd3342c-c883-59ed-a232-995f69f8a6ac', 'country', p.id, 'en', 'Colombia'
FROM geography.countries p
WHERE p.iso2 = 'CO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '66ca092c-a768-5757-8256-1031aabba9ee', 'country', p.id, 'es', 'Colombia'
FROM geography.countries p
WHERE p.iso2 = 'CO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'eced872f-0899-5e2b-a346-e9599d24d9ab', 'country', p.id, 'pt-BR', 'Colômbia'
FROM geography.countries p
WHERE p.iso2 = 'CO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '57422c70-1614-59b1-9983-951a9ea7723b', 'country', p.id, 'pt-PT', 'Colômbia'
FROM geography.countries p
WHERE p.iso2 = 'CO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '635b56ef-400c-56f9-92d5-f96c03cbb220', 'country', p.id, 'Colômbia', NULL
FROM geography.countries p
WHERE p.iso2 = 'CO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Colômbia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'd16fee31-ae4f-508e-934a-010b42afac25', cont.id, 'Costa Rica', 'CR', 'CRI', '506'
FROM geography.continents cont
WHERE cont.code = 'NA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'CR');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'd9c74489-7f65-5489-ae23-94d7474a93a5', 'country', p.id, 'en', 'Costa Rica'
FROM geography.countries p
WHERE p.iso2 = 'CR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '92ef341d-701f-5594-9c08-3b6673a8e0dd', 'country', p.id, 'es', 'Costa Rica'
FROM geography.countries p
WHERE p.iso2 = 'CR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'f93cad92-bd8e-5371-8547-a5e688a17594', 'country', p.id, 'pt-BR', 'Costa Rica'
FROM geography.countries p
WHERE p.iso2 = 'CR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'cc95f502-ead3-583b-9e59-ab87c0d551d7', 'country', p.id, 'pt-PT', 'Costa Rica'
FROM geography.countries p
WHERE p.iso2 = 'CR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '319e994a-e185-5e16-a139-22f0b7238d29', cont.id, 'Cuba', 'CU', 'CUB', '53'
FROM geography.continents cont
WHERE cont.code = 'NA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'CU');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'a3e3fc13-adb7-5932-90be-ba18a3cfbdc3', 'country', p.id, 'en', 'Cuba'
FROM geography.countries p
WHERE p.iso2 = 'CU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '650cf8f4-2333-57e1-82ad-98be8571cea3', 'country', p.id, 'es', 'Cuba'
FROM geography.countries p
WHERE p.iso2 = 'CU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '1570746c-2ce7-53a0-b420-f72fe6bb4b4c', 'country', p.id, 'pt-BR', 'Cuba'
FROM geography.countries p
WHERE p.iso2 = 'CU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'dc734d3e-fa5f-5f87-9053-e3676aa88ff9', 'country', p.id, 'pt-PT', 'Cuba'
FROM geography.countries p
WHERE p.iso2 = 'CU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'c6a2a974-c027-5ec4-b2c9-848a73b94f73', cont.id, 'Cabo Verde', 'CV', 'CPV', '238'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'CV');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '9372d08e-2239-5c9e-a8e5-f8e9b94d7be4', 'country', p.id, 'en', 'Cape Verde'
FROM geography.countries p
WHERE p.iso2 = 'CV'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '853a535b-9353-5128-92a3-3481c8f3bac6', 'country', p.id, 'es', 'Cabo Verde'
FROM geography.countries p
WHERE p.iso2 = 'CV'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '6a5446f3-b610-561c-b715-e3137a2992fc', 'country', p.id, 'pt-BR', 'Cabo Verde'
FROM geography.countries p
WHERE p.iso2 = 'CV'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '2851de69-26bd-5ddc-965e-820a8aafc797', 'country', p.id, 'pt-PT', 'Cabo Verde'
FROM geography.countries p
WHERE p.iso2 = 'CV'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'e7810903-0a3c-59e0-b062-1dfe60f3df97', 'country', p.id, 'Cape Verde', NULL
FROM geography.countries p
WHERE p.iso2 = 'CV'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Cape Verde')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'ce8b6072-4344-5e82-a350-768a683c2ee5', cont.id, 'Curacao', 'CW', 'CUW', '599'
FROM geography.continents cont
WHERE cont.code = 'NA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'CW');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '3cd5688e-dafb-5238-9b44-2625806b463e', 'country', p.id, 'en', 'Curaçao'
FROM geography.countries p
WHERE p.iso2 = 'CW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'af17cba1-5535-5196-99a2-9a8798bf090b', 'country', p.id, 'es', 'Curazao'
FROM geography.countries p
WHERE p.iso2 = 'CW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '1a73eea6-570c-5521-9543-c621264283b7', 'country', p.id, 'pt-BR', 'Curaçao'
FROM geography.countries p
WHERE p.iso2 = 'CW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '3ae6b1ea-7ec9-56e5-8c6c-b87a2558fd25', 'country', p.id, 'pt-PT', 'Curaçau'
FROM geography.countries p
WHERE p.iso2 = 'CW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'f9394408-fca3-5f30-84f6-0872269dd702', 'country', p.id, 'Curazao', NULL
FROM geography.countries p
WHERE p.iso2 = 'CW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Curazao')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '40308b9b-c2a8-50f9-b775-15f423343539', 'country', p.id, 'Curaçao', NULL
FROM geography.countries p
WHERE p.iso2 = 'CW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Curaçao')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'a3a5a387-794c-55a3-a6fd-bb734d589c13', 'country', p.id, 'Curaçau', NULL
FROM geography.countries p
WHERE p.iso2 = 'CW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Curaçau')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '847e83e3-d0b0-542c-aeca-55dc77e34553', cont.id, 'Christmas Island', 'CX', 'CXR', '61'
FROM geography.continents cont
WHERE cont.code = 'OC'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'CX');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'c15ce9e2-981f-55b8-b9da-b88fbb658368', 'country', p.id, 'en', 'Christmas Island'
FROM geography.countries p
WHERE p.iso2 = 'CX'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '2d0b95d5-9fd8-528f-b850-044189530e18', 'country', p.id, 'es', 'Isla de Navidad'
FROM geography.countries p
WHERE p.iso2 = 'CX'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'd485dd30-e188-5ffe-973a-6a43619de936', 'country', p.id, 'pt-BR', 'Ilha Christmas'
FROM geography.countries p
WHERE p.iso2 = 'CX'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '94e3507f-219a-5952-8343-5f27280bc1e4', 'country', p.id, 'pt-PT', 'Ilha do Natal'
FROM geography.countries p
WHERE p.iso2 = 'CX'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '7fc063a5-e144-54b0-9f70-1191ced9ed67', 'country', p.id, 'Ilha Christmas', NULL
FROM geography.countries p
WHERE p.iso2 = 'CX'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Ilha Christmas')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '2addf884-8b67-5ef9-98f9-87365a793699', 'country', p.id, 'Ilha do Natal', NULL
FROM geography.countries p
WHERE p.iso2 = 'CX'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Ilha do Natal')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'f495a525-0c17-5ef1-9b00-0d996e09c8ec', 'country', p.id, 'Isla de Navidad', NULL
FROM geography.countries p
WHERE p.iso2 = 'CX'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Isla de Navidad')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '8a725d13-abda-5b21-a510-4fb354e6d499', cont.id, 'Cyprus', 'CY', 'CYP', '357'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'CY');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '6cfe38bc-53d5-50a7-a321-a19bf3801802', 'country', p.id, 'en', 'Cyprus'
FROM geography.countries p
WHERE p.iso2 = 'CY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '2d3dbf29-7122-58d0-ab81-dffce3983453', 'country', p.id, 'es', 'Chipre'
FROM geography.countries p
WHERE p.iso2 = 'CY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'd63bd56e-a575-510d-9439-a96920702dde', 'country', p.id, 'pt-BR', 'Chipre'
FROM geography.countries p
WHERE p.iso2 = 'CY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '86837b7b-347d-5556-a415-e6172dda33d9', 'country', p.id, 'pt-PT', 'Chipre'
FROM geography.countries p
WHERE p.iso2 = 'CY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'c606f96e-b42e-5a14-982c-11bc2036c42c', 'country', p.id, 'Chipre', NULL
FROM geography.countries p
WHERE p.iso2 = 'CY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Chipre')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'f6ba5a5d-d088-5013-9bc4-2c2265c68169', cont.id, 'Czechia', 'CZ', 'CZE', '420'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'CZ');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '3468cb55-0fc2-5e19-b232-90ffaf792c83', 'country', p.id, 'en', 'Czechia'
FROM geography.countries p
WHERE p.iso2 = 'CZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'e1a88ff9-abb9-5a2f-8e82-46bd4caf14aa', 'country', p.id, 'es', 'Chequia'
FROM geography.countries p
WHERE p.iso2 = 'CZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'cebe032c-87bc-5c3e-b72e-6335f1fcab07', 'country', p.id, 'pt-BR', 'Tchéquia'
FROM geography.countries p
WHERE p.iso2 = 'CZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '07e1caf9-0303-54de-a5b8-6da172c5255b', 'country', p.id, 'pt-PT', 'Chéquia'
FROM geography.countries p
WHERE p.iso2 = 'CZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'cab32259-5a47-5454-a435-f361f579fa88', 'country', p.id, 'Chequia', NULL
FROM geography.countries p
WHERE p.iso2 = 'CZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Chequia')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '9fd8d55a-e87d-57ec-b6c5-4579f3ff7bdb', 'country', p.id, 'Chéquia', NULL
FROM geography.countries p
WHERE p.iso2 = 'CZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Chéquia')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '07b4c9b4-162b-562d-97d1-4e9e785fdd81', 'country', p.id, 'Tchéquia', NULL
FROM geography.countries p
WHERE p.iso2 = 'CZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Tchéquia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '6a6847e7-5146-51a7-adf7-00cb1f8de172', cont.id, 'Germany', 'DE', 'DEU', '49'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'DE');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '190e5418-50f5-5bfa-a3c9-c2cdb3234a59', 'country', p.id, 'en', 'Germany'
FROM geography.countries p
WHERE p.iso2 = 'DE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '46f25520-f951-5c68-9ae0-c33bd96f008c', 'country', p.id, 'es', 'Alemania'
FROM geography.countries p
WHERE p.iso2 = 'DE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '02f2a6be-349c-5be6-a6e2-afad33301806', 'country', p.id, 'pt-BR', 'Alemanha'
FROM geography.countries p
WHERE p.iso2 = 'DE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'f914c8dc-936b-5688-887e-abc3ef606e05', 'country', p.id, 'pt-PT', 'Alemanha'
FROM geography.countries p
WHERE p.iso2 = 'DE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'bbfc0c58-a5dd-5676-8bc8-9ee668ba4e92', 'country', p.id, 'Alemanha', NULL
FROM geography.countries p
WHERE p.iso2 = 'DE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Alemanha')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'c3621f3f-c8ae-599b-97e1-504a6a5c9720', 'country', p.id, 'Alemania', NULL
FROM geography.countries p
WHERE p.iso2 = 'DE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Alemania')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '6396d425-6a14-5060-ae67-a32c2d67a714', cont.id, 'Djibouti', 'DJ', 'DJI', '253'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'DJ');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'b5e29faa-3a80-5bde-a191-fcb006fbd9b3', 'country', p.id, 'en', 'Djibouti'
FROM geography.countries p
WHERE p.iso2 = 'DJ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '30fab82b-e583-5c19-8a9a-47755f39e248', 'country', p.id, 'es', 'Yibuti'
FROM geography.countries p
WHERE p.iso2 = 'DJ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'bfe523ac-1430-5dc4-b6a5-f16d07ec5c70', 'country', p.id, 'pt-BR', 'Djibuti'
FROM geography.countries p
WHERE p.iso2 = 'DJ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '173efb65-3384-5d54-8b38-07c6779edfef', 'country', p.id, 'pt-PT', 'Jibuti'
FROM geography.countries p
WHERE p.iso2 = 'DJ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '7bfb4c64-c511-536f-8aeb-8cf6d46a56a3', 'country', p.id, 'Djibuti', NULL
FROM geography.countries p
WHERE p.iso2 = 'DJ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Djibuti')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'c1af5154-c4f1-5964-96f7-a1b356d0aa29', 'country', p.id, 'Jibuti', NULL
FROM geography.countries p
WHERE p.iso2 = 'DJ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Jibuti')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '65a93cb5-ba8d-5441-9fa7-ebcd1ec2b8f2', 'country', p.id, 'Yibuti', NULL
FROM geography.countries p
WHERE p.iso2 = 'DJ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Yibuti')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'dcb33152-16b7-5227-8d16-a1aad4785220', cont.id, 'Denmark', 'DK', 'DNK', '45'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'DK');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'f9c4f251-4daa-5360-8f74-a6ae228e4817', 'country', p.id, 'en', 'Denmark'
FROM geography.countries p
WHERE p.iso2 = 'DK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '80496736-a8da-5343-986b-977ccb8e7c5c', 'country', p.id, 'es', 'Dinamarca'
FROM geography.countries p
WHERE p.iso2 = 'DK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'ab02724e-cfb1-50a7-89b0-0a6975c64e5e', 'country', p.id, 'pt-BR', 'Dinamarca'
FROM geography.countries p
WHERE p.iso2 = 'DK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '6bbb2251-462e-5a7e-aad2-9fc618214794', 'country', p.id, 'pt-PT', 'Dinamarca'
FROM geography.countries p
WHERE p.iso2 = 'DK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '55e98d8c-ff62-575f-9145-d47558da278d', 'country', p.id, 'Dinamarca', NULL
FROM geography.countries p
WHERE p.iso2 = 'DK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Dinamarca')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'e4603fc6-3d46-583b-b22d-9475a30237e6', cont.id, 'Dominica', 'DM', 'DMA', '+1-767'
FROM geography.continents cont
WHERE cont.code = 'NA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'DM');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '4ec3bdba-cd51-5b5c-88e1-6dfd8afc0cb8', 'country', p.id, 'en', 'Dominica'
FROM geography.countries p
WHERE p.iso2 = 'DM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'b3af6ea3-dd3e-53bd-a044-b1f62def9947', 'country', p.id, 'es', 'Dominica'
FROM geography.countries p
WHERE p.iso2 = 'DM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '844555b6-087e-56eb-b1cf-d6d72ee3cde1', 'country', p.id, 'pt-BR', 'Dominica'
FROM geography.countries p
WHERE p.iso2 = 'DM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '0d17f1a0-8f20-59f9-8566-a025263f2854', 'country', p.id, 'pt-PT', 'Domínica'
FROM geography.countries p
WHERE p.iso2 = 'DM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'ec224acd-6adf-539b-a0b8-e8f4aff4a414', 'country', p.id, 'Domínica', NULL
FROM geography.countries p
WHERE p.iso2 = 'DM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Domínica')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '3e8360c7-cffb-5184-85ff-3731d4c24224', cont.id, 'Dominican Republic', 'DO', 'DOM', '+1-809 and'
FROM geography.continents cont
WHERE cont.code = 'NA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'DO');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '23f1e3ed-70ca-57ba-a8e7-be3b5db08545', 'country', p.id, 'en', 'Dominican Republic'
FROM geography.countries p
WHERE p.iso2 = 'DO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '09f389b1-1d22-5d66-b762-9cc6a3f7ef65', 'country', p.id, 'es', 'República Dominicana'
FROM geography.countries p
WHERE p.iso2 = 'DO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'c77670d7-3ec1-5f8b-9444-3360b4068dc6', 'country', p.id, 'pt-BR', 'República Dominicana'
FROM geography.countries p
WHERE p.iso2 = 'DO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'c81dff88-f211-5538-b367-f7e3d7d95382', 'country', p.id, 'pt-PT', 'República Dominicana'
FROM geography.countries p
WHERE p.iso2 = 'DO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '2284f5e2-791e-52b8-aebd-dec1d30f3c44', 'country', p.id, 'República Dominicana', NULL
FROM geography.countries p
WHERE p.iso2 = 'DO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('República Dominicana')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '6c9a603c-86ef-501e-b26e-bdbd24ccc736', cont.id, 'Algeria', 'DZ', 'DZA', '213'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'DZ');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'afc040a5-eedc-562f-8a9c-bd544eadbc6c', 'country', p.id, 'en', 'Algeria'
FROM geography.countries p
WHERE p.iso2 = 'DZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '7202cb5c-4c1a-5ac5-a3b7-913dd36a1a17', 'country', p.id, 'es', 'Argelia'
FROM geography.countries p
WHERE p.iso2 = 'DZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'a55d4fbb-03d0-5c4c-acf5-154fe5f0eba5', 'country', p.id, 'pt-BR', 'Argélia'
FROM geography.countries p
WHERE p.iso2 = 'DZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '77e31ff8-eb34-539b-bf51-b16d4400a234', 'country', p.id, 'pt-PT', 'Argélia'
FROM geography.countries p
WHERE p.iso2 = 'DZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '47d53ed9-63c8-5199-97c8-cf056978b3cb', 'country', p.id, 'Argelia', NULL
FROM geography.countries p
WHERE p.iso2 = 'DZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Argelia')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'ece3ef9e-d912-58c4-b9fb-cfd5aaba1d59', 'country', p.id, 'Argélia', NULL
FROM geography.countries p
WHERE p.iso2 = 'DZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Argélia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'a0e7d286-0748-54a5-a1f5-dee86bea9763', cont.id, 'Ecuador', 'EC', 'ECU', '593'
FROM geography.continents cont
WHERE cont.code = 'SA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'EC');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '383749cc-c5a7-542e-9afa-1ff28d28af72', 'country', p.id, 'en', 'Ecuador'
FROM geography.countries p
WHERE p.iso2 = 'EC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '078020e6-4251-520a-9f50-6599089defa1', 'country', p.id, 'es', 'Ecuador'
FROM geography.countries p
WHERE p.iso2 = 'EC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '78bdd76e-a400-54ac-a97e-70a4d21b500c', 'country', p.id, 'pt-BR', 'Equador'
FROM geography.countries p
WHERE p.iso2 = 'EC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '783c7599-5643-5baa-b77f-18fe1a80fd43', 'country', p.id, 'pt-PT', 'Equador'
FROM geography.countries p
WHERE p.iso2 = 'EC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'cf851d2d-02d4-5fc7-8efe-ba6a24735f9b', 'country', p.id, 'Equador', NULL
FROM geography.countries p
WHERE p.iso2 = 'EC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Equador')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '8c1485cd-03bd-53b6-aebc-443f3978b10a', cont.id, 'Estonia', 'EE', 'EST', '372'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'EE');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '1af61fd2-4b0f-501a-abe2-65568205ef58', 'country', p.id, 'en', 'Estonia'
FROM geography.countries p
WHERE p.iso2 = 'EE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'f9ccccdc-9317-54b6-87cf-438e4bb93064', 'country', p.id, 'es', 'Estonia'
FROM geography.countries p
WHERE p.iso2 = 'EE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '902c7694-0093-5c82-a0c9-eb0c3a0c0869', 'country', p.id, 'pt-BR', 'Estônia'
FROM geography.countries p
WHERE p.iso2 = 'EE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '7ff3e185-e4bc-5008-95c6-2c25be484234', 'country', p.id, 'pt-PT', 'Estónia'
FROM geography.countries p
WHERE p.iso2 = 'EE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '310ac165-748e-5d31-ba62-a3bb2e7f5e2c', 'country', p.id, 'Estónia', NULL
FROM geography.countries p
WHERE p.iso2 = 'EE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Estónia')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '02f3926a-e282-54a8-93c3-1078d8f2a6c0', 'country', p.id, 'Estônia', NULL
FROM geography.countries p
WHERE p.iso2 = 'EE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Estônia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '1dd7c169-6347-5c6b-8506-e9575294c4da', cont.id, 'Egypt', 'EG', 'EGY', '20'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'EG');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'a025386a-1469-5b82-b05a-2faa74b6e355', 'country', p.id, 'en', 'Egypt'
FROM geography.countries p
WHERE p.iso2 = 'EG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '318fb1ce-67aa-5aab-814b-9e2352b55d99', 'country', p.id, 'es', 'Egipto'
FROM geography.countries p
WHERE p.iso2 = 'EG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'fb738201-387c-555b-afae-ce1b0021a7e8', 'country', p.id, 'pt-BR', 'Egito'
FROM geography.countries p
WHERE p.iso2 = 'EG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'c914ad59-a8bb-5346-ae20-3744e562b5d0', 'country', p.id, 'pt-PT', 'Egito'
FROM geography.countries p
WHERE p.iso2 = 'EG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '2577b6f9-05ee-5fac-beda-581dd98c3901', 'country', p.id, 'Egipto', NULL
FROM geography.countries p
WHERE p.iso2 = 'EG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Egipto')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '1fbb8602-fecf-5346-ae77-a2f7922d29d8', 'country', p.id, 'Egito', NULL
FROM geography.countries p
WHERE p.iso2 = 'EG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Egito')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'ccf348c0-038d-5a17-9b1d-7cca343086a2', cont.id, 'Western Sahara', 'EH', 'ESH', '212'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'EH');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'cc190ddf-c0fd-5ca6-b54c-e5a86e137c8e', 'country', p.id, 'en', 'Western Sahara'
FROM geography.countries p
WHERE p.iso2 = 'EH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '518fd113-8be6-5c41-b8d3-df5256eb84b0', 'country', p.id, 'es', 'Sáhara Occidental'
FROM geography.countries p
WHERE p.iso2 = 'EH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'b4c3de60-3c64-545c-8631-6aba24e495ed', 'country', p.id, 'pt-BR', 'Saara Ocidental'
FROM geography.countries p
WHERE p.iso2 = 'EH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '1e8477d7-2527-528c-b60d-d7256580fc62', 'country', p.id, 'pt-PT', 'Sara Ocidental'
FROM geography.countries p
WHERE p.iso2 = 'EH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '148d65e4-13f5-5355-9a14-58b511058ce8', 'country', p.id, 'Saara Ocidental', NULL
FROM geography.countries p
WHERE p.iso2 = 'EH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Saara Ocidental')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '7b6e0f23-f49c-5a00-abd8-c5f6f18c2b7e', 'country', p.id, 'Sara Ocidental', NULL
FROM geography.countries p
WHERE p.iso2 = 'EH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Sara Ocidental')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '0613c4cf-2b05-5f7a-a32e-d10407f02239', 'country', p.id, 'Sáhara Occidental', NULL
FROM geography.countries p
WHERE p.iso2 = 'EH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Sáhara Occidental')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'c12e8cab-b133-509f-9678-548bf5f47911', cont.id, 'Eritrea', 'ER', 'ERI', '291'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'ER');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'f7fb81ca-c839-5fe1-80ed-edf78130aeac', 'country', p.id, 'en', 'Eritrea'
FROM geography.countries p
WHERE p.iso2 = 'ER'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '52be5339-fc92-57c2-a560-99376328a4fe', 'country', p.id, 'es', 'Eritrea'
FROM geography.countries p
WHERE p.iso2 = 'ER'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '09c986b2-2e6f-56a3-8c4b-09bb77c6534d', 'country', p.id, 'pt-BR', 'Eritreia'
FROM geography.countries p
WHERE p.iso2 = 'ER'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'cdf7f31a-d6ec-5535-a3b0-5ff64b36a5c2', 'country', p.id, 'pt-PT', 'Eritreia'
FROM geography.countries p
WHERE p.iso2 = 'ER'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '66110ce1-42c4-515e-afef-e3b835c57cec', 'country', p.id, 'Eritreia', NULL
FROM geography.countries p
WHERE p.iso2 = 'ER'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Eritreia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '941fd258-0d68-57b4-889c-ac4347790ef6', cont.id, 'Spain', 'ES', 'ESP', '34'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'ES');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'b5459518-a1e1-5f49-81c1-339d94b38c6c', 'country', p.id, 'en', 'Spain'
FROM geography.countries p
WHERE p.iso2 = 'ES'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '1adf5bfe-9198-5faa-a935-934e15e43ab8', 'country', p.id, 'es', 'España'
FROM geography.countries p
WHERE p.iso2 = 'ES'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '31f72dfc-ab8e-5293-bc14-5539ecd45fb3', 'country', p.id, 'pt-BR', 'Espanha'
FROM geography.countries p
WHERE p.iso2 = 'ES'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'c7ff8cc1-5d45-57ef-861e-c53d3569aaf5', 'country', p.id, 'pt-PT', 'Espanha'
FROM geography.countries p
WHERE p.iso2 = 'ES'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '655dd65a-56a6-51eb-b304-037f7d087663', 'country', p.id, 'Espanha', NULL
FROM geography.countries p
WHERE p.iso2 = 'ES'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Espanha')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '33795184-5ba4-5c85-8174-92c8cda2370b', 'country', p.id, 'España', NULL
FROM geography.countries p
WHERE p.iso2 = 'ES'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('España')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'f0c7e5a5-ed0b-59ae-b653-96571d93113d', cont.id, 'Ethiopia', 'ET', 'ETH', '251'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'ET');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '1699e4fb-6de4-55aa-a886-f828fa7a7d08', 'country', p.id, 'en', 'Ethiopia'
FROM geography.countries p
WHERE p.iso2 = 'ET'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '6ba2296d-05c9-5b0f-a9ac-ec56ee7a35a3', 'country', p.id, 'es', 'Etiopía'
FROM geography.countries p
WHERE p.iso2 = 'ET'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '2da10824-b7d7-54db-bd37-f5dc00935b1c', 'country', p.id, 'pt-BR', 'Etiópia'
FROM geography.countries p
WHERE p.iso2 = 'ET'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '4f68b65c-f25b-5b74-a546-e71c4b100e6b', 'country', p.id, 'pt-PT', 'Etiópia'
FROM geography.countries p
WHERE p.iso2 = 'ET'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '232c4d75-049c-55dc-a981-d2ffe401e25e', 'country', p.id, 'Etiopía', NULL
FROM geography.countries p
WHERE p.iso2 = 'ET'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Etiopía')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '3e246970-bcee-5063-b941-9a4fcce47907', 'country', p.id, 'Etiópia', NULL
FROM geography.countries p
WHERE p.iso2 = 'ET'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Etiópia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '381dedec-4352-577f-bee6-cc0878b87235', cont.id, 'Finland', 'FI', 'FIN', '358'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'FI');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'c3404f45-d74a-53db-a766-7126bf5c4ff4', 'country', p.id, 'en', 'Finland'
FROM geography.countries p
WHERE p.iso2 = 'FI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '45597679-5783-5187-a649-c743e0a324f8', 'country', p.id, 'es', 'Finlandia'
FROM geography.countries p
WHERE p.iso2 = 'FI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '60dc9570-7fb1-5103-a2a1-dee938ad5cb7', 'country', p.id, 'pt-BR', 'Finlândia'
FROM geography.countries p
WHERE p.iso2 = 'FI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '5cd058fc-3d6a-5eae-b9ff-7dec9404a9e9', 'country', p.id, 'pt-PT', 'Finlândia'
FROM geography.countries p
WHERE p.iso2 = 'FI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '59a77e56-d002-5681-833e-c3db680dd9c7', 'country', p.id, 'Finlandia', NULL
FROM geography.countries p
WHERE p.iso2 = 'FI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Finlandia')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'ffcfa6b7-e5d4-58fe-8acb-f445ffe2a15b', 'country', p.id, 'Finlândia', NULL
FROM geography.countries p
WHERE p.iso2 = 'FI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Finlândia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '6fefb97d-4484-5b1a-a0c2-44e8969ee878', cont.id, 'Fiji', 'FJ', 'FJI', '679'
FROM geography.continents cont
WHERE cont.code = 'OC'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'FJ');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'b6c27dcc-b039-598f-9dbf-6740533f659d', 'country', p.id, 'en', 'Fiji'
FROM geography.countries p
WHERE p.iso2 = 'FJ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '5a0bf095-7443-56f1-9fde-3e635c5de3dd', 'country', p.id, 'es', 'Fiyi'
FROM geography.countries p
WHERE p.iso2 = 'FJ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'bffaee89-6a02-53fd-9894-89fdc6749855', 'country', p.id, 'pt-BR', 'Fiji'
FROM geography.countries p
WHERE p.iso2 = 'FJ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '5e4c341d-19d0-59b1-b730-b275aa9c9bd7', 'country', p.id, 'pt-PT', 'Fiji'
FROM geography.countries p
WHERE p.iso2 = 'FJ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'b946594e-3c74-5ad1-b3bc-8f375e3040f8', 'country', p.id, 'Fiyi', NULL
FROM geography.countries p
WHERE p.iso2 = 'FJ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Fiyi')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'f5289c71-e09f-577d-9fab-9913a0191dd0', cont.id, 'Falkland Islands', 'FK', 'FLK', '500'
FROM geography.continents cont
WHERE cont.code = 'SA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'FK');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '9a7510ca-5cb6-5d50-9d86-90e3675cf720', 'country', p.id, 'en', 'Falkland Islands'
FROM geography.countries p
WHERE p.iso2 = 'FK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '927c1bc1-164f-5c62-bb2a-d0682356d352', 'country', p.id, 'es', 'Islas Malvinas'
FROM geography.countries p
WHERE p.iso2 = 'FK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'e1ba7b3b-01fb-57f5-83bc-b32ade8aa34b', 'country', p.id, 'pt-BR', 'Ilhas Malvinas'
FROM geography.countries p
WHERE p.iso2 = 'FK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'a0e12836-9c03-5b0f-b1a3-dd53248e073a', 'country', p.id, 'pt-PT', 'Ilhas Malvinas (Falkland)'
FROM geography.countries p
WHERE p.iso2 = 'FK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'fe787529-a3d6-54b6-bc35-2a061612440e', 'country', p.id, 'Ilhas Malvinas', NULL
FROM geography.countries p
WHERE p.iso2 = 'FK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Ilhas Malvinas')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '4863ceab-c50d-5cdf-bf70-1709a0630071', 'country', p.id, 'Ilhas Malvinas (Falkland)', NULL
FROM geography.countries p
WHERE p.iso2 = 'FK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Ilhas Malvinas (Falkland)')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '87cbee06-8c36-5d51-86a3-0ec9119a941b', 'country', p.id, 'Islas Malvinas', NULL
FROM geography.countries p
WHERE p.iso2 = 'FK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Islas Malvinas')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'baa79b5d-c50b-56fd-9ab9-b0db0546dada', cont.id, 'Micronesia', 'FM', 'FSM', '691'
FROM geography.continents cont
WHERE cont.code = 'OC'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'FM');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '1217e63d-c4cc-592d-8b76-d344060f2ae4', 'country', p.id, 'en', 'Micronesia'
FROM geography.countries p
WHERE p.iso2 = 'FM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '6c300c94-b8e3-5b98-b579-257deb9b4d7e', 'country', p.id, 'es', 'Micronesia'
FROM geography.countries p
WHERE p.iso2 = 'FM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '3362c4a0-a78e-5367-a8ba-fd1258da833c', 'country', p.id, 'pt-BR', 'Micronésia'
FROM geography.countries p
WHERE p.iso2 = 'FM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'd62fb243-1498-512e-b3ca-2738dfbe11e8', 'country', p.id, 'pt-PT', 'Micronésia'
FROM geography.countries p
WHERE p.iso2 = 'FM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '92c33028-e5c5-5048-8518-6f5d04eb07c8', 'country', p.id, 'Micronésia', NULL
FROM geography.countries p
WHERE p.iso2 = 'FM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Micronésia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '8567d455-85a8-5654-9bc8-4f30d0e3eff0', cont.id, 'Faroe Islands', 'FO', 'FRO', '298'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'FO');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'eea8dfc2-4388-511a-915d-04050842b0c9', 'country', p.id, 'en', 'Faroe Islands'
FROM geography.countries p
WHERE p.iso2 = 'FO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '8faae83f-f365-5d57-b1df-65530e99df01', 'country', p.id, 'es', 'Islas Feroe'
FROM geography.countries p
WHERE p.iso2 = 'FO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'a05d3085-5f97-570b-8f15-254afd7762ce', 'country', p.id, 'pt-BR', 'Ilhas Faroe'
FROM geography.countries p
WHERE p.iso2 = 'FO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '5fc77768-09de-5152-b1c6-4088f67cd3bf', 'country', p.id, 'pt-PT', 'Ilhas Faroé'
FROM geography.countries p
WHERE p.iso2 = 'FO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '0244a470-82e4-5bf6-a766-8cdde8537327', 'country', p.id, 'Ilhas Faroe', NULL
FROM geography.countries p
WHERE p.iso2 = 'FO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Ilhas Faroe')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'ee096e42-ca38-52d1-809e-8da5b6cba2ca', 'country', p.id, 'Ilhas Faroé', NULL
FROM geography.countries p
WHERE p.iso2 = 'FO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Ilhas Faroé')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '48cc29ab-9cfe-528d-9849-7ea390c33636', 'country', p.id, 'Islas Feroe', NULL
FROM geography.countries p
WHERE p.iso2 = 'FO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Islas Feroe')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '16a49418-c3aa-51f0-94be-1004eb22bfa3', cont.id, 'France', 'FR', 'FRA', '33'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'FR');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '4aa61b8f-b81b-5c50-8df0-b4900a498ce9', 'country', p.id, 'en', 'France'
FROM geography.countries p
WHERE p.iso2 = 'FR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '5c483767-b7e0-5a31-ada0-a772271a8679', 'country', p.id, 'es', 'Francia'
FROM geography.countries p
WHERE p.iso2 = 'FR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '604fa504-375b-52a8-98d7-bf6ef69ee6a0', 'country', p.id, 'pt-BR', 'França'
FROM geography.countries p
WHERE p.iso2 = 'FR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '05026ccf-e019-51fc-94bc-eecb0988210e', 'country', p.id, 'pt-PT', 'França'
FROM geography.countries p
WHERE p.iso2 = 'FR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'fa7b5b2c-ca9f-5589-8219-36fdb7c4bde2', 'country', p.id, 'Francia', NULL
FROM geography.countries p
WHERE p.iso2 = 'FR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Francia')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '87098245-8bc3-552f-96ae-a1dc3d62223d', 'country', p.id, 'França', NULL
FROM geography.countries p
WHERE p.iso2 = 'FR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('França')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'bcca80d8-ff5e-5311-8ce9-5a6b52f5231a', cont.id, 'Gabon', 'GA', 'GAB', '241'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'GA');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'eb317123-ad68-5a0d-992e-ffbf3da7792c', 'country', p.id, 'en', 'Gabon'
FROM geography.countries p
WHERE p.iso2 = 'GA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '1a6f011c-acc9-511b-aa67-7e50df4345be', 'country', p.id, 'es', 'Gabón'
FROM geography.countries p
WHERE p.iso2 = 'GA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'c7bae3d8-bac1-5f78-8142-ae5c38acbf59', 'country', p.id, 'pt-BR', 'Gabão'
FROM geography.countries p
WHERE p.iso2 = 'GA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'f00f77b1-9060-5aa3-bb82-04479c5c6280', 'country', p.id, 'pt-PT', 'Gabão'
FROM geography.countries p
WHERE p.iso2 = 'GA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '2781a64c-9481-5b98-8040-1d5395d0f720', 'country', p.id, 'Gabão', NULL
FROM geography.countries p
WHERE p.iso2 = 'GA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Gabão')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'f89df14b-0cf2-5a96-b6ec-0d40714a2fd5', 'country', p.id, 'Gabón', NULL
FROM geography.countries p
WHERE p.iso2 = 'GA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Gabón')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'ed99063c-6fb3-5ed4-aabe-7760d18cff04', cont.id, 'United Kingdom', 'GB', 'GBR', '44'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'GB');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '30aeb2b8-4735-5bf3-b402-166dbfc5932a', 'country', p.id, 'en', 'United Kingdom'
FROM geography.countries p
WHERE p.iso2 = 'GB'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '0f940053-2134-53e2-9543-8f3bd8e0a3db', 'country', p.id, 'es', 'Reino Unido'
FROM geography.countries p
WHERE p.iso2 = 'GB'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '76f49d32-b318-54b0-badf-f9b4a0dee557', 'country', p.id, 'pt-BR', 'Reino Unido'
FROM geography.countries p
WHERE p.iso2 = 'GB'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '5e7e8c6a-4025-5eb1-8e46-e6e5096edc6b', 'country', p.id, 'pt-PT', 'Reino Unido'
FROM geography.countries p
WHERE p.iso2 = 'GB'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'aff90b4d-39dd-5de2-9d28-c41b7079b41d', 'country', p.id, 'Reino Unido', NULL
FROM geography.countries p
WHERE p.iso2 = 'GB'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Reino Unido')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '0a20de4e-7dee-5198-874e-2d4622dbd85d', cont.id, 'Grenada', 'GD', 'GRD', '+1-473'
FROM geography.continents cont
WHERE cont.code = 'NA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'GD');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '80a556b2-af27-577e-b480-8ae61e1a7c31', 'country', p.id, 'en', 'Grenada'
FROM geography.countries p
WHERE p.iso2 = 'GD'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'bbd88516-1df6-5412-9b63-a731beb36815', 'country', p.id, 'es', 'Granada'
FROM geography.countries p
WHERE p.iso2 = 'GD'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'e4060e3f-067d-52ea-927c-cd72c26552eb', 'country', p.id, 'pt-BR', 'Granada'
FROM geography.countries p
WHERE p.iso2 = 'GD'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '9f1d266e-a2aa-5162-8c78-67c94d860f8d', 'country', p.id, 'pt-PT', 'Granada'
FROM geography.countries p
WHERE p.iso2 = 'GD'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'c0bef420-3b5f-5b57-8dca-732d3c8ab817', 'country', p.id, 'Granada', NULL
FROM geography.countries p
WHERE p.iso2 = 'GD'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Granada')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'f972ec01-4e06-5f27-bd05-b2166b1ed512', cont.id, 'Georgia', 'GE', 'GEO', '995'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'GE');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'cf92cc3e-5e0c-5819-95d6-36e06c9add64', 'country', p.id, 'en', 'Georgia'
FROM geography.countries p
WHERE p.iso2 = 'GE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '6ac54d31-e6e4-5bef-a2a9-07062c54b886', 'country', p.id, 'es', 'Georgia'
FROM geography.countries p
WHERE p.iso2 = 'GE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '4b82173a-fc59-5d6f-9e59-a064d66556a3', 'country', p.id, 'pt-BR', 'Geórgia'
FROM geography.countries p
WHERE p.iso2 = 'GE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '902fb4c9-d34a-5d22-80f2-5130b86e09bd', 'country', p.id, 'pt-PT', 'Geórgia'
FROM geography.countries p
WHERE p.iso2 = 'GE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '710cc89a-2a58-5610-a334-e044e2bac92d', 'country', p.id, 'Geórgia', NULL
FROM geography.countries p
WHERE p.iso2 = 'GE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Geórgia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'b952cd74-739a-5761-acf6-f1ca140d2052', cont.id, 'French Guiana', 'GF', 'GUF', '594'
FROM geography.continents cont
WHERE cont.code = 'SA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'GF');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '5283d488-2d06-56a5-ba0b-1e5b2d493f48', 'country', p.id, 'en', 'French Guiana'
FROM geography.countries p
WHERE p.iso2 = 'GF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'df80d973-3bd7-5c22-8178-fc86f04e1f99', 'country', p.id, 'es', 'Guayana Francesa'
FROM geography.countries p
WHERE p.iso2 = 'GF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '465f0a34-8441-5238-85e1-353852f768d3', 'country', p.id, 'pt-BR', 'Guiana Francesa'
FROM geography.countries p
WHERE p.iso2 = 'GF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '9806cd34-cc0a-51e3-81c0-a612c458dd08', 'country', p.id, 'pt-PT', 'Guiana Francesa'
FROM geography.countries p
WHERE p.iso2 = 'GF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'ae629229-c488-5ad3-a2c3-128e4e7c1e0c', 'country', p.id, 'Guayana Francesa', NULL
FROM geography.countries p
WHERE p.iso2 = 'GF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Guayana Francesa')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '7cbaa233-c57d-5aad-bbfd-a72da5c37b72', 'country', p.id, 'Guiana Francesa', NULL
FROM geography.countries p
WHERE p.iso2 = 'GF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Guiana Francesa')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'd9552936-71f3-5794-b50b-8ad3ce8eae61', cont.id, 'Guernsey', 'GG', 'GGY', '+44-1481'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'GG');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '5385bd70-f4dd-58a1-b7bd-1add2fe40d21', 'country', p.id, 'en', 'Guernsey'
FROM geography.countries p
WHERE p.iso2 = 'GG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '6d4a87b3-d633-513f-8223-27f69a129ee2', 'country', p.id, 'es', 'Guernsey'
FROM geography.countries p
WHERE p.iso2 = 'GG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '415632c0-44d5-5dfc-a04d-056326057729', 'country', p.id, 'pt-BR', 'Guernsey'
FROM geography.countries p
WHERE p.iso2 = 'GG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'd0242b82-5f65-5407-bd43-492f2db09b61', 'country', p.id, 'pt-PT', 'Guernesey'
FROM geography.countries p
WHERE p.iso2 = 'GG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'c542944c-0203-50b3-94d9-ba1eddcc7b2f', 'country', p.id, 'Guernesey', NULL
FROM geography.countries p
WHERE p.iso2 = 'GG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Guernesey')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '1b3e0a3a-9700-55dd-9796-fec359b13392', cont.id, 'Ghana', 'GH', 'GHA', '233'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'GH');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'c4f5039e-bfa2-5590-b34d-ee998c2cdf0f', 'country', p.id, 'en', 'Ghana'
FROM geography.countries p
WHERE p.iso2 = 'GH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '93f38bcb-57d0-5599-8271-db64a32165a9', 'country', p.id, 'es', 'Ghana'
FROM geography.countries p
WHERE p.iso2 = 'GH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'ee7fef07-82bb-5e14-9ed2-9948744d31a5', 'country', p.id, 'pt-BR', 'Gana'
FROM geography.countries p
WHERE p.iso2 = 'GH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '334009d7-ae3c-5682-a792-212c42cbaa53', 'country', p.id, 'pt-PT', 'Gana'
FROM geography.countries p
WHERE p.iso2 = 'GH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'b1b48d82-900a-5446-a78e-4fb439e089cd', 'country', p.id, 'Gana', NULL
FROM geography.countries p
WHERE p.iso2 = 'GH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Gana')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '002f4223-bfa0-58ae-ab01-f6e3367eda93', cont.id, 'Gibraltar', 'GI', 'GIB', '350'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'GI');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'd467fbc4-a0c4-5e7c-ab31-ae93b392174b', 'country', p.id, 'en', 'Gibraltar'
FROM geography.countries p
WHERE p.iso2 = 'GI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'aaa66615-e53b-5535-985a-c0b392be1d5a', 'country', p.id, 'es', 'Gibraltar'
FROM geography.countries p
WHERE p.iso2 = 'GI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '0283ad5d-52aa-5276-ad54-0ac4d853f5aa', 'country', p.id, 'pt-BR', 'Gibraltar'
FROM geography.countries p
WHERE p.iso2 = 'GI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'e55ebd93-fa7b-5177-adee-9d0382328f53', 'country', p.id, 'pt-PT', 'Gibraltar'
FROM geography.countries p
WHERE p.iso2 = 'GI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '09d23ccd-e223-54c6-aaf4-3e1c44a3a38f', cont.id, 'Greenland', 'GL', 'GRL', '299'
FROM geography.continents cont
WHERE cont.code = 'NA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'GL');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '9c114999-7865-5678-8338-ad8729990feb', 'country', p.id, 'en', 'Greenland'
FROM geography.countries p
WHERE p.iso2 = 'GL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'bd8dda8f-e4dc-57d1-8117-74c1dd786655', 'country', p.id, 'es', 'Groenlandia'
FROM geography.countries p
WHERE p.iso2 = 'GL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '93024081-e952-54c6-a422-e5c1f2afa547', 'country', p.id, 'pt-BR', 'Groenlândia'
FROM geography.countries p
WHERE p.iso2 = 'GL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'd4a59f5d-ef95-561a-8577-5a9fabda221d', 'country', p.id, 'pt-PT', 'Gronelândia'
FROM geography.countries p
WHERE p.iso2 = 'GL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '585dd9dd-c59d-54f8-bf59-a09bf78ba054', 'country', p.id, 'Groenlandia', NULL
FROM geography.countries p
WHERE p.iso2 = 'GL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Groenlandia')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'ff1872e6-05f5-52b1-960c-9a648a521204', 'country', p.id, 'Groenlândia', NULL
FROM geography.countries p
WHERE p.iso2 = 'GL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Groenlândia')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'eaf65e01-d412-5a19-8a13-899003831c1d', 'country', p.id, 'Gronelândia', NULL
FROM geography.countries p
WHERE p.iso2 = 'GL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Gronelândia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '16c1002f-7208-5fba-8c53-ffbde03c164a', cont.id, 'Gambia', 'GM', 'GMB', '220'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'GM');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '0a054cb8-dfce-591e-b17f-21c41ce5c9e2', 'country', p.id, 'en', 'Gambia'
FROM geography.countries p
WHERE p.iso2 = 'GM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'de9dc1c6-422c-587e-b05b-151c1d1cfdfe', 'country', p.id, 'es', 'Gambia'
FROM geography.countries p
WHERE p.iso2 = 'GM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'b5b1cbbf-1100-51ff-96ad-09a98b351808', 'country', p.id, 'pt-BR', 'Gâmbia'
FROM geography.countries p
WHERE p.iso2 = 'GM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '56f58088-e615-5322-b6df-60746d65e4f1', 'country', p.id, 'pt-PT', 'Gâmbia'
FROM geography.countries p
WHERE p.iso2 = 'GM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'a2fbd4c9-34f3-5eca-9b33-6e4f135c6389', 'country', p.id, 'Gâmbia', NULL
FROM geography.countries p
WHERE p.iso2 = 'GM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Gâmbia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '11b6694c-1580-565b-b87f-9d710837a2dc', cont.id, 'Guinea', 'GN', 'GIN', '224'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'GN');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '05b65369-9f03-5915-8019-18c97d49f308', 'country', p.id, 'en', 'Guinea'
FROM geography.countries p
WHERE p.iso2 = 'GN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '6c8c8a95-ea7b-5658-a984-305374d3f6b1', 'country', p.id, 'es', 'Guinea'
FROM geography.countries p
WHERE p.iso2 = 'GN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'c9a11837-fe75-50ab-a48d-ffc11390b030', 'country', p.id, 'pt-BR', 'Guiné'
FROM geography.countries p
WHERE p.iso2 = 'GN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '6ad9da44-1409-5931-8233-94f5005a8fed', 'country', p.id, 'pt-PT', 'Guiné'
FROM geography.countries p
WHERE p.iso2 = 'GN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '2c25738f-001c-57cd-acde-fad402496714', 'country', p.id, 'Guiné', NULL
FROM geography.countries p
WHERE p.iso2 = 'GN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Guiné')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'b86e8ea1-554c-51f6-aaa4-c7cbc465b6ac', cont.id, 'Guadeloupe', 'GP', 'GLP', '590'
FROM geography.continents cont
WHERE cont.code = 'NA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'GP');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '4e4d48b9-b3bd-5f13-af34-ebe96c5a9670', 'country', p.id, 'en', 'Guadeloupe'
FROM geography.countries p
WHERE p.iso2 = 'GP'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '428fc1c7-1401-5824-9d60-f857b4103d20', 'country', p.id, 'es', 'Guadalupe'
FROM geography.countries p
WHERE p.iso2 = 'GP'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '8f71c53d-21c0-53b5-9f50-9d92b3ef8488', 'country', p.id, 'pt-BR', 'Guadalupe'
FROM geography.countries p
WHERE p.iso2 = 'GP'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '751f84e7-cb5d-543f-a744-1e24dd4e82ba', 'country', p.id, 'pt-PT', 'Guadalupe'
FROM geography.countries p
WHERE p.iso2 = 'GP'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'a921d161-fc97-51c7-be70-0ba583edd8e1', 'country', p.id, 'Guadalupe', NULL
FROM geography.countries p
WHERE p.iso2 = 'GP'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Guadalupe')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '55fa697a-369c-5ff5-8605-9b88b93bab10', cont.id, 'Equatorial Guinea', 'GQ', 'GNQ', '240'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'GQ');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '944b69b3-533e-5d46-90d3-f366f12fdcfd', 'country', p.id, 'en', 'Equatorial Guinea'
FROM geography.countries p
WHERE p.iso2 = 'GQ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '7c20f9ef-ef00-5ccd-a42c-1ee63358c159', 'country', p.id, 'es', 'Guinea Ecuatorial'
FROM geography.countries p
WHERE p.iso2 = 'GQ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '0a94c448-7f32-58f9-bd7c-8acaac7a0f67', 'country', p.id, 'pt-BR', 'Guiné Equatorial'
FROM geography.countries p
WHERE p.iso2 = 'GQ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '9a48f26a-6fdf-58c2-8735-e8672b3b56c5', 'country', p.id, 'pt-PT', 'Guiné Equatorial'
FROM geography.countries p
WHERE p.iso2 = 'GQ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '60a56836-a335-5ab7-8a41-683a43325158', 'country', p.id, 'Guinea Ecuatorial', NULL
FROM geography.countries p
WHERE p.iso2 = 'GQ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Guinea Ecuatorial')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '23da4fb8-7f03-5a49-ae4f-f1b3f59dca4c', 'country', p.id, 'Guiné Equatorial', NULL
FROM geography.countries p
WHERE p.iso2 = 'GQ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Guiné Equatorial')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'e7aaca93-b41c-5b8f-913e-ce95bc625c3c', cont.id, 'Greece', 'GR', 'GRC', '30'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'GR');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '94bc2e85-ddbf-5833-8c93-fa14e9af35cc', 'country', p.id, 'en', 'Greece'
FROM geography.countries p
WHERE p.iso2 = 'GR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '50ab5df7-d5fc-5da7-8764-1578142b718d', 'country', p.id, 'es', 'Grecia'
FROM geography.countries p
WHERE p.iso2 = 'GR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'ebaa0701-8d07-50f3-80c3-8a69681620da', 'country', p.id, 'pt-BR', 'Grécia'
FROM geography.countries p
WHERE p.iso2 = 'GR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '25bde4e9-6f18-59be-9a11-432770d19bdf', 'country', p.id, 'pt-PT', 'Grécia'
FROM geography.countries p
WHERE p.iso2 = 'GR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '04ff37eb-ece1-5f01-aa6c-72c15cf94cfb', 'country', p.id, 'Grecia', NULL
FROM geography.countries p
WHERE p.iso2 = 'GR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Grecia')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '41707788-d970-5eb2-aa3b-adf24aabe374', 'country', p.id, 'Grécia', NULL
FROM geography.countries p
WHERE p.iso2 = 'GR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Grécia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '8d6b8457-edac-5e77-bdb6-638aa19e6517', cont.id, 'South Georgia and the South Sandwich Islands', 'GS', 'SGS', NULL
FROM geography.continents cont
WHERE cont.code = 'AN'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'GS');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'ea7f4aad-35f1-50ac-a2aa-e00f99c4c619', 'country', p.id, 'en', 'South Georgia & South Sandwich Islands'
FROM geography.countries p
WHERE p.iso2 = 'GS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '62af0970-ff75-5f1f-88bf-865e7121c50a', 'country', p.id, 'es', 'Islas Georgia del Sur y Sandwich del Sur'
FROM geography.countries p
WHERE p.iso2 = 'GS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '34e81c7c-2712-50eb-aeed-208e400ebbcb', 'country', p.id, 'pt-BR', 'Ilhas Geórgia do Sul e Sandwich do Sul'
FROM geography.countries p
WHERE p.iso2 = 'GS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '3ca9bb18-1b7a-5ee4-b6e0-37b5425f8bdc', 'country', p.id, 'pt-PT', 'Ilhas Geórgia do Sul e Sandwich do Sul'
FROM geography.countries p
WHERE p.iso2 = 'GS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'a007c5b3-6b38-515c-9723-03aee389ea09', 'country', p.id, 'Ilhas Geórgia do Sul e Sandwich do Sul', NULL
FROM geography.countries p
WHERE p.iso2 = 'GS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Ilhas Geórgia do Sul e Sandwich do Sul')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '5d4b5a83-3bb2-5695-b3e2-316152d5e6be', 'country', p.id, 'Islas Georgia del Sur y Sandwich del Sur', NULL
FROM geography.countries p
WHERE p.iso2 = 'GS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Islas Georgia del Sur y Sandwich del Sur')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '58ba5e26-7f20-5ad1-9c38-a0cbafd4ac0a', 'country', p.id, 'South Georgia & South Sandwich Islands', NULL
FROM geography.countries p
WHERE p.iso2 = 'GS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('South Georgia & South Sandwich Islands')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'bbdcb7d5-939d-5ed9-8241-9f11f43878d5', cont.id, 'Guatemala', 'GT', 'GTM', '502'
FROM geography.continents cont
WHERE cont.code = 'NA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'GT');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '4171f69d-0b32-5e41-96f4-bd841b094176', 'country', p.id, 'en', 'Guatemala'
FROM geography.countries p
WHERE p.iso2 = 'GT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'a1ce18d1-0c6a-5878-b1b0-681cd1eb7605', 'country', p.id, 'es', 'Guatemala'
FROM geography.countries p
WHERE p.iso2 = 'GT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '0282dc64-0e57-56ef-8c80-6a416fff40fb', 'country', p.id, 'pt-BR', 'Guatemala'
FROM geography.countries p
WHERE p.iso2 = 'GT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '861b43b7-8196-5d28-8995-b29d80a9497c', 'country', p.id, 'pt-PT', 'Guatemala'
FROM geography.countries p
WHERE p.iso2 = 'GT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '3b31de1f-c784-5a1a-bed7-6c7cbab87641', cont.id, 'Guam', 'GU', 'GUM', '+1-671'
FROM geography.continents cont
WHERE cont.code = 'OC'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'GU');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '1719503c-a432-525f-ad36-b48fed091b2e', 'country', p.id, 'en', 'Guam'
FROM geography.countries p
WHERE p.iso2 = 'GU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '8d37705d-2b36-5fc7-b8b1-d3d4cd851c57', 'country', p.id, 'es', 'Guam'
FROM geography.countries p
WHERE p.iso2 = 'GU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '0167fce1-9140-5e96-961c-3ade53b997be', 'country', p.id, 'pt-BR', 'Guam'
FROM geography.countries p
WHERE p.iso2 = 'GU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '1bf3bd7e-be9a-5a13-a20e-be214a52b316', 'country', p.id, 'pt-PT', 'Guame'
FROM geography.countries p
WHERE p.iso2 = 'GU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '8c723741-d405-504b-ae31-295d1773f697', 'country', p.id, 'Guame', NULL
FROM geography.countries p
WHERE p.iso2 = 'GU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Guame')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'b7051cce-d6e8-5fb5-8aa7-8482d3c8ed80', cont.id, 'Guinea-Bissau', 'GW', 'GNB', '245'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'GW');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '35d75db1-cde9-5763-be6b-6c96279f6075', 'country', p.id, 'en', 'Guinea-Bissau'
FROM geography.countries p
WHERE p.iso2 = 'GW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '90699da4-5644-5ac8-9c86-c164ba4c954c', 'country', p.id, 'es', 'Guinea-Bisáu'
FROM geography.countries p
WHERE p.iso2 = 'GW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '4ab58a09-482a-57d9-a626-337aedf979e8', 'country', p.id, 'pt-BR', 'Guiné-Bissau'
FROM geography.countries p
WHERE p.iso2 = 'GW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '88496e45-ba85-5fc8-9ad0-d5eff864dada', 'country', p.id, 'pt-PT', 'Guiné-Bissau'
FROM geography.countries p
WHERE p.iso2 = 'GW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'b274322c-a621-560c-b55f-2235d5260f3e', 'country', p.id, 'Guinea-Bisáu', NULL
FROM geography.countries p
WHERE p.iso2 = 'GW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Guinea-Bisáu')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'a6b99cce-52e3-5a51-b31c-ede375d53c12', 'country', p.id, 'Guiné-Bissau', NULL
FROM geography.countries p
WHERE p.iso2 = 'GW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Guiné-Bissau')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '04e088a9-0b6c-5e3f-94ad-28982ae2e457', cont.id, 'Guyana', 'GY', 'GUY', '592'
FROM geography.continents cont
WHERE cont.code = 'SA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'GY');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'd2794930-4a68-59fd-9bee-ad548e690a00', 'country', p.id, 'en', 'Guyana'
FROM geography.countries p
WHERE p.iso2 = 'GY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '9a82f1d3-57de-5a1f-bcc2-4a5a0961ed2c', 'country', p.id, 'es', 'Guyana'
FROM geography.countries p
WHERE p.iso2 = 'GY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'f3cd89d1-e8a6-5aa2-9d0e-b44e1fa10586', 'country', p.id, 'pt-BR', 'Guiana'
FROM geography.countries p
WHERE p.iso2 = 'GY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '2fab38c3-82c0-570e-994f-d757badac0a7', 'country', p.id, 'pt-PT', 'Guiana'
FROM geography.countries p
WHERE p.iso2 = 'GY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '53555199-8953-5b91-85d3-b8b97db6600c', 'country', p.id, 'Guiana', NULL
FROM geography.countries p
WHERE p.iso2 = 'GY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Guiana')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '44f0afae-849e-5f74-9682-7b9c21b02d3d', cont.id, 'Hong Kong', 'HK', 'HKG', '852'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'HK');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '7661b3f4-2b3f-5e8c-96d7-8cf701155f80', 'country', p.id, 'en', 'Hong Kong SAR China'
FROM geography.countries p
WHERE p.iso2 = 'HK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'a5b600eb-2022-5502-b2ca-64e61e6db754', 'country', p.id, 'es', 'RAE de Hong Kong (China)'
FROM geography.countries p
WHERE p.iso2 = 'HK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '73a217cb-95ac-5119-a526-5f69b1d1a31b', 'country', p.id, 'pt-BR', 'Hong Kong, RAE da China'
FROM geography.countries p
WHERE p.iso2 = 'HK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '8ff07d08-24b3-5517-97f6-d95f9c1088f5', 'country', p.id, 'pt-PT', 'Hong Kong, RAE da China'
FROM geography.countries p
WHERE p.iso2 = 'HK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'ff2bf043-ea8f-5828-be3d-6e6cb0e48ae4', 'country', p.id, 'Hong Kong SAR China', NULL
FROM geography.countries p
WHERE p.iso2 = 'HK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Hong Kong SAR China')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '6ea052a6-5f31-5c08-9e4d-37c44e151882', 'country', p.id, 'Hong Kong, RAE da China', NULL
FROM geography.countries p
WHERE p.iso2 = 'HK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Hong Kong, RAE da China')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '3c759854-0122-5258-9be0-49974a14e9de', 'country', p.id, 'RAE de Hong Kong (China)', NULL
FROM geography.countries p
WHERE p.iso2 = 'HK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('RAE de Hong Kong (China)')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'c426c84e-d525-5b2c-98b9-ef3c111c9e53', cont.id, 'Heard Island and McDonald Islands', 'HM', 'HMD', ' '
FROM geography.continents cont
WHERE cont.code = 'AN'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'HM');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '6da53ccc-9358-546f-b7d2-531ab492e4c4', 'country', p.id, 'en', 'Heard & McDonald Islands'
FROM geography.countries p
WHERE p.iso2 = 'HM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'ae887a80-c17d-5e3c-8bb7-c08bceefcced', 'country', p.id, 'es', 'Islas Heard y McDonald'
FROM geography.countries p
WHERE p.iso2 = 'HM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'b91baaeb-9aac-557d-9694-060d42c76d38', 'country', p.id, 'pt-BR', 'Ilhas Heard e McDonald'
FROM geography.countries p
WHERE p.iso2 = 'HM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '6707fdc8-30ce-5506-82bc-379ea778bda6', 'country', p.id, 'pt-PT', 'Ilhas Heard e McDonald'
FROM geography.countries p
WHERE p.iso2 = 'HM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '1ed3dafb-1982-5a3b-aa3f-81d300e45252', 'country', p.id, 'Heard & McDonald Islands', NULL
FROM geography.countries p
WHERE p.iso2 = 'HM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Heard & McDonald Islands')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '282874e6-70ac-5151-8f82-4c40d8f2753c', 'country', p.id, 'Ilhas Heard e McDonald', NULL
FROM geography.countries p
WHERE p.iso2 = 'HM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Ilhas Heard e McDonald')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'cb1f8381-4c53-5c7d-8751-d50d16027cca', 'country', p.id, 'Islas Heard y McDonald', NULL
FROM geography.countries p
WHERE p.iso2 = 'HM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Islas Heard y McDonald')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '12ee365a-4456-529a-98e4-c130d31d2d5f', cont.id, 'Honduras', 'HN', 'HND', '504'
FROM geography.continents cont
WHERE cont.code = 'NA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'HN');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'f87c4259-07ea-5334-a6e8-832b265422ad', 'country', p.id, 'en', 'Honduras'
FROM geography.countries p
WHERE p.iso2 = 'HN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'a0ee4f5a-c27b-5758-9279-1ff9f7f19f1d', 'country', p.id, 'es', 'Honduras'
FROM geography.countries p
WHERE p.iso2 = 'HN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'd88d112d-3ef9-556a-9ae3-3fce5ff7db0e', 'country', p.id, 'pt-BR', 'Honduras'
FROM geography.countries p
WHERE p.iso2 = 'HN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '3becbc63-ab20-5f73-b88c-a6bb6936e031', 'country', p.id, 'pt-PT', 'Honduras'
FROM geography.countries p
WHERE p.iso2 = 'HN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '16f81963-b5d0-5b37-95d3-00ad5644bfdf', cont.id, 'Croatia', 'HR', 'HRV', '385'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'HR');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'd773c78e-dc83-5d39-bcc2-dc6feea8286f', 'country', p.id, 'en', 'Croatia'
FROM geography.countries p
WHERE p.iso2 = 'HR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '3b8a1433-c1c7-5b70-8a70-2def9d19e879', 'country', p.id, 'es', 'Croacia'
FROM geography.countries p
WHERE p.iso2 = 'HR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '106e18d5-fb80-5a22-a8c2-10b676667959', 'country', p.id, 'pt-BR', 'Croácia'
FROM geography.countries p
WHERE p.iso2 = 'HR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '081ecf87-a8c8-5f60-b0aa-e430158c4893', 'country', p.id, 'pt-PT', 'Croácia'
FROM geography.countries p
WHERE p.iso2 = 'HR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '19bc8f67-3019-54ef-9f90-ba07da65949b', 'country', p.id, 'Croacia', NULL
FROM geography.countries p
WHERE p.iso2 = 'HR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Croacia')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '9805ef7b-df95-5832-bdbe-3887469fdbda', 'country', p.id, 'Croácia', NULL
FROM geography.countries p
WHERE p.iso2 = 'HR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Croácia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '18fd87f4-3870-5ec4-80e9-cd11abd1caea', cont.id, 'Haiti', 'HT', 'HTI', '509'
FROM geography.continents cont
WHERE cont.code = 'NA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'HT');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '3b6bb435-525e-5856-9724-bb72077926a7', 'country', p.id, 'en', 'Haiti'
FROM geography.countries p
WHERE p.iso2 = 'HT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '04247261-5d06-5da0-b957-fd4d2fd338e1', 'country', p.id, 'es', 'Haití'
FROM geography.countries p
WHERE p.iso2 = 'HT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '85f7cac3-2117-5ca6-8147-6bf45d102628', 'country', p.id, 'pt-BR', 'Haiti'
FROM geography.countries p
WHERE p.iso2 = 'HT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '789ce0c1-fc1a-5a98-9218-5d654241bded', 'country', p.id, 'pt-PT', 'Haiti'
FROM geography.countries p
WHERE p.iso2 = 'HT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '00118b1e-e627-5d33-9a0c-a7f3c72e10d8', 'country', p.id, 'Haití', NULL
FROM geography.countries p
WHERE p.iso2 = 'HT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Haití')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '99c0202c-f9c6-55e2-9c23-f932f1aad9d3', cont.id, 'Hungary', 'HU', 'HUN', '36'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'HU');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '668266a7-a924-501a-b296-b54fcd6e7365', 'country', p.id, 'en', 'Hungary'
FROM geography.countries p
WHERE p.iso2 = 'HU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '806f1f86-ebe0-508b-8793-6aad054bf823', 'country', p.id, 'es', 'Hungría'
FROM geography.countries p
WHERE p.iso2 = 'HU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'f3f097e7-c6b5-5c90-9989-41c689df6437', 'country', p.id, 'pt-BR', 'Hungria'
FROM geography.countries p
WHERE p.iso2 = 'HU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'b2ddf07c-ad41-5711-b564-d93f4d277d48', 'country', p.id, 'pt-PT', 'Hungria'
FROM geography.countries p
WHERE p.iso2 = 'HU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'acb4f7d0-52f5-56fd-9e18-355d874e6ce2', 'country', p.id, 'Hungria', NULL
FROM geography.countries p
WHERE p.iso2 = 'HU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Hungria')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '6b2f4813-e6ff-5594-9caf-dc2290d11aa0', 'country', p.id, 'Hungría', NULL
FROM geography.countries p
WHERE p.iso2 = 'HU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Hungría')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '256e6acd-3321-54c4-9e9a-155df4620dfd', cont.id, 'Indonesia', 'ID', 'IDN', '62'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'ID');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '269488ff-4df7-559d-9d40-d8b778b8431e', 'country', p.id, 'en', 'Indonesia'
FROM geography.countries p
WHERE p.iso2 = 'ID'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '264d92d0-7af5-51ee-9e9b-f2347e8981ad', 'country', p.id, 'es', 'Indonesia'
FROM geography.countries p
WHERE p.iso2 = 'ID'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'd89b3644-b41b-5b6b-882b-5adb1c04b285', 'country', p.id, 'pt-BR', 'Indonésia'
FROM geography.countries p
WHERE p.iso2 = 'ID'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '443d92e5-9b0a-5fe8-8a1a-dda9a993553b', 'country', p.id, 'pt-PT', 'Indonésia'
FROM geography.countries p
WHERE p.iso2 = 'ID'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '81e27071-c000-5d32-86c8-1d55b0b23e3a', 'country', p.id, 'Indonésia', NULL
FROM geography.countries p
WHERE p.iso2 = 'ID'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Indonésia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'ac31b3be-fcb2-5e1b-9970-29a5e4dcc994', cont.id, 'Ireland', 'IE', 'IRL', '353'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'IE');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '16ade301-7226-5855-a721-0bd97c3b6b93', 'country', p.id, 'en', 'Ireland'
FROM geography.countries p
WHERE p.iso2 = 'IE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '57083711-b9f2-5d2a-b80e-964b58b5d50f', 'country', p.id, 'es', 'Irlanda'
FROM geography.countries p
WHERE p.iso2 = 'IE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '2a4bfbd9-b07e-50fd-8bf5-825a1cb7d687', 'country', p.id, 'pt-BR', 'Irlanda'
FROM geography.countries p
WHERE p.iso2 = 'IE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '4e04437c-8d60-589a-a878-5faae87d6a36', 'country', p.id, 'pt-PT', 'Irlanda'
FROM geography.countries p
WHERE p.iso2 = 'IE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '1011ed90-6f95-5b4c-83b8-7306e6d575c7', 'country', p.id, 'Irlanda', NULL
FROM geography.countries p
WHERE p.iso2 = 'IE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Irlanda')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'd7bdc024-f4af-5aeb-a26c-5049ff6d3e15', cont.id, 'Israel', 'IL', 'ISR', '972'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'IL');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '1d97400a-f29d-577b-bcf8-b1b47c24eb7b', 'country', p.id, 'en', 'Israel'
FROM geography.countries p
WHERE p.iso2 = 'IL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '1199c1ab-27ac-5097-b5a0-65407c439c86', 'country', p.id, 'es', 'Israel'
FROM geography.countries p
WHERE p.iso2 = 'IL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '11977f29-9dba-5c69-a0d5-a79a4a10ed4b', 'country', p.id, 'pt-BR', 'Israel'
FROM geography.countries p
WHERE p.iso2 = 'IL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'd160b717-fc7f-5555-bb1d-d45f1fb0cafb', 'country', p.id, 'pt-PT', 'Israel'
FROM geography.countries p
WHERE p.iso2 = 'IL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'fe4a6492-e428-5a4e-b105-04a1298d3d04', cont.id, 'Isle of Man', 'IM', 'IMN', '+44-1624'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'IM');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '147162b3-dab6-5433-ba7f-afe41057ee77', 'country', p.id, 'en', 'Isle of Man'
FROM geography.countries p
WHERE p.iso2 = 'IM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '47a8044e-12a4-5991-b6f1-6fd3b1afef0e', 'country', p.id, 'es', 'Isla de Man'
FROM geography.countries p
WHERE p.iso2 = 'IM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '38428230-5d20-5931-bfcc-7761aa429955', 'country', p.id, 'pt-BR', 'Ilha de Man'
FROM geography.countries p
WHERE p.iso2 = 'IM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '6354bbc5-f54d-52a1-b2bf-09a0653a8a0a', 'country', p.id, 'pt-PT', 'Ilha de Man'
FROM geography.countries p
WHERE p.iso2 = 'IM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'd761d0d3-3740-5e76-b3db-5bf027aa950c', 'country', p.id, 'Ilha de Man', NULL
FROM geography.countries p
WHERE p.iso2 = 'IM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Ilha de Man')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '4b8c453d-8bdb-5d9e-b2ad-dcc95288265f', 'country', p.id, 'Isla de Man', NULL
FROM geography.countries p
WHERE p.iso2 = 'IM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Isla de Man')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '8a69cbb5-9448-547c-aca0-dcb077ec5989', cont.id, 'India', 'IN', 'IND', '91'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'IN');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'e3f0112f-03f2-5f40-b8cf-ec76f2d35bd0', 'country', p.id, 'en', 'India'
FROM geography.countries p
WHERE p.iso2 = 'IN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'e482a538-6061-5adb-bb68-660969bc1b10', 'country', p.id, 'es', 'India'
FROM geography.countries p
WHERE p.iso2 = 'IN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'a4ca8689-2eae-5997-8499-72cdb772a66f', 'country', p.id, 'pt-BR', 'Índia'
FROM geography.countries p
WHERE p.iso2 = 'IN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '41c108dc-2840-5347-aece-0c6f4a8c726b', 'country', p.id, 'pt-PT', 'Índia'
FROM geography.countries p
WHERE p.iso2 = 'IN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '99809609-4944-520a-8453-3fb0c0c4cb11', 'country', p.id, 'Índia', NULL
FROM geography.countries p
WHERE p.iso2 = 'IN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Índia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '9eec2a50-ff94-5bb9-98e1-ca7176258043', cont.id, 'British Indian Ocean Territory', 'IO', 'IOT', '246'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'IO');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '3cb236ca-9447-527f-95a8-075135c0093f', 'country', p.id, 'en', 'British Indian Ocean Territory'
FROM geography.countries p
WHERE p.iso2 = 'IO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'b07f2c71-087b-5e51-82c6-a19c2b595743', 'country', p.id, 'es', 'Territorio Británico del Océano Índico'
FROM geography.countries p
WHERE p.iso2 = 'IO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '7378d096-dd7a-5ad3-a3f9-d0ae8392388f', 'country', p.id, 'pt-BR', 'Território Britânico do Oceano Índico'
FROM geography.countries p
WHERE p.iso2 = 'IO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '07304c46-743d-557b-a7ad-de8e8b2afe72', 'country', p.id, 'pt-PT', 'Território Britânico do Oceano Índico'
FROM geography.countries p
WHERE p.iso2 = 'IO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '08e78d3a-df24-593e-9eb0-5b2ebeb2c683', 'country', p.id, 'Territorio Británico del Océano Índico', NULL
FROM geography.countries p
WHERE p.iso2 = 'IO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Territorio Británico del Océano Índico')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '358b2041-d3e1-58cb-bc7f-a10580a4bec4', 'country', p.id, 'Território Britânico do Oceano Índico', NULL
FROM geography.countries p
WHERE p.iso2 = 'IO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Território Britânico do Oceano Índico')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'a9abcb89-1fa7-57e5-8833-d5c14c180b73', cont.id, 'Iraq', 'IQ', 'IRQ', '964'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'IQ');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '7218c19f-74ae-5238-80c3-838e7c844a2b', 'country', p.id, 'en', 'Iraq'
FROM geography.countries p
WHERE p.iso2 = 'IQ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '38d6b4c7-53d8-5554-b076-e36b7c3ae4e1', 'country', p.id, 'es', 'Irak'
FROM geography.countries p
WHERE p.iso2 = 'IQ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '0eb194b5-f3b9-53c8-98a8-562b43e88dd7', 'country', p.id, 'pt-BR', 'Iraque'
FROM geography.countries p
WHERE p.iso2 = 'IQ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '5f3d8b84-6ff1-5e37-b9a4-324da521b14b', 'country', p.id, 'pt-PT', 'Iraque'
FROM geography.countries p
WHERE p.iso2 = 'IQ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '0cbf656d-2195-5ab8-9bfc-10a45fb888b1', 'country', p.id, 'Irak', NULL
FROM geography.countries p
WHERE p.iso2 = 'IQ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Irak')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'c18dc9e2-d768-5721-ad69-e287c1e0ac6c', 'country', p.id, 'Iraque', NULL
FROM geography.countries p
WHERE p.iso2 = 'IQ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Iraque')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '92421571-cded-5462-a844-e16405024640', cont.id, 'Iran', 'IR', 'IRN', '98'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'IR');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'adb0d750-5de2-5fc2-a82e-6283d54c270f', 'country', p.id, 'en', 'Iran'
FROM geography.countries p
WHERE p.iso2 = 'IR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '76f1b155-004c-5064-9f9f-160b3785dd53', 'country', p.id, 'es', 'Irán'
FROM geography.countries p
WHERE p.iso2 = 'IR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'aaa25742-0c92-57b5-95be-1e4af0e8c081', 'country', p.id, 'pt-BR', 'Irã'
FROM geography.countries p
WHERE p.iso2 = 'IR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'aebad25a-4179-5658-9d6b-8f28aeae929c', 'country', p.id, 'pt-PT', 'Irão'
FROM geography.countries p
WHERE p.iso2 = 'IR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'f4a86c97-4428-51e4-bd91-c7c29b675926', 'country', p.id, 'Irán', NULL
FROM geography.countries p
WHERE p.iso2 = 'IR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Irán')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'c65aa356-1b00-56f9-a216-f46c94020b06', 'country', p.id, 'Irã', NULL
FROM geography.countries p
WHERE p.iso2 = 'IR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Irã')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '7ae6b4fa-e068-52e4-86cd-4c71520c7366', 'country', p.id, 'Irão', NULL
FROM geography.countries p
WHERE p.iso2 = 'IR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Irão')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'b1f409a3-a3ee-5fdc-809b-6368fffbd179', cont.id, 'Iceland', 'IS', 'ISL', '354'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'IS');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '8af342e6-c223-5c6f-a4fd-2e4a67e51858', 'country', p.id, 'en', 'Iceland'
FROM geography.countries p
WHERE p.iso2 = 'IS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'ac8a69fa-551c-5a2c-8189-4e9384986703', 'country', p.id, 'es', 'Islandia'
FROM geography.countries p
WHERE p.iso2 = 'IS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '00a7aa9d-8043-506f-b144-429e7cd281c4', 'country', p.id, 'pt-BR', 'Islândia'
FROM geography.countries p
WHERE p.iso2 = 'IS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'bea3d632-c6c4-57a9-83b7-9159ca9139c8', 'country', p.id, 'pt-PT', 'Islândia'
FROM geography.countries p
WHERE p.iso2 = 'IS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'a06f74d3-bca1-5465-b50d-bce06f56ab84', 'country', p.id, 'Islandia', NULL
FROM geography.countries p
WHERE p.iso2 = 'IS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Islandia')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '86a6509b-59a2-5b88-96dd-d16588ce8796', 'country', p.id, 'Islândia', NULL
FROM geography.countries p
WHERE p.iso2 = 'IS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Islândia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'b3b65f5d-c59d-50e3-b3c1-b0172e38ef34', cont.id, 'Italy', 'IT', 'ITA', '39'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'IT');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '748af4d9-0c71-5bd3-8951-e9ffbc31f2e5', 'country', p.id, 'en', 'Italy'
FROM geography.countries p
WHERE p.iso2 = 'IT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '645eb3b3-d9c5-5a64-b254-934af7b98828', 'country', p.id, 'es', 'Italia'
FROM geography.countries p
WHERE p.iso2 = 'IT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '193f89e0-9da6-577e-9395-486541f17910', 'country', p.id, 'pt-BR', 'Itália'
FROM geography.countries p
WHERE p.iso2 = 'IT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'cedb388a-e75d-5af3-afca-2730c92305bf', 'country', p.id, 'pt-PT', 'Itália'
FROM geography.countries p
WHERE p.iso2 = 'IT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '238fbaf0-59d7-5cd6-ace8-9ac3382ca9cb', 'country', p.id, 'Italia', NULL
FROM geography.countries p
WHERE p.iso2 = 'IT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Italia')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '865aaa16-f57b-566b-b6c3-77a1fc2fbfef', 'country', p.id, 'Itália', NULL
FROM geography.countries p
WHERE p.iso2 = 'IT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Itália')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'f70ac5f5-a1ac-5117-b1f3-bd6571356cee', cont.id, 'Jersey', 'JE', 'JEY', '+44-1534'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'JE');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '98555148-6821-53d4-8310-34098a9b6dcc', 'country', p.id, 'en', 'Jersey'
FROM geography.countries p
WHERE p.iso2 = 'JE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '5421e6fc-3eed-5da0-a8a2-11a07749bf1e', 'country', p.id, 'es', 'Jersey'
FROM geography.countries p
WHERE p.iso2 = 'JE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'c1c20c8e-c097-5615-8bf7-36e1791ff03a', 'country', p.id, 'pt-BR', 'Jersey'
FROM geography.countries p
WHERE p.iso2 = 'JE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '7e4166be-d4d3-533f-9eb4-f2da4222e1d9', 'country', p.id, 'pt-PT', 'Jersey'
FROM geography.countries p
WHERE p.iso2 = 'JE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'e2f1c89c-c2ac-5865-a6bb-4fb5d6a2bad7', cont.id, 'Jamaica', 'JM', 'JAM', '+1-876'
FROM geography.continents cont
WHERE cont.code = 'NA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'JM');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'e5ebf6fc-d8aa-584f-b0e1-cebd7f52de37', 'country', p.id, 'en', 'Jamaica'
FROM geography.countries p
WHERE p.iso2 = 'JM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'c11b6243-070e-5b5f-88b7-f04b11007025', 'country', p.id, 'es', 'Jamaica'
FROM geography.countries p
WHERE p.iso2 = 'JM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '293a0cb7-ba04-5f2f-b335-6f346449d278', 'country', p.id, 'pt-BR', 'Jamaica'
FROM geography.countries p
WHERE p.iso2 = 'JM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '92aeb143-8d27-53c2-a27f-b5d164d820ac', 'country', p.id, 'pt-PT', 'Jamaica'
FROM geography.countries p
WHERE p.iso2 = 'JM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'cc4e8a8e-fe01-5d46-8678-faa5a5bf5fef', cont.id, 'Jordan', 'JO', 'JOR', '962'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'JO');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'c5dec6ff-b734-5f9b-b814-97ca6e75d3cd', 'country', p.id, 'en', 'Jordan'
FROM geography.countries p
WHERE p.iso2 = 'JO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '205feeb5-5dce-5678-8d2f-5caf16854491', 'country', p.id, 'es', 'Jordania'
FROM geography.countries p
WHERE p.iso2 = 'JO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '6f40e6cb-5b0a-5439-8fbc-2b04e2569f2c', 'country', p.id, 'pt-BR', 'Jordânia'
FROM geography.countries p
WHERE p.iso2 = 'JO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '628e0877-424d-5f23-9b65-e3b645777561', 'country', p.id, 'pt-PT', 'Jordânia'
FROM geography.countries p
WHERE p.iso2 = 'JO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '676b2204-f182-52c5-ae64-090c23d5e148', 'country', p.id, 'Jordania', NULL
FROM geography.countries p
WHERE p.iso2 = 'JO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Jordania')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'd11ebaea-07a1-5656-b10a-e16c84ed0e48', 'country', p.id, 'Jordânia', NULL
FROM geography.countries p
WHERE p.iso2 = 'JO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Jordânia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '71105d57-be93-556d-a170-21d0ce054cc6', cont.id, 'Japan', 'JP', 'JPN', '81'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'JP');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'f544ae33-7099-55a7-bba9-6d1edc67b016', 'country', p.id, 'en', 'Japan'
FROM geography.countries p
WHERE p.iso2 = 'JP'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '404493dd-9417-506d-a4a4-ad1e8ae798eb', 'country', p.id, 'es', 'Japón'
FROM geography.countries p
WHERE p.iso2 = 'JP'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '21c82d65-7f16-5a01-9b74-a829cac974ae', 'country', p.id, 'pt-BR', 'Japão'
FROM geography.countries p
WHERE p.iso2 = 'JP'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '6b205bdf-b190-58ac-b571-422ab2b5a847', 'country', p.id, 'pt-PT', 'Japão'
FROM geography.countries p
WHERE p.iso2 = 'JP'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '627d14eb-4878-5374-b096-895b814aee76', 'country', p.id, 'Japão', NULL
FROM geography.countries p
WHERE p.iso2 = 'JP'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Japão')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '124cffc0-0ff9-5ac1-9b50-8c41b020ca2a', 'country', p.id, 'Japón', NULL
FROM geography.countries p
WHERE p.iso2 = 'JP'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Japón')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'a4fa5253-ff43-5217-a722-fe8a3233327e', cont.id, 'Kenya', 'KE', 'KEN', '254'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'KE');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '9b06ab80-b238-5bdb-8c7c-ece745ba758e', 'country', p.id, 'en', 'Kenya'
FROM geography.countries p
WHERE p.iso2 = 'KE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'bd8f78fc-b835-5d6c-9b97-127a20cbf77f', 'country', p.id, 'es', 'Kenia'
FROM geography.countries p
WHERE p.iso2 = 'KE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '2ee6cefb-c070-5b42-9a7a-ab93e0e9cf75', 'country', p.id, 'pt-BR', 'Quênia'
FROM geography.countries p
WHERE p.iso2 = 'KE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'fd2a8886-5995-5890-b7d6-47f107d14c75', 'country', p.id, 'pt-PT', 'Quénia'
FROM geography.countries p
WHERE p.iso2 = 'KE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'cf5c60e8-3daf-5272-b9b3-96f11c909afe', 'country', p.id, 'Kenia', NULL
FROM geography.countries p
WHERE p.iso2 = 'KE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Kenia')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'a302fc67-cf85-50ed-bfa3-881a4f429844', 'country', p.id, 'Quénia', NULL
FROM geography.countries p
WHERE p.iso2 = 'KE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Quénia')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '4b1be8b6-943e-5b63-865a-561286c0a1e1', 'country', p.id, 'Quênia', NULL
FROM geography.countries p
WHERE p.iso2 = 'KE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Quênia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'dbdece75-6537-59f5-aa42-91fcfc9a7c0e', cont.id, 'Kyrgyzstan', 'KG', 'KGZ', '996'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'KG');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'beeb90c4-dac6-515a-b7c4-c9377dc8fa1b', 'country', p.id, 'en', 'Kyrgyzstan'
FROM geography.countries p
WHERE p.iso2 = 'KG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'bb20b656-282f-50b1-998b-3f39832c25ff', 'country', p.id, 'es', 'Kirguistán'
FROM geography.countries p
WHERE p.iso2 = 'KG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '4c1573f3-fde7-5b27-8419-6d4c61d6f8a6', 'country', p.id, 'pt-BR', 'Quirguistão'
FROM geography.countries p
WHERE p.iso2 = 'KG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '458768e5-97a3-5cee-af88-c56b21be79be', 'country', p.id, 'pt-PT', 'Quirguistão'
FROM geography.countries p
WHERE p.iso2 = 'KG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '009f7600-bc60-52a8-867c-75ffdc6a3a8e', 'country', p.id, 'Kirguistán', NULL
FROM geography.countries p
WHERE p.iso2 = 'KG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Kirguistán')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'f8dda062-2d09-5ab3-9d9f-7d115f2d6225', 'country', p.id, 'Quirguistão', NULL
FROM geography.countries p
WHERE p.iso2 = 'KG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Quirguistão')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '2ca27cca-a63a-59b9-a302-94e970f559c2', cont.id, 'Cambodia', 'KH', 'KHM', '855'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'KH');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '1e460fef-431b-5e30-a779-d43dcd484b77', 'country', p.id, 'en', 'Cambodia'
FROM geography.countries p
WHERE p.iso2 = 'KH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'd6a5d2e5-d43f-5fc1-b0f6-419f634f9ca2', 'country', p.id, 'es', 'Camboya'
FROM geography.countries p
WHERE p.iso2 = 'KH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '1b9aae9d-080c-5794-92cc-4fde6e1d7c1b', 'country', p.id, 'pt-BR', 'Camboja'
FROM geography.countries p
WHERE p.iso2 = 'KH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '18df6c81-ae8d-5aad-b895-a4fcd4dd0bfd', 'country', p.id, 'pt-PT', 'Camboja'
FROM geography.countries p
WHERE p.iso2 = 'KH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'fcead3fc-d790-5490-b762-1121f752295c', 'country', p.id, 'Camboja', NULL
FROM geography.countries p
WHERE p.iso2 = 'KH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Camboja')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'a4b2be28-8070-5ef2-9f50-18842188afdb', 'country', p.id, 'Camboya', NULL
FROM geography.countries p
WHERE p.iso2 = 'KH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Camboya')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '069c7dd7-11c7-5952-9434-83b6d70341c1', cont.id, 'Kiribati', 'KI', 'KIR', '686'
FROM geography.continents cont
WHERE cont.code = 'OC'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'KI');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'ba27b39e-db30-5692-9a4a-50ad4ec331b2', 'country', p.id, 'en', 'Kiribati'
FROM geography.countries p
WHERE p.iso2 = 'KI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '533be2d6-79a1-506e-a95e-234a58223fd3', 'country', p.id, 'es', 'Kiribati'
FROM geography.countries p
WHERE p.iso2 = 'KI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '678e6ec0-c576-5808-b3e7-00858678fc0f', 'country', p.id, 'pt-BR', 'Quiribati'
FROM geography.countries p
WHERE p.iso2 = 'KI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '75426f7c-cdd5-5321-8d8c-2e2e2879c008', 'country', p.id, 'pt-PT', 'Quiribáti'
FROM geography.countries p
WHERE p.iso2 = 'KI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '31845b19-0c25-5d15-b10b-2b19114f1d28', 'country', p.id, 'Quiribati', NULL
FROM geography.countries p
WHERE p.iso2 = 'KI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Quiribati')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '1393cdf9-a58f-5753-be76-f9652a47fb19', 'country', p.id, 'Quiribáti', NULL
FROM geography.countries p
WHERE p.iso2 = 'KI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Quiribáti')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '32551ad0-f7fe-57c1-9161-b3db0c6c156c', cont.id, 'Comoros', 'KM', 'COM', '269'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'KM');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '58ed6859-c6fa-5ed9-9ef3-fc161eddcd42', 'country', p.id, 'en', 'Comoros'
FROM geography.countries p
WHERE p.iso2 = 'KM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '2de43697-8b84-5344-90ce-01627028a4f6', 'country', p.id, 'es', 'Comoras'
FROM geography.countries p
WHERE p.iso2 = 'KM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '5bc21f29-5c1f-566d-b88e-b4bd25b0ed33', 'country', p.id, 'pt-BR', 'Comores'
FROM geography.countries p
WHERE p.iso2 = 'KM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '8e741a9f-1814-538a-a8f4-f3debd7eab15', 'country', p.id, 'pt-PT', 'Comores'
FROM geography.countries p
WHERE p.iso2 = 'KM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'ec9098b5-cb84-567c-86a6-485dc077783f', 'country', p.id, 'Comoras', NULL
FROM geography.countries p
WHERE p.iso2 = 'KM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Comoras')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '9d9dcf00-e4ae-54c6-852c-fa42d0b8468b', 'country', p.id, 'Comores', NULL
FROM geography.countries p
WHERE p.iso2 = 'KM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Comores')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'be3b527b-4ca3-513f-8a07-78d1592819ee', cont.id, 'Saint Kitts and Nevis', 'KN', 'KNA', '+1-869'
FROM geography.continents cont
WHERE cont.code = 'NA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'KN');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'f3b06579-368a-5f68-abff-5d22c102e742', 'country', p.id, 'en', 'St. Kitts & Nevis'
FROM geography.countries p
WHERE p.iso2 = 'KN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '8c54a90f-a386-5f45-8e8b-a82e3c4e3de0', 'country', p.id, 'es', 'San Cristóbal y Nieves'
FROM geography.countries p
WHERE p.iso2 = 'KN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '688e4b90-8b91-53bd-a7f9-1256e9cf2f1d', 'country', p.id, 'pt-BR', 'São Cristóvão e Névis'
FROM geography.countries p
WHERE p.iso2 = 'KN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '3ff60011-dfba-57e0-8f80-d47e2f7ab86a', 'country', p.id, 'pt-PT', 'São Cristóvão e Neves'
FROM geography.countries p
WHERE p.iso2 = 'KN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '3f40f21f-b662-50a3-901f-45ac2b2a8b16', 'country', p.id, 'San Cristóbal y Nieves', NULL
FROM geography.countries p
WHERE p.iso2 = 'KN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('San Cristóbal y Nieves')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '6c5e4239-2e97-5be9-bb61-1c37cab3bdca', 'country', p.id, 'St. Kitts & Nevis', NULL
FROM geography.countries p
WHERE p.iso2 = 'KN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('St. Kitts & Nevis')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'c39ade7d-4185-537e-aeae-162502ebd5b5', 'country', p.id, 'São Cristóvão e Neves', NULL
FROM geography.countries p
WHERE p.iso2 = 'KN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('São Cristóvão e Neves')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '9a66d982-9cb7-5b54-a4fb-dca69ddca7e0', 'country', p.id, 'São Cristóvão e Névis', NULL
FROM geography.countries p
WHERE p.iso2 = 'KN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('São Cristóvão e Névis')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'f9a82242-7c7c-59b6-8de7-9afa0add8e15', cont.id, 'North Korea', 'KP', 'PRK', '850'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'KP');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '726fc4c2-18c8-5adc-93f1-661ad66fc5d2', 'country', p.id, 'en', 'North Korea'
FROM geography.countries p
WHERE p.iso2 = 'KP'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '3c475fcd-053a-5310-a327-6222000e90c6', 'country', p.id, 'es', 'Corea del Norte'
FROM geography.countries p
WHERE p.iso2 = 'KP'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '6923c1a7-8c5a-5703-87a0-44d7d98c7201', 'country', p.id, 'pt-BR', 'Coreia do Norte'
FROM geography.countries p
WHERE p.iso2 = 'KP'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'c69a8246-94bb-5433-9195-1662394cf025', 'country', p.id, 'pt-PT', 'Coreia do Norte'
FROM geography.countries p
WHERE p.iso2 = 'KP'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '593fb60b-ceb9-5a62-b380-e3f74c9e1a79', 'country', p.id, 'Corea del Norte', NULL
FROM geography.countries p
WHERE p.iso2 = 'KP'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Corea del Norte')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '7ad4a9ff-dfd2-50a3-8cef-d966469b1436', 'country', p.id, 'Coreia do Norte', NULL
FROM geography.countries p
WHERE p.iso2 = 'KP'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Coreia do Norte')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '5d366c97-7b8c-537c-9273-2bbcc44de870', cont.id, 'South Korea', 'KR', 'KOR', '82'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'KR');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'c0d9771c-62e5-56a9-b16a-3bef6a7c1c0f', 'country', p.id, 'en', 'South Korea'
FROM geography.countries p
WHERE p.iso2 = 'KR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '6c57ae27-ad9f-53e9-88f4-c17eb61e742c', 'country', p.id, 'es', 'Corea del Sur'
FROM geography.countries p
WHERE p.iso2 = 'KR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '505ea194-8950-55a7-90a6-a3938b6a5d50', 'country', p.id, 'pt-BR', 'Coreia do Sul'
FROM geography.countries p
WHERE p.iso2 = 'KR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '1a2a6b19-cb73-510e-9523-364eafb951f4', 'country', p.id, 'pt-PT', 'Coreia do Sul'
FROM geography.countries p
WHERE p.iso2 = 'KR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'a6ccf558-c574-5dc0-9cfa-92e8a328a275', 'country', p.id, 'Corea del Sur', NULL
FROM geography.countries p
WHERE p.iso2 = 'KR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Corea del Sur')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'e147fabe-e009-5e91-a090-2ee084ede5bc', 'country', p.id, 'Coreia do Sul', NULL
FROM geography.countries p
WHERE p.iso2 = 'KR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Coreia do Sul')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'f0b99a33-6be4-586e-b3db-f581c74caa5b', cont.id, 'Kosovo', 'XK', 'XKX', NULL
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'XK');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'e5fbd0f6-2a28-5624-a159-304964f499dd', 'country', p.id, 'en', 'Kosovo'
FROM geography.countries p
WHERE p.iso2 = 'XK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '142a8aef-6f85-508a-8e39-211b2c57f3d5', 'country', p.id, 'es', 'Kosovo'
FROM geography.countries p
WHERE p.iso2 = 'XK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '6471d1ce-3d74-58a3-9d4a-f2aaccb7fa3b', 'country', p.id, 'pt-BR', 'Kosovo'
FROM geography.countries p
WHERE p.iso2 = 'XK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'bc1d042b-58d2-56ad-b7a5-80a229ed2e6f', 'country', p.id, 'pt-PT', 'Kosovo'
FROM geography.countries p
WHERE p.iso2 = 'XK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '841898db-ade4-5c04-803f-e3915ef1c68a', cont.id, 'Kuwait', 'KW', 'KWT', '965'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'KW');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '67f380ab-6632-5596-b50a-c96b750816e3', 'country', p.id, 'en', 'Kuwait'
FROM geography.countries p
WHERE p.iso2 = 'KW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '2d3c5448-d98d-5429-b09b-5dc9225773b8', 'country', p.id, 'es', 'Kuwait'
FROM geography.countries p
WHERE p.iso2 = 'KW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'ad1f2c8b-1b22-59af-9060-62f02c5e5818', 'country', p.id, 'pt-BR', 'Kuwait'
FROM geography.countries p
WHERE p.iso2 = 'KW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '5d37d9b1-6636-5986-8be2-ce535d822a68', 'country', p.id, 'pt-PT', 'Koweit'
FROM geography.countries p
WHERE p.iso2 = 'KW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '91192094-bf0c-584a-adbf-724be1af553b', 'country', p.id, 'Koweit', NULL
FROM geography.countries p
WHERE p.iso2 = 'KW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Koweit')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '2f08be2d-fa34-5bc9-87b1-3337ec8487e3', cont.id, 'Cayman Islands', 'KY', 'CYM', '+1-345'
FROM geography.continents cont
WHERE cont.code = 'NA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'KY');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '28642572-f25c-5a58-9ed0-699048821ac4', 'country', p.id, 'en', 'Cayman Islands'
FROM geography.countries p
WHERE p.iso2 = 'KY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '8ceff114-7437-59d7-a7cd-746a9111a02a', 'country', p.id, 'es', 'Islas Caimán'
FROM geography.countries p
WHERE p.iso2 = 'KY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'e91306f2-540a-5699-95b0-c28579f7eff4', 'country', p.id, 'pt-BR', 'Ilhas Cayman'
FROM geography.countries p
WHERE p.iso2 = 'KY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'f291771d-5fbe-5056-8439-9578925821d3', 'country', p.id, 'pt-PT', 'Ilhas Caimão'
FROM geography.countries p
WHERE p.iso2 = 'KY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '11afc350-bbd4-5fe9-9718-7e4a7b9ce9ff', 'country', p.id, 'Ilhas Caimão', NULL
FROM geography.countries p
WHERE p.iso2 = 'KY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Ilhas Caimão')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '541e958d-47b1-5c12-ab5b-3ca2df17d2d2', 'country', p.id, 'Ilhas Cayman', NULL
FROM geography.countries p
WHERE p.iso2 = 'KY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Ilhas Cayman')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '736d922b-e494-56de-85c2-0e81e9f70026', 'country', p.id, 'Islas Caimán', NULL
FROM geography.countries p
WHERE p.iso2 = 'KY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Islas Caimán')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '4147a5b7-4484-58c2-a199-2b337710b133', cont.id, 'Kazakhstan', 'KZ', 'KAZ', '7'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'KZ');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '962540cd-835b-5bb4-ad3d-df99941fb0d5', 'country', p.id, 'en', 'Kazakhstan'
FROM geography.countries p
WHERE p.iso2 = 'KZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'febb4b0d-49a9-53bf-a977-33bb2912ffb8', 'country', p.id, 'es', 'Kazajistán'
FROM geography.countries p
WHERE p.iso2 = 'KZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '4fb75387-247e-5056-8182-3b29d2097ee8', 'country', p.id, 'pt-BR', 'Cazaquistão'
FROM geography.countries p
WHERE p.iso2 = 'KZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '697a99af-1ffc-5105-b520-6b97319a1b86', 'country', p.id, 'pt-PT', 'Cazaquistão'
FROM geography.countries p
WHERE p.iso2 = 'KZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '2613f9cd-1e2f-5398-a2d0-3338d55ca721', 'country', p.id, 'Cazaquistão', NULL
FROM geography.countries p
WHERE p.iso2 = 'KZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Cazaquistão')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'aafbf23f-1062-5417-9ccd-6cc4ff78739c', 'country', p.id, 'Kazajistán', NULL
FROM geography.countries p
WHERE p.iso2 = 'KZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Kazajistán')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '6332da19-f82e-5aa1-92f0-4a418d263689', cont.id, 'Laos', 'LA', 'LAO', '856'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'LA');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'bb6709ca-32b7-56ce-9918-7d7219e1ea30', 'country', p.id, 'en', 'Laos'
FROM geography.countries p
WHERE p.iso2 = 'LA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'a13ffdee-f915-531c-8660-f6207beaff6a', 'country', p.id, 'es', 'Laos'
FROM geography.countries p
WHERE p.iso2 = 'LA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '6e81acf1-af5b-534e-90a5-6305a5d4f122', 'country', p.id, 'pt-BR', 'Laos'
FROM geography.countries p
WHERE p.iso2 = 'LA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '7dfbda24-9dc1-5912-9556-630ce1c6bbcf', 'country', p.id, 'pt-PT', 'Laos'
FROM geography.countries p
WHERE p.iso2 = 'LA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'b24125b8-8a91-5833-9764-6ae4002949ef', cont.id, 'Lebanon', 'LB', 'LBN', '961'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'LB');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'c600f336-1d6b-5b44-933c-a35b52036ef5', 'country', p.id, 'en', 'Lebanon'
FROM geography.countries p
WHERE p.iso2 = 'LB'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '0049b32b-606d-591e-b8d0-4d3f6e600bb7', 'country', p.id, 'es', 'Líbano'
FROM geography.countries p
WHERE p.iso2 = 'LB'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'b22282aa-fbe8-504b-a880-4f6d8a7727a8', 'country', p.id, 'pt-BR', 'Líbano'
FROM geography.countries p
WHERE p.iso2 = 'LB'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '26795ea6-db5c-533c-b09a-a7ff840e9822', 'country', p.id, 'pt-PT', 'Líbano'
FROM geography.countries p
WHERE p.iso2 = 'LB'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'c6ab7896-9ec1-54d9-8293-2bf5d9fb305e', 'country', p.id, 'Líbano', NULL
FROM geography.countries p
WHERE p.iso2 = 'LB'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Líbano')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '87edcd4f-bea4-5080-8b93-eaa9482fc378', cont.id, 'Saint Lucia', 'LC', 'LCA', '+1-758'
FROM geography.continents cont
WHERE cont.code = 'NA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'LC');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'd67de2b6-b8f7-59e4-a699-f2bd146f3b9d', 'country', p.id, 'en', 'St. Lucia'
FROM geography.countries p
WHERE p.iso2 = 'LC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '373ca639-4846-5095-98cd-74e905b8e36c', 'country', p.id, 'es', 'Santa Lucía'
FROM geography.countries p
WHERE p.iso2 = 'LC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '102b01d4-24be-5288-9355-6c98dfe0b880', 'country', p.id, 'pt-BR', 'Santa Lúcia'
FROM geography.countries p
WHERE p.iso2 = 'LC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '4b527b12-fe65-5f0f-ac3c-73cecf17b6cb', 'country', p.id, 'pt-PT', 'Santa Lúcia'
FROM geography.countries p
WHERE p.iso2 = 'LC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '22585038-cd38-5ebf-91d8-cc6568ea192a', 'country', p.id, 'Santa Lucía', NULL
FROM geography.countries p
WHERE p.iso2 = 'LC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Santa Lucía')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '57e059ec-9203-55ae-b0e6-6e21d0ad8550', 'country', p.id, 'Santa Lúcia', NULL
FROM geography.countries p
WHERE p.iso2 = 'LC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Santa Lúcia')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '0d1f513e-cb8d-5b56-89bd-ffdf3c384669', 'country', p.id, 'St. Lucia', NULL
FROM geography.countries p
WHERE p.iso2 = 'LC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('St. Lucia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '923766ce-86ab-5de7-8a6e-8214452d080e', cont.id, 'Liechtenstein', 'LI', 'LIE', '423'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'LI');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'ff4e0ab3-d186-5669-991a-9683becea0c2', 'country', p.id, 'en', 'Liechtenstein'
FROM geography.countries p
WHERE p.iso2 = 'LI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'd905ae01-8bdd-5d56-98d2-8f50cfd4e416', 'country', p.id, 'es', 'Liechtenstein'
FROM geography.countries p
WHERE p.iso2 = 'LI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'c147b7b8-c511-57b6-8d46-541040dd4829', 'country', p.id, 'pt-BR', 'Liechtenstein'
FROM geography.countries p
WHERE p.iso2 = 'LI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '1c2db8ea-4d85-5e99-b132-03749a90a411', 'country', p.id, 'pt-PT', 'Listenstaine'
FROM geography.countries p
WHERE p.iso2 = 'LI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'e805f727-a20f-5142-820c-71f5a651b86c', 'country', p.id, 'Listenstaine', NULL
FROM geography.countries p
WHERE p.iso2 = 'LI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Listenstaine')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '27e10280-dd6c-5b7f-9e5c-a02919f7ecde', cont.id, 'Sri Lanka', 'LK', 'LKA', '94'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'LK');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '031f23ff-da21-58fb-bf60-534d5d5d5f48', 'country', p.id, 'en', 'Sri Lanka'
FROM geography.countries p
WHERE p.iso2 = 'LK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'dc74bd58-a528-5ed6-a559-d8de2e7fb178', 'country', p.id, 'es', 'Sri Lanka'
FROM geography.countries p
WHERE p.iso2 = 'LK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '254cce09-0ea9-54c1-a0af-ae509d2412a0', 'country', p.id, 'pt-BR', 'Sri Lanka'
FROM geography.countries p
WHERE p.iso2 = 'LK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'f791e1f8-835c-58ff-8a7d-0096afd1f646', 'country', p.id, 'pt-PT', 'Sri Lanca'
FROM geography.countries p
WHERE p.iso2 = 'LK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'c04cecd5-0343-5d0f-a725-2b7f4a39466f', 'country', p.id, 'Sri Lanca', NULL
FROM geography.countries p
WHERE p.iso2 = 'LK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Sri Lanca')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '9058097e-7a1f-54c4-996e-898e215b2f90', cont.id, 'Liberia', 'LR', 'LBR', '231'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'LR');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '926d0b1f-0127-5912-a8d6-1c3b0217fce4', 'country', p.id, 'en', 'Liberia'
FROM geography.countries p
WHERE p.iso2 = 'LR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '0b7f7ff7-f0fc-500f-9f30-2d7febb08296', 'country', p.id, 'es', 'Liberia'
FROM geography.countries p
WHERE p.iso2 = 'LR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '389cb093-4454-575c-bdd3-5ad3ba6a103e', 'country', p.id, 'pt-BR', 'Libéria'
FROM geography.countries p
WHERE p.iso2 = 'LR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '56d6337c-4e68-5d80-b342-8e122e67326c', 'country', p.id, 'pt-PT', 'Libéria'
FROM geography.countries p
WHERE p.iso2 = 'LR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '3dcf0a28-372e-5633-9f82-539c85e9abf5', 'country', p.id, 'Libéria', NULL
FROM geography.countries p
WHERE p.iso2 = 'LR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Libéria')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'a38f6bcd-12c0-5a62-96cf-8264718b89a3', cont.id, 'Lesotho', 'LS', 'LSO', '266'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'LS');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '33e87dc7-1cd2-5493-8934-12c1c8ce2519', 'country', p.id, 'en', 'Lesotho'
FROM geography.countries p
WHERE p.iso2 = 'LS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '1f08435c-d025-5d41-8afa-46950191481b', 'country', p.id, 'es', 'Lesoto'
FROM geography.countries p
WHERE p.iso2 = 'LS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '83db85df-d366-509c-9442-4881429fa01d', 'country', p.id, 'pt-BR', 'Lesoto'
FROM geography.countries p
WHERE p.iso2 = 'LS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '84b48920-243a-5182-b3ce-d2d5204d670f', 'country', p.id, 'pt-PT', 'Lesoto'
FROM geography.countries p
WHERE p.iso2 = 'LS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '9cf9ca4b-78ae-5b40-930b-e86f288ce237', 'country', p.id, 'Lesoto', NULL
FROM geography.countries p
WHERE p.iso2 = 'LS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Lesoto')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'd3983d71-9b27-5a15-932c-5e411a1fba3d', cont.id, 'Lithuania', 'LT', 'LTU', '370'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'LT');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'd54d125a-9653-5ca9-8039-5b8d06839526', 'country', p.id, 'en', 'Lithuania'
FROM geography.countries p
WHERE p.iso2 = 'LT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'cf8af35f-6b49-5d03-99cf-425aa657bee6', 'country', p.id, 'es', 'Lituania'
FROM geography.countries p
WHERE p.iso2 = 'LT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'b29b692d-aef0-55c6-b775-5feb1352c856', 'country', p.id, 'pt-BR', 'Lituânia'
FROM geography.countries p
WHERE p.iso2 = 'LT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'eb732782-980b-5856-96b4-c5f31dcd02b0', 'country', p.id, 'pt-PT', 'Lituânia'
FROM geography.countries p
WHERE p.iso2 = 'LT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'eb05cedf-731d-5091-8f3d-461cfc058ab0', 'country', p.id, 'Lituania', NULL
FROM geography.countries p
WHERE p.iso2 = 'LT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Lituania')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'b3974245-4da2-546c-867a-202b25ac44cf', 'country', p.id, 'Lituânia', NULL
FROM geography.countries p
WHERE p.iso2 = 'LT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Lituânia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '8848ce16-f626-5abb-9684-0176e12f92c0', cont.id, 'Luxembourg', 'LU', 'LUX', '352'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'LU');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '8f3cbe5c-cbb1-5485-9c1c-ed0f27953863', 'country', p.id, 'en', 'Luxembourg'
FROM geography.countries p
WHERE p.iso2 = 'LU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '810af433-683f-500a-8195-d256862a5d22', 'country', p.id, 'es', 'Luxemburgo'
FROM geography.countries p
WHERE p.iso2 = 'LU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '535eae5f-fed1-5618-9599-bb79ade2efed', 'country', p.id, 'pt-BR', 'Luxemburgo'
FROM geography.countries p
WHERE p.iso2 = 'LU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'eac49a31-b04b-575b-8fd8-f657e194d009', 'country', p.id, 'pt-PT', 'Luxemburgo'
FROM geography.countries p
WHERE p.iso2 = 'LU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '506d249f-5d3f-5ef0-85c9-b92217ba69ad', 'country', p.id, 'Luxemburgo', NULL
FROM geography.countries p
WHERE p.iso2 = 'LU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Luxemburgo')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '2ecbc38c-4648-5e16-a0b2-5cc12f8a00f7', cont.id, 'Latvia', 'LV', 'LVA', '371'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'LV');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'b5ed4ba1-81d8-5306-b998-a0652fa28d12', 'country', p.id, 'en', 'Latvia'
FROM geography.countries p
WHERE p.iso2 = 'LV'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '0f60ec22-c6a4-5dd4-9c89-6906a25bbeed', 'country', p.id, 'es', 'Letonia'
FROM geography.countries p
WHERE p.iso2 = 'LV'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '51d0ce99-2fec-56fc-a339-326a1d08f840', 'country', p.id, 'pt-BR', 'Letônia'
FROM geography.countries p
WHERE p.iso2 = 'LV'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'cab088d1-c94f-56a6-af85-8ef572bd532f', 'country', p.id, 'pt-PT', 'Letónia'
FROM geography.countries p
WHERE p.iso2 = 'LV'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'c933c0c6-da35-5595-8d8b-21d1900a1dde', 'country', p.id, 'Letonia', NULL
FROM geography.countries p
WHERE p.iso2 = 'LV'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Letonia')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '49366c92-f472-59d0-8913-5ae43559c02f', 'country', p.id, 'Letónia', NULL
FROM geography.countries p
WHERE p.iso2 = 'LV'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Letónia')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '594c55fd-a2af-5c46-9c4d-508ba638597a', 'country', p.id, 'Letônia', NULL
FROM geography.countries p
WHERE p.iso2 = 'LV'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Letônia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'ef55a068-5d12-5b40-b66d-bc3cb602b8a4', cont.id, 'Libya', 'LY', 'LBY', '218'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'LY');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '9dd6ea03-772b-595e-8024-71603e6e8e2c', 'country', p.id, 'en', 'Libya'
FROM geography.countries p
WHERE p.iso2 = 'LY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '060eb1fc-5f53-5dc5-ae1f-8d467a81b433', 'country', p.id, 'es', 'Libia'
FROM geography.countries p
WHERE p.iso2 = 'LY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '89f1382e-2901-51bd-abff-d5ec33e2d577', 'country', p.id, 'pt-BR', 'Líbia'
FROM geography.countries p
WHERE p.iso2 = 'LY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '519e346d-ff64-5fb9-9c4a-48da829231e8', 'country', p.id, 'pt-PT', 'Líbia'
FROM geography.countries p
WHERE p.iso2 = 'LY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '43761db3-8890-5776-8b83-893af3f25e8e', 'country', p.id, 'Libia', NULL
FROM geography.countries p
WHERE p.iso2 = 'LY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Libia')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '691d57a6-0792-51e4-a55d-0c5794d2abb3', 'country', p.id, 'Líbia', NULL
FROM geography.countries p
WHERE p.iso2 = 'LY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Líbia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'b9e1408e-1929-5f9a-9b22-5d158ccdd9d0', cont.id, 'Morocco', 'MA', 'MAR', '212'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'MA');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'adfd61a7-9632-559d-8978-a10d9e3d98df', 'country', p.id, 'en', 'Morocco'
FROM geography.countries p
WHERE p.iso2 = 'MA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '1dd3fc5e-c079-5bab-ab79-c32d77b57ede', 'country', p.id, 'es', 'Marruecos'
FROM geography.countries p
WHERE p.iso2 = 'MA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '9a23afca-df26-5d17-8ccb-5929763ddad5', 'country', p.id, 'pt-BR', 'Marrocos'
FROM geography.countries p
WHERE p.iso2 = 'MA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'abae2e59-812a-5029-aa9d-6fc22be1ec96', 'country', p.id, 'pt-PT', 'Marrocos'
FROM geography.countries p
WHERE p.iso2 = 'MA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'f2b2f7d9-88a6-59da-a601-af862ec878f1', 'country', p.id, 'Marrocos', NULL
FROM geography.countries p
WHERE p.iso2 = 'MA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Marrocos')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '3034b5c8-88c5-57ef-a1b9-eeb3542efb5a', 'country', p.id, 'Marruecos', NULL
FROM geography.countries p
WHERE p.iso2 = 'MA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Marruecos')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '35a07f5b-3f86-5717-85b4-c7cc65328bf6', cont.id, 'Monaco', 'MC', 'MCO', '377'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'MC');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '6c31c6b9-2217-553f-9db8-817826ce38c0', 'country', p.id, 'en', 'Monaco'
FROM geography.countries p
WHERE p.iso2 = 'MC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'c7d8b44c-3ffa-52a8-9440-c40e98bbf6f2', 'country', p.id, 'es', 'Mónaco'
FROM geography.countries p
WHERE p.iso2 = 'MC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '4cbe5377-401f-5081-b2d0-195605813e0b', 'country', p.id, 'pt-BR', 'Mônaco'
FROM geography.countries p
WHERE p.iso2 = 'MC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'db7fd8d2-1b3c-59e7-9f01-58d765b78ba9', 'country', p.id, 'pt-PT', 'Mónaco'
FROM geography.countries p
WHERE p.iso2 = 'MC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'b905d9c6-3b42-5265-b88c-78d518889ec0', 'country', p.id, 'Mónaco', NULL
FROM geography.countries p
WHERE p.iso2 = 'MC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Mónaco')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '2bdd2c09-f735-5afa-9853-3f7ffb149d4d', 'country', p.id, 'Mônaco', NULL
FROM geography.countries p
WHERE p.iso2 = 'MC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Mônaco')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '0be4cb59-8fcd-5fa6-830d-2e71a13148ec', cont.id, 'Moldova', 'MD', 'MDA', '373'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'MD');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'f1109e2a-4c6a-561a-98c1-0be5ae4f2931', 'country', p.id, 'en', 'Moldova'
FROM geography.countries p
WHERE p.iso2 = 'MD'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'fe895592-2047-5ae9-825f-1d845ab0c3c9', 'country', p.id, 'es', 'Moldavia'
FROM geography.countries p
WHERE p.iso2 = 'MD'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '1ee3e95a-4a73-5b15-bf5b-cdd4147ff761', 'country', p.id, 'pt-BR', 'Moldova'
FROM geography.countries p
WHERE p.iso2 = 'MD'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '2e5cef39-81fc-5a56-b8be-8772ea1651d0', 'country', p.id, 'pt-PT', 'Moldávia'
FROM geography.countries p
WHERE p.iso2 = 'MD'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '33cceca3-b8d1-5f10-ae31-164beca0a65f', 'country', p.id, 'Moldavia', NULL
FROM geography.countries p
WHERE p.iso2 = 'MD'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Moldavia')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '6c10eb44-ef29-5657-9c39-746baebdc7ac', 'country', p.id, 'Moldávia', NULL
FROM geography.countries p
WHERE p.iso2 = 'MD'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Moldávia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '3c954f4c-caf8-58ed-a4ed-46b296e2e69f', cont.id, 'Montenegro', 'ME', 'MNE', '382'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'ME');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '5e4c5435-487e-5610-8e62-5b530a834c17', 'country', p.id, 'en', 'Montenegro'
FROM geography.countries p
WHERE p.iso2 = 'ME'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '1fac4149-700f-5b42-ae88-05bad6a58ed4', 'country', p.id, 'es', 'Montenegro'
FROM geography.countries p
WHERE p.iso2 = 'ME'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '0a427fa6-9c21-5778-aaf4-7ebc76c5c772', 'country', p.id, 'pt-BR', 'Montenegro'
FROM geography.countries p
WHERE p.iso2 = 'ME'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '9e3ee56a-7ff7-58ae-b758-a7c18ecd0920', 'country', p.id, 'pt-PT', 'Montenegro'
FROM geography.countries p
WHERE p.iso2 = 'ME'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'cf59f24a-7549-5259-ad8e-99a71147f846', cont.id, 'Saint Martin', 'MF', 'MAF', '590'
FROM geography.continents cont
WHERE cont.code = 'NA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'MF');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '70d12421-6c7b-5a5a-a8ce-e576f99dfe96', 'country', p.id, 'en', 'St. Martin'
FROM geography.countries p
WHERE p.iso2 = 'MF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'bf5f4ff4-3a5d-5024-9c68-dc5b182fedad', 'country', p.id, 'es', 'San Martín'
FROM geography.countries p
WHERE p.iso2 = 'MF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'f1eb0462-5fd5-5d58-b321-d7584cb89bb4', 'country', p.id, 'pt-BR', 'São Martinho'
FROM geography.countries p
WHERE p.iso2 = 'MF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'cdfea600-add6-5cee-8af0-03e74851c2cd', 'country', p.id, 'pt-PT', 'São Martinho'
FROM geography.countries p
WHERE p.iso2 = 'MF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '9019febd-fa89-577b-b964-ccd0280c83d6', 'country', p.id, 'San Martín', NULL
FROM geography.countries p
WHERE p.iso2 = 'MF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('San Martín')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '6987ebae-9e91-51e8-be6d-e990d1b85839', 'country', p.id, 'St. Martin', NULL
FROM geography.countries p
WHERE p.iso2 = 'MF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('St. Martin')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '871c93d5-4764-5bc8-8181-5ce15aff62b2', 'country', p.id, 'São Martinho', NULL
FROM geography.countries p
WHERE p.iso2 = 'MF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('São Martinho')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '03470714-8c70-5131-ab8e-d905779335f1', cont.id, 'Madagascar', 'MG', 'MDG', '261'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'MG');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '7b3a8d0a-462d-5166-93c6-6e20fefda9fb', 'country', p.id, 'en', 'Madagascar'
FROM geography.countries p
WHERE p.iso2 = 'MG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '96e86ad8-4209-5788-9a25-3f8527a64c1b', 'country', p.id, 'es', 'Madagascar'
FROM geography.countries p
WHERE p.iso2 = 'MG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '45fb2030-7d1f-5a8b-9baf-89d8f4325098', 'country', p.id, 'pt-BR', 'Madagascar'
FROM geography.countries p
WHERE p.iso2 = 'MG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '6b5c85bd-bb91-5000-9d6c-7dc1ec800327', 'country', p.id, 'pt-PT', 'Madagáscar'
FROM geography.countries p
WHERE p.iso2 = 'MG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'adddc160-5dc5-5ace-bb2c-f0fac8c4440f', 'country', p.id, 'Madagáscar', NULL
FROM geography.countries p
WHERE p.iso2 = 'MG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Madagáscar')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'b64d5422-9379-5a6d-b750-61f8243633fa', cont.id, 'Marshall Islands', 'MH', 'MHL', '692'
FROM geography.continents cont
WHERE cont.code = 'OC'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'MH');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'c7a1df25-6978-5350-9f23-0105b507bc75', 'country', p.id, 'en', 'Marshall Islands'
FROM geography.countries p
WHERE p.iso2 = 'MH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '43e317d1-a94d-5529-9a6d-ba1e89daf9eb', 'country', p.id, 'es', 'Islas Marshall'
FROM geography.countries p
WHERE p.iso2 = 'MH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '842b13eb-bfba-5d0a-a326-0e43a03b29fb', 'country', p.id, 'pt-BR', 'Ilhas Marshall'
FROM geography.countries p
WHERE p.iso2 = 'MH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '6e043bd2-0566-5c3f-a27d-c41ec94c1b78', 'country', p.id, 'pt-PT', 'Ilhas Marshall'
FROM geography.countries p
WHERE p.iso2 = 'MH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'f54bc1d9-c134-565f-a18f-9e6deceb11d8', 'country', p.id, 'Ilhas Marshall', NULL
FROM geography.countries p
WHERE p.iso2 = 'MH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Ilhas Marshall')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '625be7a9-6ce8-5900-97d4-cc39dfac925d', 'country', p.id, 'Islas Marshall', NULL
FROM geography.countries p
WHERE p.iso2 = 'MH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Islas Marshall')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'c5d2bdce-4ddc-5c54-b436-9aa3fd021261', cont.id, 'North Macedonia', 'MK', 'MKD', '389'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'MK');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '7684272a-a107-5835-b66f-f51b51ecc6b7', 'country', p.id, 'en', 'North Macedonia'
FROM geography.countries p
WHERE p.iso2 = 'MK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '9baae3ca-95f8-5d06-a7f6-59ba594b13a2', 'country', p.id, 'es', 'Macedonia del Norte'
FROM geography.countries p
WHERE p.iso2 = 'MK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'ed9804e1-f4bc-51c3-a153-adda604eb0d7', 'country', p.id, 'pt-BR', 'Macedônia do Norte'
FROM geography.countries p
WHERE p.iso2 = 'MK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'b9249758-a357-59c1-9e63-f1c1b6359e2a', 'country', p.id, 'pt-PT', 'Macedónia do Norte'
FROM geography.countries p
WHERE p.iso2 = 'MK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '05f6c7af-5738-53a3-8d7c-ca07abb204c5', 'country', p.id, 'Macedonia del Norte', NULL
FROM geography.countries p
WHERE p.iso2 = 'MK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Macedonia del Norte')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'fdb83b00-cccb-5f7f-8052-00f773c850a4', 'country', p.id, 'Macedónia do Norte', NULL
FROM geography.countries p
WHERE p.iso2 = 'MK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Macedónia do Norte')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '2b266913-1336-501a-8285-dca7e39ac476', 'country', p.id, 'Macedônia do Norte', NULL
FROM geography.countries p
WHERE p.iso2 = 'MK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Macedônia do Norte')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '192a0b08-4626-5a14-b612-aed87534b655', cont.id, 'Mali', 'ML', 'MLI', '223'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'ML');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '4921e203-1e89-5af6-95ca-ff5e58076557', 'country', p.id, 'en', 'Mali'
FROM geography.countries p
WHERE p.iso2 = 'ML'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'd6f3c891-7dcf-5793-ae7d-05d2725bb78c', 'country', p.id, 'es', 'Mali'
FROM geography.countries p
WHERE p.iso2 = 'ML'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'c40a2f59-8399-5487-80d7-87dd5f0d41c5', 'country', p.id, 'pt-BR', 'Mali'
FROM geography.countries p
WHERE p.iso2 = 'ML'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '3a9d357a-a2a7-52c8-91b3-c5ad188890ed', 'country', p.id, 'pt-PT', 'Mali'
FROM geography.countries p
WHERE p.iso2 = 'ML'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'a12b2cc4-7fd1-592a-a412-522ccb36c83c', cont.id, 'Myanmar', 'MM', 'MMR', '95'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'MM');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'f04ae31b-335b-574b-8159-e3b77d255690', 'country', p.id, 'en', 'Myanmar (Burma)'
FROM geography.countries p
WHERE p.iso2 = 'MM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '4f35b1fb-349d-5a31-9be0-f019b52d9671', 'country', p.id, 'es', 'Myanmar (Birmania)'
FROM geography.countries p
WHERE p.iso2 = 'MM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '62618fc8-80f6-5a54-8f2c-19176d334348', 'country', p.id, 'pt-BR', 'Mianmar (Birmânia)'
FROM geography.countries p
WHERE p.iso2 = 'MM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'b751cbaf-bba2-569e-aa76-1d36dd777e23', 'country', p.id, 'pt-PT', 'Mianmar (Birmânia)'
FROM geography.countries p
WHERE p.iso2 = 'MM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '87df8f39-628a-556e-b6dc-44efb2036377', 'country', p.id, 'Mianmar (Birmânia)', NULL
FROM geography.countries p
WHERE p.iso2 = 'MM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Mianmar (Birmânia)')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '98d17014-5b35-5586-ab87-7f8aba1eaf30', 'country', p.id, 'Myanmar (Birmania)', NULL
FROM geography.countries p
WHERE p.iso2 = 'MM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Myanmar (Birmania)')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '5eeaec86-2fda-56e3-8bd5-6963ba70719d', 'country', p.id, 'Myanmar (Burma)', NULL
FROM geography.countries p
WHERE p.iso2 = 'MM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Myanmar (Burma)')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'd68f20b5-6af9-53cb-b6cb-f556041b8be9', cont.id, 'Mongolia', 'MN', 'MNG', '976'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'MN');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '4def0ad7-ab71-5b89-96be-32965e1f6e33', 'country', p.id, 'en', 'Mongolia'
FROM geography.countries p
WHERE p.iso2 = 'MN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '7e03bfaa-cc7a-5ec3-85f1-966cc7b0e947', 'country', p.id, 'es', 'Mongolia'
FROM geography.countries p
WHERE p.iso2 = 'MN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '464f1de6-7922-57b0-b6c7-05a9ee20908c', 'country', p.id, 'pt-BR', 'Mongólia'
FROM geography.countries p
WHERE p.iso2 = 'MN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '158ece10-b366-584d-b042-fba400182e18', 'country', p.id, 'pt-PT', 'Mongólia'
FROM geography.countries p
WHERE p.iso2 = 'MN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'dcb03c44-73cb-5713-a2c0-7be1ca38f886', 'country', p.id, 'Mongólia', NULL
FROM geography.countries p
WHERE p.iso2 = 'MN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Mongólia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '02bec7a5-1fde-516c-b183-d5b9966ed5c1', cont.id, 'Macao', 'MO', 'MAC', '853'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'MO');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '27bd344e-cff6-507b-b097-f46a56ac0e02', 'country', p.id, 'en', 'Macao SAR China'
FROM geography.countries p
WHERE p.iso2 = 'MO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '041f8b8a-6553-59b4-8ff0-8b49cad05976', 'country', p.id, 'es', 'RAE de Macao (China)'
FROM geography.countries p
WHERE p.iso2 = 'MO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '7c89148c-277f-55af-b3bb-54a405473dcc', 'country', p.id, 'pt-BR', 'Macau, RAE da China'
FROM geography.countries p
WHERE p.iso2 = 'MO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '3f333cc7-a3e4-50a7-9670-129879a57a39', 'country', p.id, 'pt-PT', 'Macau, RAE da China'
FROM geography.countries p
WHERE p.iso2 = 'MO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '3c6e4a34-b898-554d-ad7c-9b4d19ef7a0c', 'country', p.id, 'Macao SAR China', NULL
FROM geography.countries p
WHERE p.iso2 = 'MO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Macao SAR China')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'd29df646-0651-56ec-a874-dc86487f9073', 'country', p.id, 'Macau, RAE da China', NULL
FROM geography.countries p
WHERE p.iso2 = 'MO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Macau, RAE da China')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '7c247812-c3c5-5649-9bec-f4be5fa92206', 'country', p.id, 'RAE de Macao (China)', NULL
FROM geography.countries p
WHERE p.iso2 = 'MO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('RAE de Macao (China)')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '33440dfc-1ca5-50d5-bab0-84dd854e874d', cont.id, 'Northern Mariana Islands', 'MP', 'MNP', '+1-670'
FROM geography.continents cont
WHERE cont.code = 'OC'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'MP');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '432fdc2d-88fe-50a5-91ed-4f05d8d0efe5', 'country', p.id, 'en', 'Northern Mariana Islands'
FROM geography.countries p
WHERE p.iso2 = 'MP'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'bd92a761-c8bf-5f5c-a680-9da69e35dec7', 'country', p.id, 'es', 'Islas Marianas del Norte'
FROM geography.countries p
WHERE p.iso2 = 'MP'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '1164416c-fcff-5fe5-94b5-e0c14dfffbe9', 'country', p.id, 'pt-BR', 'Ilhas Marianas do Norte'
FROM geography.countries p
WHERE p.iso2 = 'MP'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'd3e72abd-554d-561b-a7bf-fc04f2f03fbd', 'country', p.id, 'pt-PT', 'Ilhas Marianas do Norte'
FROM geography.countries p
WHERE p.iso2 = 'MP'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '49e2b7ca-3f20-504d-90c0-c7d69cb30706', 'country', p.id, 'Ilhas Marianas do Norte', NULL
FROM geography.countries p
WHERE p.iso2 = 'MP'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Ilhas Marianas do Norte')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'ddf96244-0180-5401-951f-718649593263', 'country', p.id, 'Islas Marianas del Norte', NULL
FROM geography.countries p
WHERE p.iso2 = 'MP'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Islas Marianas del Norte')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '16003fbb-6a95-546e-87a2-6e9da8d8d268', cont.id, 'Martinique', 'MQ', 'MTQ', '596'
FROM geography.continents cont
WHERE cont.code = 'NA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'MQ');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'd106b253-cd40-5982-a117-e3ddf65cfad3', 'country', p.id, 'en', 'Martinique'
FROM geography.countries p
WHERE p.iso2 = 'MQ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'd184a923-27d5-55c2-8b2b-dae60fa708e5', 'country', p.id, 'es', 'Martinica'
FROM geography.countries p
WHERE p.iso2 = 'MQ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'ccdb283d-6c90-5569-bd4f-c48cd485c761', 'country', p.id, 'pt-BR', 'Martinica'
FROM geography.countries p
WHERE p.iso2 = 'MQ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '0496cbfb-d9ba-5124-9032-01432681cfe1', 'country', p.id, 'pt-PT', 'Martinica'
FROM geography.countries p
WHERE p.iso2 = 'MQ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '4fb6e0e3-b0e6-576d-910c-bbf2ede42337', 'country', p.id, 'Martinica', NULL
FROM geography.countries p
WHERE p.iso2 = 'MQ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Martinica')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '77180e71-770d-5b2b-9db7-ef79829b027b', cont.id, 'Mauritania', 'MR', 'MRT', '222'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'MR');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '95906f86-8505-5f59-8d65-f398713fbe57', 'country', p.id, 'en', 'Mauritania'
FROM geography.countries p
WHERE p.iso2 = 'MR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '451d3557-4ad5-5ff2-84c0-e7efd5e66246', 'country', p.id, 'es', 'Mauritania'
FROM geography.countries p
WHERE p.iso2 = 'MR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '5474fe4c-fee3-57e8-b3ad-45482ecb7e24', 'country', p.id, 'pt-BR', 'Mauritânia'
FROM geography.countries p
WHERE p.iso2 = 'MR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'f982b01e-9871-55d0-b90f-5c8d05568f29', 'country', p.id, 'pt-PT', 'Mauritânia'
FROM geography.countries p
WHERE p.iso2 = 'MR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '32b284b1-e65e-50ad-a789-86d1c7b1099c', 'country', p.id, 'Mauritânia', NULL
FROM geography.countries p
WHERE p.iso2 = 'MR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Mauritânia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'f5e416a0-9367-5d12-9f0d-821c7a61ec5d', cont.id, 'Montserrat', 'MS', 'MSR', '+1-664'
FROM geography.continents cont
WHERE cont.code = 'NA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'MS');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '4eb87a09-8441-5780-a1b4-0794d1908195', 'country', p.id, 'en', 'Montserrat'
FROM geography.countries p
WHERE p.iso2 = 'MS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '2e1bb2bc-d48d-5e74-a1bd-4fa75f960a6e', 'country', p.id, 'es', 'Montserrat'
FROM geography.countries p
WHERE p.iso2 = 'MS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'e8c2014d-dcb9-5d26-93eb-7e990b3fcb34', 'country', p.id, 'pt-BR', 'Montserrat'
FROM geography.countries p
WHERE p.iso2 = 'MS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'bb9d17f1-c38e-5101-975a-d603a621a1c5', 'country', p.id, 'pt-PT', 'Monserrate'
FROM geography.countries p
WHERE p.iso2 = 'MS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '253387d9-2ed3-5e11-bc74-1d5053f39d1e', 'country', p.id, 'Monserrate', NULL
FROM geography.countries p
WHERE p.iso2 = 'MS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Monserrate')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'f1ad309e-e5d5-523a-bf68-c1ec412aca0d', cont.id, 'Malta', 'MT', 'MLT', '356'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'MT');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '66bd09a2-5135-5f8e-8de4-7879f14458bc', 'country', p.id, 'en', 'Malta'
FROM geography.countries p
WHERE p.iso2 = 'MT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '1dcfca9e-a8ad-5066-82be-290677a22c96', 'country', p.id, 'es', 'Malta'
FROM geography.countries p
WHERE p.iso2 = 'MT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'bcffb189-b893-55fe-bb44-4deddda42568', 'country', p.id, 'pt-BR', 'Malta'
FROM geography.countries p
WHERE p.iso2 = 'MT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'bd31e519-a45f-55ec-9d49-16afe72a3535', 'country', p.id, 'pt-PT', 'Malta'
FROM geography.countries p
WHERE p.iso2 = 'MT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '34b55ab8-e667-50c9-8a9a-20fa73a7fcdb', cont.id, 'Mauritius', 'MU', 'MUS', '230'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'MU');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'fc5d0f8a-e5ee-5a6b-86b5-37edda76eb13', 'country', p.id, 'en', 'Mauritius'
FROM geography.countries p
WHERE p.iso2 = 'MU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '08843b45-47e2-5d62-b05b-ad163845182d', 'country', p.id, 'es', 'Mauricio'
FROM geography.countries p
WHERE p.iso2 = 'MU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '1154c3c0-2e63-59d3-8866-dea47fe82bc7', 'country', p.id, 'pt-BR', 'Maurício'
FROM geography.countries p
WHERE p.iso2 = 'MU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '7cbae9d5-9ffc-5e6f-b628-f156d68b4f37', 'country', p.id, 'pt-PT', 'Maurícia'
FROM geography.countries p
WHERE p.iso2 = 'MU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '3eac1b94-2962-5d2c-acf5-3c15cdb775b6', 'country', p.id, 'Mauricio', NULL
FROM geography.countries p
WHERE p.iso2 = 'MU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Mauricio')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '5eefe7a4-05cb-5ac7-9f4a-0b19b6b78e3e', 'country', p.id, 'Maurícia', NULL
FROM geography.countries p
WHERE p.iso2 = 'MU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Maurícia')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '259b0ebb-8edf-5bbb-bc28-b6a7ed9a2542', 'country', p.id, 'Maurício', NULL
FROM geography.countries p
WHERE p.iso2 = 'MU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Maurício')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '2333a9ed-8246-5db4-af23-ae84e5ce451b', cont.id, 'Maldives', 'MV', 'MDV', '960'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'MV');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '55211efa-4fe4-53d9-8bc6-a4cf69ef879d', 'country', p.id, 'en', 'Maldives'
FROM geography.countries p
WHERE p.iso2 = 'MV'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '23642a10-fed6-58c7-9c0a-ea4f725ecc50', 'country', p.id, 'es', 'Maldivas'
FROM geography.countries p
WHERE p.iso2 = 'MV'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '434624e7-9b3b-575c-987f-53d3f457dbdd', 'country', p.id, 'pt-BR', 'Maldivas'
FROM geography.countries p
WHERE p.iso2 = 'MV'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'a3858be9-d7ab-5f18-9cdc-711cf601dcbd', 'country', p.id, 'pt-PT', 'Maldivas'
FROM geography.countries p
WHERE p.iso2 = 'MV'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'b6ab0c7c-9bb3-5a10-a40d-1fff00a8756a', 'country', p.id, 'Maldivas', NULL
FROM geography.countries p
WHERE p.iso2 = 'MV'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Maldivas')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'f81d1550-ea04-5e7e-9a8e-6c4aa0b0fd53', cont.id, 'Malawi', 'MW', 'MWI', '265'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'MW');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'bc7cc099-4d79-52a6-abb6-9b494e21f793', 'country', p.id, 'en', 'Malawi'
FROM geography.countries p
WHERE p.iso2 = 'MW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '8c654a6c-2888-5979-bf7d-73864f081f2a', 'country', p.id, 'es', 'Malaui'
FROM geography.countries p
WHERE p.iso2 = 'MW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'a42f67eb-6e5a-5819-852d-1449279439d7', 'country', p.id, 'pt-BR', 'Malaui'
FROM geography.countries p
WHERE p.iso2 = 'MW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '5fb803c3-76c2-5a28-af4c-5660556ef5b6', 'country', p.id, 'pt-PT', 'Maláui'
FROM geography.countries p
WHERE p.iso2 = 'MW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '4d46be4b-4421-5343-b858-4d2a3348e94f', 'country', p.id, 'Malaui', NULL
FROM geography.countries p
WHERE p.iso2 = 'MW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Malaui')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '5ede7c02-49b7-554f-b6a5-f8a50c3cf2cb', 'country', p.id, 'Maláui', NULL
FROM geography.countries p
WHERE p.iso2 = 'MW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Maláui')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'f7cac1d0-e086-589c-aa3f-5e59861d7ba3', cont.id, 'Mexico', 'MX', 'MEX', '52'
FROM geography.continents cont
WHERE cont.code = 'NA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'MX');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '6dc53b2b-af6a-5275-b6f0-fe528f37680e', 'country', p.id, 'en', 'Mexico'
FROM geography.countries p
WHERE p.iso2 = 'MX'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '26bac3a4-5aa1-570a-ac7a-f84ede1cff06', 'country', p.id, 'es', 'México'
FROM geography.countries p
WHERE p.iso2 = 'MX'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '304df1d7-8ede-502e-bcdb-b81ca69c56f4', 'country', p.id, 'pt-BR', 'México'
FROM geography.countries p
WHERE p.iso2 = 'MX'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '668ebda9-830d-5e0e-9eda-df60515e5025', 'country', p.id, 'pt-PT', 'México'
FROM geography.countries p
WHERE p.iso2 = 'MX'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'dc32560b-60b2-59bb-8fb7-1b34901a26af', 'country', p.id, 'México', NULL
FROM geography.countries p
WHERE p.iso2 = 'MX'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('México')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'e8a3da4c-44e6-5498-8e70-121f36e8ea3c', cont.id, 'Malaysia', 'MY', 'MYS', '60'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'MY');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'ab27980c-f3b3-536e-9ce0-64b0486d57a6', 'country', p.id, 'en', 'Malaysia'
FROM geography.countries p
WHERE p.iso2 = 'MY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '9099ebdf-03c3-5277-a69b-3c6cb441a9b6', 'country', p.id, 'es', 'Malasia'
FROM geography.countries p
WHERE p.iso2 = 'MY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'a3ae74b4-fed0-58e3-8095-ec02039f954a', 'country', p.id, 'pt-BR', 'Malásia'
FROM geography.countries p
WHERE p.iso2 = 'MY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '70751f63-eca5-52b6-8020-c8dc80170d8a', 'country', p.id, 'pt-PT', 'Malásia'
FROM geography.countries p
WHERE p.iso2 = 'MY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '0758f518-d706-5fc9-b9e1-fa56d43e0e35', 'country', p.id, 'Malasia', NULL
FROM geography.countries p
WHERE p.iso2 = 'MY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Malasia')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '8a4caff2-d405-5ec6-a8b9-1f01d70e1dd1', 'country', p.id, 'Malásia', NULL
FROM geography.countries p
WHERE p.iso2 = 'MY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Malásia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'c8162a52-01a5-5d8a-b8b4-335140cf9363', cont.id, 'Mozambique', 'MZ', 'MOZ', '258'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'MZ');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '577175e3-2517-5674-963c-f54bdf4a2386', 'country', p.id, 'en', 'Mozambique'
FROM geography.countries p
WHERE p.iso2 = 'MZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '36d9f4da-87d2-5b8a-9b11-779baf88507e', 'country', p.id, 'es', 'Mozambique'
FROM geography.countries p
WHERE p.iso2 = 'MZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'b19a0671-dbf8-5eaa-8b2e-3c53225e60c0', 'country', p.id, 'pt-BR', 'Moçambique'
FROM geography.countries p
WHERE p.iso2 = 'MZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '4db7e62e-0fad-51af-b664-91619fbf66dc', 'country', p.id, 'pt-PT', 'Moçambique'
FROM geography.countries p
WHERE p.iso2 = 'MZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'f80ee457-2eef-5f46-beef-9e47d9391290', 'country', p.id, 'Moçambique', NULL
FROM geography.countries p
WHERE p.iso2 = 'MZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Moçambique')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'a864d1df-a10b-5a8f-a957-36e8d416c6e7', cont.id, 'Namibia', 'NA', 'NAM', '264'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'NA');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '93d72fd2-bdc1-5b29-ab58-71486ee335bb', 'country', p.id, 'en', 'Namibia'
FROM geography.countries p
WHERE p.iso2 = 'NA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'fdfc6d38-2be4-57e7-8fb2-8821fd1a41dd', 'country', p.id, 'es', 'Namibia'
FROM geography.countries p
WHERE p.iso2 = 'NA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '471f045a-721f-52d9-b226-3d376dcb5049', 'country', p.id, 'pt-BR', 'Namíbia'
FROM geography.countries p
WHERE p.iso2 = 'NA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'e3439c2b-e934-5179-9151-b219c565387f', 'country', p.id, 'pt-PT', 'Namíbia'
FROM geography.countries p
WHERE p.iso2 = 'NA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '29b18199-1a56-5804-a90c-c0536a67baad', 'country', p.id, 'Namíbia', NULL
FROM geography.countries p
WHERE p.iso2 = 'NA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Namíbia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'eca11dec-e760-51b4-bbc5-8f07eed0e748', cont.id, 'New Caledonia', 'NC', 'NCL', '687'
FROM geography.continents cont
WHERE cont.code = 'OC'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'NC');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '5f378145-df36-5ba8-b6be-2c0a6ce63d7e', 'country', p.id, 'en', 'New Caledonia'
FROM geography.countries p
WHERE p.iso2 = 'NC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '6604e645-2f74-58a2-9559-8a2ec351e8c1', 'country', p.id, 'es', 'Nueva Caledonia'
FROM geography.countries p
WHERE p.iso2 = 'NC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '35d885a6-d0f6-5a73-8342-3c411c9c3808', 'country', p.id, 'pt-BR', 'Nova Caledônia'
FROM geography.countries p
WHERE p.iso2 = 'NC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'cc128388-277f-5d45-9fbe-cc3bdd1d5079', 'country', p.id, 'pt-PT', 'Nova Caledónia'
FROM geography.countries p
WHERE p.iso2 = 'NC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '3c32944b-da8b-585d-aaad-5f8cc9d2c907', 'country', p.id, 'Nova Caledónia', NULL
FROM geography.countries p
WHERE p.iso2 = 'NC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Nova Caledónia')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'fe223f52-a745-54c6-8d83-830fcc48a935', 'country', p.id, 'Nova Caledônia', NULL
FROM geography.countries p
WHERE p.iso2 = 'NC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Nova Caledônia')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '26e1788a-1ad7-5c6c-b9a5-a24b3b020b9a', 'country', p.id, 'Nueva Caledonia', NULL
FROM geography.countries p
WHERE p.iso2 = 'NC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Nueva Caledonia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '4efc3667-7e89-54b0-b75f-5a775746c19f', cont.id, 'Niger', 'NE', 'NER', '227'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'NE');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '175798e9-9b9d-53e0-81ea-25831f5699d8', 'country', p.id, 'en', 'Niger'
FROM geography.countries p
WHERE p.iso2 = 'NE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'fce92353-46f0-5cfc-9e19-f8d9c39b091b', 'country', p.id, 'es', 'Níger'
FROM geography.countries p
WHERE p.iso2 = 'NE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '83848e22-98ab-5a27-9514-b7da680d5e16', 'country', p.id, 'pt-BR', 'Níger'
FROM geography.countries p
WHERE p.iso2 = 'NE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'a937d693-c71e-55fd-a839-b232eb6f0935', 'country', p.id, 'pt-PT', 'Níger'
FROM geography.countries p
WHERE p.iso2 = 'NE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '6b0f0889-4336-5deb-a0f8-8fe12177e5f6', 'country', p.id, 'Níger', NULL
FROM geography.countries p
WHERE p.iso2 = 'NE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Níger')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'af966ec0-0aad-5b31-833d-3d9d2be3a6ac', cont.id, 'Norfolk Island', 'NF', 'NFK', '672'
FROM geography.continents cont
WHERE cont.code = 'OC'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'NF');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '3c50b5a7-2e85-5ca4-a2fc-f4e068bf8698', 'country', p.id, 'en', 'Norfolk Island'
FROM geography.countries p
WHERE p.iso2 = 'NF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'dd95450b-19df-5ff8-b8b1-b685213c838b', 'country', p.id, 'es', 'Isla Norfolk'
FROM geography.countries p
WHERE p.iso2 = 'NF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '733e6961-7560-573a-a825-1a55b37c3aa9', 'country', p.id, 'pt-BR', 'Ilha Norfolk'
FROM geography.countries p
WHERE p.iso2 = 'NF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '52f1f6a8-e824-5c21-8608-69b5f10466cf', 'country', p.id, 'pt-PT', 'Ilha Norfolk'
FROM geography.countries p
WHERE p.iso2 = 'NF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'afc284b0-5e9e-58fc-bd58-422f8625e970', 'country', p.id, 'Ilha Norfolk', NULL
FROM geography.countries p
WHERE p.iso2 = 'NF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Ilha Norfolk')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'd124e68b-8ffc-5906-b1c5-0afb114c1d1e', 'country', p.id, 'Isla Norfolk', NULL
FROM geography.countries p
WHERE p.iso2 = 'NF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Isla Norfolk')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '5e0e9d9d-8ec6-51bc-b405-ddcd12509472', cont.id, 'Nigeria', 'NG', 'NGA', '234'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'NG');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '42c0df7b-8a54-53e9-b4b2-1d28501e3c9d', 'country', p.id, 'en', 'Nigeria'
FROM geography.countries p
WHERE p.iso2 = 'NG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '78c4b8fd-1269-5b18-99ff-e2b673411dc9', 'country', p.id, 'es', 'Nigeria'
FROM geography.countries p
WHERE p.iso2 = 'NG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'e9141508-7d12-51df-ba2f-6089329352f2', 'country', p.id, 'pt-BR', 'Nigéria'
FROM geography.countries p
WHERE p.iso2 = 'NG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '1b00d92f-ebb8-56b4-9396-e935f1894570', 'country', p.id, 'pt-PT', 'Nigéria'
FROM geography.countries p
WHERE p.iso2 = 'NG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '850ecaae-8b6a-55ce-b4cb-fe549f86719f', 'country', p.id, 'Nigéria', NULL
FROM geography.countries p
WHERE p.iso2 = 'NG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Nigéria')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'a5eaae31-bad6-5273-9715-459e3251a6fc', cont.id, 'Nicaragua', 'NI', 'NIC', '505'
FROM geography.continents cont
WHERE cont.code = 'NA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'NI');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'e4bd62e0-0f18-5e10-a318-2807ec102c9f', 'country', p.id, 'en', 'Nicaragua'
FROM geography.countries p
WHERE p.iso2 = 'NI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'b639cb22-e328-5037-8bad-389cc9069bc8', 'country', p.id, 'es', 'Nicaragua'
FROM geography.countries p
WHERE p.iso2 = 'NI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '8ae5f121-98a7-5d91-97ef-3e8735899db2', 'country', p.id, 'pt-BR', 'Nicarágua'
FROM geography.countries p
WHERE p.iso2 = 'NI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '9204066d-ad53-5f06-86b3-364c3b1b9a65', 'country', p.id, 'pt-PT', 'Nicarágua'
FROM geography.countries p
WHERE p.iso2 = 'NI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'f31b7a85-eaf0-54d4-bbbe-6442a556f2b6', 'country', p.id, 'Nicarágua', NULL
FROM geography.countries p
WHERE p.iso2 = 'NI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Nicarágua')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'c3dc0a65-23be-5221-9b4a-c8efa24f8c56', cont.id, 'The Netherlands', 'NL', 'NLD', '31'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'NL');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'd04bad1c-7277-5a77-b121-88ec888839ee', 'country', p.id, 'en', 'Netherlands'
FROM geography.countries p
WHERE p.iso2 = 'NL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '81fb4dfc-33f0-5372-833a-a5c2c9172b14', 'country', p.id, 'es', 'Países Bajos'
FROM geography.countries p
WHERE p.iso2 = 'NL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '9c20acef-8628-5f0d-bdc7-a604e2f41244', 'country', p.id, 'pt-BR', 'Países Baixos'
FROM geography.countries p
WHERE p.iso2 = 'NL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'c64bd7c4-b271-51ae-bd50-50c228a2dda2', 'country', p.id, 'pt-PT', 'Países Baixos'
FROM geography.countries p
WHERE p.iso2 = 'NL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'a538ec76-e62b-5654-9faf-89518817a8d5', 'country', p.id, 'Netherlands', NULL
FROM geography.countries p
WHERE p.iso2 = 'NL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Netherlands')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '5e8ffece-3aa4-561c-b2cb-dbd27b0a6add', 'country', p.id, 'Países Baixos', NULL
FROM geography.countries p
WHERE p.iso2 = 'NL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Países Baixos')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '9e09f7c7-4f27-5560-aeb1-5e14d8adfa99', 'country', p.id, 'Países Bajos', NULL
FROM geography.countries p
WHERE p.iso2 = 'NL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Países Bajos')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'cd9f08bf-0f95-5d16-b089-8d9deba1c872', cont.id, 'Norway', 'NO', 'NOR', '47'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'NO');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '92a20e52-5016-5688-9f15-dfb3d1a015fe', 'country', p.id, 'en', 'Norway'
FROM geography.countries p
WHERE p.iso2 = 'NO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'd2b97212-31b1-5ea4-a3b5-1b07b7436cf4', 'country', p.id, 'es', 'Noruega'
FROM geography.countries p
WHERE p.iso2 = 'NO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'e32d4149-1152-5a18-b6c5-0b60ae6b930d', 'country', p.id, 'pt-BR', 'Noruega'
FROM geography.countries p
WHERE p.iso2 = 'NO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '3773dde3-5ec9-5e5a-b207-62f15a75e426', 'country', p.id, 'pt-PT', 'Noruega'
FROM geography.countries p
WHERE p.iso2 = 'NO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '8a1d9692-81bf-5318-9279-9d65ba666ef1', 'country', p.id, 'Noruega', NULL
FROM geography.countries p
WHERE p.iso2 = 'NO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Noruega')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '9df9636a-818c-5aeb-95ed-4ff5ec7793f7', cont.id, 'Nepal', 'NP', 'NPL', '977'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'NP');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'c1dc3069-44c5-54d4-b4d8-2901edeec137', 'country', p.id, 'en', 'Nepal'
FROM geography.countries p
WHERE p.iso2 = 'NP'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '65aff115-2fcb-59cc-8d97-620f269ae983', 'country', p.id, 'es', 'Nepal'
FROM geography.countries p
WHERE p.iso2 = 'NP'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '31f71410-463c-5158-8bc9-2013c02bc7c5', 'country', p.id, 'pt-BR', 'Nepal'
FROM geography.countries p
WHERE p.iso2 = 'NP'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '8fa3b180-2293-51c0-97e1-04b5e9105693', 'country', p.id, 'pt-PT', 'Nepal'
FROM geography.countries p
WHERE p.iso2 = 'NP'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'aaa6a8a7-d164-53d5-994d-bbc38c7775c1', cont.id, 'Nauru', 'NR', 'NRU', '674'
FROM geography.continents cont
WHERE cont.code = 'OC'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'NR');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'b2094455-fb32-5cc3-a0af-3ddabea61e97', 'country', p.id, 'en', 'Nauru'
FROM geography.countries p
WHERE p.iso2 = 'NR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '306d3f8c-c2b8-5ca1-a61a-995c16f0627d', 'country', p.id, 'es', 'Nauru'
FROM geography.countries p
WHERE p.iso2 = 'NR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'a58f43f1-1995-57a6-a85b-fc9173aebbd7', 'country', p.id, 'pt-BR', 'Nauru'
FROM geography.countries p
WHERE p.iso2 = 'NR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'beef6bac-c812-5129-9ccb-61b66816501f', 'country', p.id, 'pt-PT', 'Nauru'
FROM geography.countries p
WHERE p.iso2 = 'NR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '0c5cd678-c615-59f5-a387-605888433c8b', cont.id, 'Niue', 'NU', 'NIU', '683'
FROM geography.continents cont
WHERE cont.code = 'OC'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'NU');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'd131830e-6e08-59cb-9a29-c5ca52eb113f', 'country', p.id, 'en', 'Niue'
FROM geography.countries p
WHERE p.iso2 = 'NU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'e2a6e7b2-2c76-5055-905e-09a8c6bbaffe', 'country', p.id, 'es', 'Niue'
FROM geography.countries p
WHERE p.iso2 = 'NU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '85c28f12-ab70-5cdd-9424-de7fb84282f0', 'country', p.id, 'pt-BR', 'Niue'
FROM geography.countries p
WHERE p.iso2 = 'NU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '83357608-172c-5f30-b350-379592492392', 'country', p.id, 'pt-PT', 'Niuê'
FROM geography.countries p
WHERE p.iso2 = 'NU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '90bf5984-677c-537f-91b7-791f458e6844', 'country', p.id, 'Niuê', NULL
FROM geography.countries p
WHERE p.iso2 = 'NU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Niuê')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '90873803-cd66-50ff-b189-8d27f6e8138c', cont.id, 'New Zealand', 'NZ', 'NZL', '64'
FROM geography.continents cont
WHERE cont.code = 'OC'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'NZ');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'b736b4be-b984-580a-b868-60266d206018', 'country', p.id, 'en', 'New Zealand'
FROM geography.countries p
WHERE p.iso2 = 'NZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '7222b38b-35a2-591f-94c5-fb35a9f62d99', 'country', p.id, 'es', 'Nueva Zelanda'
FROM geography.countries p
WHERE p.iso2 = 'NZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'ef3fe4c3-5485-5e62-bfe6-801893001895', 'country', p.id, 'pt-BR', 'Nova Zelândia'
FROM geography.countries p
WHERE p.iso2 = 'NZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '76f2a8a3-5a91-5607-bb14-8358d189f2b0', 'country', p.id, 'pt-PT', 'Nova Zelândia'
FROM geography.countries p
WHERE p.iso2 = 'NZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '13c91367-d2d4-5e68-b773-349c3e350411', 'country', p.id, 'Nova Zelândia', NULL
FROM geography.countries p
WHERE p.iso2 = 'NZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Nova Zelândia')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '3e1b030f-79fc-5078-bf0a-a927d6ce1e34', 'country', p.id, 'Nueva Zelanda', NULL
FROM geography.countries p
WHERE p.iso2 = 'NZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Nueva Zelanda')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'a1743674-fcb1-5f3d-bea4-a4d2b219ff3b', cont.id, 'Oman', 'OM', 'OMN', '968'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'OM');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '86a76f9f-c778-59fb-8cc6-203564d36dae', 'country', p.id, 'en', 'Oman'
FROM geography.countries p
WHERE p.iso2 = 'OM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'a79b142a-950f-53c1-a190-5f1717d1f198', 'country', p.id, 'es', 'Omán'
FROM geography.countries p
WHERE p.iso2 = 'OM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '6cfbc7b7-3c13-5630-b41d-a7a380ae3788', 'country', p.id, 'pt-BR', 'Omã'
FROM geography.countries p
WHERE p.iso2 = 'OM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'b689e55b-2f89-5522-939c-b24b334e9f57', 'country', p.id, 'pt-PT', 'Omã'
FROM geography.countries p
WHERE p.iso2 = 'OM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '03f5e48f-7b0f-5353-a624-893311453b85', 'country', p.id, 'Omán', NULL
FROM geography.countries p
WHERE p.iso2 = 'OM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Omán')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '2f8db915-1e19-5c86-8b7d-3d1e02f85c3b', 'country', p.id, 'Omã', NULL
FROM geography.countries p
WHERE p.iso2 = 'OM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Omã')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '37e91212-ac28-5ead-aa49-90ffdf7e25f2', cont.id, 'Panama', 'PA', 'PAN', '507'
FROM geography.continents cont
WHERE cont.code = 'NA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'PA');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '3902dd19-6580-5516-8b08-6d056476b3c1', 'country', p.id, 'en', 'Panama'
FROM geography.countries p
WHERE p.iso2 = 'PA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'c668d0a1-8b29-5954-89fe-17a2db181cc5', 'country', p.id, 'es', 'Panamá'
FROM geography.countries p
WHERE p.iso2 = 'PA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '83239ddd-d8c1-5297-8b11-5120ed818f83', 'country', p.id, 'pt-BR', 'Panamá'
FROM geography.countries p
WHERE p.iso2 = 'PA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '94b01a89-fa62-596f-bb40-e84962b19bea', 'country', p.id, 'pt-PT', 'Panamá'
FROM geography.countries p
WHERE p.iso2 = 'PA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '9942509a-dc1b-5849-a190-ecb991824067', 'country', p.id, 'Panamá', NULL
FROM geography.countries p
WHERE p.iso2 = 'PA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Panamá')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '4149f129-ba6b-5490-b9b3-0235c6479b1f', cont.id, 'Peru', 'PE', 'PER', '51'
FROM geography.continents cont
WHERE cont.code = 'SA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'PE');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'f109f03b-f356-5fc1-8f5d-627f0dab27e7', 'country', p.id, 'en', 'Peru'
FROM geography.countries p
WHERE p.iso2 = 'PE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '2272dbc4-b094-5185-a607-ba01ab43c14d', 'country', p.id, 'es', 'Perú'
FROM geography.countries p
WHERE p.iso2 = 'PE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '08f519d4-bbbf-5bb3-a26a-a562fc588c5e', 'country', p.id, 'pt-BR', 'Peru'
FROM geography.countries p
WHERE p.iso2 = 'PE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '759f90b0-a2db-50e2-8211-abcfc816b0f6', 'country', p.id, 'pt-PT', 'Peru'
FROM geography.countries p
WHERE p.iso2 = 'PE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '1b6e3a64-9443-59e7-aebe-67384dcd2831', 'country', p.id, 'Perú', NULL
FROM geography.countries p
WHERE p.iso2 = 'PE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Perú')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '7649975e-9fce-5102-afc3-dd370f52d1bb', cont.id, 'French Polynesia', 'PF', 'PYF', '689'
FROM geography.continents cont
WHERE cont.code = 'OC'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'PF');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'd3f97cd6-d7eb-5de4-8169-285930a022d1', 'country', p.id, 'en', 'French Polynesia'
FROM geography.countries p
WHERE p.iso2 = 'PF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '2072512d-a8cb-5653-b6b8-d002b9cea357', 'country', p.id, 'es', 'Polinesia Francesa'
FROM geography.countries p
WHERE p.iso2 = 'PF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '17beb0e7-5e65-5b98-a6f0-ab8c13b0ed5f', 'country', p.id, 'pt-BR', 'Polinésia Francesa'
FROM geography.countries p
WHERE p.iso2 = 'PF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'bd386e6b-b9c6-5e3f-98b9-cc98fe929249', 'country', p.id, 'pt-PT', 'Polinésia Francesa'
FROM geography.countries p
WHERE p.iso2 = 'PF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '95295cf6-e6c8-532f-81ec-93cf548d5c66', 'country', p.id, 'Polinesia Francesa', NULL
FROM geography.countries p
WHERE p.iso2 = 'PF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Polinesia Francesa')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'd4be552e-edd7-5ea9-9a3c-48f5001ff9c4', 'country', p.id, 'Polinésia Francesa', NULL
FROM geography.countries p
WHERE p.iso2 = 'PF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Polinésia Francesa')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '61380dba-d370-50e0-b73c-a4547ef41ac3', cont.id, 'Papua New Guinea', 'PG', 'PNG', '675'
FROM geography.continents cont
WHERE cont.code = 'OC'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'PG');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '1b0cc53b-e7aa-5afc-81ab-01a982cf2ca4', 'country', p.id, 'en', 'Papua New Guinea'
FROM geography.countries p
WHERE p.iso2 = 'PG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'a1a06532-51b4-5b33-90fd-0422edbc7c3b', 'country', p.id, 'es', 'Papúa Nueva Guinea'
FROM geography.countries p
WHERE p.iso2 = 'PG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'baf06594-f71b-5133-844d-b8ea99f37011', 'country', p.id, 'pt-BR', 'Papua-Nova Guiné'
FROM geography.countries p
WHERE p.iso2 = 'PG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '358c48a1-8f0a-55e4-86ae-57492226b9e4', 'country', p.id, 'pt-PT', 'Papua-Nova Guiné'
FROM geography.countries p
WHERE p.iso2 = 'PG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '2b3f9107-c894-5c2f-91c9-9ea3c2ef969d', 'country', p.id, 'Papua-Nova Guiné', NULL
FROM geography.countries p
WHERE p.iso2 = 'PG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Papua-Nova Guiné')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '0dffba52-807a-58b7-8c78-d2d3aa835194', 'country', p.id, 'Papúa Nueva Guinea', NULL
FROM geography.countries p
WHERE p.iso2 = 'PG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Papúa Nueva Guinea')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '6336dc99-4de1-50a6-9131-ef75b643b4ac', cont.id, 'Philippines', 'PH', 'PHL', '63'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'PH');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'b94b672f-f214-5734-9d8a-c41a3ed7091b', 'country', p.id, 'en', 'Philippines'
FROM geography.countries p
WHERE p.iso2 = 'PH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '196ac950-7e91-5b91-a64a-378e1f9531e6', 'country', p.id, 'es', 'Filipinas'
FROM geography.countries p
WHERE p.iso2 = 'PH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '399c87c5-d173-5021-a60b-b79ff26d6522', 'country', p.id, 'pt-BR', 'Filipinas'
FROM geography.countries p
WHERE p.iso2 = 'PH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'ba2fd95f-d226-553d-b3dc-3dd8161863cd', 'country', p.id, 'pt-PT', 'Filipinas'
FROM geography.countries p
WHERE p.iso2 = 'PH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '4a5f9810-d0eb-5c38-8e29-24007ba1071f', 'country', p.id, 'Filipinas', NULL
FROM geography.countries p
WHERE p.iso2 = 'PH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Filipinas')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '745a92d0-4672-548c-b893-1ac79c694d90', cont.id, 'Pakistan', 'PK', 'PAK', '92'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'PK');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'b1e00c77-2ed8-5260-997f-a6e59c449639', 'country', p.id, 'en', 'Pakistan'
FROM geography.countries p
WHERE p.iso2 = 'PK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '27f795f0-7c75-5b89-85c8-41f49f516b0c', 'country', p.id, 'es', 'Pakistán'
FROM geography.countries p
WHERE p.iso2 = 'PK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'a64aab35-669b-5a2e-9fb2-e685c8aa2155', 'country', p.id, 'pt-BR', 'Paquistão'
FROM geography.countries p
WHERE p.iso2 = 'PK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'f18cf157-57ab-55a9-acbc-3f29a8bd41d7', 'country', p.id, 'pt-PT', 'Paquistão'
FROM geography.countries p
WHERE p.iso2 = 'PK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '698f25a2-b76b-5e57-9f4a-a6545f7a0a1e', 'country', p.id, 'Pakistán', NULL
FROM geography.countries p
WHERE p.iso2 = 'PK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Pakistán')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '5728be98-f2b6-5958-b5e8-598581a23418', 'country', p.id, 'Paquistão', NULL
FROM geography.countries p
WHERE p.iso2 = 'PK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Paquistão')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'c88fe28e-049f-51a4-ab06-809d0434b011', cont.id, 'Poland', 'PL', 'POL', '48'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'PL');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '03746d39-4dba-5730-a6cc-94b07e98b759', 'country', p.id, 'en', 'Poland'
FROM geography.countries p
WHERE p.iso2 = 'PL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'a9cd601b-63a6-5382-a1da-f98d287f8f12', 'country', p.id, 'es', 'Polonia'
FROM geography.countries p
WHERE p.iso2 = 'PL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'be8ee91f-0123-5313-8c48-fe481f37082f', 'country', p.id, 'pt-BR', 'Polônia'
FROM geography.countries p
WHERE p.iso2 = 'PL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '613b4a7d-0686-5ed5-974d-ac15b5151387', 'country', p.id, 'pt-PT', 'Polónia'
FROM geography.countries p
WHERE p.iso2 = 'PL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '5c2a3c3c-701f-5d70-acd4-27fb6de7a451', 'country', p.id, 'Polonia', NULL
FROM geography.countries p
WHERE p.iso2 = 'PL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Polonia')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'fcf12b7b-f059-53eb-bb8b-f61d7ea14fa6', 'country', p.id, 'Polónia', NULL
FROM geography.countries p
WHERE p.iso2 = 'PL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Polónia')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '9bb6aeb9-3d81-5f25-92c9-26eb5a6357e7', 'country', p.id, 'Polônia', NULL
FROM geography.countries p
WHERE p.iso2 = 'PL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Polônia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '2058ef3f-920f-56f8-ad6c-684f0408a675', cont.id, 'Saint Pierre and Miquelon', 'PM', 'SPM', '508'
FROM geography.continents cont
WHERE cont.code = 'NA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'PM');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'e5976366-d42b-5057-bc43-96c267ac275c', 'country', p.id, 'en', 'St. Pierre & Miquelon'
FROM geography.countries p
WHERE p.iso2 = 'PM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '57c2d022-bf84-5442-8fa8-601481adf49e', 'country', p.id, 'es', 'San Pedro y Miquelón'
FROM geography.countries p
WHERE p.iso2 = 'PM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'e045af7f-5f1a-58c0-bfa2-bbc9159f8b25', 'country', p.id, 'pt-BR', 'São Pedro e Miquelão'
FROM geography.countries p
WHERE p.iso2 = 'PM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '86e5747d-06f0-5691-8c9d-5dee7288ad3f', 'country', p.id, 'pt-PT', 'São Pedro e Miquelão'
FROM geography.countries p
WHERE p.iso2 = 'PM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'f99d07cb-abb9-5c07-80e4-2af47a11c8c5', 'country', p.id, 'San Pedro y Miquelón', NULL
FROM geography.countries p
WHERE p.iso2 = 'PM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('San Pedro y Miquelón')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'ee7f8a94-66d3-50f0-9a48-d8a3ca923e70', 'country', p.id, 'St. Pierre & Miquelon', NULL
FROM geography.countries p
WHERE p.iso2 = 'PM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('St. Pierre & Miquelon')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'a3036caf-fa6c-51ae-8dd0-84662a95e08a', 'country', p.id, 'São Pedro e Miquelão', NULL
FROM geography.countries p
WHERE p.iso2 = 'PM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('São Pedro e Miquelão')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'f789adbf-3dc4-51ef-ac13-92eebda074f3', cont.id, 'Pitcairn', 'PN', 'PCN', '870'
FROM geography.continents cont
WHERE cont.code = 'OC'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'PN');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '5cc9d984-cf9e-5571-9c04-27c9f9145cb3', 'country', p.id, 'en', 'Pitcairn Islands'
FROM geography.countries p
WHERE p.iso2 = 'PN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'cf2978e3-8c1a-552e-897a-9dfe7682fd84', 'country', p.id, 'es', 'Islas Pitcairn'
FROM geography.countries p
WHERE p.iso2 = 'PN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '09bc5199-c4b9-5e57-8e80-0ba8fa5e17bf', 'country', p.id, 'pt-BR', 'Ilhas Pitcairn'
FROM geography.countries p
WHERE p.iso2 = 'PN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '2344a3d0-7e77-5f5a-a204-56025135ec17', 'country', p.id, 'pt-PT', 'Ilhas Pitcairn'
FROM geography.countries p
WHERE p.iso2 = 'PN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '48b76c0d-14d1-5892-a810-49f1ba252444', 'country', p.id, 'Ilhas Pitcairn', NULL
FROM geography.countries p
WHERE p.iso2 = 'PN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Ilhas Pitcairn')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'd8d4eeff-d790-501a-8803-df8b111eadbb', 'country', p.id, 'Islas Pitcairn', NULL
FROM geography.countries p
WHERE p.iso2 = 'PN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Islas Pitcairn')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '7881718f-11b3-59e0-a476-fd8d283f4bf6', 'country', p.id, 'Pitcairn Islands', NULL
FROM geography.countries p
WHERE p.iso2 = 'PN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Pitcairn Islands')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '25526250-df01-5483-ba2a-25840ce55ac5', cont.id, 'Puerto Rico', 'PR', 'PRI', '+1-787 and'
FROM geography.continents cont
WHERE cont.code = 'NA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'PR');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'ac12980b-92f1-53cf-afc0-4ab8e65298af', 'country', p.id, 'en', 'Puerto Rico'
FROM geography.countries p
WHERE p.iso2 = 'PR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '415298be-a40c-50aa-8a1c-0b891f3949be', 'country', p.id, 'es', 'Puerto Rico'
FROM geography.countries p
WHERE p.iso2 = 'PR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '6925e48a-c10a-5115-b8c4-898e4305fbd7', 'country', p.id, 'pt-BR', 'Porto Rico'
FROM geography.countries p
WHERE p.iso2 = 'PR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '63844d71-abe0-57d2-9ef9-f901aa49b804', 'country', p.id, 'pt-PT', 'Porto Rico'
FROM geography.countries p
WHERE p.iso2 = 'PR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'aec3c8dc-e197-5a40-86ef-84563986f409', 'country', p.id, 'Porto Rico', NULL
FROM geography.countries p
WHERE p.iso2 = 'PR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Porto Rico')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '7d0876a4-1400-5418-8a25-31e35e4f69a9', cont.id, 'Palestinian Territory', 'PS', 'PSE', '970'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'PS');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'e3e07f24-47ee-53e7-bd84-bd22be64de77', 'country', p.id, 'en', 'Palestinian Territories'
FROM geography.countries p
WHERE p.iso2 = 'PS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'c230af6b-20c9-5900-9195-bc8a1493ded2', 'country', p.id, 'es', 'Territorios Palestinos'
FROM geography.countries p
WHERE p.iso2 = 'PS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '1fac5d1f-873c-595c-a8ab-e2ef5b88ffbf', 'country', p.id, 'pt-BR', 'Territórios palestinos'
FROM geography.countries p
WHERE p.iso2 = 'PS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'b864d767-1a41-5dfa-9e7b-ad29fc6d9416', 'country', p.id, 'pt-PT', 'Territórios palestinianos'
FROM geography.countries p
WHERE p.iso2 = 'PS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '04cd4b8d-2947-5c89-9ab9-a8878e87176f', 'country', p.id, 'Palestinian Territories', NULL
FROM geography.countries p
WHERE p.iso2 = 'PS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Palestinian Territories')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '6904cd9e-9a36-550d-8d3c-cbbb6073e97d', 'country', p.id, 'Territorios Palestinos', NULL
FROM geography.countries p
WHERE p.iso2 = 'PS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Territorios Palestinos')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'eac0fe88-a2fe-5ce4-a8eb-bd3afae6c4d3', 'country', p.id, 'Territórios palestinianos', NULL
FROM geography.countries p
WHERE p.iso2 = 'PS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Territórios palestinianos')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'c1e287a3-c7ab-5760-8cbe-ac8aefd86b17', 'country', p.id, 'Territórios palestinos', NULL
FROM geography.countries p
WHERE p.iso2 = 'PS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Territórios palestinos')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'c9628d10-933c-5c7a-ad8e-bca042c05786', cont.id, 'Portugal', 'PT', 'PRT', '351'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'PT');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '371add8e-b72e-509c-9df7-52bc761345cd', 'country', p.id, 'en', 'Portugal'
FROM geography.countries p
WHERE p.iso2 = 'PT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'cf19f430-40aa-5309-8d0e-68845dc48f9d', 'country', p.id, 'es', 'Portugal'
FROM geography.countries p
WHERE p.iso2 = 'PT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '58a55b2c-2b0e-5ca5-810f-b8604cd40cd9', 'country', p.id, 'pt-BR', 'Portugal'
FROM geography.countries p
WHERE p.iso2 = 'PT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '1fbe9c1d-8611-5635-94ca-c1826e31d01e', 'country', p.id, 'pt-PT', 'Portugal'
FROM geography.countries p
WHERE p.iso2 = 'PT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'cfbcb117-774e-565e-b3d3-31d8b13f1227', cont.id, 'Palau', 'PW', 'PLW', '680'
FROM geography.continents cont
WHERE cont.code = 'OC'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'PW');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '68843ecf-3d9d-5f5d-8dc8-ce87c2e29f86', 'country', p.id, 'en', 'Palau'
FROM geography.countries p
WHERE p.iso2 = 'PW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '230d3a8a-c32b-5e71-8602-5234ec1e5699', 'country', p.id, 'es', 'Palaos'
FROM geography.countries p
WHERE p.iso2 = 'PW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'f37ba9b5-471b-5a83-ae91-ffa2580a1879', 'country', p.id, 'pt-BR', 'Palau'
FROM geography.countries p
WHERE p.iso2 = 'PW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '69f94c8e-0b41-5082-b91b-29cd9b4be34d', 'country', p.id, 'pt-PT', 'Palau'
FROM geography.countries p
WHERE p.iso2 = 'PW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'd6df58d4-2cb3-54e2-9616-3208d643dadb', 'country', p.id, 'Palaos', NULL
FROM geography.countries p
WHERE p.iso2 = 'PW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Palaos')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'ccab87bb-9cca-5442-a2d1-2b91755ef9b1', cont.id, 'Paraguay', 'PY', 'PRY', '595'
FROM geography.continents cont
WHERE cont.code = 'SA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'PY');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '51792323-3036-53b4-9fd5-275b113ee55e', 'country', p.id, 'en', 'Paraguay'
FROM geography.countries p
WHERE p.iso2 = 'PY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '562ce047-b514-54fd-8abb-e94211162a23', 'country', p.id, 'es', 'Paraguay'
FROM geography.countries p
WHERE p.iso2 = 'PY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'b9074528-f501-5406-b510-b9403a563b22', 'country', p.id, 'pt-BR', 'Paraguai'
FROM geography.countries p
WHERE p.iso2 = 'PY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '4e578c06-bfa8-5f81-bb25-0338ef05e7f4', 'country', p.id, 'pt-PT', 'Paraguai'
FROM geography.countries p
WHERE p.iso2 = 'PY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '71af2da0-d9d9-550c-b3ef-90d45678d5d6', 'country', p.id, 'Paraguai', NULL
FROM geography.countries p
WHERE p.iso2 = 'PY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Paraguai')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'fd0c3f4b-1459-519b-9485-b70d593ce333', cont.id, 'Qatar', 'QA', 'QAT', '974'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'QA');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'b83c5f2a-3011-580a-8d27-5b585d92317c', 'country', p.id, 'en', 'Qatar'
FROM geography.countries p
WHERE p.iso2 = 'QA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '6750f318-c61c-5822-8424-0cfd5a3d459e', 'country', p.id, 'es', 'Catar'
FROM geography.countries p
WHERE p.iso2 = 'QA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '48cae160-ea34-51e3-b234-7bd6e780186b', 'country', p.id, 'pt-BR', 'Catar'
FROM geography.countries p
WHERE p.iso2 = 'QA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'a5e3e55c-b804-5870-85b6-9f6a2a60d111', 'country', p.id, 'pt-PT', 'Catar'
FROM geography.countries p
WHERE p.iso2 = 'QA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '4051cdaf-6549-5482-91a7-bab83a70aa8c', 'country', p.id, 'Catar', NULL
FROM geography.countries p
WHERE p.iso2 = 'QA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Catar')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '131b86b4-d6ff-55b0-b6c9-ce63a10d598d', cont.id, 'Reunion', 'RE', 'REU', '262'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'RE');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'e0a6b683-bf5d-5488-92ee-0539bf98bb79', 'country', p.id, 'en', 'Réunion'
FROM geography.countries p
WHERE p.iso2 = 'RE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '7f371007-000f-572f-a102-af5107e2222b', 'country', p.id, 'es', 'Reunión'
FROM geography.countries p
WHERE p.iso2 = 'RE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '5f76e13e-79b3-53d5-8beb-0e628dd07fcc', 'country', p.id, 'pt-BR', 'Reunião'
FROM geography.countries p
WHERE p.iso2 = 'RE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'b44f51e4-54fb-5a44-b2b2-08cbd190a06c', 'country', p.id, 'pt-PT', 'Reunião'
FROM geography.countries p
WHERE p.iso2 = 'RE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '25d1c60d-0fac-521f-bb17-9f4dd2c7941e', 'country', p.id, 'Reunião', NULL
FROM geography.countries p
WHERE p.iso2 = 'RE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Reunião')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'a2ef6a4b-0407-5b57-9bd8-9a43c7b21c49', 'country', p.id, 'Reunión', NULL
FROM geography.countries p
WHERE p.iso2 = 'RE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Reunión')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'aa835fd5-c3ed-5efd-9a86-d1e9dc62427b', 'country', p.id, 'Réunion', NULL
FROM geography.countries p
WHERE p.iso2 = 'RE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Réunion')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'a9a3f710-cd7a-5d54-b8e5-ecdfac942b0f', cont.id, 'Romania', 'RO', 'ROU', '40'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'RO');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'ab3be1ab-ddcf-591f-a558-07ae33225b6a', 'country', p.id, 'en', 'Romania'
FROM geography.countries p
WHERE p.iso2 = 'RO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'cb6e9175-5c60-545d-9203-2d56d60986cc', 'country', p.id, 'es', 'Rumanía'
FROM geography.countries p
WHERE p.iso2 = 'RO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'd05e36d8-365f-5701-baa6-e989ca18c7f7', 'country', p.id, 'pt-BR', 'Romênia'
FROM geography.countries p
WHERE p.iso2 = 'RO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '7ff0fad4-fa19-59a7-b82f-801b3e1ee307', 'country', p.id, 'pt-PT', 'Roménia'
FROM geography.countries p
WHERE p.iso2 = 'RO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'a6537587-a4bd-5709-bf50-c13d0da856f8', 'country', p.id, 'Roménia', NULL
FROM geography.countries p
WHERE p.iso2 = 'RO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Roménia')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '13dcefaa-407a-5941-932c-ca66676f0559', 'country', p.id, 'Romênia', NULL
FROM geography.countries p
WHERE p.iso2 = 'RO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Romênia')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '3f6f4fe3-388a-563b-9205-141b62f6b61d', 'country', p.id, 'Rumanía', NULL
FROM geography.countries p
WHERE p.iso2 = 'RO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Rumanía')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '15c1e9bf-fd57-50b3-9541-bb2463282326', cont.id, 'Serbia', 'RS', 'SRB', '381'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'RS');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '99312674-6b55-54c2-8961-dff6b40e0b63', 'country', p.id, 'en', 'Serbia'
FROM geography.countries p
WHERE p.iso2 = 'RS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '7491980c-7a5d-5e93-95b2-58306ceab5ea', 'country', p.id, 'es', 'Serbia'
FROM geography.countries p
WHERE p.iso2 = 'RS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '44d10ab0-a5a0-5f70-9f6d-21e5b34a3757', 'country', p.id, 'pt-BR', 'Sérvia'
FROM geography.countries p
WHERE p.iso2 = 'RS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '587f90ee-8da7-5238-abea-dd38b9c04984', 'country', p.id, 'pt-PT', 'Sérvia'
FROM geography.countries p
WHERE p.iso2 = 'RS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '1d0a4894-383d-56e4-9d6b-2a2cf6d68806', 'country', p.id, 'Sérvia', NULL
FROM geography.countries p
WHERE p.iso2 = 'RS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Sérvia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '859647df-2914-5849-9a2a-4b2525afceaa', cont.id, 'Russia', 'RU', 'RUS', '7'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'RU');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '39a5bfd2-2366-5883-85df-24408f1e0863', 'country', p.id, 'en', 'Russia'
FROM geography.countries p
WHERE p.iso2 = 'RU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '5245ba5e-9194-5eab-8a17-3edc64ee422f', 'country', p.id, 'es', 'Rusia'
FROM geography.countries p
WHERE p.iso2 = 'RU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '224f087f-876d-5ccb-9a16-d4dd20da737c', 'country', p.id, 'pt-BR', 'Rússia'
FROM geography.countries p
WHERE p.iso2 = 'RU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'c00fd031-80a1-5398-84cb-187f1064b2b0', 'country', p.id, 'pt-PT', 'Rússia'
FROM geography.countries p
WHERE p.iso2 = 'RU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '8f90b077-e9d6-5717-b4f0-07f3388e2f84', 'country', p.id, 'Rusia', NULL
FROM geography.countries p
WHERE p.iso2 = 'RU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Rusia')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '9d01e0ac-f7c7-5c68-8e40-e3f5bb342965', 'country', p.id, 'Rússia', NULL
FROM geography.countries p
WHERE p.iso2 = 'RU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Rússia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '9da3ad50-c052-5289-8d32-389f3d896282', cont.id, 'Rwanda', 'RW', 'RWA', '250'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'RW');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'a91e4bab-8052-55d9-bde0-2264228b21a9', 'country', p.id, 'en', 'Rwanda'
FROM geography.countries p
WHERE p.iso2 = 'RW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '1fdf45cc-00da-5bdb-87f5-6797176b9ce7', 'country', p.id, 'es', 'Ruanda'
FROM geography.countries p
WHERE p.iso2 = 'RW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '988c47d0-fdf5-572a-a1ff-f7b90a26daf5', 'country', p.id, 'pt-BR', 'Ruanda'
FROM geography.countries p
WHERE p.iso2 = 'RW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '72a19608-2ac9-55bd-92bb-599ff1be5130', 'country', p.id, 'pt-PT', 'Ruanda'
FROM geography.countries p
WHERE p.iso2 = 'RW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '2ddc2259-074f-532d-8f12-f12977f5c2bf', 'country', p.id, 'Ruanda', NULL
FROM geography.countries p
WHERE p.iso2 = 'RW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Ruanda')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '5f312db8-57f1-5d92-8df6-e9377bfc97e6', cont.id, 'Saudi Arabia', 'SA', 'SAU', '966'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'SA');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '3b237f2e-7e4f-57f8-a2df-f71e4a2cc5b5', 'country', p.id, 'en', 'Saudi Arabia'
FROM geography.countries p
WHERE p.iso2 = 'SA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '5158ba89-3255-5c6a-ba3c-51057cf3e356', 'country', p.id, 'es', 'Arabia Saudí'
FROM geography.countries p
WHERE p.iso2 = 'SA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'f0963e6b-0be1-5591-90eb-ebeabde93b20', 'country', p.id, 'pt-BR', 'Arábia Saudita'
FROM geography.countries p
WHERE p.iso2 = 'SA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '430433b7-ae08-5352-a925-78560447bfdd', 'country', p.id, 'pt-PT', 'Arábia Saudita'
FROM geography.countries p
WHERE p.iso2 = 'SA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '0f74eed8-8fe4-59a2-ad71-f13962d004cb', 'country', p.id, 'Arabia Saudí', NULL
FROM geography.countries p
WHERE p.iso2 = 'SA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Arabia Saudí')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'ea9c3975-fe4f-5d6f-bab6-e93f43bc2072', 'country', p.id, 'Arábia Saudita', NULL
FROM geography.countries p
WHERE p.iso2 = 'SA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Arábia Saudita')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'eb3be670-eab7-508b-a3ca-93f0a9d30d16', cont.id, 'Solomon Islands', 'SB', 'SLB', '677'
FROM geography.continents cont
WHERE cont.code = 'OC'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'SB');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '52dc8d59-dc7d-5b47-a37b-87e7dbb734ec', 'country', p.id, 'en', 'Solomon Islands'
FROM geography.countries p
WHERE p.iso2 = 'SB'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'a93b035c-78f7-53fe-8773-ae553c88fe93', 'country', p.id, 'es', 'Islas Salomón'
FROM geography.countries p
WHERE p.iso2 = 'SB'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'e3600ffb-b433-5019-8c81-adcc7419f336', 'country', p.id, 'pt-BR', 'Ilhas Salomão'
FROM geography.countries p
WHERE p.iso2 = 'SB'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '0af08772-b843-55d5-8788-9645c3a6f59a', 'country', p.id, 'pt-PT', 'Ilhas Salomão'
FROM geography.countries p
WHERE p.iso2 = 'SB'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '16e4280b-4754-5de3-b573-f1ebb469fd7c', 'country', p.id, 'Ilhas Salomão', NULL
FROM geography.countries p
WHERE p.iso2 = 'SB'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Ilhas Salomão')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '3182541a-b4de-525f-bd4e-2553599a08f0', 'country', p.id, 'Islas Salomón', NULL
FROM geography.countries p
WHERE p.iso2 = 'SB'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Islas Salomón')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'ddf17d54-e842-5b64-b983-621f6d5caef8', cont.id, 'Seychelles', 'SC', 'SYC', '248'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'SC');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '46847ee8-9043-5dd3-96ec-9c01700bb256', 'country', p.id, 'en', 'Seychelles'
FROM geography.countries p
WHERE p.iso2 = 'SC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '3f668644-18d2-5291-8a80-3622c3951763', 'country', p.id, 'es', 'Seychelles'
FROM geography.countries p
WHERE p.iso2 = 'SC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '5a0de2fc-2937-5cf3-b2f3-12ecef485596', 'country', p.id, 'pt-BR', 'Seicheles'
FROM geography.countries p
WHERE p.iso2 = 'SC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '8b1672da-1469-5c06-b94d-4cfcb37ea103', 'country', p.id, 'pt-PT', 'Seicheles'
FROM geography.countries p
WHERE p.iso2 = 'SC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '7046cfe3-fa20-5829-9594-1d3172d30fec', 'country', p.id, 'Seicheles', NULL
FROM geography.countries p
WHERE p.iso2 = 'SC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Seicheles')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'ea679037-da63-5abb-b786-cf42779f562b', cont.id, 'Sudan', 'SD', 'SDN', '249'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'SD');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'ad318e71-979c-53c5-bf6d-fa56919dbd78', 'country', p.id, 'en', 'Sudan'
FROM geography.countries p
WHERE p.iso2 = 'SD'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '9776c259-f4ff-5733-8184-7aa5e817acef', 'country', p.id, 'es', 'Sudán'
FROM geography.countries p
WHERE p.iso2 = 'SD'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'a5cb696e-09a2-5614-bc82-9e4c0eb21c6a', 'country', p.id, 'pt-BR', 'Sudão'
FROM geography.countries p
WHERE p.iso2 = 'SD'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'aff2a1a8-407e-5f3c-88d0-9e8d06d412b3', 'country', p.id, 'pt-PT', 'Sudão'
FROM geography.countries p
WHERE p.iso2 = 'SD'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'd248e08b-a4e4-5c4e-832c-7179343af710', 'country', p.id, 'Sudán', NULL
FROM geography.countries p
WHERE p.iso2 = 'SD'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Sudán')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '5991d546-9d4f-5014-81cd-351f58d40a87', 'country', p.id, 'Sudão', NULL
FROM geography.countries p
WHERE p.iso2 = 'SD'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Sudão')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'a25e28f8-6969-5579-b4ef-524d4a6a38c7', cont.id, 'South Sudan', 'SS', 'SSD', '211'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'SS');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '8ee86553-cfae-53cf-a535-8aca630b5777', 'country', p.id, 'en', 'South Sudan'
FROM geography.countries p
WHERE p.iso2 = 'SS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '3c6bda4c-c7c2-5d40-9e9a-7d3f7f6c45ed', 'country', p.id, 'es', 'Sudán del Sur'
FROM geography.countries p
WHERE p.iso2 = 'SS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '70c359b9-cf52-5864-bec5-54d9ef885f1a', 'country', p.id, 'pt-BR', 'Sudão do Sul'
FROM geography.countries p
WHERE p.iso2 = 'SS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'cafe6276-c64a-5ede-969a-d29d7fb9f5fc', 'country', p.id, 'pt-PT', 'Sudão do Sul'
FROM geography.countries p
WHERE p.iso2 = 'SS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'f1da28c7-0d1e-57c7-8366-d80321982a5f', 'country', p.id, 'Sudán del Sur', NULL
FROM geography.countries p
WHERE p.iso2 = 'SS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Sudán del Sur')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '8ead9855-9ad3-5405-b556-c2fd11321d90', 'country', p.id, 'Sudão do Sul', NULL
FROM geography.countries p
WHERE p.iso2 = 'SS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Sudão do Sul')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '6fc324a5-1a41-5ddc-b5d4-537c584d1e2c', cont.id, 'Sweden', 'SE', 'SWE', '46'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'SE');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '23fb2ae6-7be2-5bd3-a2e9-ae3525fef09b', 'country', p.id, 'en', 'Sweden'
FROM geography.countries p
WHERE p.iso2 = 'SE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '7d5a92f4-8e07-5111-a424-49feece29778', 'country', p.id, 'es', 'Suecia'
FROM geography.countries p
WHERE p.iso2 = 'SE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '074b3fa0-27d4-5704-8c9d-3b22bb989a69', 'country', p.id, 'pt-BR', 'Suécia'
FROM geography.countries p
WHERE p.iso2 = 'SE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '75a6c81e-a589-5d05-90b7-1dd14b869019', 'country', p.id, 'pt-PT', 'Suécia'
FROM geography.countries p
WHERE p.iso2 = 'SE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'a4344c53-db4e-591b-8b5b-3f6cd8e775f6', 'country', p.id, 'Suecia', NULL
FROM geography.countries p
WHERE p.iso2 = 'SE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Suecia')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '04aec33c-7bb4-59d0-8c47-1abc3357176a', 'country', p.id, 'Suécia', NULL
FROM geography.countries p
WHERE p.iso2 = 'SE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Suécia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '5d0054c3-198f-523c-97e2-52d0ab5f3e45', cont.id, 'Singapore', 'SG', 'SGP', '65'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'SG');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '9d24487a-7046-5ed1-a41b-3b820807e187', 'country', p.id, 'en', 'Singapore'
FROM geography.countries p
WHERE p.iso2 = 'SG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '9294a180-03ee-50e1-830e-19c45a2afeee', 'country', p.id, 'es', 'Singapur'
FROM geography.countries p
WHERE p.iso2 = 'SG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '0b8ab047-b33e-575c-b69d-c8a52707f9b5', 'country', p.id, 'pt-BR', 'Singapura'
FROM geography.countries p
WHERE p.iso2 = 'SG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'e713e10e-8b76-5f9f-8255-de58b4bdbccb', 'country', p.id, 'pt-PT', 'Singapura'
FROM geography.countries p
WHERE p.iso2 = 'SG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '2da240bf-fbb3-50d5-ab4d-17559884b584', 'country', p.id, 'Singapur', NULL
FROM geography.countries p
WHERE p.iso2 = 'SG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Singapur')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '98e14034-aa37-5733-99ad-39e476681de2', 'country', p.id, 'Singapura', NULL
FROM geography.countries p
WHERE p.iso2 = 'SG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Singapura')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '1212bb43-49d6-535b-a835-7b93120ea093', cont.id, 'Saint Helena', 'SH', 'SHN', '290'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'SH');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '1c7e0e58-a824-54ce-973f-61b49954114f', 'country', p.id, 'en', 'St. Helena'
FROM geography.countries p
WHERE p.iso2 = 'SH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '3f83ac20-2f09-5e2a-b8c1-c4d79a69fecc', 'country', p.id, 'es', 'Santa Elena'
FROM geography.countries p
WHERE p.iso2 = 'SH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'e692e1e4-f9d7-55e3-b9b6-ceed0a7b6ebf', 'country', p.id, 'pt-BR', 'Santa Helena'
FROM geography.countries p
WHERE p.iso2 = 'SH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'c1aab415-685e-5ecc-8081-0b7504d91bf0', 'country', p.id, 'pt-PT', 'Santa Helena'
FROM geography.countries p
WHERE p.iso2 = 'SH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '10c9fbc5-706c-5fd3-951b-450b3b5064da', 'country', p.id, 'Santa Elena', NULL
FROM geography.countries p
WHERE p.iso2 = 'SH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Santa Elena')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'eb90fe28-34c4-56b2-8053-5e00d5d0e07a', 'country', p.id, 'Santa Helena', NULL
FROM geography.countries p
WHERE p.iso2 = 'SH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Santa Helena')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '679fce0d-05ee-5fe6-b4a4-2b049053e884', 'country', p.id, 'St. Helena', NULL
FROM geography.countries p
WHERE p.iso2 = 'SH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('St. Helena')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '5535579d-a6ed-57c1-a03b-47c4aa30dfee', cont.id, 'Slovenia', 'SI', 'SVN', '386'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'SI');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'ebfb7670-f9e7-540a-b116-3ba67db7ce85', 'country', p.id, 'en', 'Slovenia'
FROM geography.countries p
WHERE p.iso2 = 'SI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '2607adff-4724-55fc-b61d-715ca9fb7731', 'country', p.id, 'es', 'Eslovenia'
FROM geography.countries p
WHERE p.iso2 = 'SI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '11461d74-62c9-58d2-bdda-a1abff010939', 'country', p.id, 'pt-BR', 'Eslovênia'
FROM geography.countries p
WHERE p.iso2 = 'SI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '24ea2176-94a9-52c7-acbb-5f32f835d20c', 'country', p.id, 'pt-PT', 'Eslovénia'
FROM geography.countries p
WHERE p.iso2 = 'SI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'e1173283-add4-5275-a02c-5fa1bbbd7585', 'country', p.id, 'Eslovenia', NULL
FROM geography.countries p
WHERE p.iso2 = 'SI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Eslovenia')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '1c7e0c30-82cd-5737-970a-01da516d521c', 'country', p.id, 'Eslovénia', NULL
FROM geography.countries p
WHERE p.iso2 = 'SI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Eslovénia')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '93b31490-b9ce-5a01-9a92-f46799036014', 'country', p.id, 'Eslovênia', NULL
FROM geography.countries p
WHERE p.iso2 = 'SI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Eslovênia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '5417404d-0d43-5e70-9d70-8ff5a191b4a0', cont.id, 'Svalbard and Jan Mayen', 'SJ', 'SJM', '47'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'SJ');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '59b2b389-acab-5681-8d8f-42fda915ab6f', 'country', p.id, 'en', 'Svalbard & Jan Mayen'
FROM geography.countries p
WHERE p.iso2 = 'SJ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'd4a9e68b-6411-5625-b1f6-952fbeb6862b', 'country', p.id, 'es', 'Svalbard y Jan Mayen'
FROM geography.countries p
WHERE p.iso2 = 'SJ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'f29acc6a-7f4e-5cc1-8b85-3ee28b7544a3', 'country', p.id, 'pt-BR', 'Svalbard e Jan Mayen'
FROM geography.countries p
WHERE p.iso2 = 'SJ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '0375dcea-7f65-57d7-b946-4f1d9af87315', 'country', p.id, 'pt-PT', 'Svalbard e Jan Mayen'
FROM geography.countries p
WHERE p.iso2 = 'SJ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '824fa2bc-44da-5aaf-9aae-8da6ad745693', 'country', p.id, 'Svalbard & Jan Mayen', NULL
FROM geography.countries p
WHERE p.iso2 = 'SJ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Svalbard & Jan Mayen')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '92c17742-316d-5952-bea9-e6f1c5b6c799', 'country', p.id, 'Svalbard e Jan Mayen', NULL
FROM geography.countries p
WHERE p.iso2 = 'SJ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Svalbard e Jan Mayen')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'c4ed3154-c7db-53ce-bd94-49c500f22b33', 'country', p.id, 'Svalbard y Jan Mayen', NULL
FROM geography.countries p
WHERE p.iso2 = 'SJ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Svalbard y Jan Mayen')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'a2cc23f3-690c-524e-a381-0f25dd680277', cont.id, 'Slovakia', 'SK', 'SVK', '421'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'SK');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '4c8e8c35-233b-57e8-8677-1bb737638fe5', 'country', p.id, 'en', 'Slovakia'
FROM geography.countries p
WHERE p.iso2 = 'SK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '0491f778-8530-5664-8d09-d93645360fb1', 'country', p.id, 'es', 'Eslovaquia'
FROM geography.countries p
WHERE p.iso2 = 'SK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '206ffad3-4ef2-5383-9da2-c44692788775', 'country', p.id, 'pt-BR', 'Eslováquia'
FROM geography.countries p
WHERE p.iso2 = 'SK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '9a1982f1-e073-5a6d-9ca0-893cef840f7e', 'country', p.id, 'pt-PT', 'Eslováquia'
FROM geography.countries p
WHERE p.iso2 = 'SK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '023bb1ee-2a49-54d4-a6c3-a969e568ddd2', 'country', p.id, 'Eslovaquia', NULL
FROM geography.countries p
WHERE p.iso2 = 'SK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Eslovaquia')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '3c5d0f58-7bee-5618-9fee-92a870e019b7', 'country', p.id, 'Eslováquia', NULL
FROM geography.countries p
WHERE p.iso2 = 'SK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Eslováquia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'dbe4b575-b756-5d62-9989-8802e121f457', cont.id, 'Sierra Leone', 'SL', 'SLE', '232'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'SL');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '758674d4-46d7-5fa2-b46f-5cc0c34ef154', 'country', p.id, 'en', 'Sierra Leone'
FROM geography.countries p
WHERE p.iso2 = 'SL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '68457a65-9327-575a-9e97-69fa3b69e53e', 'country', p.id, 'es', 'Sierra Leona'
FROM geography.countries p
WHERE p.iso2 = 'SL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '7398b33e-fe1a-5682-b2e4-5ee36db2a492', 'country', p.id, 'pt-BR', 'Serra Leoa'
FROM geography.countries p
WHERE p.iso2 = 'SL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '34e9537a-642c-5785-abef-9cdc979212c6', 'country', p.id, 'pt-PT', 'Serra Leoa'
FROM geography.countries p
WHERE p.iso2 = 'SL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '75ab69a6-95cf-59f1-b23d-8b754be65578', 'country', p.id, 'Serra Leoa', NULL
FROM geography.countries p
WHERE p.iso2 = 'SL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Serra Leoa')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '8a15ec20-eb2b-5416-93c0-5e41450bcbec', 'country', p.id, 'Sierra Leona', NULL
FROM geography.countries p
WHERE p.iso2 = 'SL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Sierra Leona')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'd6a60e3f-9409-511a-b8bf-3eb1aa3216f0', cont.id, 'San Marino', 'SM', 'SMR', '378'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'SM');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '63a43767-71f6-5e74-8608-c8d9ef222b41', 'country', p.id, 'en', 'San Marino'
FROM geography.countries p
WHERE p.iso2 = 'SM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'aa827a50-cec1-57ed-9f39-974e05ef4624', 'country', p.id, 'es', 'San Marino'
FROM geography.countries p
WHERE p.iso2 = 'SM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'e9595b61-3166-52cb-85bf-620c3ad1a361', 'country', p.id, 'pt-BR', 'San Marino'
FROM geography.countries p
WHERE p.iso2 = 'SM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'eb23889e-3ddc-57c3-af2e-e21af5f414af', 'country', p.id, 'pt-PT', 'São Marinho'
FROM geography.countries p
WHERE p.iso2 = 'SM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'c4d70ffd-b9be-5bdc-84d3-5c839b33b2ab', 'country', p.id, 'São Marinho', NULL
FROM geography.countries p
WHERE p.iso2 = 'SM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('São Marinho')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'e0c63cee-a7b7-5402-b48d-67e38a8a6149', cont.id, 'Senegal', 'SN', 'SEN', '221'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'SN');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '41a04283-0caa-527f-a4b0-c94b51b76b68', 'country', p.id, 'en', 'Senegal'
FROM geography.countries p
WHERE p.iso2 = 'SN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '60f5c93b-f6be-541e-b69d-634e15de04a6', 'country', p.id, 'es', 'Senegal'
FROM geography.countries p
WHERE p.iso2 = 'SN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '190c50b1-ad5c-5a56-8d23-40dc4b72cda9', 'country', p.id, 'pt-BR', 'Senegal'
FROM geography.countries p
WHERE p.iso2 = 'SN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '2463e8e1-93dd-5691-a3b5-11429c1c367a', 'country', p.id, 'pt-PT', 'Senegal'
FROM geography.countries p
WHERE p.iso2 = 'SN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '592ac0c2-7d5d-5158-b355-b78febbf7bb5', cont.id, 'Somalia', 'SO', 'SOM', '252'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'SO');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'f4a0db56-5954-5f41-a223-bacdf8c59818', 'country', p.id, 'en', 'Somalia'
FROM geography.countries p
WHERE p.iso2 = 'SO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '761616e9-5c78-5607-9eac-52514dbd3b05', 'country', p.id, 'es', 'Somalia'
FROM geography.countries p
WHERE p.iso2 = 'SO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'f512f77d-8716-5e53-b84a-e31210d60599', 'country', p.id, 'pt-BR', 'Somália'
FROM geography.countries p
WHERE p.iso2 = 'SO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'deba1d43-de96-5617-8365-32db64a26283', 'country', p.id, 'pt-PT', 'Somália'
FROM geography.countries p
WHERE p.iso2 = 'SO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '388aa298-9c69-5139-9108-67e9647b2308', 'country', p.id, 'Somália', NULL
FROM geography.countries p
WHERE p.iso2 = 'SO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Somália')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '78171430-4200-50a6-8d53-e57d68e13170', cont.id, 'Suriname', 'SR', 'SUR', '597'
FROM geography.continents cont
WHERE cont.code = 'SA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'SR');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '1b041077-df87-5dc9-b396-e38b65f36d14', 'country', p.id, 'en', 'Suriname'
FROM geography.countries p
WHERE p.iso2 = 'SR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '4f5ab177-bef9-56d0-9415-9fe8002fe84b', 'country', p.id, 'es', 'Surinam'
FROM geography.countries p
WHERE p.iso2 = 'SR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'b230f450-129f-55c8-8853-047e79d2bcfe', 'country', p.id, 'pt-BR', 'Suriname'
FROM geography.countries p
WHERE p.iso2 = 'SR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '280cf0f3-f6ea-526a-9863-b4f005ceb590', 'country', p.id, 'pt-PT', 'Suriname'
FROM geography.countries p
WHERE p.iso2 = 'SR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '10ab0653-c08c-5523-a458-2dda3409c6fd', 'country', p.id, 'Surinam', NULL
FROM geography.countries p
WHERE p.iso2 = 'SR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Surinam')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'a7100c3f-dcf3-5847-916e-8ecc7ad18b5f', cont.id, 'Sao Tome and Principe', 'ST', 'STP', '239'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'ST');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '38457f1d-0801-53e1-94d2-047579afcb12', 'country', p.id, 'en', 'São Tomé & Príncipe'
FROM geography.countries p
WHERE p.iso2 = 'ST'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '20820a05-ea5c-5ae9-a75f-af3aa19d570e', 'country', p.id, 'es', 'Santo Tomé y Príncipe'
FROM geography.countries p
WHERE p.iso2 = 'ST'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '529ce2f3-8bee-5208-84d1-e882b6e9c306', 'country', p.id, 'pt-BR', 'São Tomé e Príncipe'
FROM geography.countries p
WHERE p.iso2 = 'ST'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '5926f769-b3e6-519a-a069-ed77364f022c', 'country', p.id, 'pt-PT', 'São Tomé e Príncipe'
FROM geography.countries p
WHERE p.iso2 = 'ST'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '857df2e9-f0b5-5ba2-b535-3f0a613fd5ba', 'country', p.id, 'Santo Tomé y Príncipe', NULL
FROM geography.countries p
WHERE p.iso2 = 'ST'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Santo Tomé y Príncipe')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'a25ae81d-02ab-509b-98e0-00dad3719a7f', 'country', p.id, 'São Tomé & Príncipe', NULL
FROM geography.countries p
WHERE p.iso2 = 'ST'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('São Tomé & Príncipe')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '04280e59-ced6-50aa-8f77-be3ceeacc844', 'country', p.id, 'São Tomé e Príncipe', NULL
FROM geography.countries p
WHERE p.iso2 = 'ST'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('São Tomé e Príncipe')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '60780c44-e057-5089-b93f-87c386754eb3', cont.id, 'El Salvador', 'SV', 'SLV', '503'
FROM geography.continents cont
WHERE cont.code = 'NA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'SV');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'e72a62e7-6e99-513c-8d8c-67e47e2a2608', 'country', p.id, 'en', 'El Salvador'
FROM geography.countries p
WHERE p.iso2 = 'SV'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '390201bd-53ee-5d3d-a4b8-7a788a2a2ac0', 'country', p.id, 'es', 'El Salvador'
FROM geography.countries p
WHERE p.iso2 = 'SV'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '38f77a3e-049d-54da-9075-b6fb5dd5d0f7', 'country', p.id, 'pt-BR', 'El Salvador'
FROM geography.countries p
WHERE p.iso2 = 'SV'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'ec82ff6d-c3be-5dc5-8a9e-ab0c9616552f', 'country', p.id, 'pt-PT', 'Salvador'
FROM geography.countries p
WHERE p.iso2 = 'SV'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'a8782238-f1c4-57ff-8240-31dccf5c0587', 'country', p.id, 'Salvador', NULL
FROM geography.countries p
WHERE p.iso2 = 'SV'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Salvador')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '1d85af39-75bf-51da-9428-b4587fc88950', cont.id, 'Sint Maarten', 'SX', 'SXM', '599'
FROM geography.continents cont
WHERE cont.code = 'NA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'SX');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '8713eb4b-3c02-5bc1-ba46-a4aa50299138', 'country', p.id, 'en', 'Sint Maarten'
FROM geography.countries p
WHERE p.iso2 = 'SX'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'd47b6f9c-7d9e-58ce-b272-aae62955bd91', 'country', p.id, 'es', 'Sint Maarten'
FROM geography.countries p
WHERE p.iso2 = 'SX'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '4e0e8dd0-f7c6-5809-b87e-28c2b7a2a001', 'country', p.id, 'pt-BR', 'Sint Maarten'
FROM geography.countries p
WHERE p.iso2 = 'SX'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'f105625f-5372-5e13-b875-578b1386fd0f', 'country', p.id, 'pt-PT', 'São Martinho (Sint Maarten)'
FROM geography.countries p
WHERE p.iso2 = 'SX'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '18652093-6782-5c2d-a867-415a47309906', 'country', p.id, 'São Martinho (Sint Maarten)', NULL
FROM geography.countries p
WHERE p.iso2 = 'SX'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('São Martinho (Sint Maarten)')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'f60e72cb-de99-5495-9dc6-ee3fe0b82f46', cont.id, 'Syria', 'SY', 'SYR', '963'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'SY');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '75b6a20b-4c65-539e-aac6-624a25f76a90', 'country', p.id, 'en', 'Syria'
FROM geography.countries p
WHERE p.iso2 = 'SY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '3228179a-22a7-540a-90bd-3e4c599ac713', 'country', p.id, 'es', 'Siria'
FROM geography.countries p
WHERE p.iso2 = 'SY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '165c73d1-59b2-58c4-a787-060632c5d682', 'country', p.id, 'pt-BR', 'Síria'
FROM geography.countries p
WHERE p.iso2 = 'SY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '9fa21209-1806-50fe-abbb-0afbb45b9dbd', 'country', p.id, 'pt-PT', 'Síria'
FROM geography.countries p
WHERE p.iso2 = 'SY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '2f43b38b-d42c-5eb5-ac07-e38c0e4a3525', 'country', p.id, 'Siria', NULL
FROM geography.countries p
WHERE p.iso2 = 'SY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Siria')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'f509b370-bea0-5b62-8bc8-c824de86b141', 'country', p.id, 'Síria', NULL
FROM geography.countries p
WHERE p.iso2 = 'SY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Síria')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '1203d580-3ccf-54a0-bd18-50a0a60274ec', cont.id, 'Eswatini', 'SZ', 'SWZ', '268'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'SZ');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'e23d6634-a85c-5c7a-bb3c-1a45ed6aaef2', 'country', p.id, 'en', 'Eswatini'
FROM geography.countries p
WHERE p.iso2 = 'SZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'b5f2cbf7-774c-52d7-bd4a-8d81502931aa', 'country', p.id, 'es', 'Esuatini'
FROM geography.countries p
WHERE p.iso2 = 'SZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '958a0ea9-9286-5926-92bb-9f8364a52fd1', 'country', p.id, 'pt-BR', 'Essuatíni'
FROM geography.countries p
WHERE p.iso2 = 'SZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'ac6729d3-669d-5c26-a57f-59d1792ef1ff', 'country', p.id, 'pt-PT', 'Essuatíni'
FROM geography.countries p
WHERE p.iso2 = 'SZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '70f33c3c-4b6a-53fe-af7f-ef3882130068', 'country', p.id, 'Essuatíni', NULL
FROM geography.countries p
WHERE p.iso2 = 'SZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Essuatíni')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'e7a7ec2f-b675-54f5-9ca0-c55805b35ed4', 'country', p.id, 'Esuatini', NULL
FROM geography.countries p
WHERE p.iso2 = 'SZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Esuatini')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '8432a127-bbf5-5011-9343-30338b5bf929', cont.id, 'Turks and Caicos Islands', 'TC', 'TCA', '+1-649'
FROM geography.continents cont
WHERE cont.code = 'NA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'TC');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '4f26905c-7819-5958-9ea7-37c69f1e8968', 'country', p.id, 'en', 'Turks & Caicos Islands'
FROM geography.countries p
WHERE p.iso2 = 'TC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'acecadc1-1c1e-5f43-bbf9-c8da89031931', 'country', p.id, 'es', 'Islas Turcas y Caicos'
FROM geography.countries p
WHERE p.iso2 = 'TC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '6f0590f1-9792-521e-a6d0-251dbcbcdfa6', 'country', p.id, 'pt-BR', 'Ilhas Turcas e Caicos'
FROM geography.countries p
WHERE p.iso2 = 'TC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '374c15a0-3301-518a-adf6-58dfeb64b0ce', 'country', p.id, 'pt-PT', 'Ilhas Turcas e Caicos'
FROM geography.countries p
WHERE p.iso2 = 'TC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '6e2c3062-a117-5c8f-9a84-93285939475c', 'country', p.id, 'Ilhas Turcas e Caicos', NULL
FROM geography.countries p
WHERE p.iso2 = 'TC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Ilhas Turcas e Caicos')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '22adb3cd-4b10-5da9-92b4-cf9376026c8d', 'country', p.id, 'Islas Turcas y Caicos', NULL
FROM geography.countries p
WHERE p.iso2 = 'TC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Islas Turcas y Caicos')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'cb8d45af-aee0-5820-9769-3745acac9d1f', 'country', p.id, 'Turks & Caicos Islands', NULL
FROM geography.countries p
WHERE p.iso2 = 'TC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Turks & Caicos Islands')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '568fecc0-fd01-5136-98c4-7d5c500a0fab', cont.id, 'Chad', 'TD', 'TCD', '235'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'TD');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '3f3dbb69-e163-5a28-8e86-268502db4514', 'country', p.id, 'en', 'Chad'
FROM geography.countries p
WHERE p.iso2 = 'TD'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'a01442ea-e855-55a4-ad92-a74ebf71fe23', 'country', p.id, 'es', 'Chad'
FROM geography.countries p
WHERE p.iso2 = 'TD'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '1ce2fbb4-29b0-5826-af89-90bc2294a29b', 'country', p.id, 'pt-BR', 'Chade'
FROM geography.countries p
WHERE p.iso2 = 'TD'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '21fd61aa-3742-5e96-842f-432ad1f3b3e0', 'country', p.id, 'pt-PT', 'Chade'
FROM geography.countries p
WHERE p.iso2 = 'TD'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'ff877992-9fe7-5a50-8fda-9d0e2cf3d3c2', 'country', p.id, 'Chade', NULL
FROM geography.countries p
WHERE p.iso2 = 'TD'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Chade')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'ce5837a4-9bff-5db8-b631-2449e02f8735', cont.id, 'French Southern Territories', 'TF', 'ATF', NULL
FROM geography.continents cont
WHERE cont.code = 'AN'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'TF');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'ca50a91f-0f6a-5cef-a571-654937a3236d', 'country', p.id, 'en', 'French Southern Territories'
FROM geography.countries p
WHERE p.iso2 = 'TF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'eaf34c2d-49b8-5fd8-9d45-4df03d34b0c4', 'country', p.id, 'es', 'Territorios Australes Franceses'
FROM geography.countries p
WHERE p.iso2 = 'TF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'e3e3cd06-9d39-52e5-a4c4-0b3721e4f0c8', 'country', p.id, 'pt-BR', 'Territórios Franceses do Sul'
FROM geography.countries p
WHERE p.iso2 = 'TF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'f62f2256-33a7-5dd5-b19a-c6a0dd37ed0d', 'country', p.id, 'pt-PT', 'Territórios Austrais Franceses'
FROM geography.countries p
WHERE p.iso2 = 'TF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '3932f67e-312d-581d-b390-cc173142c5bb', 'country', p.id, 'Territorios Australes Franceses', NULL
FROM geography.countries p
WHERE p.iso2 = 'TF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Territorios Australes Franceses')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '432d2732-b827-59ea-9238-f511f8b1aa8d', 'country', p.id, 'Territórios Austrais Franceses', NULL
FROM geography.countries p
WHERE p.iso2 = 'TF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Territórios Austrais Franceses')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '78782bba-090e-58b3-9db5-b6f04f28b04f', 'country', p.id, 'Territórios Franceses do Sul', NULL
FROM geography.countries p
WHERE p.iso2 = 'TF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Territórios Franceses do Sul')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '96252598-81a6-55e1-b51c-10bd402f3e53', cont.id, 'Togo', 'TG', 'TGO', '228'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'TG');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '6fca2df2-3973-5023-bdd3-84a98ef6433e', 'country', p.id, 'en', 'Togo'
FROM geography.countries p
WHERE p.iso2 = 'TG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'edad4f48-acdc-55f1-bb82-c5069d215ead', 'country', p.id, 'es', 'Togo'
FROM geography.countries p
WHERE p.iso2 = 'TG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '8833847b-7228-5b9b-9838-a978f582522f', 'country', p.id, 'pt-BR', 'Togo'
FROM geography.countries p
WHERE p.iso2 = 'TG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '1311562e-6197-5bc0-9691-5bfa84b48eec', 'country', p.id, 'pt-PT', 'Togo'
FROM geography.countries p
WHERE p.iso2 = 'TG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '5dda1f8a-d8cb-5d82-8154-d5978712aab6', cont.id, 'Thailand', 'TH', 'THA', '66'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'TH');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'a29c5caf-521f-5f8e-99d9-ff64751c6890', 'country', p.id, 'en', 'Thailand'
FROM geography.countries p
WHERE p.iso2 = 'TH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'ba05bbf7-50f3-591d-8fd9-8fb47b9a491f', 'country', p.id, 'es', 'Tailandia'
FROM geography.countries p
WHERE p.iso2 = 'TH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '58bd9ba0-9db2-59df-8d93-b1b5e5205d18', 'country', p.id, 'pt-BR', 'Tailândia'
FROM geography.countries p
WHERE p.iso2 = 'TH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '3fb0a6ed-d990-5300-a567-379d844ce53b', 'country', p.id, 'pt-PT', 'Tailândia'
FROM geography.countries p
WHERE p.iso2 = 'TH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'c98e826d-acd5-5e70-9219-f7d3fd8744f1', 'country', p.id, 'Tailandia', NULL
FROM geography.countries p
WHERE p.iso2 = 'TH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Tailandia')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '06bb948e-c386-556a-aa50-ee137f124a76', 'country', p.id, 'Tailândia', NULL
FROM geography.countries p
WHERE p.iso2 = 'TH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Tailândia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '5a7a11ad-093a-5b54-838a-0801fc2ad28c', cont.id, 'Tajikistan', 'TJ', 'TJK', '992'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'TJ');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'a4913165-df94-56fa-817f-5e1273a86e8e', 'country', p.id, 'en', 'Tajikistan'
FROM geography.countries p
WHERE p.iso2 = 'TJ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '829c1c74-e225-5bdd-ad6b-0d9bc02f5634', 'country', p.id, 'es', 'Tayikistán'
FROM geography.countries p
WHERE p.iso2 = 'TJ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '42b7a22a-8eb3-5aa4-9cb8-0f633ecae9e7', 'country', p.id, 'pt-BR', 'Tadjiquistão'
FROM geography.countries p
WHERE p.iso2 = 'TJ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '2e940e03-41c3-5ac7-ba38-c7383876ca60', 'country', p.id, 'pt-PT', 'Tajiquistão'
FROM geography.countries p
WHERE p.iso2 = 'TJ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'ae1028ca-ca96-5b31-8e21-e2a360cbc425', 'country', p.id, 'Tadjiquistão', NULL
FROM geography.countries p
WHERE p.iso2 = 'TJ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Tadjiquistão')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'd2795a5c-c199-5386-ad76-3a95ba7bf038', 'country', p.id, 'Tajiquistão', NULL
FROM geography.countries p
WHERE p.iso2 = 'TJ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Tajiquistão')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '85b7d630-068e-5cd2-ae7d-22660d11d713', 'country', p.id, 'Tayikistán', NULL
FROM geography.countries p
WHERE p.iso2 = 'TJ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Tayikistán')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '6758140d-88d4-535e-8d51-8970076e34cd', cont.id, 'Tokelau', 'TK', 'TKL', '690'
FROM geography.continents cont
WHERE cont.code = 'OC'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'TK');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '8fb37a4c-7f3e-5b75-a803-65b01386467f', 'country', p.id, 'en', 'Tokelau'
FROM geography.countries p
WHERE p.iso2 = 'TK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'b38b217f-4c85-5cce-86f1-6b7b8aae1224', 'country', p.id, 'es', 'Tokelau'
FROM geography.countries p
WHERE p.iso2 = 'TK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '5d71e0f2-b10d-5fec-a071-b4604698cb1f', 'country', p.id, 'pt-BR', 'Tokelau'
FROM geography.countries p
WHERE p.iso2 = 'TK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '298b6bba-aefe-52b1-abbd-f544e6538bea', 'country', p.id, 'pt-PT', 'Toquelau'
FROM geography.countries p
WHERE p.iso2 = 'TK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '02f79c81-7ff7-5f6a-be4b-c647aa7e57f7', 'country', p.id, 'Toquelau', NULL
FROM geography.countries p
WHERE p.iso2 = 'TK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Toquelau')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '46efdc3e-7dbf-56bf-88aa-37a8656ae2e3', cont.id, 'Timor Leste', 'TL', 'TLS', '670'
FROM geography.continents cont
WHERE cont.code = 'OC'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'TL');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '1c39f4e3-6618-54d9-aae3-1fa3dbb32ce7', 'country', p.id, 'en', 'Timor-Leste'
FROM geography.countries p
WHERE p.iso2 = 'TL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'ef29716b-89b1-5256-be29-c846be97d51c', 'country', p.id, 'es', 'Timor-Leste'
FROM geography.countries p
WHERE p.iso2 = 'TL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '62534b64-eef8-5577-8bfc-e7449dd1fb5b', 'country', p.id, 'pt-BR', 'Timor-Leste'
FROM geography.countries p
WHERE p.iso2 = 'TL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '965a8753-f199-5e77-9c21-c6c277443934', 'country', p.id, 'pt-PT', 'Timor-Leste'
FROM geography.countries p
WHERE p.iso2 = 'TL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '883e9f59-3126-58df-83a7-fec1edbc12d5', 'country', p.id, 'Timor-Leste', NULL
FROM geography.countries p
WHERE p.iso2 = 'TL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Timor-Leste')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '8f51cb96-50f7-59f7-9960-c5b6a822dec2', cont.id, 'Turkmenistan', 'TM', 'TKM', '993'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'TM');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'b64668cc-fb19-508a-b542-8565d51438fe', 'country', p.id, 'en', 'Turkmenistan'
FROM geography.countries p
WHERE p.iso2 = 'TM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '6c4d34f3-e9aa-53b7-85a4-d0c4a0a6c0ae', 'country', p.id, 'es', 'Turkmenistán'
FROM geography.countries p
WHERE p.iso2 = 'TM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '265ebd9c-c46c-5245-a526-0993bf9c7301', 'country', p.id, 'pt-BR', 'Turcomenistão'
FROM geography.countries p
WHERE p.iso2 = 'TM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '0e37a4a8-c942-51bb-8b82-bde941795604', 'country', p.id, 'pt-PT', 'Turquemenistão'
FROM geography.countries p
WHERE p.iso2 = 'TM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '96d593f9-399d-5ebe-a10a-4944a4ef369d', 'country', p.id, 'Turcomenistão', NULL
FROM geography.countries p
WHERE p.iso2 = 'TM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Turcomenistão')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'ed889ea3-8420-52f2-94df-2b59577e7dd2', 'country', p.id, 'Turkmenistán', NULL
FROM geography.countries p
WHERE p.iso2 = 'TM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Turkmenistán')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '83d76de5-9c37-5f06-ae3d-4efaa6190793', 'country', p.id, 'Turquemenistão', NULL
FROM geography.countries p
WHERE p.iso2 = 'TM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Turquemenistão')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '32695aa1-7eae-5405-9e28-ffd3f32a6f22', cont.id, 'Tunisia', 'TN', 'TUN', '216'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'TN');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'dcfec7cf-4359-5a46-b629-4ac161c5b038', 'country', p.id, 'en', 'Tunisia'
FROM geography.countries p
WHERE p.iso2 = 'TN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '82480d2e-f4c6-5476-a437-bf0bb10a0995', 'country', p.id, 'es', 'Túnez'
FROM geography.countries p
WHERE p.iso2 = 'TN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'd51dbdb6-371b-5068-b9ec-03e6c7d566a8', 'country', p.id, 'pt-BR', 'Tunísia'
FROM geography.countries p
WHERE p.iso2 = 'TN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '19eded9f-fbf7-50fd-883c-020f09252f53', 'country', p.id, 'pt-PT', 'Tunísia'
FROM geography.countries p
WHERE p.iso2 = 'TN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'e2ad6315-9469-5b71-a240-1dd189efc9ce', 'country', p.id, 'Tunísia', NULL
FROM geography.countries p
WHERE p.iso2 = 'TN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Tunísia')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'aaa1eeef-5015-57db-8776-57242788f806', 'country', p.id, 'Túnez', NULL
FROM geography.countries p
WHERE p.iso2 = 'TN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Túnez')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '6add00c1-1dfa-59fa-a32a-2afe2ca78d1c', cont.id, 'Tonga', 'TO', 'TON', '676'
FROM geography.continents cont
WHERE cont.code = 'OC'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'TO');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '9e989b22-c01b-5dca-b38b-3a6756623305', 'country', p.id, 'en', 'Tonga'
FROM geography.countries p
WHERE p.iso2 = 'TO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '4939d479-10f7-5466-86f7-fbe93059125e', 'country', p.id, 'es', 'Tonga'
FROM geography.countries p
WHERE p.iso2 = 'TO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'cbfb1382-686b-5e07-a231-c38b4f34fb1d', 'country', p.id, 'pt-BR', 'Tonga'
FROM geography.countries p
WHERE p.iso2 = 'TO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'b4202491-690f-5f20-8f39-79eeff3a5028', 'country', p.id, 'pt-PT', 'Tonga'
FROM geography.countries p
WHERE p.iso2 = 'TO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '375adbe8-94fb-56cc-ad8e-4a791362fee6', cont.id, 'Turkey', 'TR', 'TUR', '90'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'TR');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'a702edef-e893-5569-af22-0d4111dec281', 'country', p.id, 'en', 'Turkey'
FROM geography.countries p
WHERE p.iso2 = 'TR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'e6857f3c-639f-5570-a00c-e13df598c2a6', 'country', p.id, 'es', 'Turquía'
FROM geography.countries p
WHERE p.iso2 = 'TR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '04676e23-1b85-5372-8c9d-1e3ac9af5bff', 'country', p.id, 'pt-BR', 'Turquia'
FROM geography.countries p
WHERE p.iso2 = 'TR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'f74b9d6a-7e81-5303-96d5-206716b56bc9', 'country', p.id, 'pt-PT', 'Turquia'
FROM geography.countries p
WHERE p.iso2 = 'TR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'db8bb6e9-2cf2-57e0-8a83-648d37d2e396', 'country', p.id, 'Turquia', NULL
FROM geography.countries p
WHERE p.iso2 = 'TR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Turquia')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'c8e5104b-e2d0-5ac8-b330-476930992c5a', 'country', p.id, 'Turquía', NULL
FROM geography.countries p
WHERE p.iso2 = 'TR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Turquía')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '3efb5b22-f6e5-533a-becd-ee51f91143f4', cont.id, 'Trinidad and Tobago', 'TT', 'TTO', '+1-868'
FROM geography.continents cont
WHERE cont.code = 'NA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'TT');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '406121a9-b068-5cc9-babb-ddd0d8234272', 'country', p.id, 'en', 'Trinidad & Tobago'
FROM geography.countries p
WHERE p.iso2 = 'TT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '266223e4-73a0-580a-8285-3f0c16e43ac4', 'country', p.id, 'es', 'Trinidad y Tobago'
FROM geography.countries p
WHERE p.iso2 = 'TT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'a575264a-f271-5d14-ab63-40724757dd6b', 'country', p.id, 'pt-BR', 'Trinidad e Tobago'
FROM geography.countries p
WHERE p.iso2 = 'TT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '477544c8-ca16-5673-86a2-df8a71d8fee3', 'country', p.id, 'pt-PT', 'Trindade e Tobago'
FROM geography.countries p
WHERE p.iso2 = 'TT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '7135d57c-d712-551f-85cb-e8921be65730', 'country', p.id, 'Trindade e Tobago', NULL
FROM geography.countries p
WHERE p.iso2 = 'TT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Trindade e Tobago')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '198bf492-abe2-5e1b-a4d6-5b026c83ddff', 'country', p.id, 'Trinidad & Tobago', NULL
FROM geography.countries p
WHERE p.iso2 = 'TT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Trinidad & Tobago')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '9a8670e9-7ec6-5f8a-b9d8-c35c19fa333e', 'country', p.id, 'Trinidad e Tobago', NULL
FROM geography.countries p
WHERE p.iso2 = 'TT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Trinidad e Tobago')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '8971b2d6-07a0-54f2-bc50-26c100cc9672', 'country', p.id, 'Trinidad y Tobago', NULL
FROM geography.countries p
WHERE p.iso2 = 'TT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Trinidad y Tobago')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'e9b7dee9-0f89-52f1-84ac-4d7c91987cc4', cont.id, 'Tuvalu', 'TV', 'TUV', '688'
FROM geography.continents cont
WHERE cont.code = 'OC'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'TV');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '5ddce5b9-0593-5837-b189-b9005de11ff7', 'country', p.id, 'en', 'Tuvalu'
FROM geography.countries p
WHERE p.iso2 = 'TV'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '930b3125-91f0-5767-9d18-a25140ccb8a7', 'country', p.id, 'es', 'Tuvalu'
FROM geography.countries p
WHERE p.iso2 = 'TV'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '030fae84-5a83-56e2-a07f-c567c6930125', 'country', p.id, 'pt-BR', 'Tuvalu'
FROM geography.countries p
WHERE p.iso2 = 'TV'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '5c4bbdbe-bf8d-57b8-99e7-980c7f76b474', 'country', p.id, 'pt-PT', 'Tuvalu'
FROM geography.countries p
WHERE p.iso2 = 'TV'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '71f58ba8-eccf-522d-b3d7-50bd48c43af8', cont.id, 'Taiwan', 'TW', 'TWN', '886'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'TW');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '56ce8295-eb83-5339-89a7-1b8cb6306ae3', 'country', p.id, 'en', 'Taiwan'
FROM geography.countries p
WHERE p.iso2 = 'TW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'b6e317df-d557-517c-bea6-de8c45748136', 'country', p.id, 'es', 'Taiwán'
FROM geography.countries p
WHERE p.iso2 = 'TW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '3dc5231f-a66f-5795-ac80-08f8ce7bbeaf', 'country', p.id, 'pt-BR', 'Taiwan'
FROM geography.countries p
WHERE p.iso2 = 'TW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'd0a48bcd-8bbc-57c2-9501-ad9288ed4bae', 'country', p.id, 'pt-PT', 'Taiwan'
FROM geography.countries p
WHERE p.iso2 = 'TW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '0595cf36-bc03-5bb9-9e3b-4bdc2e0318c6', 'country', p.id, 'Taiwán', NULL
FROM geography.countries p
WHERE p.iso2 = 'TW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Taiwán')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '63bd3a54-7b74-5a64-9821-5b2e48b92408', cont.id, 'Tanzania', 'TZ', 'TZA', '255'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'TZ');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'aa4de5f6-8176-5cbb-a9c8-1fa3a5f1741c', 'country', p.id, 'en', 'Tanzania'
FROM geography.countries p
WHERE p.iso2 = 'TZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'eff73cd8-dfd2-5b02-a99f-20aa3285901a', 'country', p.id, 'es', 'Tanzania'
FROM geography.countries p
WHERE p.iso2 = 'TZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '2df01b9f-02f4-5a4c-a134-30ed97a0fcf0', 'country', p.id, 'pt-BR', 'Tanzânia'
FROM geography.countries p
WHERE p.iso2 = 'TZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '29dda39e-ba69-58fb-8330-dcf09f1aee73', 'country', p.id, 'pt-PT', 'Tanzânia'
FROM geography.countries p
WHERE p.iso2 = 'TZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'd46506b6-9a21-531a-b01d-cdc7a647ef55', 'country', p.id, 'Tanzânia', NULL
FROM geography.countries p
WHERE p.iso2 = 'TZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Tanzânia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'dd09d799-6a41-5f04-94bf-28426d7bf237', cont.id, 'Ukraine', 'UA', 'UKR', '380'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'UA');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'fb2ff962-31f9-574c-a3cd-f4638b648f51', 'country', p.id, 'en', 'Ukraine'
FROM geography.countries p
WHERE p.iso2 = 'UA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '22b87edb-3d9b-57c8-ac54-843831864bb1', 'country', p.id, 'es', 'Ucrania'
FROM geography.countries p
WHERE p.iso2 = 'UA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '86a6f1bb-9788-5301-be71-bf407baf4662', 'country', p.id, 'pt-BR', 'Ucrânia'
FROM geography.countries p
WHERE p.iso2 = 'UA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '0a015b4b-9867-5a3a-bd83-99cbd0795b94', 'country', p.id, 'pt-PT', 'Ucrânia'
FROM geography.countries p
WHERE p.iso2 = 'UA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '4ec76257-fd13-5e2e-9796-b1ff82cd2487', 'country', p.id, 'Ucrania', NULL
FROM geography.countries p
WHERE p.iso2 = 'UA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Ucrania')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '9b75e9a8-12b8-5d2c-a581-845f06427bb7', 'country', p.id, 'Ucrânia', NULL
FROM geography.countries p
WHERE p.iso2 = 'UA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Ucrânia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '066db91a-00c9-5026-9bfc-bf51504b78d7', cont.id, 'Uganda', 'UG', 'UGA', '256'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'UG');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '262837f1-649c-533a-8882-f13aa368e6a3', 'country', p.id, 'en', 'Uganda'
FROM geography.countries p
WHERE p.iso2 = 'UG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'd19b8cfb-8ee0-5ef0-b484-5693777fc38f', 'country', p.id, 'es', 'Uganda'
FROM geography.countries p
WHERE p.iso2 = 'UG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'cc00f864-e404-5e13-a580-2c070d211be7', 'country', p.id, 'pt-BR', 'Uganda'
FROM geography.countries p
WHERE p.iso2 = 'UG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'c59810ba-57fb-5dc8-b6d1-b96c50086a20', 'country', p.id, 'pt-PT', 'Uganda'
FROM geography.countries p
WHERE p.iso2 = 'UG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'da90c97d-c6b4-5dfd-8eba-2a424822dd74', cont.id, 'United States Minor Outlying Islands', 'UM', 'UMI', '1'
FROM geography.continents cont
WHERE cont.code = 'OC'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'UM');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'a604c2b9-4edd-5b5b-a265-a29b3d8f0812', 'country', p.id, 'en', 'U.S. Outlying Islands'
FROM geography.countries p
WHERE p.iso2 = 'UM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '9974e3c2-a518-5484-a4a7-c545b532168e', 'country', p.id, 'es', 'Islas menores alejadas de EE. UU.'
FROM geography.countries p
WHERE p.iso2 = 'UM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'efbbdcc7-f5b2-5fba-9b70-508c2e0ab744', 'country', p.id, 'pt-BR', 'Ilhas Menores Distantes dos EUA'
FROM geography.countries p
WHERE p.iso2 = 'UM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '9c0ff390-b380-59e2-b240-1f1b82730fce', 'country', p.id, 'pt-PT', 'Ilhas Menores Afastadas dos EUA'
FROM geography.countries p
WHERE p.iso2 = 'UM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '0915b20d-9611-579e-8fc5-e12e0696cd9c', 'country', p.id, 'Ilhas Menores Afastadas dos EUA', NULL
FROM geography.countries p
WHERE p.iso2 = 'UM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Ilhas Menores Afastadas dos EUA')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '7431e987-362d-5faf-ae47-966d53190368', 'country', p.id, 'Ilhas Menores Distantes dos EUA', NULL
FROM geography.countries p
WHERE p.iso2 = 'UM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Ilhas Menores Distantes dos EUA')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'e709e422-8bc1-5484-bcfc-9175abeb81a2', 'country', p.id, 'Islas menores alejadas de EE. UU.', NULL
FROM geography.countries p
WHERE p.iso2 = 'UM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Islas menores alejadas de EE. UU.')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '0e6fa443-6478-5933-97f7-6b63fd03e383', 'country', p.id, 'U.S. Outlying Islands', NULL
FROM geography.countries p
WHERE p.iso2 = 'UM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('U.S. Outlying Islands')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '47896c42-8532-5340-8140-1ee690fa38c6', cont.id, 'United States', 'US', 'USA', '1'
FROM geography.continents cont
WHERE cont.code = 'NA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'US');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '1fa83a58-3faf-5236-913f-872d89be5fee', 'country', p.id, 'en', 'United States'
FROM geography.countries p
WHERE p.iso2 = 'US'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'c66ac72b-b5cd-58bd-b16f-3b68c707e90e', 'country', p.id, 'es', 'Estados Unidos'
FROM geography.countries p
WHERE p.iso2 = 'US'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'a6f4ee7f-139c-584b-b042-fccbd22d213d', 'country', p.id, 'pt-BR', 'Estados Unidos'
FROM geography.countries p
WHERE p.iso2 = 'US'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '7957dd2f-d600-5cef-a8b9-b560d69fd68b', 'country', p.id, 'pt-PT', 'Estados Unidos'
FROM geography.countries p
WHERE p.iso2 = 'US'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '8dd97cf6-6935-5106-a643-11385f95b6a3', 'country', p.id, 'Estados Unidos', NULL
FROM geography.countries p
WHERE p.iso2 = 'US'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Estados Unidos')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '95f936c2-8db9-59d0-adc5-bd606bf2bce7', cont.id, 'Uruguay', 'UY', 'URY', '598'
FROM geography.continents cont
WHERE cont.code = 'SA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'UY');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'cc56855c-5739-5b94-8afc-9c398bc322ab', 'country', p.id, 'en', 'Uruguay'
FROM geography.countries p
WHERE p.iso2 = 'UY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '57bb61dd-f5fc-500c-9a1b-c446c9262a4f', 'country', p.id, 'es', 'Uruguay'
FROM geography.countries p
WHERE p.iso2 = 'UY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'b2c5c16a-ff3c-5431-98bb-b65ad9a2cafd', 'country', p.id, 'pt-BR', 'Uruguai'
FROM geography.countries p
WHERE p.iso2 = 'UY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'd1414b62-91a8-55a2-a27f-0161b6aeb286', 'country', p.id, 'pt-PT', 'Uruguai'
FROM geography.countries p
WHERE p.iso2 = 'UY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '34c6a6a0-2a15-52cf-82a2-95ffc8c3df0f', 'country', p.id, 'Uruguai', NULL
FROM geography.countries p
WHERE p.iso2 = 'UY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Uruguai')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'b3b541be-f2f9-53e2-b839-0c3ba4606cab', cont.id, 'Uzbekistan', 'UZ', 'UZB', '998'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'UZ');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '22f5cc1b-881d-5fbd-8fb7-01effba73497', 'country', p.id, 'en', 'Uzbekistan'
FROM geography.countries p
WHERE p.iso2 = 'UZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '35c9b0b6-c077-55f8-9650-a9f2642f9295', 'country', p.id, 'es', 'Uzbekistán'
FROM geography.countries p
WHERE p.iso2 = 'UZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '396a405e-7659-5767-bff0-a91edde125cc', 'country', p.id, 'pt-BR', 'Uzbequistão'
FROM geography.countries p
WHERE p.iso2 = 'UZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '001fea69-d712-5d2c-be3f-a5ce759e2ee3', 'country', p.id, 'pt-PT', 'Usbequistão'
FROM geography.countries p
WHERE p.iso2 = 'UZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '707156bf-8390-561f-96cf-325f8e4a302c', 'country', p.id, 'Usbequistão', NULL
FROM geography.countries p
WHERE p.iso2 = 'UZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Usbequistão')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '110a937b-7d25-5a7c-952e-6466137d91fd', 'country', p.id, 'Uzbekistán', NULL
FROM geography.countries p
WHERE p.iso2 = 'UZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Uzbekistán')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '9a48fb90-980c-57cb-bfce-955f95de3543', 'country', p.id, 'Uzbequistão', NULL
FROM geography.countries p
WHERE p.iso2 = 'UZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Uzbequistão')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '01a7e094-3875-5c41-b3a1-c598a387127f', cont.id, 'Vatican', 'VA', 'VAT', '379'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'VA');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '0dd0bdda-c83e-5dc6-89f1-72adb470634f', 'country', p.id, 'en', 'Vatican City'
FROM geography.countries p
WHERE p.iso2 = 'VA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '8a43e2f8-cb5f-57d9-9553-5b8020c6f4e3', 'country', p.id, 'es', 'Ciudad del Vaticano'
FROM geography.countries p
WHERE p.iso2 = 'VA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '0be89b4f-b36a-5246-8daa-7322c0acba08', 'country', p.id, 'pt-BR', 'Cidade do Vaticano'
FROM geography.countries p
WHERE p.iso2 = 'VA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '16d67aae-8ca7-59bc-83f3-8458f38cf0d6', 'country', p.id, 'pt-PT', 'Cidade do Vaticano'
FROM geography.countries p
WHERE p.iso2 = 'VA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'f4703f79-1107-560f-9b76-ff1bedbe8477', 'country', p.id, 'Cidade do Vaticano', NULL
FROM geography.countries p
WHERE p.iso2 = 'VA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Cidade do Vaticano')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '50673763-314d-5be3-a456-c1cabeac2aeb', 'country', p.id, 'Ciudad del Vaticano', NULL
FROM geography.countries p
WHERE p.iso2 = 'VA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Ciudad del Vaticano')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'ff0db6be-7a6b-5744-9838-8e7458164914', 'country', p.id, 'Vatican City', NULL
FROM geography.countries p
WHERE p.iso2 = 'VA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Vatican City')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '363d7264-c1c4-525f-b54d-66cb92b7cc64', cont.id, 'Saint Vincent and the Grenadines', 'VC', 'VCT', '+1-784'
FROM geography.continents cont
WHERE cont.code = 'NA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'VC');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'e3b1ec7f-5313-55e8-a834-0b13a395d2a7', 'country', p.id, 'en', 'St. Vincent & Grenadines'
FROM geography.countries p
WHERE p.iso2 = 'VC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'faa16321-0e0c-55a1-9538-13d404f11c57', 'country', p.id, 'es', 'San Vicente y las Granadinas'
FROM geography.countries p
WHERE p.iso2 = 'VC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '0472defa-bb45-5526-92d8-ee0a49e98e51', 'country', p.id, 'pt-BR', 'São Vicente e Granadinas'
FROM geography.countries p
WHERE p.iso2 = 'VC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '51f42f7e-249d-5318-9385-2620d42e6424', 'country', p.id, 'pt-PT', 'São Vicente e Granadinas'
FROM geography.countries p
WHERE p.iso2 = 'VC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '28521a5a-fce0-51b5-aca4-d09a018d8dac', 'country', p.id, 'San Vicente y las Granadinas', NULL
FROM geography.countries p
WHERE p.iso2 = 'VC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('San Vicente y las Granadinas')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '96e9c64f-f6a4-562a-99b1-fc27709b3062', 'country', p.id, 'St. Vincent & Grenadines', NULL
FROM geography.countries p
WHERE p.iso2 = 'VC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('St. Vincent & Grenadines')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '186ce7e7-694f-59a1-b53c-5907176b791b', 'country', p.id, 'São Vicente e Granadinas', NULL
FROM geography.countries p
WHERE p.iso2 = 'VC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('São Vicente e Granadinas')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '1c1e0897-c245-5558-8785-2c950aebf3ef', cont.id, 'Venezuela', 'VE', 'VEN', '58'
FROM geography.continents cont
WHERE cont.code = 'SA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'VE');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'c098e5a0-eae9-504a-b063-195ec179e122', 'country', p.id, 'en', 'Venezuela'
FROM geography.countries p
WHERE p.iso2 = 'VE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '62c1401f-74ef-5696-b4e8-46ec09e27cfe', 'country', p.id, 'es', 'Venezuela'
FROM geography.countries p
WHERE p.iso2 = 'VE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '6f8cb983-6789-53b3-a872-ccf1a3b7676d', 'country', p.id, 'pt-BR', 'Venezuela'
FROM geography.countries p
WHERE p.iso2 = 'VE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'ad971682-525a-5628-b874-363d33928903', 'country', p.id, 'pt-PT', 'Venezuela'
FROM geography.countries p
WHERE p.iso2 = 'VE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '7c26ed30-65cd-5cad-b6ea-7272e1266531', cont.id, 'British Virgin Islands', 'VG', 'VGB', '+1-284'
FROM geography.continents cont
WHERE cont.code = 'NA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'VG');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '78da63c4-26ec-5a8e-b042-05d14d6647e7', 'country', p.id, 'en', 'British Virgin Islands'
FROM geography.countries p
WHERE p.iso2 = 'VG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '2b0d4b2b-77e2-5aca-9871-efc577273d8a', 'country', p.id, 'es', 'Islas Vírgenes Británicas'
FROM geography.countries p
WHERE p.iso2 = 'VG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'de72daef-997a-5e84-88ba-c0767806e7a7', 'country', p.id, 'pt-BR', 'Ilhas Virgens Britânicas'
FROM geography.countries p
WHERE p.iso2 = 'VG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '4961b198-5a79-5226-b614-5a77604bea86', 'country', p.id, 'pt-PT', 'Ilhas Virgens Britânicas'
FROM geography.countries p
WHERE p.iso2 = 'VG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'd4023f1a-ec39-54e1-b8f1-bd64f510a112', 'country', p.id, 'Ilhas Virgens Britânicas', NULL
FROM geography.countries p
WHERE p.iso2 = 'VG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Ilhas Virgens Britânicas')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '1bdb4319-67e5-5553-9d9b-587facb4606f', 'country', p.id, 'Islas Vírgenes Británicas', NULL
FROM geography.countries p
WHERE p.iso2 = 'VG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Islas Vírgenes Británicas')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '5b15e8c2-e5da-54f3-a574-2bf40c92668b', cont.id, 'U.S. Virgin Islands', 'VI', 'VIR', '+1-340'
FROM geography.continents cont
WHERE cont.code = 'NA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'VI');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '4f2a5901-b1fc-5128-93b5-55ac7f0bac65', 'country', p.id, 'en', 'U.S. Virgin Islands'
FROM geography.countries p
WHERE p.iso2 = 'VI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '15d6b782-41bf-56aa-984e-1a334854fea1', 'country', p.id, 'es', 'Islas Vírgenes de EE. UU.'
FROM geography.countries p
WHERE p.iso2 = 'VI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'b881c409-ac21-58ed-95b4-90dc95b4e4d0', 'country', p.id, 'pt-BR', 'Ilhas Virgens Americanas'
FROM geography.countries p
WHERE p.iso2 = 'VI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '1d4b8d7d-426c-550e-addf-ddb75905598d', 'country', p.id, 'pt-PT', 'Ilhas Virgens dos EUA'
FROM geography.countries p
WHERE p.iso2 = 'VI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '70f8971f-0469-5316-8535-d029592f1c25', 'country', p.id, 'Ilhas Virgens Americanas', NULL
FROM geography.countries p
WHERE p.iso2 = 'VI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Ilhas Virgens Americanas')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '93ff57b6-96bf-532c-a5bd-75440a81e23d', 'country', p.id, 'Ilhas Virgens dos EUA', NULL
FROM geography.countries p
WHERE p.iso2 = 'VI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Ilhas Virgens dos EUA')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'c69c0711-225d-5beb-96ca-ac4e35104111', 'country', p.id, 'Islas Vírgenes de EE. UU.', NULL
FROM geography.countries p
WHERE p.iso2 = 'VI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Islas Vírgenes de EE. UU.')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '1553e44d-889a-592f-82ae-ccdaedf0d022', cont.id, 'Vietnam', 'VN', 'VNM', '84'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'VN');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '7f563f78-82c6-5098-9eec-b40a012eff6c', 'country', p.id, 'en', 'Vietnam'
FROM geography.countries p
WHERE p.iso2 = 'VN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '541227ae-1df3-5cd0-9d0e-4007ef4183c8', 'country', p.id, 'es', 'Vietnam'
FROM geography.countries p
WHERE p.iso2 = 'VN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '17ce1b88-0de1-5f9c-921c-f65c23c64e06', 'country', p.id, 'pt-BR', 'Vietnã'
FROM geography.countries p
WHERE p.iso2 = 'VN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '44d52c4a-8312-5de4-a21b-d42602baf18c', 'country', p.id, 'pt-PT', 'Vietname'
FROM geography.countries p
WHERE p.iso2 = 'VN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'ed4958ba-3274-5116-a6fa-378d6d1c4e3e', 'country', p.id, 'Vietname', NULL
FROM geography.countries p
WHERE p.iso2 = 'VN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Vietname')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '5c933210-aa0d-5e47-9e11-74cb3d04f057', 'country', p.id, 'Vietnã', NULL
FROM geography.countries p
WHERE p.iso2 = 'VN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Vietnã')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '4b65b1ca-1dde-51e2-ae96-b123d90e340d', cont.id, 'Vanuatu', 'VU', 'VUT', '678'
FROM geography.continents cont
WHERE cont.code = 'OC'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'VU');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'e6626218-1b3f-5d80-9faa-6d5442220e0f', 'country', p.id, 'en', 'Vanuatu'
FROM geography.countries p
WHERE p.iso2 = 'VU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '52d24e89-5b42-5ef6-b255-237ad0ef2e4f', 'country', p.id, 'es', 'Vanuatu'
FROM geography.countries p
WHERE p.iso2 = 'VU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'aca53293-adb0-5760-a9df-6d20dd5b59e4', 'country', p.id, 'pt-BR', 'Vanuatu'
FROM geography.countries p
WHERE p.iso2 = 'VU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '47b91b6e-de9f-5061-b195-10c8410dc3be', 'country', p.id, 'pt-PT', 'Vanuatu'
FROM geography.countries p
WHERE p.iso2 = 'VU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '336d9035-786f-5335-8918-1e26c2b94781', cont.id, 'Wallis and Futuna', 'WF', 'WLF', '681'
FROM geography.continents cont
WHERE cont.code = 'OC'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'WF');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'ff6a862c-d70d-5f3d-9d3b-7c62d212b145', 'country', p.id, 'en', 'Wallis & Futuna'
FROM geography.countries p
WHERE p.iso2 = 'WF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '55e03a0c-c322-5092-ac43-cec2b70a8137', 'country', p.id, 'es', 'Wallis y Futuna'
FROM geography.countries p
WHERE p.iso2 = 'WF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '2d355744-ff50-5efa-807b-0641c68cdd2c', 'country', p.id, 'pt-BR', 'Wallis e Futuna'
FROM geography.countries p
WHERE p.iso2 = 'WF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '821e5e8b-f731-5ce3-878c-ea237a189b18', 'country', p.id, 'pt-PT', 'Wallis e Futuna'
FROM geography.countries p
WHERE p.iso2 = 'WF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'e2dfb95e-4be1-5748-8444-b50a39ee0524', 'country', p.id, 'Wallis & Futuna', NULL
FROM geography.countries p
WHERE p.iso2 = 'WF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Wallis & Futuna')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'f7399dd4-a1d6-560a-bd0c-c00ffb97912b', 'country', p.id, 'Wallis e Futuna', NULL
FROM geography.countries p
WHERE p.iso2 = 'WF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Wallis e Futuna')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '29ae52a3-9342-5511-bf39-5b4615efd92c', 'country', p.id, 'Wallis y Futuna', NULL
FROM geography.countries p
WHERE p.iso2 = 'WF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Wallis y Futuna')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'df457d8c-3405-576b-8f01-83725f757c54', cont.id, 'Samoa', 'WS', 'WSM', '685'
FROM geography.continents cont
WHERE cont.code = 'OC'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'WS');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '79e57c47-17e8-5142-8f45-6bf457ce8444', 'country', p.id, 'en', 'Samoa'
FROM geography.countries p
WHERE p.iso2 = 'WS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'b3ae295f-4eb7-51c4-b22e-95223250fb18', 'country', p.id, 'es', 'Samoa'
FROM geography.countries p
WHERE p.iso2 = 'WS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'b4e266c7-e42a-5059-b9eb-c01cfd26a3d9', 'country', p.id, 'pt-BR', 'Samoa'
FROM geography.countries p
WHERE p.iso2 = 'WS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '66d2ccd4-7035-5d53-b618-d31615c200c4', 'country', p.id, 'pt-PT', 'Samoa'
FROM geography.countries p
WHERE p.iso2 = 'WS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'e9fdcc52-48af-5bf6-990e-0b7588392028', cont.id, 'Yemen', 'YE', 'YEM', '967'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'YE');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '977318c3-fa69-57b3-bda9-d7c80fdb7fed', 'country', p.id, 'en', 'Yemen'
FROM geography.countries p
WHERE p.iso2 = 'YE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'd901add1-76e5-568b-871a-d007d4cd5d60', 'country', p.id, 'es', 'Yemen'
FROM geography.countries p
WHERE p.iso2 = 'YE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'ce5a6c28-f454-5d8f-9beb-c3211e0d6d7d', 'country', p.id, 'pt-BR', 'Iêmen'
FROM geography.countries p
WHERE p.iso2 = 'YE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'b643548d-2431-5ced-8338-dcb64415410c', 'country', p.id, 'pt-PT', 'Iémen'
FROM geography.countries p
WHERE p.iso2 = 'YE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '92b33b69-ced5-53f6-9ef1-4209e85394bb', 'country', p.id, 'Iémen', NULL
FROM geography.countries p
WHERE p.iso2 = 'YE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Iémen')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '5d978e1e-7d6a-5021-a0d2-1bb8cea9e90a', 'country', p.id, 'Iêmen', NULL
FROM geography.countries p
WHERE p.iso2 = 'YE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Iêmen')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'c4b927d3-5ac4-51d8-8517-c38267bfb679', cont.id, 'Mayotte', 'YT', 'MYT', '262'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'YT');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '9d4ecff9-57ab-5bee-84ee-3b27a985fe02', 'country', p.id, 'en', 'Mayotte'
FROM geography.countries p
WHERE p.iso2 = 'YT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '6576b4c3-0802-5d3b-9496-6ab48af7e96f', 'country', p.id, 'es', 'Mayotte'
FROM geography.countries p
WHERE p.iso2 = 'YT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'e859b500-b264-502c-b52a-7bcf3d2279c4', 'country', p.id, 'pt-BR', 'Mayotte'
FROM geography.countries p
WHERE p.iso2 = 'YT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '5c1322a0-a390-5fc6-929a-e7388bfc480f', 'country', p.id, 'pt-PT', 'Maiote'
FROM geography.countries p
WHERE p.iso2 = 'YT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '1b16a63c-3eb2-5ffd-a3fc-83b7e13ea2b3', 'country', p.id, 'Maiote', NULL
FROM geography.countries p
WHERE p.iso2 = 'YT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Maiote')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '0c6e81d2-c1ee-5fcc-ab11-c9adfc1ebdc7', cont.id, 'South Africa', 'ZA', 'ZAF', '27'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'ZA');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '82f6b022-6427-5852-9265-63b9439fdff6', 'country', p.id, 'en', 'South Africa'
FROM geography.countries p
WHERE p.iso2 = 'ZA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '5d6ec04f-eed2-55bc-8821-acbb0bfd55e5', 'country', p.id, 'es', 'Sudáfrica'
FROM geography.countries p
WHERE p.iso2 = 'ZA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '2bbcc2bb-c23d-597d-9252-eda25886bf8e', 'country', p.id, 'pt-BR', 'África do Sul'
FROM geography.countries p
WHERE p.iso2 = 'ZA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '8f3a05b2-ddfe-53ef-abec-ab761782482d', 'country', p.id, 'pt-PT', 'África do Sul'
FROM geography.countries p
WHERE p.iso2 = 'ZA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'e078f092-5e39-593b-ae9c-b3dc7e07c1ff', 'country', p.id, 'Sudáfrica', NULL
FROM geography.countries p
WHERE p.iso2 = 'ZA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Sudáfrica')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '85483601-f787-51f5-9409-c7398a4ec477', 'country', p.id, 'África do Sul', NULL
FROM geography.countries p
WHERE p.iso2 = 'ZA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('África do Sul')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '090ccaef-6c76-5b5b-b6fd-6281305edbd0', cont.id, 'Zambia', 'ZM', 'ZMB', '260'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'ZM');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '8ca99921-1547-5ee5-bf19-a4ab368fbe39', 'country', p.id, 'en', 'Zambia'
FROM geography.countries p
WHERE p.iso2 = 'ZM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '4a446069-dd3d-5870-8fa7-b120d722f51d', 'country', p.id, 'es', 'Zambia'
FROM geography.countries p
WHERE p.iso2 = 'ZM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '8da70003-cb7b-53b0-a6c2-dadc363eb0e6', 'country', p.id, 'pt-BR', 'Zâmbia'
FROM geography.countries p
WHERE p.iso2 = 'ZM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '41ae08b9-82fa-5368-b009-794ba4814966', 'country', p.id, 'pt-PT', 'Zâmbia'
FROM geography.countries p
WHERE p.iso2 = 'ZM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '9f94dbc0-9136-518e-b271-1ffaec77df60', 'country', p.id, 'Zâmbia', NULL
FROM geography.countries p
WHERE p.iso2 = 'ZM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Zâmbia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '20a44acd-3cfd-5497-9eee-718b4d27b1c8', cont.id, 'Zimbabwe', 'ZW', 'ZWE', '263'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'ZW');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '3040040b-5635-5955-9257-0ca57899f2b6', 'country', p.id, 'en', 'Zimbabwe'
FROM geography.countries p
WHERE p.iso2 = 'ZW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'fd08e52f-f142-559b-ac06-dc7180909e2c', 'country', p.id, 'es', 'Zimbabue'
FROM geography.countries p
WHERE p.iso2 = 'ZW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '4f750143-96aa-5367-b674-c25ea23c44cb', 'country', p.id, 'pt-BR', 'Zimbábue'
FROM geography.countries p
WHERE p.iso2 = 'ZW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'e23e2820-05aa-549b-8517-0707c48a6c13', 'country', p.id, 'pt-PT', 'Zimbabué'
FROM geography.countries p
WHERE p.iso2 = 'ZW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'd1c8a99e-9f42-5563-a8bf-272cf12cb4db', 'country', p.id, 'Zimbabue', NULL
FROM geography.countries p
WHERE p.iso2 = 'ZW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Zimbabue')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '7022f92c-a4fe-5c7b-92f0-230d61d367d5', 'country', p.id, 'Zimbabué', NULL
FROM geography.countries p
WHERE p.iso2 = 'ZW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Zimbabué')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '9c174f08-51c2-570d-ab8b-f0a660141728', 'country', p.id, 'Zimbábue', NULL
FROM geography.countries p
WHERE p.iso2 = 'ZW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Zimbábue')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '2c8675fd-5320-5486-9d30-0ec27db41aff', cont.id, 'Serbia and Montenegro', 'CS', 'SCG', '381'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'CS');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'f97ab14d-01be-5dc6-acb4-8b0f21ff89a7', 'country', p.id, 'en', 'Serbia and Montenegro'
FROM geography.countries p
WHERE p.iso2 = 'CS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'd409620f-95e2-548c-8cba-698812165182', 'country', p.id, 'es', 'Serbia and Montenegro'
FROM geography.countries p
WHERE p.iso2 = 'CS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '04cdea68-b02c-5e60-b9c3-79b1959f4bab', 'country', p.id, 'pt-BR', 'Serbia and Montenegro'
FROM geography.countries p
WHERE p.iso2 = 'CS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '6892fe5d-6562-5912-a630-29722a7401ff', 'country', p.id, 'pt-PT', 'Serbia and Montenegro'
FROM geography.countries p
WHERE p.iso2 = 'CS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'd9281232-8204-59d6-a041-ee481a4a1e5a', cont.id, 'Netherlands Antilles', 'AN', 'ANT', '599'
FROM geography.continents cont
WHERE cont.code = 'NA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'AN');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '9d657994-7535-536d-9450-9e6f129b9a04', 'country', p.id, 'en', 'Netherlands Antilles'
FROM geography.countries p
WHERE p.iso2 = 'AN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'b3d64737-9231-530c-b451-a2051a2775a7', 'country', p.id, 'es', 'Netherlands Antilles'
FROM geography.countries p
WHERE p.iso2 = 'AN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '78dd7a20-2edd-5f97-9284-9fc39e2686d6', 'country', p.id, 'pt-BR', 'Netherlands Antilles'
FROM geography.countries p
WHERE p.iso2 = 'AN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'f04a058a-4aef-5d6c-8432-bfab2a54a99e', 'country', p.id, 'pt-PT', 'Netherlands Antilles'
FROM geography.countries p
WHERE p.iso2 = 'AN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-PT'
  );
COMMIT;
