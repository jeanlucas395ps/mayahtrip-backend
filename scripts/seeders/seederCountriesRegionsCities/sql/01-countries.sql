-- Países + traduções en/es/pt-BR. Fonte: GeoNames countryInfo + umpirsky/country-list.
BEGIN;
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '51668fdd-87b0-5096-954d-87bc1ae1ab4d', cont.id, 'Andorra', 'AD', 'AND', '376'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'AD');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '1a290d33-9032-5889-b876-e209aac8eafb', 'country', p.id, 'en', 'Andorra'
FROM geography.countries p
WHERE p.iso2 = 'AD'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '85cf7847-4729-5069-ae7a-46c79495265f', 'country', p.id, 'es', 'Andorra'
FROM geography.countries p
WHERE p.iso2 = 'AD'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '9dec69cc-ff7a-5ff7-af13-ee5665b53ee4', 'country', p.id, 'pt-BR', 'Andorra'
FROM geography.countries p
WHERE p.iso2 = 'AD'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '84c75f1f-f045-5261-b86e-3f0ff91aa26f', cont.id, 'United Arab Emirates', 'AE', 'ARE', '971'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'AE');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '0eba7af9-b327-5347-b3c7-1c9bac8347dd', 'country', p.id, 'en', 'United Arab Emirates'
FROM geography.countries p
WHERE p.iso2 = 'AE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '729c5660-9e10-584d-a5c4-5f696642709d', 'country', p.id, 'es', 'Emiratos Árabes Unidos'
FROM geography.countries p
WHERE p.iso2 = 'AE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'e55f46c4-ab58-50bb-8852-1f43150e2264', 'country', p.id, 'pt-BR', 'Emirados Árabes Unidos'
FROM geography.countries p
WHERE p.iso2 = 'AE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'e7eb4e71-e763-50e0-ae68-713b91e18a55', 'country', p.id, 'Emiratos Árabes Unidos', NULL
FROM geography.countries p
WHERE p.iso2 = 'AE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Emiratos Árabes Unidos')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'c358c19c-56a5-59d1-8707-32667119028b', 'country', p.id, 'Emirados Árabes Unidos', NULL
FROM geography.countries p
WHERE p.iso2 = 'AE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Emirados Árabes Unidos')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '0d98762c-6508-5ea1-994d-f743497a00ce', cont.id, 'Afghanistan', 'AF', 'AFG', '93'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'AF');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '1eed36b1-081d-59c6-9574-81c30671748b', 'country', p.id, 'en', 'Afghanistan'
FROM geography.countries p
WHERE p.iso2 = 'AF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '8dd33346-b095-5667-aa13-22270d98545f', 'country', p.id, 'es', 'Afganistán'
FROM geography.countries p
WHERE p.iso2 = 'AF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'af83db21-1290-519a-ba52-acc1d93c9a01', 'country', p.id, 'pt-BR', 'Afeganistão'
FROM geography.countries p
WHERE p.iso2 = 'AF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'c4bf3cd7-99ff-52c4-b9d8-e021ed5e8064', 'country', p.id, 'Afganistán', NULL
FROM geography.countries p
WHERE p.iso2 = 'AF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Afganistán')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '567bc87a-ad59-5da3-b1f6-46981156ae2a', 'country', p.id, 'Afeganistão', NULL
FROM geography.countries p
WHERE p.iso2 = 'AF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Afeganistão')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'beaf97bb-b0c9-51b3-bff0-8c1cb5bbb155', cont.id, 'Antigua and Barbuda', 'AG', 'ATG', '+1-268'
FROM geography.continents cont
WHERE cont.code = 'NA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'AG');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '79ac740a-820b-54c7-8b04-9b7712409dbf', 'country', p.id, 'en', 'Antigua & Barbuda'
FROM geography.countries p
WHERE p.iso2 = 'AG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '6711971a-9113-514e-ac7a-746dad7ffd1a', 'country', p.id, 'es', 'Antigua y Barbuda'
FROM geography.countries p
WHERE p.iso2 = 'AG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'e5a9d670-c606-5da8-91a0-543f4a3a1868', 'country', p.id, 'pt-BR', 'Antígua e Barbuda'
FROM geography.countries p
WHERE p.iso2 = 'AG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '7db7b5ed-e994-5a61-bc39-0c10c484cd80', 'country', p.id, 'Antigua & Barbuda', NULL
FROM geography.countries p
WHERE p.iso2 = 'AG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Antigua & Barbuda')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '05006900-8d21-5804-8b67-972ce9937a77', 'country', p.id, 'Antigua y Barbuda', NULL
FROM geography.countries p
WHERE p.iso2 = 'AG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Antigua y Barbuda')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '57bb429a-17e0-520b-9302-bcaf72610f56', 'country', p.id, 'Antígua e Barbuda', NULL
FROM geography.countries p
WHERE p.iso2 = 'AG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Antígua e Barbuda')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '675ac038-a1ec-50eb-a3ba-23a162cb48bd', cont.id, 'Anguilla', 'AI', 'AIA', '+1-264'
FROM geography.continents cont
WHERE cont.code = 'NA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'AI');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'f178a418-91f7-5345-8995-ccddb4c41e3d', 'country', p.id, 'en', 'Anguilla'
FROM geography.countries p
WHERE p.iso2 = 'AI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'a7c35346-59f5-5a9c-b7d2-30df9f504a57', 'country', p.id, 'es', 'Anguila'
FROM geography.countries p
WHERE p.iso2 = 'AI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '4d01809c-760b-573b-992d-734c120b9955', 'country', p.id, 'pt-BR', 'Anguila'
FROM geography.countries p
WHERE p.iso2 = 'AI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '30e97db4-044d-54bc-b600-f4357cf8d9d7', 'country', p.id, 'Anguila', NULL
FROM geography.countries p
WHERE p.iso2 = 'AI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Anguila')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '11e29809-6800-50ff-bca1-7dbafdc050ca', cont.id, 'Albania', 'AL', 'ALB', '355'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'AL');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '8eb122d6-3af8-5e56-bba6-7d52717af44b', 'country', p.id, 'en', 'Albania'
FROM geography.countries p
WHERE p.iso2 = 'AL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '9ec7c415-cbe6-55e8-8190-a2f09956a58a', 'country', p.id, 'es', 'Albania'
FROM geography.countries p
WHERE p.iso2 = 'AL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '815b238e-079c-547b-a144-578f1d0fce56', 'country', p.id, 'pt-BR', 'Albânia'
FROM geography.countries p
WHERE p.iso2 = 'AL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '8a27e50e-e064-565e-b100-aa7310b9acaf', 'country', p.id, 'Albânia', NULL
FROM geography.countries p
WHERE p.iso2 = 'AL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Albânia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'df08b7ce-a7ce-5e49-b835-2858fe963720', cont.id, 'Armenia', 'AM', 'ARM', '374'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'AM');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'e996c159-d0d1-53db-ae34-665f51ae2acd', 'country', p.id, 'en', 'Armenia'
FROM geography.countries p
WHERE p.iso2 = 'AM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '80f5b83c-8ccd-5a70-86a8-7367755cc527', 'country', p.id, 'es', 'Armenia'
FROM geography.countries p
WHERE p.iso2 = 'AM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '70269195-b803-5acf-a364-0b4e33fced7c', 'country', p.id, 'pt-BR', 'Armênia'
FROM geography.countries p
WHERE p.iso2 = 'AM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '30a16136-4f24-5e42-bdee-5448d95013bc', 'country', p.id, 'Armênia', NULL
FROM geography.countries p
WHERE p.iso2 = 'AM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Armênia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '3db43360-799f-55d1-93e6-85c1f35ac734', cont.id, 'Angola', 'AO', 'AGO', '244'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'AO');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'c08d235b-2057-5a4b-9805-d2cbd67fbdd4', 'country', p.id, 'en', 'Angola'
FROM geography.countries p
WHERE p.iso2 = 'AO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'a9851e6c-bee9-528b-bfe6-96ec61b39512', 'country', p.id, 'es', 'Angola'
FROM geography.countries p
WHERE p.iso2 = 'AO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '042a715c-4280-5f8d-9508-8250e6336bed', 'country', p.id, 'pt-BR', 'Angola'
FROM geography.countries p
WHERE p.iso2 = 'AO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'fdd6cb56-6557-57c2-a890-a07dd9c6ee68', cont.id, 'Antarctica', 'AQ', 'ATA', NULL
FROM geography.continents cont
WHERE cont.code = 'AN'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'AQ');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'ba9f9561-f9ad-5e06-a7b2-552dc6b4cb6c', 'country', p.id, 'en', 'Antarctica'
FROM geography.countries p
WHERE p.iso2 = 'AQ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'e5316eb1-8908-5479-b17a-83579c751a3c', 'country', p.id, 'es', 'Antártida'
FROM geography.countries p
WHERE p.iso2 = 'AQ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '64d0aa43-3b47-5563-b695-14204572d9e3', 'country', p.id, 'pt-BR', 'Antártida'
FROM geography.countries p
WHERE p.iso2 = 'AQ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'e1705ce1-643f-5cab-835b-dcdb99ded8c8', 'country', p.id, 'Antártida', NULL
FROM geography.countries p
WHERE p.iso2 = 'AQ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Antártida')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '11f46383-bde6-56d9-a966-d3eff1ec1e47', cont.id, 'Argentina', 'AR', 'ARG', '54'
FROM geography.continents cont
WHERE cont.code = 'SA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'AR');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'f9b2f42d-9918-5f78-98ce-c1902ef79299', 'country', p.id, 'en', 'Argentina'
FROM geography.countries p
WHERE p.iso2 = 'AR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'e5a51dd9-5576-549a-9f57-ef790f3d9c22', 'country', p.id, 'es', 'Argentina'
FROM geography.countries p
WHERE p.iso2 = 'AR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '82825aaa-8349-5587-bb3d-6d4d9f5b1f40', 'country', p.id, 'pt-BR', 'Argentina'
FROM geography.countries p
WHERE p.iso2 = 'AR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'd22f2ce5-0115-57dc-8e33-27469e615d4d', cont.id, 'American Samoa', 'AS', 'ASM', '+1-684'
FROM geography.continents cont
WHERE cont.code = 'OC'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'AS');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '9b8cd240-6cc3-52d1-b00a-d5f9e5c49c05', 'country', p.id, 'en', 'American Samoa'
FROM geography.countries p
WHERE p.iso2 = 'AS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'bd807a22-2f9e-5138-85c6-fbb54a7f7f89', 'country', p.id, 'es', 'Samoa Americana'
FROM geography.countries p
WHERE p.iso2 = 'AS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '2c7753f0-c636-52db-9799-bcca95e5c947', 'country', p.id, 'pt-BR', 'Samoa Americana'
FROM geography.countries p
WHERE p.iso2 = 'AS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '0bbc949e-8ded-565f-98c0-6feed53b7ed9', 'country', p.id, 'Samoa Americana', NULL
FROM geography.countries p
WHERE p.iso2 = 'AS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Samoa Americana')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '8d1aaaf4-d7ae-58d7-b938-12335fe72ce8', cont.id, 'Austria', 'AT', 'AUT', '43'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'AT');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '84eb0a10-cde9-5135-85fc-0e398f37178c', 'country', p.id, 'en', 'Austria'
FROM geography.countries p
WHERE p.iso2 = 'AT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '55f3127f-148a-5a01-80d5-c32d317ef810', 'country', p.id, 'es', 'Austria'
FROM geography.countries p
WHERE p.iso2 = 'AT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'ae114b94-d5b2-5c02-9a2e-872338a9c01d', 'country', p.id, 'pt-BR', 'Áustria'
FROM geography.countries p
WHERE p.iso2 = 'AT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '90a01a68-e0dc-57f4-9c09-860e03a0eb49', 'country', p.id, 'Áustria', NULL
FROM geography.countries p
WHERE p.iso2 = 'AT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Áustria')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '411c5f80-773d-5613-a409-cf05de26121e', cont.id, 'Australia', 'AU', 'AUS', '61'
FROM geography.continents cont
WHERE cont.code = 'OC'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'AU');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '2feba46c-3f37-5e0a-b89c-d8479fa38365', 'country', p.id, 'en', 'Australia'
FROM geography.countries p
WHERE p.iso2 = 'AU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '651d19c1-0e67-51dd-ab86-5af61e7b2574', 'country', p.id, 'es', 'Australia'
FROM geography.countries p
WHERE p.iso2 = 'AU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '68282cdd-1b07-5bb0-8531-06396862e7f4', 'country', p.id, 'pt-BR', 'Austrália'
FROM geography.countries p
WHERE p.iso2 = 'AU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '41a5bc85-4f64-51ef-ae22-6d43bf5166eb', 'country', p.id, 'Austrália', NULL
FROM geography.countries p
WHERE p.iso2 = 'AU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Austrália')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '2ee346fd-de54-57c6-8920-b99c87036826', cont.id, 'Aruba', 'AW', 'ABW', '297'
FROM geography.continents cont
WHERE cont.code = 'NA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'AW');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '52eaac61-a12a-5607-a443-49b9729e6c70', 'country', p.id, 'en', 'Aruba'
FROM geography.countries p
WHERE p.iso2 = 'AW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'cbd956e7-6f2e-563c-8f18-5f4192927fd3', 'country', p.id, 'es', 'Aruba'
FROM geography.countries p
WHERE p.iso2 = 'AW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '0007ea48-5c10-5c1c-9efa-1a2f9b09dade', 'country', p.id, 'pt-BR', 'Aruba'
FROM geography.countries p
WHERE p.iso2 = 'AW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'c4b3d959-c8f8-5ea2-9ba7-e09de7a345d7', cont.id, 'Aland Islands', 'AX', 'ALA', '+358-18'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'AX');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '42f4eacb-2711-5dd3-9026-7ed46a7c8492', 'country', p.id, 'en', 'Åland Islands'
FROM geography.countries p
WHERE p.iso2 = 'AX'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '983f7ab1-d1e8-5779-b997-807288f911c9', 'country', p.id, 'es', 'Islas Åland'
FROM geography.countries p
WHERE p.iso2 = 'AX'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '6ee4ac7f-27bc-5528-80cb-48843e91f2cd', 'country', p.id, 'pt-BR', 'Ilhas Aland'
FROM geography.countries p
WHERE p.iso2 = 'AX'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '80891fdf-9264-5314-88df-fe585a19732d', 'country', p.id, 'Åland Islands', NULL
FROM geography.countries p
WHERE p.iso2 = 'AX'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Åland Islands')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'ade21dbc-b72d-5cb8-b963-e6526a357d28', 'country', p.id, 'Islas Åland', NULL
FROM geography.countries p
WHERE p.iso2 = 'AX'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Islas Åland')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '6348146e-b1ad-59fc-acaf-c7a41faee03a', 'country', p.id, 'Ilhas Aland', NULL
FROM geography.countries p
WHERE p.iso2 = 'AX'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Ilhas Aland')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '1afc6ea0-1338-5e1a-abbf-c7a31a08d08d', cont.id, 'Azerbaijan', 'AZ', 'AZE', '994'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'AZ');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'cd3f2ada-1ae5-5102-ad72-e7d19878101d', 'country', p.id, 'en', 'Azerbaijan'
FROM geography.countries p
WHERE p.iso2 = 'AZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '31b64bcc-ffa3-5e96-ad15-e546e6b34a51', 'country', p.id, 'es', 'Azerbaiyán'
FROM geography.countries p
WHERE p.iso2 = 'AZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '3cd70d35-e1ed-52fa-bbb8-e2eebb9ebe19', 'country', p.id, 'pt-BR', 'Azerbaijão'
FROM geography.countries p
WHERE p.iso2 = 'AZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'ddc5fd30-4661-540b-8ed9-6b5e77b54355', 'country', p.id, 'Azerbaiyán', NULL
FROM geography.countries p
WHERE p.iso2 = 'AZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Azerbaiyán')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '33ca09d4-61fc-510a-8083-ff8091d702cb', 'country', p.id, 'Azerbaijão', NULL
FROM geography.countries p
WHERE p.iso2 = 'AZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Azerbaijão')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '47209f50-c10d-5283-bb3c-02cc2828b4d9', cont.id, 'Bosnia and Herzegovina', 'BA', 'BIH', '387'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'BA');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'ea761e95-ad70-5a82-93b8-9e1d3d5b5929', 'country', p.id, 'en', 'Bosnia & Herzegovina'
FROM geography.countries p
WHERE p.iso2 = 'BA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '044d020e-221d-5360-af59-9942429dd46c', 'country', p.id, 'es', 'Bosnia y Herzegovina'
FROM geography.countries p
WHERE p.iso2 = 'BA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'e064d759-f35e-582b-876f-8263bda279e0', 'country', p.id, 'pt-BR', 'Bósnia e Herzegovina'
FROM geography.countries p
WHERE p.iso2 = 'BA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'e1b91d99-cfbd-5e07-9d7f-6c9074c8a3e0', 'country', p.id, 'Bosnia & Herzegovina', NULL
FROM geography.countries p
WHERE p.iso2 = 'BA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Bosnia & Herzegovina')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '488927db-fe72-554f-b40a-a74d79a7e7df', 'country', p.id, 'Bosnia y Herzegovina', NULL
FROM geography.countries p
WHERE p.iso2 = 'BA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Bosnia y Herzegovina')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'dfdaa06f-69a8-555d-9efc-af5a01e0a32d', 'country', p.id, 'Bósnia e Herzegovina', NULL
FROM geography.countries p
WHERE p.iso2 = 'BA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Bósnia e Herzegovina')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '942ffbb6-bf9d-54d5-9d75-2f1a95a95702', cont.id, 'Barbados', 'BB', 'BRB', '+1-246'
FROM geography.continents cont
WHERE cont.code = 'NA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'BB');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '1e35bfc9-5c0d-56a5-931f-a8c3b7288c5a', 'country', p.id, 'en', 'Barbados'
FROM geography.countries p
WHERE p.iso2 = 'BB'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'e272ad85-51b3-522e-99e2-7d826050849e', 'country', p.id, 'es', 'Barbados'
FROM geography.countries p
WHERE p.iso2 = 'BB'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '542b502e-a654-5156-8f09-bff477d9e1ff', 'country', p.id, 'pt-BR', 'Barbados'
FROM geography.countries p
WHERE p.iso2 = 'BB'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'b10fbd4e-a1c0-5403-89bd-492245f9e656', cont.id, 'Bangladesh', 'BD', 'BGD', '880'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'BD');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '7479b825-262a-5b45-8ee5-833403e95a2f', 'country', p.id, 'en', 'Bangladesh'
FROM geography.countries p
WHERE p.iso2 = 'BD'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '06accedf-2d77-5582-b2bc-319b489b9fd1', 'country', p.id, 'es', 'Bangladés'
FROM geography.countries p
WHERE p.iso2 = 'BD'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'd77a4f32-34c4-5267-ab22-21799cb5277d', 'country', p.id, 'pt-BR', 'Bangladesh'
FROM geography.countries p
WHERE p.iso2 = 'BD'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '27219677-3e03-5072-90dd-0da3b9440550', 'country', p.id, 'Bangladés', NULL
FROM geography.countries p
WHERE p.iso2 = 'BD'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Bangladés')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'c7938dc4-af80-5591-b04a-73b50d9aae01', cont.id, 'Belgium', 'BE', 'BEL', '32'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'BE');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'ee3e0c1d-decf-57f0-a6df-1dd2c919f4ce', 'country', p.id, 'en', 'Belgium'
FROM geography.countries p
WHERE p.iso2 = 'BE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'a15e8e31-8d45-5ebb-98a8-292794d488bc', 'country', p.id, 'es', 'Bélgica'
FROM geography.countries p
WHERE p.iso2 = 'BE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '377e2eba-f6f1-5c23-9ecd-92a9b039d6c2', 'country', p.id, 'pt-BR', 'Bélgica'
FROM geography.countries p
WHERE p.iso2 = 'BE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '9eab5d97-1717-5657-8f7e-8e0a2e96ce31', 'country', p.id, 'Bélgica', NULL
FROM geography.countries p
WHERE p.iso2 = 'BE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Bélgica')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '4b4637cd-c04c-59fd-acdc-a0b1ce96abe6', cont.id, 'Burkina Faso', 'BF', 'BFA', '226'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'BF');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '89e744f1-7e7a-508d-b218-b811c06022ae', 'country', p.id, 'en', 'Burkina Faso'
FROM geography.countries p
WHERE p.iso2 = 'BF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '301e92e3-09bc-53ae-b5ec-5734605ae097', 'country', p.id, 'es', 'Burkina Faso'
FROM geography.countries p
WHERE p.iso2 = 'BF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '7e2afa0c-a513-5c44-b5e3-1f18633438e3', 'country', p.id, 'pt-BR', 'Burquina Faso'
FROM geography.countries p
WHERE p.iso2 = 'BF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '267dd6aa-69fa-557a-8aee-10db768f77fa', 'country', p.id, 'Burquina Faso', NULL
FROM geography.countries p
WHERE p.iso2 = 'BF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Burquina Faso')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'ef5049df-31e9-5a56-aa1e-42e5a32cb21c', cont.id, 'Bulgaria', 'BG', 'BGR', '359'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'BG');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'b77b4977-276f-56d2-b3e3-597680fb5fd2', 'country', p.id, 'en', 'Bulgaria'
FROM geography.countries p
WHERE p.iso2 = 'BG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'bc64a4e2-890a-54f2-b28e-d91b0f652a27', 'country', p.id, 'es', 'Bulgaria'
FROM geography.countries p
WHERE p.iso2 = 'BG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '56f4633d-87fd-5473-95df-c28da22ce46b', 'country', p.id, 'pt-BR', 'Bulgária'
FROM geography.countries p
WHERE p.iso2 = 'BG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '3779ea9b-8227-515d-a856-d4e6861c50b9', 'country', p.id, 'Bulgária', NULL
FROM geography.countries p
WHERE p.iso2 = 'BG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Bulgária')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '7f2c4e87-924b-53ab-9ccb-58c8509f3e67', cont.id, 'Bahrain', 'BH', 'BHR', '973'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'BH');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'ed093ef6-cb8d-5c0f-b155-e62430e49268', 'country', p.id, 'en', 'Bahrain'
FROM geography.countries p
WHERE p.iso2 = 'BH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'ece4e53d-9630-53c7-b49e-25151c33fa9d', 'country', p.id, 'es', 'Baréin'
FROM geography.countries p
WHERE p.iso2 = 'BH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '2c734977-0bbd-5d9b-a55e-10b909b582c8', 'country', p.id, 'pt-BR', 'Bahrein'
FROM geography.countries p
WHERE p.iso2 = 'BH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '4b7499e1-af19-5779-9c90-6ddf3890384f', 'country', p.id, 'Baréin', NULL
FROM geography.countries p
WHERE p.iso2 = 'BH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Baréin')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'd3563ad2-7df9-57f5-b6f3-8dbc608f9166', 'country', p.id, 'Bahrein', NULL
FROM geography.countries p
WHERE p.iso2 = 'BH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Bahrein')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'c7164a14-47c7-58e9-8a3d-48b1403fb564', cont.id, 'Burundi', 'BI', 'BDI', '257'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'BI');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '1e16a27a-b4f4-59db-99c1-774715fd23cf', 'country', p.id, 'en', 'Burundi'
FROM geography.countries p
WHERE p.iso2 = 'BI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'b1a70445-d57d-5740-ba0c-56c518565978', 'country', p.id, 'es', 'Burundi'
FROM geography.countries p
WHERE p.iso2 = 'BI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '515e0249-7ce9-5a8e-9edb-fb04e4b08554', 'country', p.id, 'pt-BR', 'Burundi'
FROM geography.countries p
WHERE p.iso2 = 'BI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '6d68abd6-d92e-592d-a5cf-6cc6f1abe492', cont.id, 'Benin', 'BJ', 'BEN', '229'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'BJ');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '341953ee-8515-51c0-9303-a08287700acc', 'country', p.id, 'en', 'Benin'
FROM geography.countries p
WHERE p.iso2 = 'BJ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '95e1de5e-10e7-50fe-8572-f4b7d6e5409c', 'country', p.id, 'es', 'Benín'
FROM geography.countries p
WHERE p.iso2 = 'BJ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '4613e5b9-0dc7-58c0-b7ec-e69979021083', 'country', p.id, 'pt-BR', 'Benin'
FROM geography.countries p
WHERE p.iso2 = 'BJ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '3e0ca4da-1a4d-5447-a884-8f09713f2bca', 'country', p.id, 'Benín', NULL
FROM geography.countries p
WHERE p.iso2 = 'BJ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Benín')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '394d38f6-aeae-575a-a459-0b520e4f3d6b', cont.id, 'Saint Barthelemy', 'BL', 'BLM', '590'
FROM geography.continents cont
WHERE cont.code = 'NA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'BL');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'c250bcfa-3990-5bd6-a8a2-70a86d9b279e', 'country', p.id, 'en', 'St. Barthélemy'
FROM geography.countries p
WHERE p.iso2 = 'BL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '308b59e0-4c5d-57b7-b06d-a5e37c2adcbb', 'country', p.id, 'es', 'San Bartolomé'
FROM geography.countries p
WHERE p.iso2 = 'BL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'bb6d5dd6-20ef-59af-b237-b9fe2564b187', 'country', p.id, 'pt-BR', 'São Bartolomeu'
FROM geography.countries p
WHERE p.iso2 = 'BL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '6dcae9c0-067f-5853-9c1a-5d14e8550146', 'country', p.id, 'St. Barthélemy', NULL
FROM geography.countries p
WHERE p.iso2 = 'BL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('St. Barthélemy')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '00524554-18a3-511f-bae6-11588b59d86e', 'country', p.id, 'San Bartolomé', NULL
FROM geography.countries p
WHERE p.iso2 = 'BL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('San Bartolomé')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '018d1c07-8f65-5ace-bd0f-64baeb01e858', 'country', p.id, 'São Bartolomeu', NULL
FROM geography.countries p
WHERE p.iso2 = 'BL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('São Bartolomeu')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'ab750f81-bc12-50e3-a9e9-a9d3980a9848', cont.id, 'Bermuda', 'BM', 'BMU', '+1-441'
FROM geography.continents cont
WHERE cont.code = 'NA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'BM');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '0da6244f-b0b9-5070-9611-e16c4b90f0b8', 'country', p.id, 'en', 'Bermuda'
FROM geography.countries p
WHERE p.iso2 = 'BM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '4e5f8a56-5271-5f95-bdc5-d921144deef9', 'country', p.id, 'es', 'Bermudas'
FROM geography.countries p
WHERE p.iso2 = 'BM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'bee0ce14-24b7-56b5-8134-367187cc6c06', 'country', p.id, 'pt-BR', 'Bermudas'
FROM geography.countries p
WHERE p.iso2 = 'BM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '2f3c5312-90f2-56e2-9cfd-b9be157ee742', 'country', p.id, 'Bermudas', NULL
FROM geography.countries p
WHERE p.iso2 = 'BM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Bermudas')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'ef1da6d8-1734-5d84-b333-b70207522542', cont.id, 'Brunei', 'BN', 'BRN', '673'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'BN');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'e0fdf10e-f383-5d31-afbe-d2c06ab0506e', 'country', p.id, 'en', 'Brunei'
FROM geography.countries p
WHERE p.iso2 = 'BN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'dcd3bce8-f1fb-5dab-ae3d-89d63caa3f5b', 'country', p.id, 'es', 'Brunéi'
FROM geography.countries p
WHERE p.iso2 = 'BN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '28c1ec7c-4ab5-5c9c-8fd8-890f79e115ab', 'country', p.id, 'pt-BR', 'Brunei'
FROM geography.countries p
WHERE p.iso2 = 'BN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '3e3bfa29-cb79-51fa-8bf2-eb29da8b237f', 'country', p.id, 'Brunéi', NULL
FROM geography.countries p
WHERE p.iso2 = 'BN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Brunéi')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '1e5152b5-af1e-5f77-9e89-9b5e316fd4a5', cont.id, 'Bolivia', 'BO', 'BOL', '591'
FROM geography.continents cont
WHERE cont.code = 'SA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'BO');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '97588f22-d86c-53f2-9231-1d11af8606e5', 'country', p.id, 'en', 'Bolivia'
FROM geography.countries p
WHERE p.iso2 = 'BO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '3870c258-b550-5b25-87c0-a66f064b2d92', 'country', p.id, 'es', 'Bolivia'
FROM geography.countries p
WHERE p.iso2 = 'BO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'ee9704fa-743d-51f4-b043-6733648234d1', 'country', p.id, 'pt-BR', 'Bolívia'
FROM geography.countries p
WHERE p.iso2 = 'BO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'f3122a3f-73e7-501b-b70f-857ca06478ce', 'country', p.id, 'Bolívia', NULL
FROM geography.countries p
WHERE p.iso2 = 'BO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Bolívia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '9adfeb5d-61d2-5f6d-a93a-47b859e20791', cont.id, 'Bonaire, Saint Eustatius and Saba ', 'BQ', 'BES', '599'
FROM geography.continents cont
WHERE cont.code = 'NA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'BQ');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '8e7bd108-8e17-5c87-9237-2c4ce4547cf5', 'country', p.id, 'en', 'Caribbean Netherlands'
FROM geography.countries p
WHERE p.iso2 = 'BQ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '8a0fcc4a-f344-58bd-b384-7622cf571ac2', 'country', p.id, 'es', 'Caribe neerlandés'
FROM geography.countries p
WHERE p.iso2 = 'BQ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '6ca23a58-f867-5caf-82fd-f66fe0a061eb', 'country', p.id, 'pt-BR', 'Países Baixos Caribenhos'
FROM geography.countries p
WHERE p.iso2 = 'BQ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '7f403719-6985-5476-93e3-793499deb7fa', 'country', p.id, 'Caribbean Netherlands', NULL
FROM geography.countries p
WHERE p.iso2 = 'BQ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Caribbean Netherlands')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'feb06cad-495a-57ba-a249-64dcd7e220e4', 'country', p.id, 'Caribe neerlandés', NULL
FROM geography.countries p
WHERE p.iso2 = 'BQ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Caribe neerlandés')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'e24759c9-1197-5b01-81b4-3d358d6b6931', 'country', p.id, 'Países Baixos Caribenhos', NULL
FROM geography.countries p
WHERE p.iso2 = 'BQ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Países Baixos Caribenhos')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'bc561675-9a3f-5024-ba2e-598ac8d82eb7', cont.id, 'Brazil', 'BR', 'BRA', '55'
FROM geography.continents cont
WHERE cont.code = 'SA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'BR');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '08e04707-9a87-56e1-acec-4a1fab4dd72e', 'country', p.id, 'en', 'Brazil'
FROM geography.countries p
WHERE p.iso2 = 'BR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '8a355ae3-ec8c-515e-b076-5f7fa919854a', 'country', p.id, 'es', 'Brasil'
FROM geography.countries p
WHERE p.iso2 = 'BR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '4d364778-16dd-5598-aed6-433a2f60c9de', 'country', p.id, 'pt-BR', 'Brasil'
FROM geography.countries p
WHERE p.iso2 = 'BR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '9768b404-a7a0-57cd-b82b-98f5fc5ecce6', 'country', p.id, 'Brasil', NULL
FROM geography.countries p
WHERE p.iso2 = 'BR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Brasil')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '8fc9b8bb-314c-5d72-bddd-08f58170bd56', cont.id, 'Bahamas', 'BS', 'BHS', '+1-242'
FROM geography.continents cont
WHERE cont.code = 'NA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'BS');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '1f19161d-5174-5ec3-a1a2-473931e0eb97', 'country', p.id, 'en', 'Bahamas'
FROM geography.countries p
WHERE p.iso2 = 'BS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '7338e226-29c0-545f-8a28-2544f3b94808', 'country', p.id, 'es', 'Bahamas'
FROM geography.countries p
WHERE p.iso2 = 'BS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'ddc4e230-7ef7-56e9-ae04-95df240d0b84', 'country', p.id, 'pt-BR', 'Bahamas'
FROM geography.countries p
WHERE p.iso2 = 'BS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'b773b70a-4dcb-542f-bc33-75dcda2a3323', cont.id, 'Bhutan', 'BT', 'BTN', '975'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'BT');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '5c04196a-201f-5b7c-9328-a48735e529c4', 'country', p.id, 'en', 'Bhutan'
FROM geography.countries p
WHERE p.iso2 = 'BT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '37cee726-f40f-52de-8453-4efde30af8f3', 'country', p.id, 'es', 'Bután'
FROM geography.countries p
WHERE p.iso2 = 'BT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'df9db0cc-4d9e-5c49-9167-f30da5cad8b2', 'country', p.id, 'pt-BR', 'Butão'
FROM geography.countries p
WHERE p.iso2 = 'BT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'e03ed22c-a180-5257-820a-30e04633d5fe', 'country', p.id, 'Bután', NULL
FROM geography.countries p
WHERE p.iso2 = 'BT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Bután')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'f4c6e6fc-2bb4-5531-8c16-fda667dae4c0', 'country', p.id, 'Butão', NULL
FROM geography.countries p
WHERE p.iso2 = 'BT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Butão')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'b968d15d-7483-5d2e-a54c-80d373b42b79', cont.id, 'Bouvet Island', 'BV', 'BVT', NULL
FROM geography.continents cont
WHERE cont.code = 'AN'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'BV');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'f20ccc23-1ab8-5007-a65a-8b0a1751211c', 'country', p.id, 'en', 'Bouvet Island'
FROM geography.countries p
WHERE p.iso2 = 'BV'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'b9d2b91b-5224-562c-a09b-bfc504d54ae0', 'country', p.id, 'es', 'Isla Bouvet'
FROM geography.countries p
WHERE p.iso2 = 'BV'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '5f0a433c-dfef-5e75-a59e-4564ceb51e05', 'country', p.id, 'pt-BR', 'Ilha Bouvet'
FROM geography.countries p
WHERE p.iso2 = 'BV'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'b5717272-8896-5b94-9e3d-7bf36ff3a8d7', 'country', p.id, 'Isla Bouvet', NULL
FROM geography.countries p
WHERE p.iso2 = 'BV'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Isla Bouvet')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '8430ba1d-c9d0-5bb5-a8ed-1305b113c424', 'country', p.id, 'Ilha Bouvet', NULL
FROM geography.countries p
WHERE p.iso2 = 'BV'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Ilha Bouvet')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '80b3c7d2-865b-5cb3-a7e0-8987bdc04f01', cont.id, 'Botswana', 'BW', 'BWA', '267'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'BW');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'fe5ac405-ece8-500c-a020-d11452af07ff', 'country', p.id, 'en', 'Botswana'
FROM geography.countries p
WHERE p.iso2 = 'BW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '60656072-b56b-5356-802d-a3b7d8926945', 'country', p.id, 'es', 'Botsuana'
FROM geography.countries p
WHERE p.iso2 = 'BW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'bb4d5d11-a3e1-5f9c-88c8-237b628e2aa3', 'country', p.id, 'pt-BR', 'Botsuana'
FROM geography.countries p
WHERE p.iso2 = 'BW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'f6ff7f79-381e-5b8d-9748-65f5531f1c80', 'country', p.id, 'Botsuana', NULL
FROM geography.countries p
WHERE p.iso2 = 'BW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Botsuana')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '1f6fab79-cd61-59ed-83b9-a033228bbbdc', cont.id, 'Belarus', 'BY', 'BLR', '375'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'BY');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'fd80d440-0697-5a33-8888-64bdf814c413', 'country', p.id, 'en', 'Belarus'
FROM geography.countries p
WHERE p.iso2 = 'BY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '22f1654c-f5d2-51ff-abea-8cdd0be080b8', 'country', p.id, 'es', 'Bielorrusia'
FROM geography.countries p
WHERE p.iso2 = 'BY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'f7fec275-35ea-5d9d-968b-7ace91657763', 'country', p.id, 'pt-BR', 'Bielorrússia'
FROM geography.countries p
WHERE p.iso2 = 'BY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'cb497f95-025d-5bc7-9ac7-0a6e16ee5830', 'country', p.id, 'Bielorrusia', NULL
FROM geography.countries p
WHERE p.iso2 = 'BY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Bielorrusia')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '88185a68-7d93-533d-9805-1c7301685c90', 'country', p.id, 'Bielorrússia', NULL
FROM geography.countries p
WHERE p.iso2 = 'BY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Bielorrússia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '489d7315-907e-5d88-8112-0fba5a289da6', cont.id, 'Belize', 'BZ', 'BLZ', '501'
FROM geography.continents cont
WHERE cont.code = 'NA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'BZ');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'bae740f0-721f-50ab-bd58-770274ad1053', 'country', p.id, 'en', 'Belize'
FROM geography.countries p
WHERE p.iso2 = 'BZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '52e382e1-9430-5c57-9730-65ebc87ab5a3', 'country', p.id, 'es', 'Belice'
FROM geography.countries p
WHERE p.iso2 = 'BZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'c839efce-a2a0-5e0a-a2eb-377e5329707b', 'country', p.id, 'pt-BR', 'Belize'
FROM geography.countries p
WHERE p.iso2 = 'BZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '630ac611-7520-50b1-ba1e-2424bd95ef18', 'country', p.id, 'Belice', NULL
FROM geography.countries p
WHERE p.iso2 = 'BZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Belice')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '26af6de0-726c-51d2-a1a8-fdadd0b6f378', cont.id, 'Canada', 'CA', 'CAN', '1'
FROM geography.continents cont
WHERE cont.code = 'NA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'CA');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '14c32c99-0cc6-5fab-9108-fa3568ef3c80', 'country', p.id, 'en', 'Canada'
FROM geography.countries p
WHERE p.iso2 = 'CA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '1e705589-1645-54fb-84b6-726ef73deb48', 'country', p.id, 'es', 'Canadá'
FROM geography.countries p
WHERE p.iso2 = 'CA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '2ccdc9ab-3b5d-51a0-a472-e980c855498e', 'country', p.id, 'pt-BR', 'Canadá'
FROM geography.countries p
WHERE p.iso2 = 'CA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'd989c174-3eaa-5b37-91b6-e2991993a097', 'country', p.id, 'Canadá', NULL
FROM geography.countries p
WHERE p.iso2 = 'CA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Canadá')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '1aae0814-5d61-5c5b-aa68-4acfcf9b7b07', cont.id, 'Cocos Islands', 'CC', 'CCK', '61'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'CC');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '824b9d3c-140c-5154-8bc1-2ebc4e4269ab', 'country', p.id, 'en', 'Cocos (Keeling) Islands'
FROM geography.countries p
WHERE p.iso2 = 'CC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '938a3929-85df-51fc-b1c6-75f5c65fa66b', 'country', p.id, 'es', 'Islas Cocos'
FROM geography.countries p
WHERE p.iso2 = 'CC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '422dfdea-7352-5140-9c16-9544c507a5be', 'country', p.id, 'pt-BR', 'Ilhas Cocos (Keeling)'
FROM geography.countries p
WHERE p.iso2 = 'CC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '2ebbcfa9-e79f-5be5-8572-3d3bc8a7e015', 'country', p.id, 'Cocos (Keeling) Islands', NULL
FROM geography.countries p
WHERE p.iso2 = 'CC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Cocos (Keeling) Islands')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'f2c211c2-c7a3-5bdc-a849-4335a2ec0208', 'country', p.id, 'Islas Cocos', NULL
FROM geography.countries p
WHERE p.iso2 = 'CC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Islas Cocos')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'cc50901c-6c1d-512a-86c7-e797df0e2cfd', 'country', p.id, 'Ilhas Cocos (Keeling)', NULL
FROM geography.countries p
WHERE p.iso2 = 'CC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Ilhas Cocos (Keeling)')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'd36dadbb-f389-5e0b-85f7-b92e5d75ab80', cont.id, 'Democratic Republic of the Congo', 'CD', 'COD', '243'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'CD');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '0d0af2c7-24de-55f9-8b10-329e2b9f71af', 'country', p.id, 'en', 'Congo - Kinshasa'
FROM geography.countries p
WHERE p.iso2 = 'CD'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '770c093d-3ae7-52fd-9b03-80ef56da82e6', 'country', p.id, 'es', 'República Democrática del Congo'
FROM geography.countries p
WHERE p.iso2 = 'CD'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '77036779-5feb-509b-b65d-b747d3020a89', 'country', p.id, 'pt-BR', 'Congo - Kinshasa'
FROM geography.countries p
WHERE p.iso2 = 'CD'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '48e3309e-823a-5b94-bbd8-37320c0bd822', 'country', p.id, 'Congo - Kinshasa', NULL
FROM geography.countries p
WHERE p.iso2 = 'CD'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Congo - Kinshasa')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '47121395-f4ef-5b91-9362-ea3f454fd58a', 'country', p.id, 'República Democrática del Congo', NULL
FROM geography.countries p
WHERE p.iso2 = 'CD'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('República Democrática del Congo')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'fcffa3f0-8de8-54c0-a4ba-b15e278d0eb4', cont.id, 'Central African Republic', 'CF', 'CAF', '236'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'CF');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '8ee28a19-d561-5e8f-b799-e97871044029', 'country', p.id, 'en', 'Central African Republic'
FROM geography.countries p
WHERE p.iso2 = 'CF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '968c7436-c286-5740-a410-be6628cbe34e', 'country', p.id, 'es', 'República Centroafricana'
FROM geography.countries p
WHERE p.iso2 = 'CF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'f5eabb5f-1edb-50b0-8f2f-53b83a32392b', 'country', p.id, 'pt-BR', 'República Centro-Africana'
FROM geography.countries p
WHERE p.iso2 = 'CF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '6f450caf-9e3d-58d4-895a-7a854d10fe45', 'country', p.id, 'República Centroafricana', NULL
FROM geography.countries p
WHERE p.iso2 = 'CF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('República Centroafricana')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '5e1ecc18-4cc2-51f8-828a-69057e03312d', 'country', p.id, 'República Centro-Africana', NULL
FROM geography.countries p
WHERE p.iso2 = 'CF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('República Centro-Africana')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'e7a7229e-2ee1-5bad-94c4-6666e35b21cd', cont.id, 'Republic of the Congo', 'CG', 'COG', '242'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'CG');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'f8159b52-a149-53f5-9a98-3f758cb0928f', 'country', p.id, 'en', 'Congo - Brazzaville'
FROM geography.countries p
WHERE p.iso2 = 'CG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'f0cb8417-bc72-533a-9839-ffd73096c278', 'country', p.id, 'es', 'Congo'
FROM geography.countries p
WHERE p.iso2 = 'CG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '16214b83-c9a4-58f9-8ac3-4a64bd23917b', 'country', p.id, 'pt-BR', 'República do Congo'
FROM geography.countries p
WHERE p.iso2 = 'CG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'fd84df6f-8cd1-5073-a4fc-a39049bce828', 'country', p.id, 'Congo - Brazzaville', NULL
FROM geography.countries p
WHERE p.iso2 = 'CG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Congo - Brazzaville')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'dba56a63-b321-58ea-b956-baa396ea0746', 'country', p.id, 'Congo', NULL
FROM geography.countries p
WHERE p.iso2 = 'CG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Congo')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'bd467787-1156-506f-9f9e-5bdbaed3c595', 'country', p.id, 'República do Congo', NULL
FROM geography.countries p
WHERE p.iso2 = 'CG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('República do Congo')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '76ed95e1-7e17-5654-b86c-00e4b568d15d', cont.id, 'Switzerland', 'CH', 'CHE', '41'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'CH');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'b64bf052-b954-5675-865f-83134ac07bac', 'country', p.id, 'en', 'Switzerland'
FROM geography.countries p
WHERE p.iso2 = 'CH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '99607385-298c-54c8-ae9a-77aad3df82ce', 'country', p.id, 'es', 'Suiza'
FROM geography.countries p
WHERE p.iso2 = 'CH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'b6730c4c-a24e-526b-8067-64f657ca0bfc', 'country', p.id, 'pt-BR', 'Suíça'
FROM geography.countries p
WHERE p.iso2 = 'CH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'f4239652-beb2-5ed6-a8a5-52b02414231d', 'country', p.id, 'Suiza', NULL
FROM geography.countries p
WHERE p.iso2 = 'CH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Suiza')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '87fe3018-7cbc-5487-8e3f-86c2e2c5ff1e', 'country', p.id, 'Suíça', NULL
FROM geography.countries p
WHERE p.iso2 = 'CH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Suíça')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '4c886ae1-855d-5b5f-8911-bc9505666108', cont.id, 'Ivory Coast', 'CI', 'CIV', '225'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'CI');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'cdba9d37-ad56-5801-b0e7-a6ab16ac2716', 'country', p.id, 'en', 'Côte d’Ivoire'
FROM geography.countries p
WHERE p.iso2 = 'CI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'e94162bb-195e-5346-90dd-5aadc460bc92', 'country', p.id, 'es', 'Côte d’Ivoire'
FROM geography.countries p
WHERE p.iso2 = 'CI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '7449eccd-25fe-59e6-af81-92e6e9b419e5', 'country', p.id, 'pt-BR', 'Costa do Marfim'
FROM geography.countries p
WHERE p.iso2 = 'CI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '7078448e-606b-56c8-86e0-4b4e25431ec9', 'country', p.id, 'Côte d’Ivoire', NULL
FROM geography.countries p
WHERE p.iso2 = 'CI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Côte d’Ivoire')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '679a9929-c97c-5009-9a05-ba1fabe598f0', 'country', p.id, 'Costa do Marfim', NULL
FROM geography.countries p
WHERE p.iso2 = 'CI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Costa do Marfim')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'd1c9e270-df4f-5171-96f2-9b114d39723e', cont.id, 'Cook Islands', 'CK', 'COK', '682'
FROM geography.continents cont
WHERE cont.code = 'OC'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'CK');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '7ffa3157-f99e-5828-ba5c-27b31d2d454b', 'country', p.id, 'en', 'Cook Islands'
FROM geography.countries p
WHERE p.iso2 = 'CK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '4c6dbbb6-684e-52ae-b8fe-31ff33ba7727', 'country', p.id, 'es', 'Islas Cook'
FROM geography.countries p
WHERE p.iso2 = 'CK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'eeb0a8d8-5fc4-5e44-b1c5-d1c51c16f3db', 'country', p.id, 'pt-BR', 'Ilhas Cook'
FROM geography.countries p
WHERE p.iso2 = 'CK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '6361b320-9b62-5577-bd12-30a36d62c48b', 'country', p.id, 'Islas Cook', NULL
FROM geography.countries p
WHERE p.iso2 = 'CK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Islas Cook')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '7d7371ad-9074-5956-bc1b-229a580f7f83', 'country', p.id, 'Ilhas Cook', NULL
FROM geography.countries p
WHERE p.iso2 = 'CK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Ilhas Cook')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'c02157c7-e5c2-5428-aded-98164497dec6', cont.id, 'Chile', 'CL', 'CHL', '56'
FROM geography.continents cont
WHERE cont.code = 'SA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'CL');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '4a860e4e-ec07-50d1-bf56-cea49270f799', 'country', p.id, 'en', 'Chile'
FROM geography.countries p
WHERE p.iso2 = 'CL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'cc2f5c04-8161-5199-b2a0-fb59c50130bc', 'country', p.id, 'es', 'Chile'
FROM geography.countries p
WHERE p.iso2 = 'CL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '2964e80b-62f6-55c1-b728-1de40846f3f4', 'country', p.id, 'pt-BR', 'Chile'
FROM geography.countries p
WHERE p.iso2 = 'CL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '1a68dbd5-c6de-5396-8fda-04457c58e7e1', cont.id, 'Cameroon', 'CM', 'CMR', '237'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'CM');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'f4b0c005-6ad5-5a3b-b1ae-579c5e5e121e', 'country', p.id, 'en', 'Cameroon'
FROM geography.countries p
WHERE p.iso2 = 'CM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'cd5dd541-306f-57ba-bd80-5ff15be7d629', 'country', p.id, 'es', 'Camerún'
FROM geography.countries p
WHERE p.iso2 = 'CM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'bba7d572-b41a-5bdd-b8c7-1c6280e69cc5', 'country', p.id, 'pt-BR', 'Camarões'
FROM geography.countries p
WHERE p.iso2 = 'CM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '9b76af7d-d1b0-5a66-8af3-564261ecdcc3', 'country', p.id, 'Camerún', NULL
FROM geography.countries p
WHERE p.iso2 = 'CM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Camerún')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '98706e0c-2861-5a3d-bb9e-e0f69688ac03', 'country', p.id, 'Camarões', NULL
FROM geography.countries p
WHERE p.iso2 = 'CM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Camarões')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '0dd606a5-788b-5463-808a-d87241a3b8e1', cont.id, 'China', 'CN', 'CHN', '86'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'CN');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '2bc768ff-f036-5f73-8706-d99c777e5d58', 'country', p.id, 'en', 'China'
FROM geography.countries p
WHERE p.iso2 = 'CN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'ec61afc9-f968-5148-84d1-0304066a690c', 'country', p.id, 'es', 'China'
FROM geography.countries p
WHERE p.iso2 = 'CN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'c1792032-c33d-5ec9-8112-774bd145fda1', 'country', p.id, 'pt-BR', 'China'
FROM geography.countries p
WHERE p.iso2 = 'CN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'f1fc279c-f091-5e1c-85d2-b317fa8489d1', cont.id, 'Colombia', 'CO', 'COL', '57'
FROM geography.continents cont
WHERE cont.code = 'SA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'CO');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '4d980b4b-3548-5602-8637-6246f4b516f5', 'country', p.id, 'en', 'Colombia'
FROM geography.countries p
WHERE p.iso2 = 'CO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '7f73ec11-cf52-5992-90f7-8162a4e4a474', 'country', p.id, 'es', 'Colombia'
FROM geography.countries p
WHERE p.iso2 = 'CO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'e2f31075-6ade-506b-a7b0-cd4447764f66', 'country', p.id, 'pt-BR', 'Colômbia'
FROM geography.countries p
WHERE p.iso2 = 'CO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '7d60e929-1dd4-5e20-9a71-e4bc4f56931d', 'country', p.id, 'Colômbia', NULL
FROM geography.countries p
WHERE p.iso2 = 'CO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Colômbia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '30ae6ae0-bf30-5b56-8b6e-d56c2ae932e1', cont.id, 'Costa Rica', 'CR', 'CRI', '506'
FROM geography.continents cont
WHERE cont.code = 'NA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'CR');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '141673f5-2da0-534e-bbba-39ca948ebc5b', 'country', p.id, 'en', 'Costa Rica'
FROM geography.countries p
WHERE p.iso2 = 'CR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'e7264cc5-0a54-53c0-9e3d-84d87964436a', 'country', p.id, 'es', 'Costa Rica'
FROM geography.countries p
WHERE p.iso2 = 'CR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '91432b23-12b4-5477-b87f-5f9533b39df9', 'country', p.id, 'pt-BR', 'Costa Rica'
FROM geography.countries p
WHERE p.iso2 = 'CR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '483b15af-3adb-5906-9a76-090ec366561b', cont.id, 'Cuba', 'CU', 'CUB', '53'
FROM geography.continents cont
WHERE cont.code = 'NA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'CU');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '5bfd9aee-9131-5832-a9d2-076e668f1ea2', 'country', p.id, 'en', 'Cuba'
FROM geography.countries p
WHERE p.iso2 = 'CU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'fa36d706-2844-5c89-ada8-d09402c6a541', 'country', p.id, 'es', 'Cuba'
FROM geography.countries p
WHERE p.iso2 = 'CU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '3eda9a2f-4156-5755-9512-e74e3235eea0', 'country', p.id, 'pt-BR', 'Cuba'
FROM geography.countries p
WHERE p.iso2 = 'CU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '74132a60-d7b3-568f-a3c9-0ebfd7644727', cont.id, 'Cabo Verde', 'CV', 'CPV', '238'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'CV');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '5adfdfa5-65ae-5726-b086-68761e6068c0', 'country', p.id, 'en', 'Cape Verde'
FROM geography.countries p
WHERE p.iso2 = 'CV'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '9a0bfa22-380a-5d29-950b-8f056513b3d9', 'country', p.id, 'es', 'Cabo Verde'
FROM geography.countries p
WHERE p.iso2 = 'CV'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '7f9c2e38-aad1-56a8-b586-50d978df5d4a', 'country', p.id, 'pt-BR', 'Cabo Verde'
FROM geography.countries p
WHERE p.iso2 = 'CV'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '06ee580f-b329-5104-a633-7068b1fe2aa3', 'country', p.id, 'Cape Verde', NULL
FROM geography.countries p
WHERE p.iso2 = 'CV'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Cape Verde')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '57ad27b7-5b98-51f9-9eb9-bb49e8a2e73c', cont.id, 'Curacao', 'CW', 'CUW', '599'
FROM geography.continents cont
WHERE cont.code = 'NA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'CW');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'b66a5d14-c5ff-5122-8141-17f5606edac3', 'country', p.id, 'en', 'Curaçao'
FROM geography.countries p
WHERE p.iso2 = 'CW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '795b3ebf-476e-5f12-a7df-88f3b4634d45', 'country', p.id, 'es', 'Curazao'
FROM geography.countries p
WHERE p.iso2 = 'CW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'c2471bb1-2745-5aee-b482-fb3ecf0da38d', 'country', p.id, 'pt-BR', 'Curaçao'
FROM geography.countries p
WHERE p.iso2 = 'CW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'a987fbe3-a5a6-5bef-9b5d-1f0e2a302da7', 'country', p.id, 'Curaçao', NULL
FROM geography.countries p
WHERE p.iso2 = 'CW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Curaçao')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'a78d0332-a5dd-527c-9e92-2f6f62e2bebb', 'country', p.id, 'Curazao', NULL
FROM geography.countries p
WHERE p.iso2 = 'CW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Curazao')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '7e519f80-51f7-5673-a37b-2d09c3bbce74', cont.id, 'Christmas Island', 'CX', 'CXR', '61'
FROM geography.continents cont
WHERE cont.code = 'OC'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'CX');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'f4059df0-a8b8-5b90-9841-1e013ac7f4e4', 'country', p.id, 'en', 'Christmas Island'
FROM geography.countries p
WHERE p.iso2 = 'CX'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'c1276a1c-2f2f-55a5-a9c8-48bcc9c8b4ee', 'country', p.id, 'es', 'Isla de Navidad'
FROM geography.countries p
WHERE p.iso2 = 'CX'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '8b3fb2c0-5344-53c2-8b4b-79227e75a6bb', 'country', p.id, 'pt-BR', 'Ilha Christmas'
FROM geography.countries p
WHERE p.iso2 = 'CX'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'b18238a7-e695-5838-af03-34eecea6cb67', 'country', p.id, 'Isla de Navidad', NULL
FROM geography.countries p
WHERE p.iso2 = 'CX'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Isla de Navidad')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '0328949e-46c1-5b3d-a89d-66421c2ff2cf', 'country', p.id, 'Ilha Christmas', NULL
FROM geography.countries p
WHERE p.iso2 = 'CX'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Ilha Christmas')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '87add9f5-0cae-53f1-abaf-d0b335740119', cont.id, 'Cyprus', 'CY', 'CYP', '357'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'CY');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'b9c2a41d-ba45-5303-a8c5-0970f9938b23', 'country', p.id, 'en', 'Cyprus'
FROM geography.countries p
WHERE p.iso2 = 'CY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '4c8adbbe-544e-5af3-b0ea-b232b8bdfb62', 'country', p.id, 'es', 'Chipre'
FROM geography.countries p
WHERE p.iso2 = 'CY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'f126579a-f136-5296-b488-ac2edaa695be', 'country', p.id, 'pt-BR', 'Chipre'
FROM geography.countries p
WHERE p.iso2 = 'CY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'eec66c4f-1c06-5746-9822-305e86d3e8f1', 'country', p.id, 'Chipre', NULL
FROM geography.countries p
WHERE p.iso2 = 'CY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Chipre')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'abcf3d8f-59e5-533d-a646-7ad3f02653bc', cont.id, 'Czechia', 'CZ', 'CZE', '420'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'CZ');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'd63c27fa-9636-55af-a2d9-e9c490f3a712', 'country', p.id, 'en', 'Czechia'
FROM geography.countries p
WHERE p.iso2 = 'CZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '7e2c85d5-5a78-59ab-ac68-bd7f041bdb6b', 'country', p.id, 'es', 'Chequia'
FROM geography.countries p
WHERE p.iso2 = 'CZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '3e0e443f-540c-5740-90cb-0b9287990ffb', 'country', p.id, 'pt-BR', 'Tchéquia'
FROM geography.countries p
WHERE p.iso2 = 'CZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '842a3d12-95b2-57f2-8be1-6db2f3bde27b', 'country', p.id, 'Chequia', NULL
FROM geography.countries p
WHERE p.iso2 = 'CZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Chequia')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '7120d5d0-e074-53da-beaa-c9ea75c3c283', 'country', p.id, 'Tchéquia', NULL
FROM geography.countries p
WHERE p.iso2 = 'CZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Tchéquia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '0e1e1b04-0724-53af-b0f3-fc78f8dfd3d7', cont.id, 'Germany', 'DE', 'DEU', '49'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'DE');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '903fa90c-e7ed-5c29-9300-7d093aa7fdce', 'country', p.id, 'en', 'Germany'
FROM geography.countries p
WHERE p.iso2 = 'DE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'a6f3b83a-6dde-5787-9a5d-9801112fd319', 'country', p.id, 'es', 'Alemania'
FROM geography.countries p
WHERE p.iso2 = 'DE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '69ccb948-83ef-5ced-b848-71e6c5c0d657', 'country', p.id, 'pt-BR', 'Alemanha'
FROM geography.countries p
WHERE p.iso2 = 'DE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'efefa2a4-3c17-5f76-a91f-728025022ea9', 'country', p.id, 'Alemania', NULL
FROM geography.countries p
WHERE p.iso2 = 'DE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Alemania')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '2a37c1a1-ce71-5c53-acef-eea7a486ae2a', 'country', p.id, 'Alemanha', NULL
FROM geography.countries p
WHERE p.iso2 = 'DE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Alemanha')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'cb64ca37-10c9-5488-a251-9128b1c85bd1', cont.id, 'Djibouti', 'DJ', 'DJI', '253'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'DJ');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '60eb3f19-98c9-537c-a1d5-a8f97a0b2273', 'country', p.id, 'en', 'Djibouti'
FROM geography.countries p
WHERE p.iso2 = 'DJ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'b0114a7a-e77c-5dac-995d-e793868a800f', 'country', p.id, 'es', 'Yibuti'
FROM geography.countries p
WHERE p.iso2 = 'DJ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '3133971a-bd04-53ca-bd13-3a876a1002d2', 'country', p.id, 'pt-BR', 'Djibuti'
FROM geography.countries p
WHERE p.iso2 = 'DJ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '9bffcbdf-3a9b-522d-9e3d-6238251f2d7d', 'country', p.id, 'Yibuti', NULL
FROM geography.countries p
WHERE p.iso2 = 'DJ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Yibuti')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'de7efde1-dbc2-5d0a-9336-5fb4e864da45', 'country', p.id, 'Djibuti', NULL
FROM geography.countries p
WHERE p.iso2 = 'DJ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Djibuti')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'f650c68b-f09c-558c-86d9-8f41349ef22e', cont.id, 'Denmark', 'DK', 'DNK', '45'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'DK');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'cf19bfb2-9ad4-5d13-a9d9-e6f213b84f0c', 'country', p.id, 'en', 'Denmark'
FROM geography.countries p
WHERE p.iso2 = 'DK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '3ab3ea29-3a19-5174-a577-0f418793df60', 'country', p.id, 'es', 'Dinamarca'
FROM geography.countries p
WHERE p.iso2 = 'DK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '4c42f305-4a97-5bd5-b0cc-5921e34a4006', 'country', p.id, 'pt-BR', 'Dinamarca'
FROM geography.countries p
WHERE p.iso2 = 'DK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '45013bd6-cfd6-59c6-8409-c88b14972dca', 'country', p.id, 'Dinamarca', NULL
FROM geography.countries p
WHERE p.iso2 = 'DK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Dinamarca')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '16d94b92-f6ec-5d2f-bef4-0f5751f09d49', cont.id, 'Dominica', 'DM', 'DMA', '+1-767'
FROM geography.continents cont
WHERE cont.code = 'NA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'DM');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '366101d6-7804-536a-a27f-7d68bd649a62', 'country', p.id, 'en', 'Dominica'
FROM geography.countries p
WHERE p.iso2 = 'DM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'ba54c34a-0856-5804-8a21-c6558729e68a', 'country', p.id, 'es', 'Dominica'
FROM geography.countries p
WHERE p.iso2 = 'DM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '6b3a923f-1492-5aa3-8a5b-04f949bc598c', 'country', p.id, 'pt-BR', 'Dominica'
FROM geography.countries p
WHERE p.iso2 = 'DM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '3ef3ebf1-d238-5033-8120-26786e25d38b', cont.id, 'Dominican Republic', 'DO', 'DOM', '+1-809 and'
FROM geography.continents cont
WHERE cont.code = 'NA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'DO');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '84b36335-10bb-5d25-9695-c91dfcd0af98', 'country', p.id, 'en', 'Dominican Republic'
FROM geography.countries p
WHERE p.iso2 = 'DO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '350528a4-5818-5e5e-964c-9256251e2db4', 'country', p.id, 'es', 'República Dominicana'
FROM geography.countries p
WHERE p.iso2 = 'DO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '1fe33455-11b1-5f85-a597-d7a05f2b1ec7', 'country', p.id, 'pt-BR', 'República Dominicana'
FROM geography.countries p
WHERE p.iso2 = 'DO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'ae4cd543-bc15-5ea7-bb8d-19c85d61f71f', 'country', p.id, 'República Dominicana', NULL
FROM geography.countries p
WHERE p.iso2 = 'DO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('República Dominicana')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'd2948306-026f-5cd4-9db2-271235a80828', cont.id, 'Algeria', 'DZ', 'DZA', '213'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'DZ');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '75a01e8a-4b46-5c1c-b979-9812a98c70fc', 'country', p.id, 'en', 'Algeria'
FROM geography.countries p
WHERE p.iso2 = 'DZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'a6890bb0-7657-5c5e-84c5-5087615c3d7c', 'country', p.id, 'es', 'Argelia'
FROM geography.countries p
WHERE p.iso2 = 'DZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '6a331d42-58d6-5f0a-8668-07c1539d5da9', 'country', p.id, 'pt-BR', 'Argélia'
FROM geography.countries p
WHERE p.iso2 = 'DZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '1ddcb01b-6cb0-5236-ada6-212c3cf95eb4', 'country', p.id, 'Argelia', NULL
FROM geography.countries p
WHERE p.iso2 = 'DZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Argelia')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '8aa7f4ea-1247-5e09-bc43-dbbc011dd640', 'country', p.id, 'Argélia', NULL
FROM geography.countries p
WHERE p.iso2 = 'DZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Argélia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'aad8e49c-b3ae-5bc7-86b7-1a0265a64210', cont.id, 'Ecuador', 'EC', 'ECU', '593'
FROM geography.continents cont
WHERE cont.code = 'SA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'EC');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '8c9439e7-d8d8-500a-960e-84b09a624bca', 'country', p.id, 'en', 'Ecuador'
FROM geography.countries p
WHERE p.iso2 = 'EC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '35464c03-0df7-5f0d-b9e4-d54523e87842', 'country', p.id, 'es', 'Ecuador'
FROM geography.countries p
WHERE p.iso2 = 'EC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '13ff9c01-4d50-5a6e-bc53-08e6d37c5996', 'country', p.id, 'pt-BR', 'Equador'
FROM geography.countries p
WHERE p.iso2 = 'EC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '91c6fa97-c004-535e-83fc-c161340b3ae7', 'country', p.id, 'Equador', NULL
FROM geography.countries p
WHERE p.iso2 = 'EC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Equador')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'fccfbcf5-4475-5378-ae07-1cff2cf6e6ea', cont.id, 'Estonia', 'EE', 'EST', '372'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'EE');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'c6ecde9b-d5a7-5aa9-a47f-8560ba730f20', 'country', p.id, 'en', 'Estonia'
FROM geography.countries p
WHERE p.iso2 = 'EE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '9a5c27c2-9a2a-50a1-8a8e-c07f3be2151d', 'country', p.id, 'es', 'Estonia'
FROM geography.countries p
WHERE p.iso2 = 'EE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '0226be57-fd00-56b2-864e-eac5833571cc', 'country', p.id, 'pt-BR', 'Estônia'
FROM geography.countries p
WHERE p.iso2 = 'EE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'ff3a53c1-c68c-53d6-83ce-27603cdba463', 'country', p.id, 'Estônia', NULL
FROM geography.countries p
WHERE p.iso2 = 'EE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Estônia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'b788b57f-4a69-59ca-91c2-0d87228e30e5', cont.id, 'Egypt', 'EG', 'EGY', '20'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'EG');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '4a4c26f9-0098-5d70-b586-3570c2a25e22', 'country', p.id, 'en', 'Egypt'
FROM geography.countries p
WHERE p.iso2 = 'EG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'bf0c2096-fda9-5afc-ac47-3957f1c961e0', 'country', p.id, 'es', 'Egipto'
FROM geography.countries p
WHERE p.iso2 = 'EG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '84206a02-e501-510f-9a97-9b5185751187', 'country', p.id, 'pt-BR', 'Egito'
FROM geography.countries p
WHERE p.iso2 = 'EG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '57570f6b-6785-5bf8-bdca-306af0e204c8', 'country', p.id, 'Egipto', NULL
FROM geography.countries p
WHERE p.iso2 = 'EG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Egipto')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'e19075dc-52ee-5ee7-a445-eb9ebc6abeac', 'country', p.id, 'Egito', NULL
FROM geography.countries p
WHERE p.iso2 = 'EG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Egito')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '5ecef48e-e101-50e0-a4f3-523e5a37d51d', cont.id, 'Western Sahara', 'EH', 'ESH', '212'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'EH');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'dfc1a6b2-f8c0-5abe-98d0-29032b328fad', 'country', p.id, 'en', 'Western Sahara'
FROM geography.countries p
WHERE p.iso2 = 'EH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'd7ef17b7-2a51-5de9-919d-ad2c982da9de', 'country', p.id, 'es', 'Sáhara Occidental'
FROM geography.countries p
WHERE p.iso2 = 'EH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'c7aa4367-3041-5611-b0b6-04f84d6880c4', 'country', p.id, 'pt-BR', 'Saara Ocidental'
FROM geography.countries p
WHERE p.iso2 = 'EH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '01cf67ad-56c5-51da-b9d8-6339e8f6a9ee', 'country', p.id, 'Sáhara Occidental', NULL
FROM geography.countries p
WHERE p.iso2 = 'EH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Sáhara Occidental')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'f06c3d2f-0593-5767-b0f6-c2eda8c2111d', 'country', p.id, 'Saara Ocidental', NULL
FROM geography.countries p
WHERE p.iso2 = 'EH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Saara Ocidental')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'b7ca46cf-a93a-56ed-abbe-fc4ba1c167f5', cont.id, 'Eritrea', 'ER', 'ERI', '291'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'ER');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '21bd25e5-2692-54b5-a9b7-215e505f734a', 'country', p.id, 'en', 'Eritrea'
FROM geography.countries p
WHERE p.iso2 = 'ER'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '6ab3698e-eba8-5111-b47f-c69666b1301f', 'country', p.id, 'es', 'Eritrea'
FROM geography.countries p
WHERE p.iso2 = 'ER'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '987eff1b-224d-5077-9d98-1052b24adb69', 'country', p.id, 'pt-BR', 'Eritreia'
FROM geography.countries p
WHERE p.iso2 = 'ER'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '1ea2dbd3-58af-5baa-b3cd-6ed0d7a5cc64', 'country', p.id, 'Eritreia', NULL
FROM geography.countries p
WHERE p.iso2 = 'ER'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Eritreia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'cc3f2def-925f-5a4a-b66d-a101d2e707fe', cont.id, 'Spain', 'ES', 'ESP', '34'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'ES');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '017594c2-3696-50e4-9396-a42d9d8ae898', 'country', p.id, 'en', 'Spain'
FROM geography.countries p
WHERE p.iso2 = 'ES'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'df53ef0f-0000-5c8b-9dcd-d0204892637d', 'country', p.id, 'es', 'España'
FROM geography.countries p
WHERE p.iso2 = 'ES'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '39bec4c9-a0c2-5277-aa3c-dd4f43d5020a', 'country', p.id, 'pt-BR', 'Espanha'
FROM geography.countries p
WHERE p.iso2 = 'ES'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '1d5b6ad2-6b41-518f-a2c5-15fda0d6d669', 'country', p.id, 'España', NULL
FROM geography.countries p
WHERE p.iso2 = 'ES'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('España')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '3a2c0d7d-e303-50b7-adef-37453df69fba', 'country', p.id, 'Espanha', NULL
FROM geography.countries p
WHERE p.iso2 = 'ES'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Espanha')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '277e5ac6-7530-5580-984c-23f7b9261809', cont.id, 'Ethiopia', 'ET', 'ETH', '251'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'ET');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '25024c29-0d26-565f-a14c-1240457c9534', 'country', p.id, 'en', 'Ethiopia'
FROM geography.countries p
WHERE p.iso2 = 'ET'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '74435b91-023c-5835-9b50-8ef888eeb24e', 'country', p.id, 'es', 'Etiopía'
FROM geography.countries p
WHERE p.iso2 = 'ET'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'e16589b6-d001-5920-a887-f3b590b4d5f6', 'country', p.id, 'pt-BR', 'Etiópia'
FROM geography.countries p
WHERE p.iso2 = 'ET'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'eff934e4-1c72-5aa0-9e9c-f0d08f57baec', 'country', p.id, 'Etiopía', NULL
FROM geography.countries p
WHERE p.iso2 = 'ET'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Etiopía')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'ea90bca6-94ad-5a0f-9046-3cf0e2fc243b', 'country', p.id, 'Etiópia', NULL
FROM geography.countries p
WHERE p.iso2 = 'ET'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Etiópia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '4ee11dca-7860-5e92-b814-a2e908b9dff2', cont.id, 'Finland', 'FI', 'FIN', '358'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'FI');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '568affb5-a11f-5031-9dbc-c2aa25ae0189', 'country', p.id, 'en', 'Finland'
FROM geography.countries p
WHERE p.iso2 = 'FI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '5f52a786-789d-5fdb-a197-ac009ac75e6c', 'country', p.id, 'es', 'Finlandia'
FROM geography.countries p
WHERE p.iso2 = 'FI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'f5aa3635-00d4-5648-b630-d77afaa95b8c', 'country', p.id, 'pt-BR', 'Finlândia'
FROM geography.countries p
WHERE p.iso2 = 'FI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '7ef7305f-e5c3-5506-bcf1-bce93b490bd5', 'country', p.id, 'Finlandia', NULL
FROM geography.countries p
WHERE p.iso2 = 'FI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Finlandia')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '2e9896fd-ac6a-5407-a45b-639a07904e8f', 'country', p.id, 'Finlândia', NULL
FROM geography.countries p
WHERE p.iso2 = 'FI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Finlândia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '93f8ce91-efe7-52aa-a844-db63ade7a8ca', cont.id, 'Fiji', 'FJ', 'FJI', '679'
FROM geography.continents cont
WHERE cont.code = 'OC'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'FJ');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'fca3ea20-f2a0-59f3-8fca-257589152f81', 'country', p.id, 'en', 'Fiji'
FROM geography.countries p
WHERE p.iso2 = 'FJ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'e3918ea4-0af8-5b2c-a972-4930d0061327', 'country', p.id, 'es', 'Fiyi'
FROM geography.countries p
WHERE p.iso2 = 'FJ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'eadcf771-63b3-5768-a148-dabb52d1feb9', 'country', p.id, 'pt-BR', 'Fiji'
FROM geography.countries p
WHERE p.iso2 = 'FJ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'ff7c3add-aad3-513d-adab-6be8b3c7cbbe', 'country', p.id, 'Fiyi', NULL
FROM geography.countries p
WHERE p.iso2 = 'FJ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Fiyi')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '82dc69ee-0497-51c5-a5ea-7d396dce8b69', cont.id, 'Falkland Islands', 'FK', 'FLK', '500'
FROM geography.continents cont
WHERE cont.code = 'SA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'FK');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'c1984a20-a6c9-5140-92d1-f744949d8790', 'country', p.id, 'en', 'Falkland Islands'
FROM geography.countries p
WHERE p.iso2 = 'FK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '6c5043c6-d9b0-57a5-8a36-ac8443900c20', 'country', p.id, 'es', 'Islas Malvinas'
FROM geography.countries p
WHERE p.iso2 = 'FK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'b4bbce03-cfa1-51e4-942a-4959c138fe5d', 'country', p.id, 'pt-BR', 'Ilhas Malvinas'
FROM geography.countries p
WHERE p.iso2 = 'FK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'ea1b59df-00af-513b-8301-4e5cfd72f5f5', 'country', p.id, 'Islas Malvinas', NULL
FROM geography.countries p
WHERE p.iso2 = 'FK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Islas Malvinas')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'efd8d463-0dd9-5e9d-83c8-5c28520c82ae', 'country', p.id, 'Ilhas Malvinas', NULL
FROM geography.countries p
WHERE p.iso2 = 'FK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Ilhas Malvinas')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '7a93f899-ee27-502b-914f-981b9ef7c454', cont.id, 'Micronesia', 'FM', 'FSM', '691'
FROM geography.continents cont
WHERE cont.code = 'OC'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'FM');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '686b2ca3-b208-52e8-8ffa-d81453615ddd', 'country', p.id, 'en', 'Micronesia'
FROM geography.countries p
WHERE p.iso2 = 'FM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'a03eeb57-ee0c-5e80-b692-d14f426178df', 'country', p.id, 'es', 'Micronesia'
FROM geography.countries p
WHERE p.iso2 = 'FM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'd2631c5b-88cc-5de6-8039-805a48ba391a', 'country', p.id, 'pt-BR', 'Micronésia'
FROM geography.countries p
WHERE p.iso2 = 'FM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'a1b7b563-6e8a-5f0c-b0fc-99d301481f26', 'country', p.id, 'Micronésia', NULL
FROM geography.countries p
WHERE p.iso2 = 'FM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Micronésia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '7e31ca0a-bc74-5078-a97a-105399ba0a28', cont.id, 'Faroe Islands', 'FO', 'FRO', '298'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'FO');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'c6513e5b-5815-555a-a8a2-f4c2e5a964db', 'country', p.id, 'en', 'Faroe Islands'
FROM geography.countries p
WHERE p.iso2 = 'FO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '136bbcac-54e6-51c7-88b8-007a52068a8a', 'country', p.id, 'es', 'Islas Feroe'
FROM geography.countries p
WHERE p.iso2 = 'FO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '9a877aca-4ad3-5da2-adef-efc3c314e4a1', 'country', p.id, 'pt-BR', 'Ilhas Faroe'
FROM geography.countries p
WHERE p.iso2 = 'FO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'f2a758f1-db13-52c0-bfca-c18a58cbbad7', 'country', p.id, 'Islas Feroe', NULL
FROM geography.countries p
WHERE p.iso2 = 'FO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Islas Feroe')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '40364061-c8e2-51ee-988b-5ee8f1d52774', 'country', p.id, 'Ilhas Faroe', NULL
FROM geography.countries p
WHERE p.iso2 = 'FO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Ilhas Faroe')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '9841fe4a-35c5-5e05-b53f-63bdcbb6764f', cont.id, 'France', 'FR', 'FRA', '33'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'FR');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '4c530878-3709-5791-8c1b-4c95305b0e9d', 'country', p.id, 'en', 'France'
FROM geography.countries p
WHERE p.iso2 = 'FR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'e49fe576-3b5d-5091-8bbf-e788b898eae4', 'country', p.id, 'es', 'Francia'
FROM geography.countries p
WHERE p.iso2 = 'FR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'b5c7f5f2-632b-5a19-b888-3b1f70cfeb3c', 'country', p.id, 'pt-BR', 'França'
FROM geography.countries p
WHERE p.iso2 = 'FR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '50e8c1ec-344c-5a1d-9fae-80c38f6f766d', 'country', p.id, 'Francia', NULL
FROM geography.countries p
WHERE p.iso2 = 'FR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Francia')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '7dd0afef-fe3d-5882-90d2-556cbf78b6fe', 'country', p.id, 'França', NULL
FROM geography.countries p
WHERE p.iso2 = 'FR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('França')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'f6f483de-a1c6-54e2-abbd-eca95eea5cc4', cont.id, 'Gabon', 'GA', 'GAB', '241'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'GA');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '658ddec5-0634-570e-8774-3e591a653bf6', 'country', p.id, 'en', 'Gabon'
FROM geography.countries p
WHERE p.iso2 = 'GA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '89d600fe-653e-5cd6-af87-9d8f156d17b5', 'country', p.id, 'es', 'Gabón'
FROM geography.countries p
WHERE p.iso2 = 'GA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '968b6565-dc3b-5612-b1c1-5f062f423b15', 'country', p.id, 'pt-BR', 'Gabão'
FROM geography.countries p
WHERE p.iso2 = 'GA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'b192f7cb-a161-5d91-af57-f18bd63aa641', 'country', p.id, 'Gabón', NULL
FROM geography.countries p
WHERE p.iso2 = 'GA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Gabón')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '1e5834f4-fcb8-55ed-89a9-dc3d1cccfa6b', 'country', p.id, 'Gabão', NULL
FROM geography.countries p
WHERE p.iso2 = 'GA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Gabão')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '35920199-278e-5959-8076-a3a6d1e44239', cont.id, 'United Kingdom', 'GB', 'GBR', '44'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'GB');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '746b3bf4-2fca-5e72-9134-add6dc1e4769', 'country', p.id, 'en', 'United Kingdom'
FROM geography.countries p
WHERE p.iso2 = 'GB'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '03551cb0-2188-5414-a484-732169533105', 'country', p.id, 'es', 'Reino Unido'
FROM geography.countries p
WHERE p.iso2 = 'GB'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'bd9174ca-9fc5-5014-b15e-2b07108d6ee8', 'country', p.id, 'pt-BR', 'Reino Unido'
FROM geography.countries p
WHERE p.iso2 = 'GB'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '397d8ae3-1c65-5e85-b16c-90708fb45c79', 'country', p.id, 'Reino Unido', NULL
FROM geography.countries p
WHERE p.iso2 = 'GB'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Reino Unido')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '8410e6e6-e105-5e20-bcbc-ab6a321a0fdb', cont.id, 'Grenada', 'GD', 'GRD', '+1-473'
FROM geography.continents cont
WHERE cont.code = 'NA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'GD');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '584928d0-f0f0-58c6-874c-d7c4493dd596', 'country', p.id, 'en', 'Grenada'
FROM geography.countries p
WHERE p.iso2 = 'GD'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'f5a9cc16-d76f-5291-a334-8722ce5e6593', 'country', p.id, 'es', 'Granada'
FROM geography.countries p
WHERE p.iso2 = 'GD'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '11808a77-a333-5ae0-b6f9-31d65549f14b', 'country', p.id, 'pt-BR', 'Granada'
FROM geography.countries p
WHERE p.iso2 = 'GD'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '0901bdc1-7d6d-54cf-ba85-d06859c71a07', 'country', p.id, 'Granada', NULL
FROM geography.countries p
WHERE p.iso2 = 'GD'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Granada')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '059841c2-966d-5477-bea9-0d7b0506287a', cont.id, 'Georgia', 'GE', 'GEO', '995'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'GE');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'cb5db9b6-b1dd-5185-8d80-8bc4e441ce75', 'country', p.id, 'en', 'Georgia'
FROM geography.countries p
WHERE p.iso2 = 'GE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'a9bd7ec1-bb05-585d-85f0-4d67c6507979', 'country', p.id, 'es', 'Georgia'
FROM geography.countries p
WHERE p.iso2 = 'GE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '1b91848a-6800-5c04-964d-81ee1fa3f7c2', 'country', p.id, 'pt-BR', 'Geórgia'
FROM geography.countries p
WHERE p.iso2 = 'GE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '51c684e9-dcb8-5964-96b1-661f170a348e', 'country', p.id, 'Geórgia', NULL
FROM geography.countries p
WHERE p.iso2 = 'GE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Geórgia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'b015e37b-e835-571c-954b-c099276a9155', cont.id, 'French Guiana', 'GF', 'GUF', '594'
FROM geography.continents cont
WHERE cont.code = 'SA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'GF');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'cdfbb3d4-4885-57ea-92ae-b82803556b0d', 'country', p.id, 'en', 'French Guiana'
FROM geography.countries p
WHERE p.iso2 = 'GF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'c73f7b1f-10eb-53e4-a207-d69476d35eb1', 'country', p.id, 'es', 'Guayana Francesa'
FROM geography.countries p
WHERE p.iso2 = 'GF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '96300af3-3a5e-5b31-9e95-54cec1916209', 'country', p.id, 'pt-BR', 'Guiana Francesa'
FROM geography.countries p
WHERE p.iso2 = 'GF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '5a232fba-ba7d-5d6c-a501-a31ddb38570e', 'country', p.id, 'Guayana Francesa', NULL
FROM geography.countries p
WHERE p.iso2 = 'GF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Guayana Francesa')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '84f42e23-67f1-5d89-90ec-8c57289cf18f', 'country', p.id, 'Guiana Francesa', NULL
FROM geography.countries p
WHERE p.iso2 = 'GF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Guiana Francesa')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '431e27f0-260a-5f49-939f-4c37d906e81a', cont.id, 'Guernsey', 'GG', 'GGY', '+44-1481'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'GG');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '4611c45b-9ad9-5839-97f2-a060947d1428', 'country', p.id, 'en', 'Guernsey'
FROM geography.countries p
WHERE p.iso2 = 'GG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '592be03a-c4b0-57a0-a7bd-83122f6b4bcf', 'country', p.id, 'es', 'Guernsey'
FROM geography.countries p
WHERE p.iso2 = 'GG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '2d269e2a-f108-597d-b8a3-2754ba24b776', 'country', p.id, 'pt-BR', 'Guernsey'
FROM geography.countries p
WHERE p.iso2 = 'GG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '65e2183e-41e9-5746-8754-1da8069e3ade', cont.id, 'Ghana', 'GH', 'GHA', '233'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'GH');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'e3952fa7-fad7-5fbb-ad05-371a8b0b4e3c', 'country', p.id, 'en', 'Ghana'
FROM geography.countries p
WHERE p.iso2 = 'GH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'ca4360b6-e25a-56d8-a05d-cab4ed03e731', 'country', p.id, 'es', 'Ghana'
FROM geography.countries p
WHERE p.iso2 = 'GH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '2fcdb0b5-3c26-5a03-ae56-85a7ff715699', 'country', p.id, 'pt-BR', 'Gana'
FROM geography.countries p
WHERE p.iso2 = 'GH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '8da5bb60-2d16-5e95-93e5-5a375565e3ba', 'country', p.id, 'Gana', NULL
FROM geography.countries p
WHERE p.iso2 = 'GH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Gana')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '4cb86df5-11f8-523e-a3b4-ccd7fae96d80', cont.id, 'Gibraltar', 'GI', 'GIB', '350'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'GI');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '9af324cb-e75d-5d31-a7e5-fef51c1d3a30', 'country', p.id, 'en', 'Gibraltar'
FROM geography.countries p
WHERE p.iso2 = 'GI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '3e3506a2-367e-5d7e-8753-f988ced2b0f2', 'country', p.id, 'es', 'Gibraltar'
FROM geography.countries p
WHERE p.iso2 = 'GI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'fbd93e3d-e455-5ba4-829c-5c4b961adf9d', 'country', p.id, 'pt-BR', 'Gibraltar'
FROM geography.countries p
WHERE p.iso2 = 'GI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'fc1599d4-2362-53ef-8b72-7c580c50198e', cont.id, 'Greenland', 'GL', 'GRL', '299'
FROM geography.continents cont
WHERE cont.code = 'NA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'GL');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'faeba391-d137-5241-aee9-845080035a40', 'country', p.id, 'en', 'Greenland'
FROM geography.countries p
WHERE p.iso2 = 'GL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '8686e65e-1659-5b6c-9f8e-f56d34a86d41', 'country', p.id, 'es', 'Groenlandia'
FROM geography.countries p
WHERE p.iso2 = 'GL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '70486cc6-80c8-5fb4-b0fc-36809ee28a9f', 'country', p.id, 'pt-BR', 'Groenlândia'
FROM geography.countries p
WHERE p.iso2 = 'GL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'f57f9de7-9bb5-5e2a-9e78-66ed92b619a0', 'country', p.id, 'Groenlandia', NULL
FROM geography.countries p
WHERE p.iso2 = 'GL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Groenlandia')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '8784d67d-8aaf-5e93-b9d7-d7178c32123f', 'country', p.id, 'Groenlândia', NULL
FROM geography.countries p
WHERE p.iso2 = 'GL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Groenlândia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '41a7e02c-3ac5-5f9b-b545-8f7f6c6a791c', cont.id, 'Gambia', 'GM', 'GMB', '220'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'GM');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '46700f82-93dd-56e2-9b8d-043e08b77ea8', 'country', p.id, 'en', 'Gambia'
FROM geography.countries p
WHERE p.iso2 = 'GM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '10551123-0024-55a6-8874-ee002f26ea95', 'country', p.id, 'es', 'Gambia'
FROM geography.countries p
WHERE p.iso2 = 'GM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '2405e1d7-9292-523c-9f67-ad4df9af49e7', 'country', p.id, 'pt-BR', 'Gâmbia'
FROM geography.countries p
WHERE p.iso2 = 'GM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'af5ccd4f-7a64-51f8-8f90-0593bb29862d', 'country', p.id, 'Gâmbia', NULL
FROM geography.countries p
WHERE p.iso2 = 'GM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Gâmbia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '6a7905aa-0e99-5146-b7a9-f180cdcfb2c5', cont.id, 'Guinea', 'GN', 'GIN', '224'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'GN');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '385e8290-532c-5c05-b080-13bedc5c5a20', 'country', p.id, 'en', 'Guinea'
FROM geography.countries p
WHERE p.iso2 = 'GN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '21f9caf0-d047-5d2b-a48f-edf4a9344c54', 'country', p.id, 'es', 'Guinea'
FROM geography.countries p
WHERE p.iso2 = 'GN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '840c4d92-c8f0-51cd-aea0-40a495336ee0', 'country', p.id, 'pt-BR', 'Guiné'
FROM geography.countries p
WHERE p.iso2 = 'GN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '57e6829a-5411-5d5a-85f4-1bf685f8aca3', 'country', p.id, 'Guiné', NULL
FROM geography.countries p
WHERE p.iso2 = 'GN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Guiné')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'e045a366-b6b7-5e83-a664-3883dbb8a524', cont.id, 'Guadeloupe', 'GP', 'GLP', '590'
FROM geography.continents cont
WHERE cont.code = 'NA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'GP');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '3f7246b5-1bf4-59bc-8f73-cff3d129c74e', 'country', p.id, 'en', 'Guadeloupe'
FROM geography.countries p
WHERE p.iso2 = 'GP'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'edd8db71-7c77-5e4c-bc5a-b8ce44fd1d14', 'country', p.id, 'es', 'Guadalupe'
FROM geography.countries p
WHERE p.iso2 = 'GP'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '796d732c-0341-5945-af2e-05d04fda8d52', 'country', p.id, 'pt-BR', 'Guadalupe'
FROM geography.countries p
WHERE p.iso2 = 'GP'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '67f0241b-55eb-57c0-8a74-29d056ff8553', 'country', p.id, 'Guadalupe', NULL
FROM geography.countries p
WHERE p.iso2 = 'GP'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Guadalupe')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '2427f4ec-cd5e-5a98-81ee-181beb528e34', cont.id, 'Equatorial Guinea', 'GQ', 'GNQ', '240'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'GQ');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '0c176c75-ddd7-5afd-9b31-65eab514052e', 'country', p.id, 'en', 'Equatorial Guinea'
FROM geography.countries p
WHERE p.iso2 = 'GQ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '2ca44477-cc83-5fb9-803e-785ee638cb57', 'country', p.id, 'es', 'Guinea Ecuatorial'
FROM geography.countries p
WHERE p.iso2 = 'GQ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '20f8c128-d539-513d-827e-fe903505790a', 'country', p.id, 'pt-BR', 'Guiné Equatorial'
FROM geography.countries p
WHERE p.iso2 = 'GQ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '71c54429-02e3-5fc9-9bcf-8678cf4fc238', 'country', p.id, 'Guinea Ecuatorial', NULL
FROM geography.countries p
WHERE p.iso2 = 'GQ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Guinea Ecuatorial')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '925b4bee-0fcc-58d4-96a0-7914a7c37caf', 'country', p.id, 'Guiné Equatorial', NULL
FROM geography.countries p
WHERE p.iso2 = 'GQ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Guiné Equatorial')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'c667246d-8bcf-5083-81dd-bf784aa47282', cont.id, 'Greece', 'GR', 'GRC', '30'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'GR');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '2712d1ea-47cd-54df-bc34-241e70ade887', 'country', p.id, 'en', 'Greece'
FROM geography.countries p
WHERE p.iso2 = 'GR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '36fe4a91-d328-5079-a393-a7c5307e24e6', 'country', p.id, 'es', 'Grecia'
FROM geography.countries p
WHERE p.iso2 = 'GR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '1536640d-e994-5df1-979f-9a20d7f880b9', 'country', p.id, 'pt-BR', 'Grécia'
FROM geography.countries p
WHERE p.iso2 = 'GR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'f2523e19-2801-5c70-baca-8247431fb467', 'country', p.id, 'Grecia', NULL
FROM geography.countries p
WHERE p.iso2 = 'GR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Grecia')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'af574c08-e4d9-5740-8e97-51f35c401cdb', 'country', p.id, 'Grécia', NULL
FROM geography.countries p
WHERE p.iso2 = 'GR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Grécia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'b7ac822b-38cd-574f-aea0-29a5b4d3a965', cont.id, 'South Georgia and the South Sandwich Islands', 'GS', 'SGS', NULL
FROM geography.continents cont
WHERE cont.code = 'AN'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'GS');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '7525eeba-b718-5c2f-b9b2-268f6c8b5424', 'country', p.id, 'en', 'South Georgia & South Sandwich Islands'
FROM geography.countries p
WHERE p.iso2 = 'GS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'f17fe90a-8455-57d7-851f-1ea9b29cc981', 'country', p.id, 'es', 'Islas Georgia del Sur y Sandwich del Sur'
FROM geography.countries p
WHERE p.iso2 = 'GS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '3c03356b-62e3-575b-a720-4e6ed36910df', 'country', p.id, 'pt-BR', 'Ilhas Geórgia do Sul e Sandwich do Sul'
FROM geography.countries p
WHERE p.iso2 = 'GS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '6a299c8b-03ad-5520-aad7-0ff12803159e', 'country', p.id, 'South Georgia & South Sandwich Islands', NULL
FROM geography.countries p
WHERE p.iso2 = 'GS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('South Georgia & South Sandwich Islands')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'b9513729-e3d0-5fa0-915c-2cdbf131d719', 'country', p.id, 'Islas Georgia del Sur y Sandwich del Sur', NULL
FROM geography.countries p
WHERE p.iso2 = 'GS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Islas Georgia del Sur y Sandwich del Sur')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'b7c7ce2e-d4eb-590a-b21e-6af57f66ba5f', 'country', p.id, 'Ilhas Geórgia do Sul e Sandwich do Sul', NULL
FROM geography.countries p
WHERE p.iso2 = 'GS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Ilhas Geórgia do Sul e Sandwich do Sul')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '72065719-ce50-504a-8277-72d0159268d2', cont.id, 'Guatemala', 'GT', 'GTM', '502'
FROM geography.continents cont
WHERE cont.code = 'NA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'GT');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '4c3b86fe-702a-508e-8247-371f04bcf7b7', 'country', p.id, 'en', 'Guatemala'
FROM geography.countries p
WHERE p.iso2 = 'GT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '34609531-2eba-52d6-979e-c0c0c59817c4', 'country', p.id, 'es', 'Guatemala'
FROM geography.countries p
WHERE p.iso2 = 'GT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '77a26365-b55c-509f-9cac-966d1f48b1b0', 'country', p.id, 'pt-BR', 'Guatemala'
FROM geography.countries p
WHERE p.iso2 = 'GT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'edb62ebf-6346-5aac-9193-509d6b09b570', cont.id, 'Guam', 'GU', 'GUM', '+1-671'
FROM geography.continents cont
WHERE cont.code = 'OC'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'GU');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '195b6b5d-04d2-5417-8730-368de5258bdf', 'country', p.id, 'en', 'Guam'
FROM geography.countries p
WHERE p.iso2 = 'GU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '09fbf4a3-6385-5da6-b84a-a054d7195190', 'country', p.id, 'es', 'Guam'
FROM geography.countries p
WHERE p.iso2 = 'GU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '23fa939a-8ead-5a84-88c6-91b2b3a81736', 'country', p.id, 'pt-BR', 'Guam'
FROM geography.countries p
WHERE p.iso2 = 'GU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '888f4b24-8b79-5c9c-80e6-6e16f87edf66', cont.id, 'Guinea-Bissau', 'GW', 'GNB', '245'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'GW');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '5e18d0da-9bc6-5802-bc5b-062e578a107f', 'country', p.id, 'en', 'Guinea-Bissau'
FROM geography.countries p
WHERE p.iso2 = 'GW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'fadf9256-d09e-5ead-872a-c9a7e3deb984', 'country', p.id, 'es', 'Guinea-Bisáu'
FROM geography.countries p
WHERE p.iso2 = 'GW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '19ac6ccd-b950-59a5-8a54-2f41ef144a32', 'country', p.id, 'pt-BR', 'Guiné-Bissau'
FROM geography.countries p
WHERE p.iso2 = 'GW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '9d52b4e9-d6f0-5898-97fe-e28a92b8ba48', 'country', p.id, 'Guinea-Bisáu', NULL
FROM geography.countries p
WHERE p.iso2 = 'GW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Guinea-Bisáu')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'bdfbc6be-ed1a-581c-802b-60ac21026154', 'country', p.id, 'Guiné-Bissau', NULL
FROM geography.countries p
WHERE p.iso2 = 'GW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Guiné-Bissau')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'd5bda918-48e1-5d5a-8e5e-a9870d4ad14a', cont.id, 'Guyana', 'GY', 'GUY', '592'
FROM geography.continents cont
WHERE cont.code = 'SA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'GY');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '71b955eb-cddb-5842-a494-7e35a102f40d', 'country', p.id, 'en', 'Guyana'
FROM geography.countries p
WHERE p.iso2 = 'GY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'd04d10e2-2dfa-590e-ac09-39e8ded0a03f', 'country', p.id, 'es', 'Guyana'
FROM geography.countries p
WHERE p.iso2 = 'GY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '833ec90f-23bc-5962-adf1-0624bae73cff', 'country', p.id, 'pt-BR', 'Guiana'
FROM geography.countries p
WHERE p.iso2 = 'GY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'a3da99e5-146c-53cc-90dc-4085ee53d7c8', 'country', p.id, 'Guiana', NULL
FROM geography.countries p
WHERE p.iso2 = 'GY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Guiana')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '9b6f51d2-6952-5b05-91b4-cb1607fe6d87', cont.id, 'Hong Kong', 'HK', 'HKG', '852'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'HK');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'dda8a9a9-ea57-5fbf-946f-634ccd7453a5', 'country', p.id, 'en', 'Hong Kong SAR China'
FROM geography.countries p
WHERE p.iso2 = 'HK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'ac987068-e5e8-5393-9ed0-e3eb0d54e981', 'country', p.id, 'es', 'RAE de Hong Kong (China)'
FROM geography.countries p
WHERE p.iso2 = 'HK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '5c271c19-61ff-54bd-aa77-02876ef3a605', 'country', p.id, 'pt-BR', 'Hong Kong, RAE da China'
FROM geography.countries p
WHERE p.iso2 = 'HK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '378a9715-1315-597b-960a-fc83cc405ced', 'country', p.id, 'Hong Kong SAR China', NULL
FROM geography.countries p
WHERE p.iso2 = 'HK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Hong Kong SAR China')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'e11ab311-c947-55f0-aa75-29aada7aaca9', 'country', p.id, 'RAE de Hong Kong (China)', NULL
FROM geography.countries p
WHERE p.iso2 = 'HK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('RAE de Hong Kong (China)')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'be30e72f-8eb6-5196-81fa-08365e777bda', 'country', p.id, 'Hong Kong, RAE da China', NULL
FROM geography.countries p
WHERE p.iso2 = 'HK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Hong Kong, RAE da China')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '6d945229-6b4d-5587-a234-45746cd337c6', cont.id, 'Heard Island and McDonald Islands', 'HM', 'HMD', ' '
FROM geography.continents cont
WHERE cont.code = 'AN'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'HM');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'c5c56b87-c910-5272-816a-c4ea39d24516', 'country', p.id, 'en', 'Heard & McDonald Islands'
FROM geography.countries p
WHERE p.iso2 = 'HM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '593ae710-b2ca-5b59-95da-e7e8e34c13cb', 'country', p.id, 'es', 'Islas Heard y McDonald'
FROM geography.countries p
WHERE p.iso2 = 'HM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '6edfdff0-2363-508d-baa3-f98b3a1d115e', 'country', p.id, 'pt-BR', 'Ilhas Heard e McDonald'
FROM geography.countries p
WHERE p.iso2 = 'HM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '1e6ebe25-9132-536c-9895-cbe57fff778e', 'country', p.id, 'Heard & McDonald Islands', NULL
FROM geography.countries p
WHERE p.iso2 = 'HM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Heard & McDonald Islands')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'cfe55ce5-195d-5099-86c1-5368d3a983ce', 'country', p.id, 'Islas Heard y McDonald', NULL
FROM geography.countries p
WHERE p.iso2 = 'HM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Islas Heard y McDonald')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'dd70c392-9a7a-554a-ae69-2f7700632675', 'country', p.id, 'Ilhas Heard e McDonald', NULL
FROM geography.countries p
WHERE p.iso2 = 'HM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Ilhas Heard e McDonald')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'd54ae7b7-b0cc-5a32-b4b2-9c641ea0cb0c', cont.id, 'Honduras', 'HN', 'HND', '504'
FROM geography.continents cont
WHERE cont.code = 'NA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'HN');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '22192b7e-da60-5222-b4e6-9cf97ee9f42e', 'country', p.id, 'en', 'Honduras'
FROM geography.countries p
WHERE p.iso2 = 'HN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '97cec25b-c506-5c0f-98d1-e548acc3808b', 'country', p.id, 'es', 'Honduras'
FROM geography.countries p
WHERE p.iso2 = 'HN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'b979c870-40b8-5726-bd37-1f0cf6e8084e', 'country', p.id, 'pt-BR', 'Honduras'
FROM geography.countries p
WHERE p.iso2 = 'HN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '4971972d-909b-5a78-a1a0-357053bdbc0b', cont.id, 'Croatia', 'HR', 'HRV', '385'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'HR');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'd8ca3ee5-2aa3-5b80-8be5-8a65e51dccf6', 'country', p.id, 'en', 'Croatia'
FROM geography.countries p
WHERE p.iso2 = 'HR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '7a293ebe-c7fc-584b-8a82-9d01d266ff79', 'country', p.id, 'es', 'Croacia'
FROM geography.countries p
WHERE p.iso2 = 'HR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '898a2646-a1ba-56ce-adc7-c764ea7bc5eb', 'country', p.id, 'pt-BR', 'Croácia'
FROM geography.countries p
WHERE p.iso2 = 'HR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '20e4e154-e783-55bf-9990-5cc060af9017', 'country', p.id, 'Croacia', NULL
FROM geography.countries p
WHERE p.iso2 = 'HR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Croacia')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'b962c56c-15ba-5b16-b980-90f8ae6e8c15', 'country', p.id, 'Croácia', NULL
FROM geography.countries p
WHERE p.iso2 = 'HR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Croácia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'e9bbf495-8f95-5b63-b240-7643ec327b53', cont.id, 'Haiti', 'HT', 'HTI', '509'
FROM geography.continents cont
WHERE cont.code = 'NA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'HT');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'c1ba3119-5d9c-570e-a572-73204a00e7c7', 'country', p.id, 'en', 'Haiti'
FROM geography.countries p
WHERE p.iso2 = 'HT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'b716af2e-b657-5ce5-a450-b5cb4864251b', 'country', p.id, 'es', 'Haití'
FROM geography.countries p
WHERE p.iso2 = 'HT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '3ceffa03-af0d-50cc-8cd8-cd53501e631d', 'country', p.id, 'pt-BR', 'Haiti'
FROM geography.countries p
WHERE p.iso2 = 'HT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '008e284e-4a37-51bc-8ae5-033766a75f0b', 'country', p.id, 'Haití', NULL
FROM geography.countries p
WHERE p.iso2 = 'HT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Haití')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'f39d0583-beff-5e02-b73d-94b3cda30e08', cont.id, 'Hungary', 'HU', 'HUN', '36'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'HU');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'd7a9232a-abcb-54d6-b377-ad7255155c94', 'country', p.id, 'en', 'Hungary'
FROM geography.countries p
WHERE p.iso2 = 'HU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '821deb1e-9a39-5b02-a7dc-578ba159946e', 'country', p.id, 'es', 'Hungría'
FROM geography.countries p
WHERE p.iso2 = 'HU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '8c512f5a-a110-5ac5-97a0-76aaa8d81006', 'country', p.id, 'pt-BR', 'Hungria'
FROM geography.countries p
WHERE p.iso2 = 'HU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '4f68e251-3743-5792-981f-b26d207a5aff', 'country', p.id, 'Hungría', NULL
FROM geography.countries p
WHERE p.iso2 = 'HU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Hungría')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'a9537179-0750-5ec1-9c0c-0ce7ca3e97d5', 'country', p.id, 'Hungria', NULL
FROM geography.countries p
WHERE p.iso2 = 'HU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Hungria')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'e3717deb-df4d-5f69-9e51-a7714ceea1b4', cont.id, 'Indonesia', 'ID', 'IDN', '62'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'ID');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'e0647a50-6230-52e7-9abf-88ae03dba27c', 'country', p.id, 'en', 'Indonesia'
FROM geography.countries p
WHERE p.iso2 = 'ID'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '2fbaecbd-b163-5d81-8eed-9d7a51d1dec7', 'country', p.id, 'es', 'Indonesia'
FROM geography.countries p
WHERE p.iso2 = 'ID'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '868ef357-83e8-5ec5-b69b-f689369fec09', 'country', p.id, 'pt-BR', 'Indonésia'
FROM geography.countries p
WHERE p.iso2 = 'ID'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '2ef04464-322a-588e-ba23-5930287605ea', 'country', p.id, 'Indonésia', NULL
FROM geography.countries p
WHERE p.iso2 = 'ID'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Indonésia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'e177c8f1-c31a-5447-80e8-4a65f4bfe293', cont.id, 'Ireland', 'IE', 'IRL', '353'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'IE');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'cafe0d79-f790-5653-a33b-9ade054dddb8', 'country', p.id, 'en', 'Ireland'
FROM geography.countries p
WHERE p.iso2 = 'IE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '34e7b0d5-6d36-5625-80b1-5db720cc9849', 'country', p.id, 'es', 'Irlanda'
FROM geography.countries p
WHERE p.iso2 = 'IE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '5032bd04-d502-543d-a08a-649f1453c2ed', 'country', p.id, 'pt-BR', 'Irlanda'
FROM geography.countries p
WHERE p.iso2 = 'IE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '8d11f99d-5990-5420-b9ed-21231989297a', 'country', p.id, 'Irlanda', NULL
FROM geography.countries p
WHERE p.iso2 = 'IE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Irlanda')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'a15a7d1e-9f00-5540-8e33-815d09e6b7b4', cont.id, 'Israel', 'IL', 'ISR', '972'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'IL');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'bee459e4-3f0e-571e-81f4-a8f107f9e831', 'country', p.id, 'en', 'Israel'
FROM geography.countries p
WHERE p.iso2 = 'IL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '9d4b7641-f13e-5d9f-b233-e9a7ca4ffc98', 'country', p.id, 'es', 'Israel'
FROM geography.countries p
WHERE p.iso2 = 'IL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '54b1cd8c-b912-565a-963d-8623c10b8d4c', 'country', p.id, 'pt-BR', 'Israel'
FROM geography.countries p
WHERE p.iso2 = 'IL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '72c8c12b-eeea-5ab9-80cf-fd0d6004921e', cont.id, 'Isle of Man', 'IM', 'IMN', '+44-1624'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'IM');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '9cb97a7a-8be2-5816-b7bd-75867a62b570', 'country', p.id, 'en', 'Isle of Man'
FROM geography.countries p
WHERE p.iso2 = 'IM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'dc6be66e-26fc-5930-98cc-05e5f6d1c554', 'country', p.id, 'es', 'Isla de Man'
FROM geography.countries p
WHERE p.iso2 = 'IM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '26c98d70-e607-58e3-8299-eb694c62e9ba', 'country', p.id, 'pt-BR', 'Ilha de Man'
FROM geography.countries p
WHERE p.iso2 = 'IM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '2191effe-6ab8-55b8-8b2a-78d71315ea22', 'country', p.id, 'Isla de Man', NULL
FROM geography.countries p
WHERE p.iso2 = 'IM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Isla de Man')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '444aa332-40a5-5444-aca1-b1efd79b8e3c', 'country', p.id, 'Ilha de Man', NULL
FROM geography.countries p
WHERE p.iso2 = 'IM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Ilha de Man')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '745487c6-88bb-5131-9413-bd20ff42200b', cont.id, 'India', 'IN', 'IND', '91'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'IN');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '7a40ec69-40ed-593e-87a0-748ee3c5531a', 'country', p.id, 'en', 'India'
FROM geography.countries p
WHERE p.iso2 = 'IN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'c540f475-5bba-5504-953c-fa849d10ccca', 'country', p.id, 'es', 'India'
FROM geography.countries p
WHERE p.iso2 = 'IN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '9f7fd607-5efa-5647-9f84-11f142d82c6d', 'country', p.id, 'pt-BR', 'Índia'
FROM geography.countries p
WHERE p.iso2 = 'IN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'db281588-296e-5f6c-aecd-e27d968949c3', 'country', p.id, 'Índia', NULL
FROM geography.countries p
WHERE p.iso2 = 'IN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Índia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '4ec87915-0fc8-5f34-bbb5-6e1356acb7f8', cont.id, 'British Indian Ocean Territory', 'IO', 'IOT', '246'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'IO');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '377e3b16-f396-5123-b363-2af728d198d7', 'country', p.id, 'en', 'British Indian Ocean Territory'
FROM geography.countries p
WHERE p.iso2 = 'IO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'd32740c2-5e2e-58a6-8483-5fef8b130738', 'country', p.id, 'es', 'Territorio Británico del Océano Índico'
FROM geography.countries p
WHERE p.iso2 = 'IO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '58761d1c-0363-56e3-bd5d-307bdcb9372b', 'country', p.id, 'pt-BR', 'Território Britânico do Oceano Índico'
FROM geography.countries p
WHERE p.iso2 = 'IO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '3d16113d-7ed3-5c97-b6e1-14f590873021', 'country', p.id, 'Territorio Británico del Océano Índico', NULL
FROM geography.countries p
WHERE p.iso2 = 'IO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Territorio Británico del Océano Índico')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'ec3d8c8d-646f-54f5-a80c-d0b6b5068164', 'country', p.id, 'Território Britânico do Oceano Índico', NULL
FROM geography.countries p
WHERE p.iso2 = 'IO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Território Britânico do Oceano Índico')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '48249063-f967-51f6-94d2-4fe11063e0aa', cont.id, 'Iraq', 'IQ', 'IRQ', '964'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'IQ');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'e0b81cdf-3dd9-583c-b565-67fe834f4877', 'country', p.id, 'en', 'Iraq'
FROM geography.countries p
WHERE p.iso2 = 'IQ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '499f03e4-3492-51ef-8554-6b6de634bda3', 'country', p.id, 'es', 'Irak'
FROM geography.countries p
WHERE p.iso2 = 'IQ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '5abd0263-aa29-5a2d-bd7e-1fc446cacf0c', 'country', p.id, 'pt-BR', 'Iraque'
FROM geography.countries p
WHERE p.iso2 = 'IQ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '2033cddd-db3d-558e-9fc7-0c7530c93ad6', 'country', p.id, 'Irak', NULL
FROM geography.countries p
WHERE p.iso2 = 'IQ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Irak')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'ea124dfc-0e55-50ad-8c46-e5db8a32e685', 'country', p.id, 'Iraque', NULL
FROM geography.countries p
WHERE p.iso2 = 'IQ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Iraque')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '0219dbb4-473a-5fee-9803-a69db9960395', cont.id, 'Iran', 'IR', 'IRN', '98'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'IR');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'bf2ed5cc-2f72-55f0-ab22-ab76f5077cde', 'country', p.id, 'en', 'Iran'
FROM geography.countries p
WHERE p.iso2 = 'IR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'c8a3403f-197a-5f6e-85d8-ce6d0db8699a', 'country', p.id, 'es', 'Irán'
FROM geography.countries p
WHERE p.iso2 = 'IR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '137e41a0-80ab-5dca-b27e-35380090c79e', 'country', p.id, 'pt-BR', 'Irã'
FROM geography.countries p
WHERE p.iso2 = 'IR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'ae8a9694-379d-5f42-af3d-2f58e8017670', 'country', p.id, 'Irán', NULL
FROM geography.countries p
WHERE p.iso2 = 'IR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Irán')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '2d1ff658-4663-5770-8efa-a0bd97f7cdfe', 'country', p.id, 'Irã', NULL
FROM geography.countries p
WHERE p.iso2 = 'IR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Irã')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'd860b139-56e6-5cb2-9848-20175af2f520', cont.id, 'Iceland', 'IS', 'ISL', '354'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'IS');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '92562b9e-3dca-50f7-9ed7-9028210ba3b8', 'country', p.id, 'en', 'Iceland'
FROM geography.countries p
WHERE p.iso2 = 'IS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '96b8ba73-5a6b-5ab0-9494-d2bdd33893a7', 'country', p.id, 'es', 'Islandia'
FROM geography.countries p
WHERE p.iso2 = 'IS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '95dedb9d-9a6a-52dd-9ea0-4e982329f8db', 'country', p.id, 'pt-BR', 'Islândia'
FROM geography.countries p
WHERE p.iso2 = 'IS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '641cacc3-d109-5910-9ccf-b377c9800a0c', 'country', p.id, 'Islandia', NULL
FROM geography.countries p
WHERE p.iso2 = 'IS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Islandia')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'ef5ac7c9-ad14-556b-bd5a-c7eb569c6c99', 'country', p.id, 'Islândia', NULL
FROM geography.countries p
WHERE p.iso2 = 'IS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Islândia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'dbab3cc1-1a53-52e8-bf28-421be1651e90', cont.id, 'Italy', 'IT', 'ITA', '39'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'IT');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '511ac538-5008-5a39-abc0-2652af67d9a1', 'country', p.id, 'en', 'Italy'
FROM geography.countries p
WHERE p.iso2 = 'IT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '09b26437-7503-56d4-a993-25c23850da6c', 'country', p.id, 'es', 'Italia'
FROM geography.countries p
WHERE p.iso2 = 'IT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '8b0973ca-4736-5fbc-b5e3-94f1ec98691e', 'country', p.id, 'pt-BR', 'Itália'
FROM geography.countries p
WHERE p.iso2 = 'IT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '631c442f-00ee-5355-b46b-514d53f60862', 'country', p.id, 'Italia', NULL
FROM geography.countries p
WHERE p.iso2 = 'IT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Italia')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '44d155a9-1f0e-54c2-8655-f5bc76651dc7', 'country', p.id, 'Itália', NULL
FROM geography.countries p
WHERE p.iso2 = 'IT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Itália')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '37da564a-cb83-53ce-bfce-586395c988b7', cont.id, 'Jersey', 'JE', 'JEY', '+44-1534'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'JE');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '637d4945-fc30-53c2-b6c4-b863040f154c', 'country', p.id, 'en', 'Jersey'
FROM geography.countries p
WHERE p.iso2 = 'JE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '4b3960c3-f7b8-5d37-9b08-0fa06e6dec8c', 'country', p.id, 'es', 'Jersey'
FROM geography.countries p
WHERE p.iso2 = 'JE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '579069ad-600f-583f-97ad-220cad479aaa', 'country', p.id, 'pt-BR', 'Jersey'
FROM geography.countries p
WHERE p.iso2 = 'JE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '70de2af4-c5df-586a-b230-3b60204b77a1', cont.id, 'Jamaica', 'JM', 'JAM', '+1-876'
FROM geography.continents cont
WHERE cont.code = 'NA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'JM');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'c8e135fd-a271-59cb-8ba1-c2a6eef9facf', 'country', p.id, 'en', 'Jamaica'
FROM geography.countries p
WHERE p.iso2 = 'JM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '839cadb2-bf45-5401-bee9-0bb26d1014a1', 'country', p.id, 'es', 'Jamaica'
FROM geography.countries p
WHERE p.iso2 = 'JM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'f5eb4dee-dd7b-54c1-8e87-6648be222ad6', 'country', p.id, 'pt-BR', 'Jamaica'
FROM geography.countries p
WHERE p.iso2 = 'JM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '9c74028c-164b-540c-9929-0455ee251af1', cont.id, 'Jordan', 'JO', 'JOR', '962'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'JO');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '6234d020-3052-56fa-ab7f-67d5e010f3bd', 'country', p.id, 'en', 'Jordan'
FROM geography.countries p
WHERE p.iso2 = 'JO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '59111cf8-04a1-5d52-a1f0-66941f9c9040', 'country', p.id, 'es', 'Jordania'
FROM geography.countries p
WHERE p.iso2 = 'JO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '2608d67f-0433-533c-8bca-d5e65f3a648d', 'country', p.id, 'pt-BR', 'Jordânia'
FROM geography.countries p
WHERE p.iso2 = 'JO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '76ffaf74-71c7-5be7-a835-fae3a7f381e0', 'country', p.id, 'Jordania', NULL
FROM geography.countries p
WHERE p.iso2 = 'JO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Jordania')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'e48d5f2c-2a57-5607-a9bd-7bb94e503215', 'country', p.id, 'Jordânia', NULL
FROM geography.countries p
WHERE p.iso2 = 'JO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Jordânia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'a80d945e-48a9-5667-b589-c434fee5833d', cont.id, 'Japan', 'JP', 'JPN', '81'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'JP');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '511e4437-2b65-59be-a76b-ab7de291d7f2', 'country', p.id, 'en', 'Japan'
FROM geography.countries p
WHERE p.iso2 = 'JP'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'e2a07ded-dd04-5355-9311-abda2f72032f', 'country', p.id, 'es', 'Japón'
FROM geography.countries p
WHERE p.iso2 = 'JP'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '34def4d1-b122-529c-8b6d-e04f01794536', 'country', p.id, 'pt-BR', 'Japão'
FROM geography.countries p
WHERE p.iso2 = 'JP'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '63279b82-c32a-5f7f-a234-e1c4a6f0d0b1', 'country', p.id, 'Japón', NULL
FROM geography.countries p
WHERE p.iso2 = 'JP'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Japón')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '38dcd27e-348e-5c4b-b831-5c9481568956', 'country', p.id, 'Japão', NULL
FROM geography.countries p
WHERE p.iso2 = 'JP'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Japão')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'cc7160d4-bbff-5f0f-8cb7-4b9fc2c2bb75', cont.id, 'Kenya', 'KE', 'KEN', '254'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'KE');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'ce3de28b-727a-5958-871a-fe6a0d6a7e52', 'country', p.id, 'en', 'Kenya'
FROM geography.countries p
WHERE p.iso2 = 'KE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '322770fd-aff6-54f9-a081-65ef693886f8', 'country', p.id, 'es', 'Kenia'
FROM geography.countries p
WHERE p.iso2 = 'KE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '58b4998f-ce29-5397-a6ba-9f3079e6de3a', 'country', p.id, 'pt-BR', 'Quênia'
FROM geography.countries p
WHERE p.iso2 = 'KE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '67ac866d-8500-58d3-a3d1-d0b66b5c48e2', 'country', p.id, 'Kenia', NULL
FROM geography.countries p
WHERE p.iso2 = 'KE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Kenia')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '40423baa-610a-566f-ad84-8bb1c57fbdb6', 'country', p.id, 'Quênia', NULL
FROM geography.countries p
WHERE p.iso2 = 'KE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Quênia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '8a7f5eb5-4865-5157-a6ed-3e198d8a5ff6', cont.id, 'Kyrgyzstan', 'KG', 'KGZ', '996'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'KG');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '6b39e554-30b4-528b-bb18-37dbab3eeb55', 'country', p.id, 'en', 'Kyrgyzstan'
FROM geography.countries p
WHERE p.iso2 = 'KG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '3a33ada0-6464-5398-b4d4-6dacb6e4ea3d', 'country', p.id, 'es', 'Kirguistán'
FROM geography.countries p
WHERE p.iso2 = 'KG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'ae45f2be-b134-57e1-ba7f-a84dadac68d4', 'country', p.id, 'pt-BR', 'Quirguistão'
FROM geography.countries p
WHERE p.iso2 = 'KG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '0c19e388-90da-5729-a1db-8585ecf22a75', 'country', p.id, 'Kirguistán', NULL
FROM geography.countries p
WHERE p.iso2 = 'KG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Kirguistán')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'def00a90-0c5f-5c21-abb9-7fbcdfa3ae9c', 'country', p.id, 'Quirguistão', NULL
FROM geography.countries p
WHERE p.iso2 = 'KG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Quirguistão')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '2500d9b2-5fc0-5c8e-b862-eed154159c67', cont.id, 'Cambodia', 'KH', 'KHM', '855'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'KH');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '787612bc-eaad-5e16-9b4f-c77d6c218041', 'country', p.id, 'en', 'Cambodia'
FROM geography.countries p
WHERE p.iso2 = 'KH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'a562138c-584a-5d12-8b49-5fab497c5542', 'country', p.id, 'es', 'Camboya'
FROM geography.countries p
WHERE p.iso2 = 'KH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '2946475b-19ee-5cef-875b-518a6b27b27c', 'country', p.id, 'pt-BR', 'Camboja'
FROM geography.countries p
WHERE p.iso2 = 'KH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '6d673f74-500a-5f77-a2f4-23c2e9732378', 'country', p.id, 'Camboya', NULL
FROM geography.countries p
WHERE p.iso2 = 'KH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Camboya')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '79888837-15a4-53c0-9c97-3fabae6ef9e5', 'country', p.id, 'Camboja', NULL
FROM geography.countries p
WHERE p.iso2 = 'KH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Camboja')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '99071f3c-600c-5dca-8145-4f33e2640f77', cont.id, 'Kiribati', 'KI', 'KIR', '686'
FROM geography.continents cont
WHERE cont.code = 'OC'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'KI');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '93517794-5002-5d34-bf55-d7380958a464', 'country', p.id, 'en', 'Kiribati'
FROM geography.countries p
WHERE p.iso2 = 'KI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '34672304-81cc-584a-8136-3c9afb16be97', 'country', p.id, 'es', 'Kiribati'
FROM geography.countries p
WHERE p.iso2 = 'KI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '0245557b-e3de-532a-bfab-41ccfd9d43d0', 'country', p.id, 'pt-BR', 'Quiribati'
FROM geography.countries p
WHERE p.iso2 = 'KI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'b811991a-0760-5269-b5fc-7f509fee1a41', 'country', p.id, 'Quiribati', NULL
FROM geography.countries p
WHERE p.iso2 = 'KI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Quiribati')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'eea71cf7-7994-5173-83c2-ff912f5e01d1', cont.id, 'Comoros', 'KM', 'COM', '269'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'KM');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '257e97f4-3bc9-58bd-9f04-35fdd23a6f77', 'country', p.id, 'en', 'Comoros'
FROM geography.countries p
WHERE p.iso2 = 'KM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '0d73862a-2523-5412-8336-1952b5b5badf', 'country', p.id, 'es', 'Comoras'
FROM geography.countries p
WHERE p.iso2 = 'KM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '2330a11e-83ef-5db0-8837-76a11787ca14', 'country', p.id, 'pt-BR', 'Comores'
FROM geography.countries p
WHERE p.iso2 = 'KM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'fc9ca7af-9055-50fb-bb9e-1db4955c6d1a', 'country', p.id, 'Comoras', NULL
FROM geography.countries p
WHERE p.iso2 = 'KM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Comoras')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '9f6cd4e7-c93b-56e2-9383-4cc432ee597f', 'country', p.id, 'Comores', NULL
FROM geography.countries p
WHERE p.iso2 = 'KM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Comores')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '6f8d18ab-c707-5d4a-b99f-2cbc5a45873b', cont.id, 'Saint Kitts and Nevis', 'KN', 'KNA', '+1-869'
FROM geography.continents cont
WHERE cont.code = 'NA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'KN');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '0e910ab2-2f5c-5753-be0a-9207c03df246', 'country', p.id, 'en', 'St. Kitts & Nevis'
FROM geography.countries p
WHERE p.iso2 = 'KN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'd99e7293-39e3-528f-b201-cd5b5c3ba290', 'country', p.id, 'es', 'San Cristóbal y Nieves'
FROM geography.countries p
WHERE p.iso2 = 'KN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '0fa603dd-0b46-5ce2-9f91-7c5abe391f4e', 'country', p.id, 'pt-BR', 'São Cristóvão e Névis'
FROM geography.countries p
WHERE p.iso2 = 'KN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '6419eeaa-554a-5ff3-a190-a9b181d369a1', 'country', p.id, 'St. Kitts & Nevis', NULL
FROM geography.countries p
WHERE p.iso2 = 'KN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('St. Kitts & Nevis')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '3b821869-d8b4-59b3-a06c-ea5ed730c16b', 'country', p.id, 'San Cristóbal y Nieves', NULL
FROM geography.countries p
WHERE p.iso2 = 'KN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('San Cristóbal y Nieves')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '441163fc-81f3-547a-9726-a582d0bbce61', 'country', p.id, 'São Cristóvão e Névis', NULL
FROM geography.countries p
WHERE p.iso2 = 'KN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('São Cristóvão e Névis')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '49033faf-d06b-5fb1-a63c-588c540505ed', cont.id, 'North Korea', 'KP', 'PRK', '850'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'KP');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '3fc2bbbd-e26a-573a-ad6d-ddec4b8c6cd6', 'country', p.id, 'en', 'North Korea'
FROM geography.countries p
WHERE p.iso2 = 'KP'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '8f221d82-65aa-5161-8e14-d81373f65c08', 'country', p.id, 'es', 'Corea del Norte'
FROM geography.countries p
WHERE p.iso2 = 'KP'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '7cc3f61f-e942-5c3c-beff-47ca53820166', 'country', p.id, 'pt-BR', 'Coreia do Norte'
FROM geography.countries p
WHERE p.iso2 = 'KP'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '6828026c-4b85-514c-9ba0-e6a4a9750bec', 'country', p.id, 'Corea del Norte', NULL
FROM geography.countries p
WHERE p.iso2 = 'KP'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Corea del Norte')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'e0e2df68-0d43-5417-860e-8597b2e5e7f6', 'country', p.id, 'Coreia do Norte', NULL
FROM geography.countries p
WHERE p.iso2 = 'KP'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Coreia do Norte')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'b423adbe-d9b3-55e1-8125-ae243fa79fe0', cont.id, 'South Korea', 'KR', 'KOR', '82'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'KR');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '24879b83-e75e-565b-8186-fc1d82aa08dd', 'country', p.id, 'en', 'South Korea'
FROM geography.countries p
WHERE p.iso2 = 'KR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '6ad6b435-a0c2-5597-999a-543d33a8e5d9', 'country', p.id, 'es', 'Corea del Sur'
FROM geography.countries p
WHERE p.iso2 = 'KR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'a315979e-58ab-504b-b82f-d0eff6b5c6d4', 'country', p.id, 'pt-BR', 'Coreia do Sul'
FROM geography.countries p
WHERE p.iso2 = 'KR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '41142f88-20a5-59a5-a302-925466185d9c', 'country', p.id, 'Corea del Sur', NULL
FROM geography.countries p
WHERE p.iso2 = 'KR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Corea del Sur')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '2c5038cb-7c68-5bc6-8c83-84d90f620904', 'country', p.id, 'Coreia do Sul', NULL
FROM geography.countries p
WHERE p.iso2 = 'KR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Coreia do Sul')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '9883dae4-cf71-5613-b639-4602a85aa03b', cont.id, 'Kosovo', 'XK', 'XKX', NULL
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'XK');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'd6f8cc0d-a935-56a5-81cd-461728ecc757', 'country', p.id, 'en', 'Kosovo'
FROM geography.countries p
WHERE p.iso2 = 'XK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '81c50245-9726-5daf-8346-bf95ac0adf57', 'country', p.id, 'es', 'Kosovo'
FROM geography.countries p
WHERE p.iso2 = 'XK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '7c4d0842-c604-52d3-b7d5-1a9a4ef902a9', 'country', p.id, 'pt-BR', 'Kosovo'
FROM geography.countries p
WHERE p.iso2 = 'XK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'b342a44c-966b-5659-81ba-3d03608a53f2', cont.id, 'Kuwait', 'KW', 'KWT', '965'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'KW');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'df3b8e43-d104-565f-a298-0d21db3c9a44', 'country', p.id, 'en', 'Kuwait'
FROM geography.countries p
WHERE p.iso2 = 'KW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '060eb8da-7bec-5fd9-8d59-563649f56fcc', 'country', p.id, 'es', 'Kuwait'
FROM geography.countries p
WHERE p.iso2 = 'KW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '502038a5-7a25-587f-bd2c-d099e143d070', 'country', p.id, 'pt-BR', 'Kuwait'
FROM geography.countries p
WHERE p.iso2 = 'KW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '016536c1-0a02-5ff0-806c-6ce9343b3e43', cont.id, 'Cayman Islands', 'KY', 'CYM', '+1-345'
FROM geography.continents cont
WHERE cont.code = 'NA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'KY');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '3715fb54-6710-551d-ab80-acfd7530c190', 'country', p.id, 'en', 'Cayman Islands'
FROM geography.countries p
WHERE p.iso2 = 'KY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '6baf89cd-ed26-5a42-816e-8dc36176dbea', 'country', p.id, 'es', 'Islas Caimán'
FROM geography.countries p
WHERE p.iso2 = 'KY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '35a43ac0-518f-53fa-8fdf-598986697720', 'country', p.id, 'pt-BR', 'Ilhas Cayman'
FROM geography.countries p
WHERE p.iso2 = 'KY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '9edcb4a7-3031-5c7a-8d4a-7ea2120bd5b6', 'country', p.id, 'Islas Caimán', NULL
FROM geography.countries p
WHERE p.iso2 = 'KY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Islas Caimán')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'b631f00b-f9de-5386-951c-3a918187af56', 'country', p.id, 'Ilhas Cayman', NULL
FROM geography.countries p
WHERE p.iso2 = 'KY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Ilhas Cayman')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '0e77dd7a-2953-5e64-a356-d625d49ab776', cont.id, 'Kazakhstan', 'KZ', 'KAZ', '7'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'KZ');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '67a786f5-e648-5df6-b8aa-57f0b84e1f80', 'country', p.id, 'en', 'Kazakhstan'
FROM geography.countries p
WHERE p.iso2 = 'KZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '7ab6d363-ad4d-5f2b-b018-ab01a99c55a7', 'country', p.id, 'es', 'Kazajistán'
FROM geography.countries p
WHERE p.iso2 = 'KZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '0e09ca12-9ce6-5f1f-8d60-fdb64e636db9', 'country', p.id, 'pt-BR', 'Cazaquistão'
FROM geography.countries p
WHERE p.iso2 = 'KZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'f3bf2e3c-9126-5ac6-b66d-30790eabfaee', 'country', p.id, 'Kazajistán', NULL
FROM geography.countries p
WHERE p.iso2 = 'KZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Kazajistán')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'bdcf17f2-fcd3-5c24-86cd-96be34c0138f', 'country', p.id, 'Cazaquistão', NULL
FROM geography.countries p
WHERE p.iso2 = 'KZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Cazaquistão')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '35eb811f-8cdc-5b6d-a16f-1aa6e70fed49', cont.id, 'Laos', 'LA', 'LAO', '856'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'LA');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '4d7020af-77ea-525e-905b-45488aa34db2', 'country', p.id, 'en', 'Laos'
FROM geography.countries p
WHERE p.iso2 = 'LA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '0a059325-2f41-5126-b34f-912fbf37f5f9', 'country', p.id, 'es', 'Laos'
FROM geography.countries p
WHERE p.iso2 = 'LA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '821bd617-4bd7-5153-9e63-0c1a10a8f0c1', 'country', p.id, 'pt-BR', 'Laos'
FROM geography.countries p
WHERE p.iso2 = 'LA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '30543705-fcff-516b-aee6-33819e4e8883', cont.id, 'Lebanon', 'LB', 'LBN', '961'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'LB');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '2e14d07d-c82a-54a4-bf57-6118be014bb1', 'country', p.id, 'en', 'Lebanon'
FROM geography.countries p
WHERE p.iso2 = 'LB'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'dbcf05d1-93cb-5378-980a-42d84e554574', 'country', p.id, 'es', 'Líbano'
FROM geography.countries p
WHERE p.iso2 = 'LB'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '91da6952-3064-5fd3-a45c-2dafc66fc25a', 'country', p.id, 'pt-BR', 'Líbano'
FROM geography.countries p
WHERE p.iso2 = 'LB'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '4200d69e-1f30-5316-ba54-a5e7a1393851', 'country', p.id, 'Líbano', NULL
FROM geography.countries p
WHERE p.iso2 = 'LB'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Líbano')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '3e092e80-dd82-5393-956d-80d7abf315fa', cont.id, 'Saint Lucia', 'LC', 'LCA', '+1-758'
FROM geography.continents cont
WHERE cont.code = 'NA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'LC');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'f946cda1-9e2c-5d94-a577-16ce3f1c4ff1', 'country', p.id, 'en', 'St. Lucia'
FROM geography.countries p
WHERE p.iso2 = 'LC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '47784e34-221b-544d-abe6-4cbfe4f8b950', 'country', p.id, 'es', 'Santa Lucía'
FROM geography.countries p
WHERE p.iso2 = 'LC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '03f7643c-e60f-52fe-9f67-2fd6713ce390', 'country', p.id, 'pt-BR', 'Santa Lúcia'
FROM geography.countries p
WHERE p.iso2 = 'LC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '03491785-d384-55f8-b972-9afc46545179', 'country', p.id, 'St. Lucia', NULL
FROM geography.countries p
WHERE p.iso2 = 'LC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('St. Lucia')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'a8a8fe90-c99f-5abc-a78d-126c82963c62', 'country', p.id, 'Santa Lucía', NULL
FROM geography.countries p
WHERE p.iso2 = 'LC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Santa Lucía')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '4dbdcb64-248d-526c-bfb9-11d1d33936b4', 'country', p.id, 'Santa Lúcia', NULL
FROM geography.countries p
WHERE p.iso2 = 'LC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Santa Lúcia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '8b688517-4b3a-5f38-b561-8de4075b8315', cont.id, 'Liechtenstein', 'LI', 'LIE', '423'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'LI');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'c4886490-da8f-5105-9dca-c7e3f98667b1', 'country', p.id, 'en', 'Liechtenstein'
FROM geography.countries p
WHERE p.iso2 = 'LI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '02bd3500-07ed-57b9-aedf-576791673837', 'country', p.id, 'es', 'Liechtenstein'
FROM geography.countries p
WHERE p.iso2 = 'LI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '4c996882-4971-51be-9527-f2fa740382a5', 'country', p.id, 'pt-BR', 'Liechtenstein'
FROM geography.countries p
WHERE p.iso2 = 'LI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'eecb2fd7-8d58-5537-bb4e-440c4091d93d', cont.id, 'Sri Lanka', 'LK', 'LKA', '94'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'LK');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '1ff6cd58-ad07-5be4-9952-f746b9c11853', 'country', p.id, 'en', 'Sri Lanka'
FROM geography.countries p
WHERE p.iso2 = 'LK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '5aba6daf-d8ff-5bf4-a8c4-ad8757668c7e', 'country', p.id, 'es', 'Sri Lanka'
FROM geography.countries p
WHERE p.iso2 = 'LK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '1c273f3c-c07f-5cca-b9db-091b44ffb955', 'country', p.id, 'pt-BR', 'Sri Lanka'
FROM geography.countries p
WHERE p.iso2 = 'LK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '26a0cfe6-1840-5e48-af58-02e4ef310998', cont.id, 'Liberia', 'LR', 'LBR', '231'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'LR');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '446d1550-7d9a-5a7b-a6db-836340ee2261', 'country', p.id, 'en', 'Liberia'
FROM geography.countries p
WHERE p.iso2 = 'LR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '96ef63dd-f74d-5795-a598-34dbd7c4c2a9', 'country', p.id, 'es', 'Liberia'
FROM geography.countries p
WHERE p.iso2 = 'LR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '6424f9a1-03a4-5ac2-85ed-a3165d920875', 'country', p.id, 'pt-BR', 'Libéria'
FROM geography.countries p
WHERE p.iso2 = 'LR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '733f99e8-e1ab-5ea1-b208-f59015945895', 'country', p.id, 'Libéria', NULL
FROM geography.countries p
WHERE p.iso2 = 'LR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Libéria')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'a2c17b71-9894-5bec-b879-3907081ab90e', cont.id, 'Lesotho', 'LS', 'LSO', '266'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'LS');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'efab72de-e955-556b-87a1-6c69639ba3f2', 'country', p.id, 'en', 'Lesotho'
FROM geography.countries p
WHERE p.iso2 = 'LS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'fa0a08eb-0008-503b-87b4-8cbb4ede1661', 'country', p.id, 'es', 'Lesoto'
FROM geography.countries p
WHERE p.iso2 = 'LS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '7e1eaf16-1642-5496-8713-4c64b7d31a45', 'country', p.id, 'pt-BR', 'Lesoto'
FROM geography.countries p
WHERE p.iso2 = 'LS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'a35e5a2b-d2bc-523c-bd3d-2852288607e2', 'country', p.id, 'Lesoto', NULL
FROM geography.countries p
WHERE p.iso2 = 'LS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Lesoto')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'e042dae4-fb92-5512-95ea-66bd2bab258f', cont.id, 'Lithuania', 'LT', 'LTU', '370'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'LT');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '7cfe6d91-b0ef-5c71-b2ce-8a7a5486bfef', 'country', p.id, 'en', 'Lithuania'
FROM geography.countries p
WHERE p.iso2 = 'LT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '003f00bf-9572-5b71-bcaf-30d53423698c', 'country', p.id, 'es', 'Lituania'
FROM geography.countries p
WHERE p.iso2 = 'LT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '8c24bd39-fbe8-5db4-ac02-c39da95cda7e', 'country', p.id, 'pt-BR', 'Lituânia'
FROM geography.countries p
WHERE p.iso2 = 'LT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '001be90b-67e8-574e-9e42-93c01aa2c29e', 'country', p.id, 'Lituania', NULL
FROM geography.countries p
WHERE p.iso2 = 'LT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Lituania')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '1b88de6f-25a7-5c98-9a03-910b6195194a', 'country', p.id, 'Lituânia', NULL
FROM geography.countries p
WHERE p.iso2 = 'LT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Lituânia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '114799b3-e6ac-5543-a589-27cddf58747f', cont.id, 'Luxembourg', 'LU', 'LUX', '352'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'LU');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '954884ec-167f-5e58-9eae-bb0e2b284238', 'country', p.id, 'en', 'Luxembourg'
FROM geography.countries p
WHERE p.iso2 = 'LU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'b4bc30ff-c100-5d3a-95be-bdf5dfe2a438', 'country', p.id, 'es', 'Luxemburgo'
FROM geography.countries p
WHERE p.iso2 = 'LU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '9a4ae39b-34b2-5335-9054-d4be5b2f6260', 'country', p.id, 'pt-BR', 'Luxemburgo'
FROM geography.countries p
WHERE p.iso2 = 'LU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'b95056fa-4ce1-5223-9ac6-ccf9e31338f0', 'country', p.id, 'Luxemburgo', NULL
FROM geography.countries p
WHERE p.iso2 = 'LU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Luxemburgo')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '2680ad9f-4d9e-5bf5-8bc8-e968a9a090ea', cont.id, 'Latvia', 'LV', 'LVA', '371'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'LV');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '966b3f14-716b-53e0-ab86-cfffaf9d44b9', 'country', p.id, 'en', 'Latvia'
FROM geography.countries p
WHERE p.iso2 = 'LV'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '6c53753e-1601-5b08-9d71-a67e30b157bf', 'country', p.id, 'es', 'Letonia'
FROM geography.countries p
WHERE p.iso2 = 'LV'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '13f1b489-3458-5f73-bb8e-d77bab44b22d', 'country', p.id, 'pt-BR', 'Letônia'
FROM geography.countries p
WHERE p.iso2 = 'LV'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '39dd7da0-f13a-56e2-bafc-e4ed58fe3589', 'country', p.id, 'Letonia', NULL
FROM geography.countries p
WHERE p.iso2 = 'LV'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Letonia')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'c8dc5b9a-b9a4-5164-bb4b-2ace86019470', 'country', p.id, 'Letônia', NULL
FROM geography.countries p
WHERE p.iso2 = 'LV'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Letônia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '80253558-f844-5fe7-990c-a78bd747f927', cont.id, 'Libya', 'LY', 'LBY', '218'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'LY');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '19847b18-6afc-57f7-95a8-1bd8889c1f3d', 'country', p.id, 'en', 'Libya'
FROM geography.countries p
WHERE p.iso2 = 'LY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '17812478-8dc6-5e40-abc3-7d2212c41df0', 'country', p.id, 'es', 'Libia'
FROM geography.countries p
WHERE p.iso2 = 'LY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'f4b82518-8f22-58e6-ab84-b8738a0593eb', 'country', p.id, 'pt-BR', 'Líbia'
FROM geography.countries p
WHERE p.iso2 = 'LY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'e32b0ca7-453c-5e59-8c26-d423d251e3f2', 'country', p.id, 'Libia', NULL
FROM geography.countries p
WHERE p.iso2 = 'LY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Libia')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'ca647254-d384-5b9f-9ac5-6d2f3a31f4f7', 'country', p.id, 'Líbia', NULL
FROM geography.countries p
WHERE p.iso2 = 'LY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Líbia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '189aea06-b326-59ab-816d-97e73b6d113d', cont.id, 'Morocco', 'MA', 'MAR', '212'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'MA');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '16ed0931-a433-5753-81de-3c3015b19ea0', 'country', p.id, 'en', 'Morocco'
FROM geography.countries p
WHERE p.iso2 = 'MA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'f24c32ac-7503-5037-a055-3e77bc842437', 'country', p.id, 'es', 'Marruecos'
FROM geography.countries p
WHERE p.iso2 = 'MA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'f80aac87-483e-5776-842f-f32e92699cf1', 'country', p.id, 'pt-BR', 'Marrocos'
FROM geography.countries p
WHERE p.iso2 = 'MA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'ad4d3337-53d6-5a7b-a97a-de76eab61121', 'country', p.id, 'Marruecos', NULL
FROM geography.countries p
WHERE p.iso2 = 'MA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Marruecos')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'e7dfa36f-9d8f-5130-a1b3-6a5f28ac0ba4', 'country', p.id, 'Marrocos', NULL
FROM geography.countries p
WHERE p.iso2 = 'MA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Marrocos')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'fc084f48-c83b-5a26-978f-2a2c319deae0', cont.id, 'Monaco', 'MC', 'MCO', '377'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'MC');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '7e2cd29c-3b0c-5d31-aac4-196a79b60ba1', 'country', p.id, 'en', 'Monaco'
FROM geography.countries p
WHERE p.iso2 = 'MC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'e8041a1e-b9f8-51c6-a065-5d7c4c9e791b', 'country', p.id, 'es', 'Mónaco'
FROM geography.countries p
WHERE p.iso2 = 'MC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '6bafe859-ad45-5361-8aea-3e5ca68b1d2c', 'country', p.id, 'pt-BR', 'Mônaco'
FROM geography.countries p
WHERE p.iso2 = 'MC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '1672ed33-4df8-52f2-bad9-026a7165b652', 'country', p.id, 'Mónaco', NULL
FROM geography.countries p
WHERE p.iso2 = 'MC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Mónaco')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'a88675be-15aa-5bfc-b9c6-9d9c5c8938df', 'country', p.id, 'Mônaco', NULL
FROM geography.countries p
WHERE p.iso2 = 'MC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Mônaco')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'bbae9bf1-b50a-5439-adc5-2932906fd027', cont.id, 'Moldova', 'MD', 'MDA', '373'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'MD');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '8ea19c1d-f26e-50f1-bcad-a9bd7b36fb28', 'country', p.id, 'en', 'Moldova'
FROM geography.countries p
WHERE p.iso2 = 'MD'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'a6ac58ae-b089-5757-a03f-395c0abfed90', 'country', p.id, 'es', 'Moldavia'
FROM geography.countries p
WHERE p.iso2 = 'MD'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '8424db11-00b1-51a3-a30c-50f8d98f093a', 'country', p.id, 'pt-BR', 'Moldova'
FROM geography.countries p
WHERE p.iso2 = 'MD'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'c472593b-62f5-5cd8-8d28-9b58020c1dfc', 'country', p.id, 'Moldavia', NULL
FROM geography.countries p
WHERE p.iso2 = 'MD'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Moldavia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '09a21c8d-19ec-5fb5-828d-80ac5c045a42', cont.id, 'Montenegro', 'ME', 'MNE', '382'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'ME');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'ae1340aa-d6e2-53ec-a120-c69d557f751f', 'country', p.id, 'en', 'Montenegro'
FROM geography.countries p
WHERE p.iso2 = 'ME'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'ece82684-93cd-5b2d-8b5f-fa293ccaad05', 'country', p.id, 'es', 'Montenegro'
FROM geography.countries p
WHERE p.iso2 = 'ME'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'b19c315a-29ae-532f-8bca-12ef986aeae0', 'country', p.id, 'pt-BR', 'Montenegro'
FROM geography.countries p
WHERE p.iso2 = 'ME'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'ecc3c86e-15f3-56e6-9339-c670c36c5704', cont.id, 'Saint Martin', 'MF', 'MAF', '590'
FROM geography.continents cont
WHERE cont.code = 'NA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'MF');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '014f091a-773d-5da1-b40f-83979312580d', 'country', p.id, 'en', 'St. Martin'
FROM geography.countries p
WHERE p.iso2 = 'MF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '3022e643-3eb1-5769-b51f-49d75af7561d', 'country', p.id, 'es', 'San Martín'
FROM geography.countries p
WHERE p.iso2 = 'MF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'd2d8219e-33e3-5364-800f-f66db4fb57e5', 'country', p.id, 'pt-BR', 'São Martinho'
FROM geography.countries p
WHERE p.iso2 = 'MF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '623207b4-15f4-58e0-900f-c3a344b0a177', 'country', p.id, 'St. Martin', NULL
FROM geography.countries p
WHERE p.iso2 = 'MF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('St. Martin')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '2b311759-ce31-5cf5-9678-150460dd1637', 'country', p.id, 'San Martín', NULL
FROM geography.countries p
WHERE p.iso2 = 'MF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('San Martín')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '3cca7343-5a13-52d7-910f-87074d35eb5c', 'country', p.id, 'São Martinho', NULL
FROM geography.countries p
WHERE p.iso2 = 'MF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('São Martinho')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'ea70d95c-1ba1-5a9f-af2a-2bea91cc8029', cont.id, 'Madagascar', 'MG', 'MDG', '261'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'MG');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '9da70133-1b97-5f0c-bf69-f1c197bc0b02', 'country', p.id, 'en', 'Madagascar'
FROM geography.countries p
WHERE p.iso2 = 'MG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '3ed36baf-0cb5-5ed4-b0d7-47b55739659f', 'country', p.id, 'es', 'Madagascar'
FROM geography.countries p
WHERE p.iso2 = 'MG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '1440fd68-eea8-5dfa-ba51-e1e77da9b113', 'country', p.id, 'pt-BR', 'Madagascar'
FROM geography.countries p
WHERE p.iso2 = 'MG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '5a4b0427-9b80-510e-86a0-b6cc075b7af3', cont.id, 'Marshall Islands', 'MH', 'MHL', '692'
FROM geography.continents cont
WHERE cont.code = 'OC'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'MH');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'd5d8217d-c296-56ad-82c7-b65ff876e00a', 'country', p.id, 'en', 'Marshall Islands'
FROM geography.countries p
WHERE p.iso2 = 'MH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '862186a2-cd69-5fbf-b537-3e66d46f5043', 'country', p.id, 'es', 'Islas Marshall'
FROM geography.countries p
WHERE p.iso2 = 'MH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'ff1dd749-2fc0-5468-a252-10f52acb2d05', 'country', p.id, 'pt-BR', 'Ilhas Marshall'
FROM geography.countries p
WHERE p.iso2 = 'MH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '5df4cb3f-db01-5984-9544-08a7d699a617', 'country', p.id, 'Islas Marshall', NULL
FROM geography.countries p
WHERE p.iso2 = 'MH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Islas Marshall')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '4e26b306-4ebe-52ca-b607-fb14bf6923a1', 'country', p.id, 'Ilhas Marshall', NULL
FROM geography.countries p
WHERE p.iso2 = 'MH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Ilhas Marshall')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'b3608752-f35f-5e99-b3b8-733d041f44b2', cont.id, 'North Macedonia', 'MK', 'MKD', '389'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'MK');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '9ac25b93-21f1-5f71-a3ab-ee8c0af1429f', 'country', p.id, 'en', 'North Macedonia'
FROM geography.countries p
WHERE p.iso2 = 'MK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '2d04c24f-55f8-58de-add2-82af558adda8', 'country', p.id, 'es', 'Macedonia del Norte'
FROM geography.countries p
WHERE p.iso2 = 'MK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'ce8c0f0a-2381-53cb-9196-2d989e6d71c2', 'country', p.id, 'pt-BR', 'Macedônia do Norte'
FROM geography.countries p
WHERE p.iso2 = 'MK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '725f5b77-191c-5d40-8949-b135fb6fd757', 'country', p.id, 'Macedonia del Norte', NULL
FROM geography.countries p
WHERE p.iso2 = 'MK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Macedonia del Norte')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'ee5d6dc1-67c9-5aa2-ba11-b6dbb0f16acb', 'country', p.id, 'Macedônia do Norte', NULL
FROM geography.countries p
WHERE p.iso2 = 'MK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Macedônia do Norte')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'be99df9b-648c-5f96-858a-64c5daa82f7c', cont.id, 'Mali', 'ML', 'MLI', '223'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'ML');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'dee95eac-f8b5-5fba-9712-5be442a14388', 'country', p.id, 'en', 'Mali'
FROM geography.countries p
WHERE p.iso2 = 'ML'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '879c1091-56e0-544e-8cca-310a526e87db', 'country', p.id, 'es', 'Mali'
FROM geography.countries p
WHERE p.iso2 = 'ML'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'b3e64bbb-2612-5627-8949-a013c25c7abd', 'country', p.id, 'pt-BR', 'Mali'
FROM geography.countries p
WHERE p.iso2 = 'ML'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'c2e66023-00b7-53bd-bd82-ee43211897a1', cont.id, 'Myanmar', 'MM', 'MMR', '95'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'MM');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '6057baa9-87ff-5733-9337-18c53220625d', 'country', p.id, 'en', 'Myanmar (Burma)'
FROM geography.countries p
WHERE p.iso2 = 'MM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'f455bdb3-a84a-53d2-9784-5adc8595547e', 'country', p.id, 'es', 'Myanmar (Birmania)'
FROM geography.countries p
WHERE p.iso2 = 'MM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '5591f981-7872-5939-86f2-5d393f4c5576', 'country', p.id, 'pt-BR', 'Mianmar (Birmânia)'
FROM geography.countries p
WHERE p.iso2 = 'MM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '7552c1f4-048a-5809-bfa7-886a3a58548f', 'country', p.id, 'Myanmar (Burma)', NULL
FROM geography.countries p
WHERE p.iso2 = 'MM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Myanmar (Burma)')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'd7924df1-764c-5f25-8220-221fb493e163', 'country', p.id, 'Myanmar (Birmania)', NULL
FROM geography.countries p
WHERE p.iso2 = 'MM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Myanmar (Birmania)')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'bff42e1d-9c15-56e9-9ebe-b95736a55944', 'country', p.id, 'Mianmar (Birmânia)', NULL
FROM geography.countries p
WHERE p.iso2 = 'MM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Mianmar (Birmânia)')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'b8ad6d6c-238d-5e05-b44a-0705878d41a9', cont.id, 'Mongolia', 'MN', 'MNG', '976'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'MN');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'bb5b9966-63b9-5830-9511-052b9535d130', 'country', p.id, 'en', 'Mongolia'
FROM geography.countries p
WHERE p.iso2 = 'MN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '358a2bcc-c1f3-5342-8db6-fd15b3a297bf', 'country', p.id, 'es', 'Mongolia'
FROM geography.countries p
WHERE p.iso2 = 'MN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'bc3ccdd1-bf3e-5ab6-987f-b772b268d854', 'country', p.id, 'pt-BR', 'Mongólia'
FROM geography.countries p
WHERE p.iso2 = 'MN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '69cdd8a0-11b5-5b37-9e08-a4fd4400e576', 'country', p.id, 'Mongólia', NULL
FROM geography.countries p
WHERE p.iso2 = 'MN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Mongólia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '5b04d926-eb59-53a5-90e1-18b0136c7ddd', cont.id, 'Macao', 'MO', 'MAC', '853'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'MO');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'b229bb54-745f-5fe5-aa11-fd8aa4c35e79', 'country', p.id, 'en', 'Macao SAR China'
FROM geography.countries p
WHERE p.iso2 = 'MO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '85b8b24d-8aa7-598a-be13-42522e26d728', 'country', p.id, 'es', 'RAE de Macao (China)'
FROM geography.countries p
WHERE p.iso2 = 'MO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'c500cf28-91a9-52bf-bb2c-804e43b6a48a', 'country', p.id, 'pt-BR', 'Macau, RAE da China'
FROM geography.countries p
WHERE p.iso2 = 'MO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '5316d49b-8377-5074-abb7-3a385b1445ec', 'country', p.id, 'Macao SAR China', NULL
FROM geography.countries p
WHERE p.iso2 = 'MO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Macao SAR China')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '191dfe7c-3e96-543c-9099-6e06a801fbe4', 'country', p.id, 'RAE de Macao (China)', NULL
FROM geography.countries p
WHERE p.iso2 = 'MO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('RAE de Macao (China)')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '1c48bd7e-5d0c-5ebc-9140-05fda5e12aaf', 'country', p.id, 'Macau, RAE da China', NULL
FROM geography.countries p
WHERE p.iso2 = 'MO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Macau, RAE da China')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '50f6de0c-9016-5c0a-92ca-5584b140c1ac', cont.id, 'Northern Mariana Islands', 'MP', 'MNP', '+1-670'
FROM geography.continents cont
WHERE cont.code = 'OC'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'MP');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '889ad1dd-ded8-598c-97a3-888d77ca4b5c', 'country', p.id, 'en', 'Northern Mariana Islands'
FROM geography.countries p
WHERE p.iso2 = 'MP'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'c0206aa8-9ba7-5c06-a3f9-341f223db03d', 'country', p.id, 'es', 'Islas Marianas del Norte'
FROM geography.countries p
WHERE p.iso2 = 'MP'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '1061ce30-1ba1-566c-938f-b145ab6b3f68', 'country', p.id, 'pt-BR', 'Ilhas Marianas do Norte'
FROM geography.countries p
WHERE p.iso2 = 'MP'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '0265ecd6-cfaa-5216-bdc6-19806a0b7af7', 'country', p.id, 'Islas Marianas del Norte', NULL
FROM geography.countries p
WHERE p.iso2 = 'MP'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Islas Marianas del Norte')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'a572207b-ad48-5184-ab68-4433f271f70f', 'country', p.id, 'Ilhas Marianas do Norte', NULL
FROM geography.countries p
WHERE p.iso2 = 'MP'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Ilhas Marianas do Norte')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '94e26d4c-5ce3-5721-9d1e-16a06d992210', cont.id, 'Martinique', 'MQ', 'MTQ', '596'
FROM geography.continents cont
WHERE cont.code = 'NA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'MQ');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '65056f30-f3e2-5f15-a63f-d72570c8b3d7', 'country', p.id, 'en', 'Martinique'
FROM geography.countries p
WHERE p.iso2 = 'MQ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '3fdba013-9628-57fa-a9d9-dcdb58474a59', 'country', p.id, 'es', 'Martinica'
FROM geography.countries p
WHERE p.iso2 = 'MQ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '3c5bf4ec-8fe9-592d-9517-af702c512348', 'country', p.id, 'pt-BR', 'Martinica'
FROM geography.countries p
WHERE p.iso2 = 'MQ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '338b740b-13aa-562a-ae14-8b86795af5be', 'country', p.id, 'Martinica', NULL
FROM geography.countries p
WHERE p.iso2 = 'MQ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Martinica')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '1daa609f-9de6-5261-9bda-740ee94244ee', cont.id, 'Mauritania', 'MR', 'MRT', '222'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'MR');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '524d04ab-258b-52f5-b61d-200b6e4c0edb', 'country', p.id, 'en', 'Mauritania'
FROM geography.countries p
WHERE p.iso2 = 'MR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '17b0c61f-32e3-50d2-bc02-2cbc8830df4e', 'country', p.id, 'es', 'Mauritania'
FROM geography.countries p
WHERE p.iso2 = 'MR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '707a2328-5150-52f8-8f52-1f83e9b88b90', 'country', p.id, 'pt-BR', 'Mauritânia'
FROM geography.countries p
WHERE p.iso2 = 'MR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'c87862e0-a4f2-5edf-94d3-ac796f173ecb', 'country', p.id, 'Mauritânia', NULL
FROM geography.countries p
WHERE p.iso2 = 'MR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Mauritânia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'b5a9e556-4745-582b-9a62-7809b9f743f6', cont.id, 'Montserrat', 'MS', 'MSR', '+1-664'
FROM geography.continents cont
WHERE cont.code = 'NA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'MS');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '2ac20eaa-521a-5960-8687-9876845685c2', 'country', p.id, 'en', 'Montserrat'
FROM geography.countries p
WHERE p.iso2 = 'MS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'bb72d48b-b3cf-5556-86a1-99007e897b02', 'country', p.id, 'es', 'Montserrat'
FROM geography.countries p
WHERE p.iso2 = 'MS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '4a39b879-2fd0-589e-bda6-61cc629fe83e', 'country', p.id, 'pt-BR', 'Montserrat'
FROM geography.countries p
WHERE p.iso2 = 'MS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '2e033206-5bb8-5aff-ad19-46002fd529d8', cont.id, 'Malta', 'MT', 'MLT', '356'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'MT');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'ae4c8aec-1d88-5eb5-9949-f0ba504da4d4', 'country', p.id, 'en', 'Malta'
FROM geography.countries p
WHERE p.iso2 = 'MT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '8b36bdf6-5409-553b-92e3-141291675115', 'country', p.id, 'es', 'Malta'
FROM geography.countries p
WHERE p.iso2 = 'MT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'de52adcd-8a8a-5869-9a41-5df8f9d40fbd', 'country', p.id, 'pt-BR', 'Malta'
FROM geography.countries p
WHERE p.iso2 = 'MT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'e629c26d-ef2d-5bcd-beb3-79f8fe2c5c63', cont.id, 'Mauritius', 'MU', 'MUS', '230'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'MU');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '96f32503-afc6-531f-a6eb-49cfad6749a5', 'country', p.id, 'en', 'Mauritius'
FROM geography.countries p
WHERE p.iso2 = 'MU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'b2203822-8e28-57a7-b745-e04ee37bc6ce', 'country', p.id, 'es', 'Mauricio'
FROM geography.countries p
WHERE p.iso2 = 'MU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'f8923585-880d-5dd0-b677-c799e99243b5', 'country', p.id, 'pt-BR', 'Maurício'
FROM geography.countries p
WHERE p.iso2 = 'MU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'f37cc945-baf0-5a6f-98ca-3cb40106364d', 'country', p.id, 'Mauricio', NULL
FROM geography.countries p
WHERE p.iso2 = 'MU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Mauricio')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '5a75d37b-0dbd-5458-b05c-cd6742c5ab3c', 'country', p.id, 'Maurício', NULL
FROM geography.countries p
WHERE p.iso2 = 'MU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Maurício')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '24bb29a8-a4e2-550f-aa9e-0525061a5f95', cont.id, 'Maldives', 'MV', 'MDV', '960'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'MV');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '3ba01497-211e-5399-a8f8-8c57913899ca', 'country', p.id, 'en', 'Maldives'
FROM geography.countries p
WHERE p.iso2 = 'MV'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '58123a30-de29-54df-b10f-678f60dc703d', 'country', p.id, 'es', 'Maldivas'
FROM geography.countries p
WHERE p.iso2 = 'MV'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '55166df3-76ba-5f01-9113-013df6954cd9', 'country', p.id, 'pt-BR', 'Maldivas'
FROM geography.countries p
WHERE p.iso2 = 'MV'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '1e88cbfc-d432-511c-b73c-936d948eca93', 'country', p.id, 'Maldivas', NULL
FROM geography.countries p
WHERE p.iso2 = 'MV'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Maldivas')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'd4305d33-5e88-55e2-81bd-363a8618ad55', cont.id, 'Malawi', 'MW', 'MWI', '265'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'MW');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '111198a1-1f36-597f-923e-8759bd9dc8e2', 'country', p.id, 'en', 'Malawi'
FROM geography.countries p
WHERE p.iso2 = 'MW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '4db66754-b93c-5fdc-b422-f6b67edb84ca', 'country', p.id, 'es', 'Malaui'
FROM geography.countries p
WHERE p.iso2 = 'MW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'a6addc4b-156b-5f54-8dbd-c82340d4ec7e', 'country', p.id, 'pt-BR', 'Malaui'
FROM geography.countries p
WHERE p.iso2 = 'MW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '8aae8de4-6c21-57cf-8c5a-e6de91fe8586', 'country', p.id, 'Malaui', NULL
FROM geography.countries p
WHERE p.iso2 = 'MW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Malaui')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '6d0105ad-14a0-5a59-aa14-159d574db580', cont.id, 'Mexico', 'MX', 'MEX', '52'
FROM geography.continents cont
WHERE cont.code = 'NA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'MX');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '5a763520-0799-5341-948a-9c7b710fc9cd', 'country', p.id, 'en', 'Mexico'
FROM geography.countries p
WHERE p.iso2 = 'MX'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'e5a56d0d-7664-5f65-a61b-88d1d4e5f6e2', 'country', p.id, 'es', 'México'
FROM geography.countries p
WHERE p.iso2 = 'MX'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'bf8a2ce1-825a-5c49-9421-93b778fb7179', 'country', p.id, 'pt-BR', 'México'
FROM geography.countries p
WHERE p.iso2 = 'MX'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '47f93ad0-2c2c-5f0a-ba3c-6e8e4aef4e16', 'country', p.id, 'México', NULL
FROM geography.countries p
WHERE p.iso2 = 'MX'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('México')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'd2fa28fe-a5d8-55b0-a6b4-94c77f33d7ed', cont.id, 'Malaysia', 'MY', 'MYS', '60'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'MY');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'd88ebdd1-4162-5f3a-91e6-0cf85bd9fbf7', 'country', p.id, 'en', 'Malaysia'
FROM geography.countries p
WHERE p.iso2 = 'MY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '0793dbb4-d7ff-5a48-99a4-1c1b6fca1338', 'country', p.id, 'es', 'Malasia'
FROM geography.countries p
WHERE p.iso2 = 'MY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '7ee49479-5191-587e-ab2f-638ab95b705d', 'country', p.id, 'pt-BR', 'Malásia'
FROM geography.countries p
WHERE p.iso2 = 'MY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'fc74d2b9-7c3e-5222-8f08-57174e81a022', 'country', p.id, 'Malasia', NULL
FROM geography.countries p
WHERE p.iso2 = 'MY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Malasia')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'dbb162fe-2dab-5820-9b9b-16fd8247dfa6', 'country', p.id, 'Malásia', NULL
FROM geography.countries p
WHERE p.iso2 = 'MY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Malásia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '3ca8df17-a0bc-5de5-b1de-3b3bc320605c', cont.id, 'Mozambique', 'MZ', 'MOZ', '258'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'MZ');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'c3f2f24d-72b1-5812-949f-29d48b56c9b7', 'country', p.id, 'en', 'Mozambique'
FROM geography.countries p
WHERE p.iso2 = 'MZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'da497972-3aa5-52f6-bfe3-0b89dee916e5', 'country', p.id, 'es', 'Mozambique'
FROM geography.countries p
WHERE p.iso2 = 'MZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '4938304a-fe34-5b69-9b19-32d2165be895', 'country', p.id, 'pt-BR', 'Moçambique'
FROM geography.countries p
WHERE p.iso2 = 'MZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '50529b66-442b-5e6c-8a69-d324225f72e7', 'country', p.id, 'Moçambique', NULL
FROM geography.countries p
WHERE p.iso2 = 'MZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Moçambique')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '3af7568d-18e0-5500-8ff6-a5946476bab2', cont.id, 'Namibia', 'NA', 'NAM', '264'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'NA');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '3c5f07c4-f98f-5ba1-a4ff-7b9fe99265b8', 'country', p.id, 'en', 'Namibia'
FROM geography.countries p
WHERE p.iso2 = 'NA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'e7436285-3688-5338-b40d-2852b8b452ef', 'country', p.id, 'es', 'Namibia'
FROM geography.countries p
WHERE p.iso2 = 'NA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '9c5f5173-771e-5fea-992c-392485f26596', 'country', p.id, 'pt-BR', 'Namíbia'
FROM geography.countries p
WHERE p.iso2 = 'NA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '47845def-b0ca-5454-8be2-1e389f119c51', 'country', p.id, 'Namíbia', NULL
FROM geography.countries p
WHERE p.iso2 = 'NA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Namíbia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'a8ce7046-c8e2-56eb-bf79-7a03c9e625cc', cont.id, 'New Caledonia', 'NC', 'NCL', '687'
FROM geography.continents cont
WHERE cont.code = 'OC'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'NC');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '9fddcfc9-6e22-505b-b0bb-14ca21665844', 'country', p.id, 'en', 'New Caledonia'
FROM geography.countries p
WHERE p.iso2 = 'NC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '6e3fa1b8-6f0c-59b4-b101-1e10f069a3cb', 'country', p.id, 'es', 'Nueva Caledonia'
FROM geography.countries p
WHERE p.iso2 = 'NC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '01d1ebce-cc14-5afd-96e8-c32f3d5a1640', 'country', p.id, 'pt-BR', 'Nova Caledônia'
FROM geography.countries p
WHERE p.iso2 = 'NC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '4617b2ca-1ab3-5f41-8225-c9067abcd8e3', 'country', p.id, 'Nueva Caledonia', NULL
FROM geography.countries p
WHERE p.iso2 = 'NC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Nueva Caledonia')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'a283ce3a-87bd-5cc6-adf0-8fbde95c801b', 'country', p.id, 'Nova Caledônia', NULL
FROM geography.countries p
WHERE p.iso2 = 'NC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Nova Caledônia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'd5df9b0b-0f3a-520c-b78e-5f871927e874', cont.id, 'Niger', 'NE', 'NER', '227'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'NE');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'd98068f8-eefc-5666-a2e3-839b9c40f478', 'country', p.id, 'en', 'Niger'
FROM geography.countries p
WHERE p.iso2 = 'NE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '8cb39d13-e793-5da5-8734-fdb7f8a5bdc9', 'country', p.id, 'es', 'Níger'
FROM geography.countries p
WHERE p.iso2 = 'NE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '1781b844-c296-52ca-95bd-67e705214652', 'country', p.id, 'pt-BR', 'Níger'
FROM geography.countries p
WHERE p.iso2 = 'NE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'da071588-18a2-5701-9ba8-fb1c2657831c', 'country', p.id, 'Níger', NULL
FROM geography.countries p
WHERE p.iso2 = 'NE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Níger')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'deab3779-f2c2-569b-a9cf-5b0c507c0182', cont.id, 'Norfolk Island', 'NF', 'NFK', '672'
FROM geography.continents cont
WHERE cont.code = 'OC'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'NF');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '4d2de9ba-8489-5c3c-b24d-f2e0d56c310c', 'country', p.id, 'en', 'Norfolk Island'
FROM geography.countries p
WHERE p.iso2 = 'NF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '8ddf84b4-8dd5-5fe3-84d9-8c439a78bc4e', 'country', p.id, 'es', 'Isla Norfolk'
FROM geography.countries p
WHERE p.iso2 = 'NF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '402b2a4c-0cd9-5f53-b205-1b2fa4ba6ec2', 'country', p.id, 'pt-BR', 'Ilha Norfolk'
FROM geography.countries p
WHERE p.iso2 = 'NF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '2268415c-5ea7-5deb-aef8-b64fa5616366', 'country', p.id, 'Isla Norfolk', NULL
FROM geography.countries p
WHERE p.iso2 = 'NF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Isla Norfolk')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '46fd6251-000b-5f52-8ef1-18145efbba05', 'country', p.id, 'Ilha Norfolk', NULL
FROM geography.countries p
WHERE p.iso2 = 'NF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Ilha Norfolk')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '5630d83f-abe6-5409-aeb6-d8ef73cfd271', cont.id, 'Nigeria', 'NG', 'NGA', '234'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'NG');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '50e0866a-49fc-5307-889b-2226ba4e887b', 'country', p.id, 'en', 'Nigeria'
FROM geography.countries p
WHERE p.iso2 = 'NG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '4b31f8ba-dfb8-5d9b-89ad-22eba66f429f', 'country', p.id, 'es', 'Nigeria'
FROM geography.countries p
WHERE p.iso2 = 'NG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '4e4d84a3-4da4-5561-996a-e654bc594f6d', 'country', p.id, 'pt-BR', 'Nigéria'
FROM geography.countries p
WHERE p.iso2 = 'NG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '9b5d4299-aefc-597a-90c3-2fb9563b9f62', 'country', p.id, 'Nigéria', NULL
FROM geography.countries p
WHERE p.iso2 = 'NG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Nigéria')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '485bdc12-519e-52b5-bb78-cbae03042a56', cont.id, 'Nicaragua', 'NI', 'NIC', '505'
FROM geography.continents cont
WHERE cont.code = 'NA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'NI');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'f5a5282c-20fc-5956-8617-c5f97d198a61', 'country', p.id, 'en', 'Nicaragua'
FROM geography.countries p
WHERE p.iso2 = 'NI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '6dd18169-dff5-5caf-864e-736009d4f460', 'country', p.id, 'es', 'Nicaragua'
FROM geography.countries p
WHERE p.iso2 = 'NI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '7b48c32d-3d77-54f1-a86d-69e9c16b8c1c', 'country', p.id, 'pt-BR', 'Nicarágua'
FROM geography.countries p
WHERE p.iso2 = 'NI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'ce6f3004-a969-56e5-a55c-9924644cd6ef', 'country', p.id, 'Nicarágua', NULL
FROM geography.countries p
WHERE p.iso2 = 'NI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Nicarágua')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '7647370e-a24b-5f5b-98e9-19e709f7c90a', cont.id, 'The Netherlands', 'NL', 'NLD', '31'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'NL');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '9cd4172c-7884-55f2-aeaa-34a94d111fd9', 'country', p.id, 'en', 'Netherlands'
FROM geography.countries p
WHERE p.iso2 = 'NL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '480cacf3-2f13-56c5-8e17-08f95fbdd7b5', 'country', p.id, 'es', 'Países Bajos'
FROM geography.countries p
WHERE p.iso2 = 'NL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'da3cd904-07b9-5881-8c8b-df5f21e37fba', 'country', p.id, 'pt-BR', 'Países Baixos'
FROM geography.countries p
WHERE p.iso2 = 'NL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '7499e947-83ec-5987-974f-d4deee95f79c', 'country', p.id, 'Netherlands', NULL
FROM geography.countries p
WHERE p.iso2 = 'NL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Netherlands')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'f0cfe696-41f4-5369-8bce-e4ccf3dcbc04', 'country', p.id, 'Países Bajos', NULL
FROM geography.countries p
WHERE p.iso2 = 'NL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Países Bajos')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '5be694ae-3793-59a3-a376-2dc43dfb514a', 'country', p.id, 'Países Baixos', NULL
FROM geography.countries p
WHERE p.iso2 = 'NL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Países Baixos')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'c4eb96cd-d6a5-5390-9686-ad8dd2c0d0d1', cont.id, 'Norway', 'NO', 'NOR', '47'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'NO');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '391edb37-95c6-514e-94a3-25961bcb937b', 'country', p.id, 'en', 'Norway'
FROM geography.countries p
WHERE p.iso2 = 'NO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'a2069ea8-cf6b-58fa-bb0e-12c93470feb6', 'country', p.id, 'es', 'Noruega'
FROM geography.countries p
WHERE p.iso2 = 'NO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '5ec79eda-fc78-57c5-922c-651d5217317d', 'country', p.id, 'pt-BR', 'Noruega'
FROM geography.countries p
WHERE p.iso2 = 'NO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '8464d64c-483b-589e-bb40-bacf63719148', 'country', p.id, 'Noruega', NULL
FROM geography.countries p
WHERE p.iso2 = 'NO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Noruega')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '05c1adee-f576-556f-b2e6-8107b4b6d3cd', cont.id, 'Nepal', 'NP', 'NPL', '977'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'NP');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '0225cded-c491-53bf-990f-db1e8927f1b3', 'country', p.id, 'en', 'Nepal'
FROM geography.countries p
WHERE p.iso2 = 'NP'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '0b307643-4439-57a4-babc-37cd0f7c7d13', 'country', p.id, 'es', 'Nepal'
FROM geography.countries p
WHERE p.iso2 = 'NP'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '47d1cb45-401d-5f67-9ab2-cbbad4e9eb21', 'country', p.id, 'pt-BR', 'Nepal'
FROM geography.countries p
WHERE p.iso2 = 'NP'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '360b4d23-4df9-53f2-8cd5-807eedc0f2ff', cont.id, 'Nauru', 'NR', 'NRU', '674'
FROM geography.continents cont
WHERE cont.code = 'OC'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'NR');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '11ae5d96-2c25-550f-926d-2d41e8671ca5', 'country', p.id, 'en', 'Nauru'
FROM geography.countries p
WHERE p.iso2 = 'NR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'be02c57b-b212-585c-b36f-f41befe703eb', 'country', p.id, 'es', 'Nauru'
FROM geography.countries p
WHERE p.iso2 = 'NR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '9f90b008-295c-5623-9948-3f313891e645', 'country', p.id, 'pt-BR', 'Nauru'
FROM geography.countries p
WHERE p.iso2 = 'NR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '68dfa668-87d5-53e4-b44d-071c1d0515e2', cont.id, 'Niue', 'NU', 'NIU', '683'
FROM geography.continents cont
WHERE cont.code = 'OC'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'NU');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '4247f114-02e3-53ef-877b-c12ec2207c01', 'country', p.id, 'en', 'Niue'
FROM geography.countries p
WHERE p.iso2 = 'NU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'ab37defd-e7f3-516e-9b77-863ffb5366d6', 'country', p.id, 'es', 'Niue'
FROM geography.countries p
WHERE p.iso2 = 'NU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '00759248-edf9-570f-8698-9dbc10481292', 'country', p.id, 'pt-BR', 'Niue'
FROM geography.countries p
WHERE p.iso2 = 'NU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '1c6ec352-51ea-551e-8bd0-5ffa9d57f4c8', cont.id, 'New Zealand', 'NZ', 'NZL', '64'
FROM geography.continents cont
WHERE cont.code = 'OC'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'NZ');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '7c207ea6-8baf-5d96-ab47-675980e64750', 'country', p.id, 'en', 'New Zealand'
FROM geography.countries p
WHERE p.iso2 = 'NZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '672ee08d-7a39-5f0b-ad29-5199c885a16d', 'country', p.id, 'es', 'Nueva Zelanda'
FROM geography.countries p
WHERE p.iso2 = 'NZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '56793cd7-9bed-5104-92e1-0ec3df9a79ad', 'country', p.id, 'pt-BR', 'Nova Zelândia'
FROM geography.countries p
WHERE p.iso2 = 'NZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '685cb57b-ff06-5870-8ccf-035acc84b632', 'country', p.id, 'Nueva Zelanda', NULL
FROM geography.countries p
WHERE p.iso2 = 'NZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Nueva Zelanda')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '7b1ff374-a398-551f-b0f6-7fc9789fc6af', 'country', p.id, 'Nova Zelândia', NULL
FROM geography.countries p
WHERE p.iso2 = 'NZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Nova Zelândia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'e66f140e-6585-5493-9df5-f398ee85af47', cont.id, 'Oman', 'OM', 'OMN', '968'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'OM');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'b30c7b60-1221-5ffc-ab3f-d93811cc32af', 'country', p.id, 'en', 'Oman'
FROM geography.countries p
WHERE p.iso2 = 'OM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '16b0cf04-9964-55c3-904b-f11ad5d40c62', 'country', p.id, 'es', 'Omán'
FROM geography.countries p
WHERE p.iso2 = 'OM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'df9c83b8-6076-5745-902f-d5afe93a9a2a', 'country', p.id, 'pt-BR', 'Omã'
FROM geography.countries p
WHERE p.iso2 = 'OM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'a2a9c4d4-fa84-50a0-bbda-09a760027cc4', 'country', p.id, 'Omán', NULL
FROM geography.countries p
WHERE p.iso2 = 'OM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Omán')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '85db3f96-e8c8-5c10-87f2-84048162a63f', 'country', p.id, 'Omã', NULL
FROM geography.countries p
WHERE p.iso2 = 'OM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Omã')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '178eb621-7402-56ed-9565-2a2f00a1fff0', cont.id, 'Panama', 'PA', 'PAN', '507'
FROM geography.continents cont
WHERE cont.code = 'NA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'PA');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'd6e5c3ac-61e6-5ee9-8de9-308eb03a0331', 'country', p.id, 'en', 'Panama'
FROM geography.countries p
WHERE p.iso2 = 'PA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'e2a0bc7a-3cdd-52b4-932c-5edb5dc7964f', 'country', p.id, 'es', 'Panamá'
FROM geography.countries p
WHERE p.iso2 = 'PA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '30fa560a-9b39-5a44-867d-5d700c8e07aa', 'country', p.id, 'pt-BR', 'Panamá'
FROM geography.countries p
WHERE p.iso2 = 'PA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'f1645fb7-16d9-53c2-9491-3fe915acfcc5', 'country', p.id, 'Panamá', NULL
FROM geography.countries p
WHERE p.iso2 = 'PA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Panamá')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'b6ed4c11-8418-57a5-a738-e05bac512a71', cont.id, 'Peru', 'PE', 'PER', '51'
FROM geography.continents cont
WHERE cont.code = 'SA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'PE');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '8f7ff4a3-0bf6-5219-b629-aab899e6f9b7', 'country', p.id, 'en', 'Peru'
FROM geography.countries p
WHERE p.iso2 = 'PE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '68e0f8ad-f99b-51aa-b154-9120494e813d', 'country', p.id, 'es', 'Perú'
FROM geography.countries p
WHERE p.iso2 = 'PE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '545a0080-017f-5127-9ac3-d68353afb2b8', 'country', p.id, 'pt-BR', 'Peru'
FROM geography.countries p
WHERE p.iso2 = 'PE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '4a6b11e8-99b2-51ca-8bf5-01907b26ff6a', 'country', p.id, 'Perú', NULL
FROM geography.countries p
WHERE p.iso2 = 'PE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Perú')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'e35bce53-1803-5e76-a6bc-cd06a521634e', cont.id, 'French Polynesia', 'PF', 'PYF', '689'
FROM geography.continents cont
WHERE cont.code = 'OC'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'PF');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'dfc61655-2419-5dca-a166-c314e665e5a0', 'country', p.id, 'en', 'French Polynesia'
FROM geography.countries p
WHERE p.iso2 = 'PF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'a21b9b7c-a361-5ecc-a03d-4ddbc981e7d0', 'country', p.id, 'es', 'Polinesia Francesa'
FROM geography.countries p
WHERE p.iso2 = 'PF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'd97282cc-d617-5e08-bdc8-5f2fb079c619', 'country', p.id, 'pt-BR', 'Polinésia Francesa'
FROM geography.countries p
WHERE p.iso2 = 'PF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'def1095d-b94c-50bd-8930-65ccd2366ac3', 'country', p.id, 'Polinesia Francesa', NULL
FROM geography.countries p
WHERE p.iso2 = 'PF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Polinesia Francesa')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'f585a90b-a4d7-55cd-99d4-d667d8b19838', 'country', p.id, 'Polinésia Francesa', NULL
FROM geography.countries p
WHERE p.iso2 = 'PF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Polinésia Francesa')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '93e52052-15aa-57b3-962f-a3d3a75350b9', cont.id, 'Papua New Guinea', 'PG', 'PNG', '675'
FROM geography.continents cont
WHERE cont.code = 'OC'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'PG');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '60926223-23bd-5811-9849-91d77c68eaf5', 'country', p.id, 'en', 'Papua New Guinea'
FROM geography.countries p
WHERE p.iso2 = 'PG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '413ca35e-dc9f-5109-8503-b3485c30768c', 'country', p.id, 'es', 'Papúa Nueva Guinea'
FROM geography.countries p
WHERE p.iso2 = 'PG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'c7f74b57-543f-508c-9b05-eae5b68839f9', 'country', p.id, 'pt-BR', 'Papua-Nova Guiné'
FROM geography.countries p
WHERE p.iso2 = 'PG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'f5579a8c-3dab-5139-974f-20fd1cd02967', 'country', p.id, 'Papúa Nueva Guinea', NULL
FROM geography.countries p
WHERE p.iso2 = 'PG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Papúa Nueva Guinea')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '09636bc4-515c-5821-8f92-a47ac87cd5d6', 'country', p.id, 'Papua-Nova Guiné', NULL
FROM geography.countries p
WHERE p.iso2 = 'PG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Papua-Nova Guiné')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '8116a2e2-ea39-55fb-ab24-9d1bbe5ca21e', cont.id, 'Philippines', 'PH', 'PHL', '63'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'PH');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '2b95bb1d-ba7f-53e6-bb5d-bff7d6ed5345', 'country', p.id, 'en', 'Philippines'
FROM geography.countries p
WHERE p.iso2 = 'PH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'b17ee074-0f1f-5a10-8f23-22ffe43370e8', 'country', p.id, 'es', 'Filipinas'
FROM geography.countries p
WHERE p.iso2 = 'PH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'fd78a6b9-6d14-5956-9049-909f2bea3edf', 'country', p.id, 'pt-BR', 'Filipinas'
FROM geography.countries p
WHERE p.iso2 = 'PH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'def07276-06cd-587b-9f2f-7c06fe1c40d6', 'country', p.id, 'Filipinas', NULL
FROM geography.countries p
WHERE p.iso2 = 'PH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Filipinas')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'bd609960-6f00-5072-b9e5-8d5e0f48b6f8', cont.id, 'Pakistan', 'PK', 'PAK', '92'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'PK');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'a92ad0cb-77b2-5ede-b7b7-60d84e784d3c', 'country', p.id, 'en', 'Pakistan'
FROM geography.countries p
WHERE p.iso2 = 'PK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '89b46bb2-76ca-5406-b41c-5582c089338c', 'country', p.id, 'es', 'Pakistán'
FROM geography.countries p
WHERE p.iso2 = 'PK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '0981b0f3-22f6-57de-9d64-f981d69a3aac', 'country', p.id, 'pt-BR', 'Paquistão'
FROM geography.countries p
WHERE p.iso2 = 'PK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '7e8af55c-d9a5-5a87-a553-a78848eff466', 'country', p.id, 'Pakistán', NULL
FROM geography.countries p
WHERE p.iso2 = 'PK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Pakistán')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '64da6a4a-3f13-5fea-9b06-2009933aaee1', 'country', p.id, 'Paquistão', NULL
FROM geography.countries p
WHERE p.iso2 = 'PK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Paquistão')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'a705fec4-8584-50b3-8e8c-ad268dadc0ab', cont.id, 'Poland', 'PL', 'POL', '48'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'PL');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '2ccb3cff-25fc-5db4-b5e6-66492c091915', 'country', p.id, 'en', 'Poland'
FROM geography.countries p
WHERE p.iso2 = 'PL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '39c8597e-7003-537e-8da0-8805480defb5', 'country', p.id, 'es', 'Polonia'
FROM geography.countries p
WHERE p.iso2 = 'PL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'f0f0b6fa-6799-5048-9640-ee48e78e2457', 'country', p.id, 'pt-BR', 'Polônia'
FROM geography.countries p
WHERE p.iso2 = 'PL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '96c8dc33-fc98-532a-82e1-33d0d4f27924', 'country', p.id, 'Polonia', NULL
FROM geography.countries p
WHERE p.iso2 = 'PL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Polonia')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '4ce946b1-8e92-5c27-9a02-40fbc3197f7a', 'country', p.id, 'Polônia', NULL
FROM geography.countries p
WHERE p.iso2 = 'PL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Polônia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'f577a9f7-a30a-5a7d-a210-2734c13f6dda', cont.id, 'Saint Pierre and Miquelon', 'PM', 'SPM', '508'
FROM geography.continents cont
WHERE cont.code = 'NA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'PM');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '68920f7b-a2cf-5c5f-a8ac-dbcd64679433', 'country', p.id, 'en', 'St. Pierre & Miquelon'
FROM geography.countries p
WHERE p.iso2 = 'PM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '79245efb-f117-52c1-90ff-f6a8a7da3bde', 'country', p.id, 'es', 'San Pedro y Miquelón'
FROM geography.countries p
WHERE p.iso2 = 'PM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'eacab1a2-bd8b-5aee-9ba3-bbccf65eb571', 'country', p.id, 'pt-BR', 'São Pedro e Miquelão'
FROM geography.countries p
WHERE p.iso2 = 'PM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '143532f9-9323-50f2-a479-a65a0128a4ef', 'country', p.id, 'St. Pierre & Miquelon', NULL
FROM geography.countries p
WHERE p.iso2 = 'PM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('St. Pierre & Miquelon')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'b65c564f-7cc0-5d75-aa56-54b231236ac6', 'country', p.id, 'San Pedro y Miquelón', NULL
FROM geography.countries p
WHERE p.iso2 = 'PM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('San Pedro y Miquelón')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '3c9c41c0-d0bd-50d5-af4c-a885f1369fd9', 'country', p.id, 'São Pedro e Miquelão', NULL
FROM geography.countries p
WHERE p.iso2 = 'PM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('São Pedro e Miquelão')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '3536f5de-2117-5765-9dbf-d7dc4da21eef', cont.id, 'Pitcairn', 'PN', 'PCN', '870'
FROM geography.continents cont
WHERE cont.code = 'OC'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'PN');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '272173a4-9551-5d55-9606-e170ad0236fc', 'country', p.id, 'en', 'Pitcairn Islands'
FROM geography.countries p
WHERE p.iso2 = 'PN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'a16e7484-e891-5fb7-974e-18e879a253d6', 'country', p.id, 'es', 'Islas Pitcairn'
FROM geography.countries p
WHERE p.iso2 = 'PN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '93b44358-451b-50a6-bff4-b1f10925f66c', 'country', p.id, 'pt-BR', 'Ilhas Pitcairn'
FROM geography.countries p
WHERE p.iso2 = 'PN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'ba370f8b-f97d-54ab-a605-6d3ef85707ef', 'country', p.id, 'Pitcairn Islands', NULL
FROM geography.countries p
WHERE p.iso2 = 'PN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Pitcairn Islands')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '9cdb6e02-ec8c-53c7-9ff1-9bd211a6873a', 'country', p.id, 'Islas Pitcairn', NULL
FROM geography.countries p
WHERE p.iso2 = 'PN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Islas Pitcairn')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '7a1544ff-604d-5a09-893b-73fc732bc951', 'country', p.id, 'Ilhas Pitcairn', NULL
FROM geography.countries p
WHERE p.iso2 = 'PN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Ilhas Pitcairn')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '0dc5af62-c6d5-51e1-b782-bb6b32c23cd4', cont.id, 'Puerto Rico', 'PR', 'PRI', '+1-787 and'
FROM geography.continents cont
WHERE cont.code = 'NA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'PR');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '2e374414-10ac-58fe-9366-a5579067651b', 'country', p.id, 'en', 'Puerto Rico'
FROM geography.countries p
WHERE p.iso2 = 'PR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'baf6caf0-a71e-5d6d-8d7a-16a37c8f14c3', 'country', p.id, 'es', 'Puerto Rico'
FROM geography.countries p
WHERE p.iso2 = 'PR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '9948ba42-927d-5798-b04a-237446c83fa3', 'country', p.id, 'pt-BR', 'Porto Rico'
FROM geography.countries p
WHERE p.iso2 = 'PR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '0f978d30-db4d-5c18-be98-c5d1ee7a1f84', 'country', p.id, 'Porto Rico', NULL
FROM geography.countries p
WHERE p.iso2 = 'PR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Porto Rico')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'aa02c646-d4b9-54b5-8378-3adc1b3f6359', cont.id, 'Palestinian Territory', 'PS', 'PSE', '970'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'PS');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '58230fea-2e85-5fb2-bb1b-47044ad1f343', 'country', p.id, 'en', 'Palestinian Territories'
FROM geography.countries p
WHERE p.iso2 = 'PS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '7196379c-9121-539a-b58e-e37c3b5ff5d5', 'country', p.id, 'es', 'Territorios Palestinos'
FROM geography.countries p
WHERE p.iso2 = 'PS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'b77ab6f3-6311-5671-8a04-3a7e8b27ead3', 'country', p.id, 'pt-BR', 'Territórios palestinos'
FROM geography.countries p
WHERE p.iso2 = 'PS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '489f3832-2861-57f4-8e06-706b6cc7cd67', 'country', p.id, 'Palestinian Territories', NULL
FROM geography.countries p
WHERE p.iso2 = 'PS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Palestinian Territories')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '3a4cd88a-3124-56db-8c1d-bf8ea7fe6718', 'country', p.id, 'Territorios Palestinos', NULL
FROM geography.countries p
WHERE p.iso2 = 'PS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Territorios Palestinos')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'b84eb5f1-4b05-5e37-9b04-9780ec0b4151', 'country', p.id, 'Territórios palestinos', NULL
FROM geography.countries p
WHERE p.iso2 = 'PS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Territórios palestinos')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'd07d88a1-6922-5639-89f5-f3273d798541', cont.id, 'Portugal', 'PT', 'PRT', '351'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'PT');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'dda8c813-d85b-5d9c-ae28-166313b29b4f', 'country', p.id, 'en', 'Portugal'
FROM geography.countries p
WHERE p.iso2 = 'PT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '307391e4-ff8d-5b85-8be8-4f0e86f20026', 'country', p.id, 'es', 'Portugal'
FROM geography.countries p
WHERE p.iso2 = 'PT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '4e48eb6f-5ae9-55e1-960f-bf924fb48835', 'country', p.id, 'pt-BR', 'Portugal'
FROM geography.countries p
WHERE p.iso2 = 'PT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '4dbbcb46-2db8-57fb-9936-e9a90f80aae2', cont.id, 'Palau', 'PW', 'PLW', '680'
FROM geography.continents cont
WHERE cont.code = 'OC'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'PW');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'a09d8e90-da58-5aee-9289-2788cf413bc9', 'country', p.id, 'en', 'Palau'
FROM geography.countries p
WHERE p.iso2 = 'PW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '4f120fef-5005-51a5-8ee7-1b7b2ac3d46c', 'country', p.id, 'es', 'Palaos'
FROM geography.countries p
WHERE p.iso2 = 'PW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'a798180c-ac48-5aca-aaba-71417e38e5e5', 'country', p.id, 'pt-BR', 'Palau'
FROM geography.countries p
WHERE p.iso2 = 'PW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '90ce2094-1498-5092-9370-752482e875a3', 'country', p.id, 'Palaos', NULL
FROM geography.countries p
WHERE p.iso2 = 'PW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Palaos')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '38c11b67-6bfb-5ace-b81d-9d3c0a696c71', cont.id, 'Paraguay', 'PY', 'PRY', '595'
FROM geography.continents cont
WHERE cont.code = 'SA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'PY');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '14f5c15c-cb72-5e79-bb50-e719df3482cc', 'country', p.id, 'en', 'Paraguay'
FROM geography.countries p
WHERE p.iso2 = 'PY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '9e42a531-a81b-54e4-8ab9-8691fb7d3557', 'country', p.id, 'es', 'Paraguay'
FROM geography.countries p
WHERE p.iso2 = 'PY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'b77aa302-5e54-5d45-b014-d8b060316d8c', 'country', p.id, 'pt-BR', 'Paraguai'
FROM geography.countries p
WHERE p.iso2 = 'PY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '1eaf7676-777b-5242-938f-239506a7b076', 'country', p.id, 'Paraguai', NULL
FROM geography.countries p
WHERE p.iso2 = 'PY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Paraguai')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'ad5b094d-f908-5c89-8d11-d9e00ae92a2e', cont.id, 'Qatar', 'QA', 'QAT', '974'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'QA');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '4a328663-8299-5ed2-bb7f-54973b47d94d', 'country', p.id, 'en', 'Qatar'
FROM geography.countries p
WHERE p.iso2 = 'QA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '474a284e-4550-5b7c-bd31-c1da53c44f72', 'country', p.id, 'es', 'Catar'
FROM geography.countries p
WHERE p.iso2 = 'QA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'ca3c0647-7850-56e4-a4dd-876dd219a65b', 'country', p.id, 'pt-BR', 'Catar'
FROM geography.countries p
WHERE p.iso2 = 'QA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '5c76f8be-b39f-56da-9e5c-5aa34a42fc13', 'country', p.id, 'Catar', NULL
FROM geography.countries p
WHERE p.iso2 = 'QA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Catar')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'd5db40db-db7e-587d-a05d-32e05ef93611', cont.id, 'Reunion', 'RE', 'REU', '262'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'RE');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'ed961ae4-6efb-52ee-a5ce-618bbe93c1ed', 'country', p.id, 'en', 'Réunion'
FROM geography.countries p
WHERE p.iso2 = 'RE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '1535d808-57f8-56a8-9327-3365ca89eb28', 'country', p.id, 'es', 'Reunión'
FROM geography.countries p
WHERE p.iso2 = 'RE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '770f0faa-8627-53c6-9a93-bc60a3266938', 'country', p.id, 'pt-BR', 'Reunião'
FROM geography.countries p
WHERE p.iso2 = 'RE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '0ae384ca-d3d4-5c36-a997-9eaa324a408c', 'country', p.id, 'Réunion', NULL
FROM geography.countries p
WHERE p.iso2 = 'RE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Réunion')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '44776aed-af58-55c4-adaf-ce21712f8bfb', 'country', p.id, 'Reunión', NULL
FROM geography.countries p
WHERE p.iso2 = 'RE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Reunión')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'a40eaa38-afd7-51aa-a00c-758e5e5c381c', 'country', p.id, 'Reunião', NULL
FROM geography.countries p
WHERE p.iso2 = 'RE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Reunião')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '26f2c781-6824-54f6-81f7-4ef57f5f2502', cont.id, 'Romania', 'RO', 'ROU', '40'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'RO');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '09d3f747-2102-5f0b-9de5-7521f73110f8', 'country', p.id, 'en', 'Romania'
FROM geography.countries p
WHERE p.iso2 = 'RO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'a7958d82-2139-50f2-8b7a-f8108b4f99e8', 'country', p.id, 'es', 'Rumanía'
FROM geography.countries p
WHERE p.iso2 = 'RO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '05867878-e04d-5690-ba56-01b1a509330d', 'country', p.id, 'pt-BR', 'Romênia'
FROM geography.countries p
WHERE p.iso2 = 'RO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '55d8a19f-5bc4-5a27-930d-1d957ec99560', 'country', p.id, 'Rumanía', NULL
FROM geography.countries p
WHERE p.iso2 = 'RO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Rumanía')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '2b8eb87b-6a46-5fad-8eb1-b15f61ff6677', 'country', p.id, 'Romênia', NULL
FROM geography.countries p
WHERE p.iso2 = 'RO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Romênia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '69dfad1c-54f0-5f4e-a793-3aa6b26e09a4', cont.id, 'Serbia', 'RS', 'SRB', '381'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'RS');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '92e09871-c3a1-5d5a-b844-749565a95822', 'country', p.id, 'en', 'Serbia'
FROM geography.countries p
WHERE p.iso2 = 'RS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'a365b68a-7ed6-5f2a-9352-03ba43554df4', 'country', p.id, 'es', 'Serbia'
FROM geography.countries p
WHERE p.iso2 = 'RS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '9b7c12c5-8935-55e1-a799-07dfd22a7e60', 'country', p.id, 'pt-BR', 'Sérvia'
FROM geography.countries p
WHERE p.iso2 = 'RS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '322ded7c-5bbe-5373-9773-01b45937cbb9', 'country', p.id, 'Sérvia', NULL
FROM geography.countries p
WHERE p.iso2 = 'RS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Sérvia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '9ac83642-b8d1-53b0-a4c9-99d591e3b4e8', cont.id, 'Russia', 'RU', 'RUS', '7'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'RU');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'fa107ee8-53f5-5ed2-8f52-318c1624c6ec', 'country', p.id, 'en', 'Russia'
FROM geography.countries p
WHERE p.iso2 = 'RU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '36a1ee53-93f5-5089-9b51-44a97de86155', 'country', p.id, 'es', 'Rusia'
FROM geography.countries p
WHERE p.iso2 = 'RU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '50d0cb3d-9989-5823-a71e-2d23699341ac', 'country', p.id, 'pt-BR', 'Rússia'
FROM geography.countries p
WHERE p.iso2 = 'RU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '733176f1-be78-56ff-80d7-230ce0b644b7', 'country', p.id, 'Rusia', NULL
FROM geography.countries p
WHERE p.iso2 = 'RU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Rusia')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '118f9ee8-a996-59b6-8a25-e4d85e3acb15', 'country', p.id, 'Rússia', NULL
FROM geography.countries p
WHERE p.iso2 = 'RU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Rússia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'ca883ce4-4f60-5301-8279-3254df88c563', cont.id, 'Rwanda', 'RW', 'RWA', '250'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'RW');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '82e46f04-fadb-55cb-be9e-b894760dd3c4', 'country', p.id, 'en', 'Rwanda'
FROM geography.countries p
WHERE p.iso2 = 'RW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '014c7fca-a28f-51d9-9dba-01153d80700c', 'country', p.id, 'es', 'Ruanda'
FROM geography.countries p
WHERE p.iso2 = 'RW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '79a22601-23d8-5969-9912-a6b4bdf9b457', 'country', p.id, 'pt-BR', 'Ruanda'
FROM geography.countries p
WHERE p.iso2 = 'RW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'd5f872fe-905a-54fb-b267-f5711587c60f', 'country', p.id, 'Ruanda', NULL
FROM geography.countries p
WHERE p.iso2 = 'RW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Ruanda')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'b976d579-0e2e-505b-b25c-15e8cef7a99e', cont.id, 'Saudi Arabia', 'SA', 'SAU', '966'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'SA');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '38ee9ff6-0e6f-51f5-8575-2a740824d8aa', 'country', p.id, 'en', 'Saudi Arabia'
FROM geography.countries p
WHERE p.iso2 = 'SA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'b3f58dfb-c173-58a1-bdd8-c38b8ba9f353', 'country', p.id, 'es', 'Arabia Saudí'
FROM geography.countries p
WHERE p.iso2 = 'SA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'f41844ef-d562-5430-a1bb-d223bfd7e68c', 'country', p.id, 'pt-BR', 'Arábia Saudita'
FROM geography.countries p
WHERE p.iso2 = 'SA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '7f0671c9-3c80-5244-b168-055700d76d70', 'country', p.id, 'Arabia Saudí', NULL
FROM geography.countries p
WHERE p.iso2 = 'SA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Arabia Saudí')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '0087c4f1-9a9a-56aa-a196-8ab3b076a0a6', 'country', p.id, 'Arábia Saudita', NULL
FROM geography.countries p
WHERE p.iso2 = 'SA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Arábia Saudita')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'f18f0c03-e6ac-5250-8650-222ae6f468c1', cont.id, 'Solomon Islands', 'SB', 'SLB', '677'
FROM geography.continents cont
WHERE cont.code = 'OC'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'SB');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'cb156c9e-258d-5b6d-afc4-f16a1483ceb8', 'country', p.id, 'en', 'Solomon Islands'
FROM geography.countries p
WHERE p.iso2 = 'SB'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '91de2826-78cc-5cd8-bcba-2f02d7509d41', 'country', p.id, 'es', 'Islas Salomón'
FROM geography.countries p
WHERE p.iso2 = 'SB'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'cf13cfa4-3b20-5525-9e3f-077875755892', 'country', p.id, 'pt-BR', 'Ilhas Salomão'
FROM geography.countries p
WHERE p.iso2 = 'SB'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '56a36293-9ff0-5b85-9a92-9f77fca4cee2', 'country', p.id, 'Islas Salomón', NULL
FROM geography.countries p
WHERE p.iso2 = 'SB'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Islas Salomón')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'a712cc3e-589a-5cbe-a3a8-7e6f2f6198aa', 'country', p.id, 'Ilhas Salomão', NULL
FROM geography.countries p
WHERE p.iso2 = 'SB'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Ilhas Salomão')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'feb806a0-9b28-53e5-bfc0-767cc1266d83', cont.id, 'Seychelles', 'SC', 'SYC', '248'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'SC');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '7411b9ba-61fd-5dd1-8b7c-e880d1aaf8d1', 'country', p.id, 'en', 'Seychelles'
FROM geography.countries p
WHERE p.iso2 = 'SC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'a85310f0-42cc-5eea-b446-91dc218401ea', 'country', p.id, 'es', 'Seychelles'
FROM geography.countries p
WHERE p.iso2 = 'SC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'df70760d-fb7e-51bd-bd2f-8a2c638d9740', 'country', p.id, 'pt-BR', 'Seicheles'
FROM geography.countries p
WHERE p.iso2 = 'SC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '8f8ccfe7-6f63-53be-9585-0ac845422d33', 'country', p.id, 'Seicheles', NULL
FROM geography.countries p
WHERE p.iso2 = 'SC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Seicheles')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'b719839b-cdb8-56c9-8bd3-120fb62e7013', cont.id, 'Sudan', 'SD', 'SDN', '249'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'SD');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '6144cf69-e035-5733-9388-4037229fcbf2', 'country', p.id, 'en', 'Sudan'
FROM geography.countries p
WHERE p.iso2 = 'SD'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'aacc9b86-e488-5b5a-a486-c4aacb8f89da', 'country', p.id, 'es', 'Sudán'
FROM geography.countries p
WHERE p.iso2 = 'SD'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'b890ab56-29e0-5d5b-9fd3-2c168a1e18d5', 'country', p.id, 'pt-BR', 'Sudão'
FROM geography.countries p
WHERE p.iso2 = 'SD'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '238460f2-689d-5e3a-bf7f-d923e87dfc3c', 'country', p.id, 'Sudán', NULL
FROM geography.countries p
WHERE p.iso2 = 'SD'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Sudán')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '119564b8-8bd5-5e80-b81f-dd8d45b3c92a', 'country', p.id, 'Sudão', NULL
FROM geography.countries p
WHERE p.iso2 = 'SD'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Sudão')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '56a5dc3f-1d62-593c-a216-5e538f89dbc4', cont.id, 'South Sudan', 'SS', 'SSD', '211'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'SS');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '7c1b82d8-15ab-5983-b5cd-5e80fd9d3215', 'country', p.id, 'en', 'South Sudan'
FROM geography.countries p
WHERE p.iso2 = 'SS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '1afe13fc-191a-52cb-9de5-a7eba4795f44', 'country', p.id, 'es', 'Sudán del Sur'
FROM geography.countries p
WHERE p.iso2 = 'SS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '106b80df-525c-5afb-867c-c33c54bacf24', 'country', p.id, 'pt-BR', 'Sudão do Sul'
FROM geography.countries p
WHERE p.iso2 = 'SS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'c3156d2f-4f37-5fe2-92a2-460cfa3029f1', 'country', p.id, 'Sudán del Sur', NULL
FROM geography.countries p
WHERE p.iso2 = 'SS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Sudán del Sur')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '4d4fb0e7-bd8c-5188-b78b-d14f5fb4f556', 'country', p.id, 'Sudão do Sul', NULL
FROM geography.countries p
WHERE p.iso2 = 'SS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Sudão do Sul')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'ab90f906-c07f-5bda-a70b-86fd65b6c181', cont.id, 'Sweden', 'SE', 'SWE', '46'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'SE');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '5c090b67-088a-5dcf-9eec-83d669509d9e', 'country', p.id, 'en', 'Sweden'
FROM geography.countries p
WHERE p.iso2 = 'SE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'cbd0bf37-cc9f-5454-9065-bb6657c18f5a', 'country', p.id, 'es', 'Suecia'
FROM geography.countries p
WHERE p.iso2 = 'SE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '70f6c5ee-c9c9-5f3a-bfd0-056760a2a50c', 'country', p.id, 'pt-BR', 'Suécia'
FROM geography.countries p
WHERE p.iso2 = 'SE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'be57ccc9-1637-5bac-ba5d-9d45c55e6800', 'country', p.id, 'Suecia', NULL
FROM geography.countries p
WHERE p.iso2 = 'SE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Suecia')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'a577f273-1d73-54d0-9012-8de99c2f0868', 'country', p.id, 'Suécia', NULL
FROM geography.countries p
WHERE p.iso2 = 'SE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Suécia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '2fbe8f8d-9ec3-5133-bc97-f3027f45f503', cont.id, 'Singapore', 'SG', 'SGP', '65'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'SG');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '48fda9e6-32bf-5545-ba53-f39c2e1d6e88', 'country', p.id, 'en', 'Singapore'
FROM geography.countries p
WHERE p.iso2 = 'SG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'bd705e01-7005-53ce-b507-3bc0202fc349', 'country', p.id, 'es', 'Singapur'
FROM geography.countries p
WHERE p.iso2 = 'SG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '6a153a5a-926b-5391-a330-29df7a3a8d05', 'country', p.id, 'pt-BR', 'Singapura'
FROM geography.countries p
WHERE p.iso2 = 'SG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '8f5c4f17-0ada-5009-99f8-08fd1ae71fcd', 'country', p.id, 'Singapur', NULL
FROM geography.countries p
WHERE p.iso2 = 'SG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Singapur')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '3ab7628d-276f-5cce-be66-46d647a964f9', 'country', p.id, 'Singapura', NULL
FROM geography.countries p
WHERE p.iso2 = 'SG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Singapura')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '6da198f0-5166-5745-b7ca-3f87fc110f8d', cont.id, 'Saint Helena', 'SH', 'SHN', '290'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'SH');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '2742820f-b6b8-5887-821e-011d4598c3aa', 'country', p.id, 'en', 'St. Helena'
FROM geography.countries p
WHERE p.iso2 = 'SH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '83a9e3b4-9d7e-5a1f-9f6a-53bf0978b30f', 'country', p.id, 'es', 'Santa Elena'
FROM geography.countries p
WHERE p.iso2 = 'SH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '3e21c4ce-6dbf-567b-b905-fd659064b3f2', 'country', p.id, 'pt-BR', 'Santa Helena'
FROM geography.countries p
WHERE p.iso2 = 'SH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '17fd2534-27f3-5748-9ee1-1c9329b3f909', 'country', p.id, 'St. Helena', NULL
FROM geography.countries p
WHERE p.iso2 = 'SH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('St. Helena')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'bfe4a154-a0e7-5203-b51c-90f1a6761c15', 'country', p.id, 'Santa Elena', NULL
FROM geography.countries p
WHERE p.iso2 = 'SH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Santa Elena')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '36cf105b-baf6-535f-ae7c-a3677b8a7351', 'country', p.id, 'Santa Helena', NULL
FROM geography.countries p
WHERE p.iso2 = 'SH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Santa Helena')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '8b2ec01e-8fbd-5ac8-85af-18477c822678', cont.id, 'Slovenia', 'SI', 'SVN', '386'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'SI');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'a3b0e7bd-b17b-523a-b383-2bc5bbe9cd9b', 'country', p.id, 'en', 'Slovenia'
FROM geography.countries p
WHERE p.iso2 = 'SI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'cc32258b-ffe4-58e6-800d-29b9740930f9', 'country', p.id, 'es', 'Eslovenia'
FROM geography.countries p
WHERE p.iso2 = 'SI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'e11e6d8f-c188-52d7-8122-1f795ed4c20e', 'country', p.id, 'pt-BR', 'Eslovênia'
FROM geography.countries p
WHERE p.iso2 = 'SI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'c6349c57-09dd-590c-900a-271737ff3474', 'country', p.id, 'Eslovenia', NULL
FROM geography.countries p
WHERE p.iso2 = 'SI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Eslovenia')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '2349e5c1-6f27-5bff-a286-1974693d7be3', 'country', p.id, 'Eslovênia', NULL
FROM geography.countries p
WHERE p.iso2 = 'SI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Eslovênia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'e41fac18-a22a-5ab5-9873-69bde0c7cd61', cont.id, 'Svalbard and Jan Mayen', 'SJ', 'SJM', '47'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'SJ');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '3f3130fb-3569-539d-806d-9453c011e495', 'country', p.id, 'en', 'Svalbard & Jan Mayen'
FROM geography.countries p
WHERE p.iso2 = 'SJ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '8ffd39a8-da62-5dbb-ba9a-46a960f67f66', 'country', p.id, 'es', 'Svalbard y Jan Mayen'
FROM geography.countries p
WHERE p.iso2 = 'SJ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '1a2135e4-eb8c-5321-be56-7a1a5ee2a49c', 'country', p.id, 'pt-BR', 'Svalbard e Jan Mayen'
FROM geography.countries p
WHERE p.iso2 = 'SJ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'faa52399-891a-524c-8295-d55c38f11bff', 'country', p.id, 'Svalbard & Jan Mayen', NULL
FROM geography.countries p
WHERE p.iso2 = 'SJ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Svalbard & Jan Mayen')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '65339af9-fbbe-5b07-bd49-2707501c5cea', 'country', p.id, 'Svalbard y Jan Mayen', NULL
FROM geography.countries p
WHERE p.iso2 = 'SJ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Svalbard y Jan Mayen')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '0475d33b-a4df-582f-92bc-450c957fabd6', 'country', p.id, 'Svalbard e Jan Mayen', NULL
FROM geography.countries p
WHERE p.iso2 = 'SJ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Svalbard e Jan Mayen')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '85928040-be9e-5eff-9d80-29e4564453ee', cont.id, 'Slovakia', 'SK', 'SVK', '421'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'SK');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '5b116fe7-ed37-5fd6-8c73-6022cd3c9173', 'country', p.id, 'en', 'Slovakia'
FROM geography.countries p
WHERE p.iso2 = 'SK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '42694b4e-6bc0-5df0-8a7d-abd661131ae5', 'country', p.id, 'es', 'Eslovaquia'
FROM geography.countries p
WHERE p.iso2 = 'SK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '6e70396e-b876-5b0e-95ef-3c3b0ace2180', 'country', p.id, 'pt-BR', 'Eslováquia'
FROM geography.countries p
WHERE p.iso2 = 'SK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'c34e41b9-ec1d-5723-b56b-d8b261b008e3', 'country', p.id, 'Eslovaquia', NULL
FROM geography.countries p
WHERE p.iso2 = 'SK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Eslovaquia')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '6dfdd1f3-f2ce-5335-aefd-7dfd1b5bdce6', 'country', p.id, 'Eslováquia', NULL
FROM geography.countries p
WHERE p.iso2 = 'SK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Eslováquia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'f7784696-519e-5186-8d91-16ae3c057ce8', cont.id, 'Sierra Leone', 'SL', 'SLE', '232'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'SL');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '654c8099-9b18-512d-b132-7b14da918312', 'country', p.id, 'en', 'Sierra Leone'
FROM geography.countries p
WHERE p.iso2 = 'SL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'bf76e260-19b3-5d9b-b57c-51a091ba7e84', 'country', p.id, 'es', 'Sierra Leona'
FROM geography.countries p
WHERE p.iso2 = 'SL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '1e05e609-87a8-54f0-b68f-4aa033af6dc9', 'country', p.id, 'pt-BR', 'Serra Leoa'
FROM geography.countries p
WHERE p.iso2 = 'SL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '0f272cda-e755-55cb-927f-1ae0c992e90f', 'country', p.id, 'Sierra Leona', NULL
FROM geography.countries p
WHERE p.iso2 = 'SL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Sierra Leona')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '3b6a1df1-807d-5860-bd37-1cedcf72b894', 'country', p.id, 'Serra Leoa', NULL
FROM geography.countries p
WHERE p.iso2 = 'SL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Serra Leoa')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '7ec03241-d90d-598b-a31e-4d153aff750a', cont.id, 'San Marino', 'SM', 'SMR', '378'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'SM');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'ff2bddb3-8840-5bf6-a271-bb2bcd37023a', 'country', p.id, 'en', 'San Marino'
FROM geography.countries p
WHERE p.iso2 = 'SM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '2c29ace4-11ea-5e4f-bfd5-82ad9687bcae', 'country', p.id, 'es', 'San Marino'
FROM geography.countries p
WHERE p.iso2 = 'SM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'c913c534-df71-5015-8c5b-ce92bfb77fbf', 'country', p.id, 'pt-BR', 'San Marino'
FROM geography.countries p
WHERE p.iso2 = 'SM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'bb9e9bcb-fe06-5dfd-b58b-356809aad611', cont.id, 'Senegal', 'SN', 'SEN', '221'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'SN');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '1b31f7f6-523c-56ce-8ba9-a394510e1327', 'country', p.id, 'en', 'Senegal'
FROM geography.countries p
WHERE p.iso2 = 'SN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'd4bb13e9-1ff7-562a-a770-fd9db510d326', 'country', p.id, 'es', 'Senegal'
FROM geography.countries p
WHERE p.iso2 = 'SN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '378f0754-ccb3-5f13-84fd-89f365e23145', 'country', p.id, 'pt-BR', 'Senegal'
FROM geography.countries p
WHERE p.iso2 = 'SN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'a27b1738-0957-5409-b694-1d30a79ef077', cont.id, 'Somalia', 'SO', 'SOM', '252'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'SO');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'dead83cb-4269-5293-b803-d38f979a0e80', 'country', p.id, 'en', 'Somalia'
FROM geography.countries p
WHERE p.iso2 = 'SO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '6c8ced1d-7c5b-5870-b7e6-9bc7da2e91c0', 'country', p.id, 'es', 'Somalia'
FROM geography.countries p
WHERE p.iso2 = 'SO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '3f88dadf-0d7f-52fb-b9eb-db8a931e84dd', 'country', p.id, 'pt-BR', 'Somália'
FROM geography.countries p
WHERE p.iso2 = 'SO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '0f91db18-3a3e-5a50-a574-14953336a941', 'country', p.id, 'Somália', NULL
FROM geography.countries p
WHERE p.iso2 = 'SO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Somália')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'cc3ff184-914b-5301-90d3-00e20a3c91ea', cont.id, 'Suriname', 'SR', 'SUR', '597'
FROM geography.continents cont
WHERE cont.code = 'SA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'SR');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '8123097d-4948-589e-a871-56ddf1c0a202', 'country', p.id, 'en', 'Suriname'
FROM geography.countries p
WHERE p.iso2 = 'SR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '79f9e0ca-c178-5f38-bb39-c2c46ab2d28c', 'country', p.id, 'es', 'Surinam'
FROM geography.countries p
WHERE p.iso2 = 'SR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'fc2e35a5-a5de-5706-89ec-36a9814c829d', 'country', p.id, 'pt-BR', 'Suriname'
FROM geography.countries p
WHERE p.iso2 = 'SR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'db0d0740-ff5a-5beb-b0f7-db896b3a8125', 'country', p.id, 'Surinam', NULL
FROM geography.countries p
WHERE p.iso2 = 'SR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Surinam')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'cc0b215d-ad6c-559c-8dcf-85dd11ce066f', cont.id, 'Sao Tome and Principe', 'ST', 'STP', '239'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'ST');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'c90d8b51-90b5-55dd-a735-6063a0585f66', 'country', p.id, 'en', 'São Tomé & Príncipe'
FROM geography.countries p
WHERE p.iso2 = 'ST'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'ac7bba96-f231-5b90-94a4-48fc363cb66e', 'country', p.id, 'es', 'Santo Tomé y Príncipe'
FROM geography.countries p
WHERE p.iso2 = 'ST'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '4e5778bc-4ae3-55ee-a8b0-c6213c55c12d', 'country', p.id, 'pt-BR', 'São Tomé e Príncipe'
FROM geography.countries p
WHERE p.iso2 = 'ST'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '92f6e17d-ddb6-5dda-9ade-ca0957d15884', 'country', p.id, 'São Tomé & Príncipe', NULL
FROM geography.countries p
WHERE p.iso2 = 'ST'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('São Tomé & Príncipe')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'c018d8f2-4390-5f29-9e51-ab5556c47ecd', 'country', p.id, 'Santo Tomé y Príncipe', NULL
FROM geography.countries p
WHERE p.iso2 = 'ST'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Santo Tomé y Príncipe')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'c1f99dcd-d43f-5049-913d-56b81ccd9969', 'country', p.id, 'São Tomé e Príncipe', NULL
FROM geography.countries p
WHERE p.iso2 = 'ST'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('São Tomé e Príncipe')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '46ca7208-6ba8-5f2c-a8ab-5fcdb79dd5d3', cont.id, 'El Salvador', 'SV', 'SLV', '503'
FROM geography.continents cont
WHERE cont.code = 'NA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'SV');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '2b634295-52c4-5cf5-a5d1-d275eec78e9c', 'country', p.id, 'en', 'El Salvador'
FROM geography.countries p
WHERE p.iso2 = 'SV'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '39eb8129-5b88-51f4-908a-b946cff1bd2a', 'country', p.id, 'es', 'El Salvador'
FROM geography.countries p
WHERE p.iso2 = 'SV'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '9ff77622-e93d-5653-9106-e04ae2ae3721', 'country', p.id, 'pt-BR', 'El Salvador'
FROM geography.countries p
WHERE p.iso2 = 'SV'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '20dae30c-6292-517f-b033-c39e16fcd87e', cont.id, 'Sint Maarten', 'SX', 'SXM', '599'
FROM geography.continents cont
WHERE cont.code = 'NA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'SX');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '08b9c368-3528-5e8c-bb3d-59f7b780a66e', 'country', p.id, 'en', 'Sint Maarten'
FROM geography.countries p
WHERE p.iso2 = 'SX'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '61c304b4-6904-53af-a893-b2dc7ebc8e58', 'country', p.id, 'es', 'Sint Maarten'
FROM geography.countries p
WHERE p.iso2 = 'SX'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '88ede560-aac0-5a19-843a-806e1b2cb955', 'country', p.id, 'pt-BR', 'Sint Maarten'
FROM geography.countries p
WHERE p.iso2 = 'SX'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'c525dca8-9867-5ae6-9010-85fd9ba72249', cont.id, 'Syria', 'SY', 'SYR', '963'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'SY');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'b43d898c-e403-5abb-8b60-ad6851e8ba79', 'country', p.id, 'en', 'Syria'
FROM geography.countries p
WHERE p.iso2 = 'SY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '355c6085-70a9-55fb-a1c4-12ed1aca0367', 'country', p.id, 'es', 'Siria'
FROM geography.countries p
WHERE p.iso2 = 'SY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'b1db67a0-c01d-5ed0-8753-48c49a68c38b', 'country', p.id, 'pt-BR', 'Síria'
FROM geography.countries p
WHERE p.iso2 = 'SY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '6dcff167-4168-5fe6-a3a8-a060dba07eaf', 'country', p.id, 'Siria', NULL
FROM geography.countries p
WHERE p.iso2 = 'SY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Siria')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'b0816c01-e584-5aaf-a855-bd088a4e0d83', 'country', p.id, 'Síria', NULL
FROM geography.countries p
WHERE p.iso2 = 'SY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Síria')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'a8d64ea7-923c-54cb-bf6e-a0a0f269b7df', cont.id, 'Eswatini', 'SZ', 'SWZ', '268'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'SZ');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '919c4ee0-23ac-5053-a8e7-bee9c9bdc63e', 'country', p.id, 'en', 'Eswatini'
FROM geography.countries p
WHERE p.iso2 = 'SZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '98a7b703-8c87-5314-a456-cc020da70723', 'country', p.id, 'es', 'Esuatini'
FROM geography.countries p
WHERE p.iso2 = 'SZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '37a15dc8-103f-5baf-ba53-4713508c0d78', 'country', p.id, 'pt-BR', 'Essuatíni'
FROM geography.countries p
WHERE p.iso2 = 'SZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '6b1bcb2b-6cc8-51cd-b44c-283e146b0a5e', 'country', p.id, 'Esuatini', NULL
FROM geography.countries p
WHERE p.iso2 = 'SZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Esuatini')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '0c8271e5-b456-5ec7-9f3b-4957fa4ead99', 'country', p.id, 'Essuatíni', NULL
FROM geography.countries p
WHERE p.iso2 = 'SZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Essuatíni')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '0cbca399-b589-522f-8dda-4ebdde826352', cont.id, 'Turks and Caicos Islands', 'TC', 'TCA', '+1-649'
FROM geography.continents cont
WHERE cont.code = 'NA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'TC');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'd9db8f3a-df6f-57ed-b94c-a62f8f8e5819', 'country', p.id, 'en', 'Turks & Caicos Islands'
FROM geography.countries p
WHERE p.iso2 = 'TC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '2e47f0ae-fd3c-57fe-af5b-ce4370e321b2', 'country', p.id, 'es', 'Islas Turcas y Caicos'
FROM geography.countries p
WHERE p.iso2 = 'TC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'e49c2ce2-b026-5ff9-ad23-d214f66b33fc', 'country', p.id, 'pt-BR', 'Ilhas Turcas e Caicos'
FROM geography.countries p
WHERE p.iso2 = 'TC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '8d5be10b-eb12-56b6-8673-e3cc817b1441', 'country', p.id, 'Turks & Caicos Islands', NULL
FROM geography.countries p
WHERE p.iso2 = 'TC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Turks & Caicos Islands')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '3de2ec39-ac10-5f28-a9c2-94c532092ce4', 'country', p.id, 'Islas Turcas y Caicos', NULL
FROM geography.countries p
WHERE p.iso2 = 'TC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Islas Turcas y Caicos')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '5984f755-1162-59d6-8ca8-372290b5d4a4', 'country', p.id, 'Ilhas Turcas e Caicos', NULL
FROM geography.countries p
WHERE p.iso2 = 'TC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Ilhas Turcas e Caicos')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '99400212-8313-5a06-9b19-e6ac66e8eb1b', cont.id, 'Chad', 'TD', 'TCD', '235'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'TD');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '20586338-f7e8-5752-9788-70ab28c8bf0c', 'country', p.id, 'en', 'Chad'
FROM geography.countries p
WHERE p.iso2 = 'TD'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'aea6cc0c-2bd8-5699-9fd9-1170a2b22b8b', 'country', p.id, 'es', 'Chad'
FROM geography.countries p
WHERE p.iso2 = 'TD'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'c1b3d5fa-fead-5f51-887f-496d83759630', 'country', p.id, 'pt-BR', 'Chade'
FROM geography.countries p
WHERE p.iso2 = 'TD'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'f07d03d6-a343-50fc-ad61-5ebf559bc008', 'country', p.id, 'Chade', NULL
FROM geography.countries p
WHERE p.iso2 = 'TD'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Chade')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'da1d479a-d604-53cb-bc5c-79a8f0498fe8', cont.id, 'French Southern Territories', 'TF', 'ATF', NULL
FROM geography.continents cont
WHERE cont.code = 'AN'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'TF');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '29a30b1c-4521-592f-a3bf-7e44467f1daa', 'country', p.id, 'en', 'French Southern Territories'
FROM geography.countries p
WHERE p.iso2 = 'TF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'f944e97e-0ca7-5dbb-b535-00e7c58d3e39', 'country', p.id, 'es', 'Territorios Australes Franceses'
FROM geography.countries p
WHERE p.iso2 = 'TF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '4a07331e-15fb-5f9f-ae06-8b918e636737', 'country', p.id, 'pt-BR', 'Territórios Franceses do Sul'
FROM geography.countries p
WHERE p.iso2 = 'TF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '52ef4aa9-bbe5-5b43-9f3a-b205988ba8af', 'country', p.id, 'Territorios Australes Franceses', NULL
FROM geography.countries p
WHERE p.iso2 = 'TF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Territorios Australes Franceses')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '785aa223-ab21-566f-b49a-908f03371c79', 'country', p.id, 'Territórios Franceses do Sul', NULL
FROM geography.countries p
WHERE p.iso2 = 'TF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Territórios Franceses do Sul')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'ce060169-7b58-5842-babe-709cff860b36', cont.id, 'Togo', 'TG', 'TGO', '228'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'TG');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '5e6b2742-3e66-506d-b3fc-bf36a7c56430', 'country', p.id, 'en', 'Togo'
FROM geography.countries p
WHERE p.iso2 = 'TG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '18535906-cf57-5fa7-982d-154332d526cf', 'country', p.id, 'es', 'Togo'
FROM geography.countries p
WHERE p.iso2 = 'TG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'dde7336f-dd6b-536f-9774-a9f9fc4fee20', 'country', p.id, 'pt-BR', 'Togo'
FROM geography.countries p
WHERE p.iso2 = 'TG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'e03f6928-2cc8-5041-a822-5f8f92e8693c', cont.id, 'Thailand', 'TH', 'THA', '66'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'TH');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '04a44f7a-2cfb-5c57-a6a1-79524dd8ab35', 'country', p.id, 'en', 'Thailand'
FROM geography.countries p
WHERE p.iso2 = 'TH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'e0122294-c504-56e0-9229-eb44d6db195e', 'country', p.id, 'es', 'Tailandia'
FROM geography.countries p
WHERE p.iso2 = 'TH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'f5c6ef28-4584-58a6-a369-06cf361dbfaa', 'country', p.id, 'pt-BR', 'Tailândia'
FROM geography.countries p
WHERE p.iso2 = 'TH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'f05e87b4-e7db-50a8-83ee-008950c5cc08', 'country', p.id, 'Tailandia', NULL
FROM geography.countries p
WHERE p.iso2 = 'TH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Tailandia')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'd2096cec-1035-5e2d-94cc-9a20c994c05d', 'country', p.id, 'Tailândia', NULL
FROM geography.countries p
WHERE p.iso2 = 'TH'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Tailândia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '9888c584-4797-5ba2-ab33-57373628ce74', cont.id, 'Tajikistan', 'TJ', 'TJK', '992'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'TJ');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '3126b8f7-fd8f-5e62-b7c0-fb6d2d9066fe', 'country', p.id, 'en', 'Tajikistan'
FROM geography.countries p
WHERE p.iso2 = 'TJ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '850c5a57-eb41-557b-abe2-443af7ca3f87', 'country', p.id, 'es', 'Tayikistán'
FROM geography.countries p
WHERE p.iso2 = 'TJ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '66cc28e7-201e-5f9a-b21b-60f9101a877d', 'country', p.id, 'pt-BR', 'Tadjiquistão'
FROM geography.countries p
WHERE p.iso2 = 'TJ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'fe1c5194-ba22-5c65-892b-ef4f078e26b3', 'country', p.id, 'Tayikistán', NULL
FROM geography.countries p
WHERE p.iso2 = 'TJ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Tayikistán')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'd51f4646-5761-5cac-9320-e5bda5c3d1a1', 'country', p.id, 'Tadjiquistão', NULL
FROM geography.countries p
WHERE p.iso2 = 'TJ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Tadjiquistão')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'cefbb30a-c1e0-51e1-9713-3ce623cdb578', cont.id, 'Tokelau', 'TK', 'TKL', '690'
FROM geography.continents cont
WHERE cont.code = 'OC'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'TK');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '03c23aed-8466-53ef-9993-bc0ff5313382', 'country', p.id, 'en', 'Tokelau'
FROM geography.countries p
WHERE p.iso2 = 'TK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'c39f38e3-691f-5be2-8d3f-1c4dabf2ce96', 'country', p.id, 'es', 'Tokelau'
FROM geography.countries p
WHERE p.iso2 = 'TK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '77af3e93-d411-5264-bd8e-deb3da956fc2', 'country', p.id, 'pt-BR', 'Tokelau'
FROM geography.countries p
WHERE p.iso2 = 'TK'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'aeb558fd-4fd7-5221-a4e6-94017a11e79c', cont.id, 'Timor Leste', 'TL', 'TLS', '670'
FROM geography.continents cont
WHERE cont.code = 'OC'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'TL');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '8a03334e-a0f5-53cb-99a1-e2efc94e1bef', 'country', p.id, 'en', 'Timor-Leste'
FROM geography.countries p
WHERE p.iso2 = 'TL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '7bae6175-c16b-5556-a56b-b2d3e427fb55', 'country', p.id, 'es', 'Timor-Leste'
FROM geography.countries p
WHERE p.iso2 = 'TL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '15b95d5f-7461-5e83-91e6-c789861bc7f7', 'country', p.id, 'pt-BR', 'Timor-Leste'
FROM geography.countries p
WHERE p.iso2 = 'TL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '5a576137-8a6f-52e1-857d-3a517d2d19ee', 'country', p.id, 'Timor-Leste', NULL
FROM geography.countries p
WHERE p.iso2 = 'TL'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Timor-Leste')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '4eafd3b3-7156-5ada-a322-3d9e537ab44c', cont.id, 'Turkmenistan', 'TM', 'TKM', '993'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'TM');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '41640943-6c7a-5ff8-929f-11e76f4d3063', 'country', p.id, 'en', 'Turkmenistan'
FROM geography.countries p
WHERE p.iso2 = 'TM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '629a0a7f-a359-5169-9ad1-6c147ed67c6e', 'country', p.id, 'es', 'Turkmenistán'
FROM geography.countries p
WHERE p.iso2 = 'TM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'f59aa4fc-f19f-555d-bf00-a8a595050920', 'country', p.id, 'pt-BR', 'Turcomenistão'
FROM geography.countries p
WHERE p.iso2 = 'TM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'a0843080-a066-5502-b296-782d7509936b', 'country', p.id, 'Turkmenistán', NULL
FROM geography.countries p
WHERE p.iso2 = 'TM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Turkmenistán')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '3899f09d-f995-5013-9731-e3e375e9432e', 'country', p.id, 'Turcomenistão', NULL
FROM geography.countries p
WHERE p.iso2 = 'TM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Turcomenistão')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '87f2bc9f-e607-5e62-94b5-5d5173c9ab49', cont.id, 'Tunisia', 'TN', 'TUN', '216'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'TN');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '624e8ba2-f530-596a-888c-10533b1f32db', 'country', p.id, 'en', 'Tunisia'
FROM geography.countries p
WHERE p.iso2 = 'TN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '8c49b3ed-87b0-56ac-a89a-575cbd5aabb4', 'country', p.id, 'es', 'Túnez'
FROM geography.countries p
WHERE p.iso2 = 'TN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '2164d500-397d-5d15-8ce9-70b6d237119e', 'country', p.id, 'pt-BR', 'Tunísia'
FROM geography.countries p
WHERE p.iso2 = 'TN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '22fe911c-bd3b-5f8a-ae08-33764b82237a', 'country', p.id, 'Túnez', NULL
FROM geography.countries p
WHERE p.iso2 = 'TN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Túnez')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'b83a25e2-98d9-5bf3-a614-71981be9b693', 'country', p.id, 'Tunísia', NULL
FROM geography.countries p
WHERE p.iso2 = 'TN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Tunísia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '3672ad41-87ea-5a0b-9831-322bf2d79124', cont.id, 'Tonga', 'TO', 'TON', '676'
FROM geography.continents cont
WHERE cont.code = 'OC'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'TO');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '720decd1-af51-5ae2-a0ef-50e0423a20f1', 'country', p.id, 'en', 'Tonga'
FROM geography.countries p
WHERE p.iso2 = 'TO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'c7e4faec-d78c-5a2e-af24-6981518cf6e6', 'country', p.id, 'es', 'Tonga'
FROM geography.countries p
WHERE p.iso2 = 'TO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'dea7bd90-0d3e-563f-87fc-99554a5021b1', 'country', p.id, 'pt-BR', 'Tonga'
FROM geography.countries p
WHERE p.iso2 = 'TO'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '579a50ae-82ad-558c-9a17-46fd92ad0187', cont.id, 'Turkey', 'TR', 'TUR', '90'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'TR');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '9e0b6557-587a-517e-b15d-bcf6d6551770', 'country', p.id, 'en', 'Turkey'
FROM geography.countries p
WHERE p.iso2 = 'TR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'd805f388-05b6-5262-831b-d0bbd1dd4f83', 'country', p.id, 'es', 'Turquía'
FROM geography.countries p
WHERE p.iso2 = 'TR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '16904d74-76c1-5d9a-8eec-f8d280cc531a', 'country', p.id, 'pt-BR', 'Turquia'
FROM geography.countries p
WHERE p.iso2 = 'TR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '12a636a2-d7e3-5d62-a113-5e326758cf7b', 'country', p.id, 'Turquía', NULL
FROM geography.countries p
WHERE p.iso2 = 'TR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Turquía')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '849bcefd-55ba-5ba1-8d25-d5585f3a11f1', 'country', p.id, 'Turquia', NULL
FROM geography.countries p
WHERE p.iso2 = 'TR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Turquia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '7b71b05d-884a-5664-867f-91a87d468170', cont.id, 'Trinidad and Tobago', 'TT', 'TTO', '+1-868'
FROM geography.continents cont
WHERE cont.code = 'NA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'TT');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'ab76fc43-551f-5c32-8e8f-2694c3d2b8b4', 'country', p.id, 'en', 'Trinidad & Tobago'
FROM geography.countries p
WHERE p.iso2 = 'TT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '33c83ac4-74c3-549a-97b1-c0bf11634125', 'country', p.id, 'es', 'Trinidad y Tobago'
FROM geography.countries p
WHERE p.iso2 = 'TT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '7e6550d8-4184-56cd-bbd3-f16d1514df0b', 'country', p.id, 'pt-BR', 'Trinidad e Tobago'
FROM geography.countries p
WHERE p.iso2 = 'TT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '1a6544c1-4e1a-5c6a-b356-34ebb9a7773d', 'country', p.id, 'Trinidad & Tobago', NULL
FROM geography.countries p
WHERE p.iso2 = 'TT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Trinidad & Tobago')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'c3367116-0aed-588b-bc75-e2318bea1659', 'country', p.id, 'Trinidad y Tobago', NULL
FROM geography.countries p
WHERE p.iso2 = 'TT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Trinidad y Tobago')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'cae7b455-ce7b-5488-9b44-358addf8b8db', 'country', p.id, 'Trinidad e Tobago', NULL
FROM geography.countries p
WHERE p.iso2 = 'TT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Trinidad e Tobago')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'f619d223-f07e-5eae-9b98-0375e75e8853', cont.id, 'Tuvalu', 'TV', 'TUV', '688'
FROM geography.continents cont
WHERE cont.code = 'OC'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'TV');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'dcb01512-3fea-586f-a80a-796dfa3519b3', 'country', p.id, 'en', 'Tuvalu'
FROM geography.countries p
WHERE p.iso2 = 'TV'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '03519757-c17e-5cd4-939b-2fb267c6037c', 'country', p.id, 'es', 'Tuvalu'
FROM geography.countries p
WHERE p.iso2 = 'TV'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '909144a2-53c5-5e15-8573-036f178a9de0', 'country', p.id, 'pt-BR', 'Tuvalu'
FROM geography.countries p
WHERE p.iso2 = 'TV'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '2af4f890-a437-5f85-8582-40798bd3dde4', cont.id, 'Taiwan', 'TW', 'TWN', '886'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'TW');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'f12e798f-30b7-51f1-bf14-d61ff2c2b095', 'country', p.id, 'en', 'Taiwan'
FROM geography.countries p
WHERE p.iso2 = 'TW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'a5c44f39-cc31-5cc2-b4f7-641c20370894', 'country', p.id, 'es', 'Taiwán'
FROM geography.countries p
WHERE p.iso2 = 'TW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'b5c3f840-22fe-53b0-89d3-889f3d0f0d1b', 'country', p.id, 'pt-BR', 'Taiwan'
FROM geography.countries p
WHERE p.iso2 = 'TW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'fb96a129-00cf-5350-a5fc-295158956f6c', 'country', p.id, 'Taiwán', NULL
FROM geography.countries p
WHERE p.iso2 = 'TW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Taiwán')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '23c61672-f915-5b9d-9780-bc891ce25f9d', cont.id, 'Tanzania', 'TZ', 'TZA', '255'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'TZ');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'b7548af8-aa4c-53d6-9fe0-05e7f88784da', 'country', p.id, 'en', 'Tanzania'
FROM geography.countries p
WHERE p.iso2 = 'TZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '8dcbae34-ca5a-5ea3-a32c-0ae2a7b6be1e', 'country', p.id, 'es', 'Tanzania'
FROM geography.countries p
WHERE p.iso2 = 'TZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '6ff3c672-8f9c-5000-9354-bfbe299d4627', 'country', p.id, 'pt-BR', 'Tanzânia'
FROM geography.countries p
WHERE p.iso2 = 'TZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '1c0427d6-9677-5688-b83f-9509831d6c03', 'country', p.id, 'Tanzânia', NULL
FROM geography.countries p
WHERE p.iso2 = 'TZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Tanzânia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'cb692121-bcb9-536a-b861-c18bdea33d51', cont.id, 'Ukraine', 'UA', 'UKR', '380'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'UA');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '9078006d-97ed-5fef-a5fb-12914b239631', 'country', p.id, 'en', 'Ukraine'
FROM geography.countries p
WHERE p.iso2 = 'UA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '088d3e41-7c88-5f7d-a412-72d5a7136050', 'country', p.id, 'es', 'Ucrania'
FROM geography.countries p
WHERE p.iso2 = 'UA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '9fac9422-07c2-57ab-bb08-0ba1b592e7d7', 'country', p.id, 'pt-BR', 'Ucrânia'
FROM geography.countries p
WHERE p.iso2 = 'UA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '32b4c26f-406c-5b90-b50e-ae1f40dbeb3a', 'country', p.id, 'Ucrania', NULL
FROM geography.countries p
WHERE p.iso2 = 'UA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Ucrania')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '59931028-c5b7-5ad7-8b08-430dd9b1742d', 'country', p.id, 'Ucrânia', NULL
FROM geography.countries p
WHERE p.iso2 = 'UA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Ucrânia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '33c7b43c-a312-5001-ac2f-cc6e5b4696ff', cont.id, 'Uganda', 'UG', 'UGA', '256'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'UG');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '102ca4b7-d5d6-5359-b89f-d91f39b1f10f', 'country', p.id, 'en', 'Uganda'
FROM geography.countries p
WHERE p.iso2 = 'UG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'db1d9533-ad13-57ab-b3de-413516b7d9b3', 'country', p.id, 'es', 'Uganda'
FROM geography.countries p
WHERE p.iso2 = 'UG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'c4d548c6-60e1-5800-b3a5-a2fa6c4bf0a2', 'country', p.id, 'pt-BR', 'Uganda'
FROM geography.countries p
WHERE p.iso2 = 'UG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'f84c651e-d5ff-5630-879a-82e97bb20c94', cont.id, 'United States Minor Outlying Islands', 'UM', 'UMI', '1'
FROM geography.continents cont
WHERE cont.code = 'OC'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'UM');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'b04a6d2a-30bf-5a1f-ba65-9b537251e614', 'country', p.id, 'en', 'U.S. Outlying Islands'
FROM geography.countries p
WHERE p.iso2 = 'UM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '77262fef-d11d-5cad-8ef1-07ae42166d41', 'country', p.id, 'es', 'Islas menores alejadas de EE. UU.'
FROM geography.countries p
WHERE p.iso2 = 'UM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '6636698d-c561-580f-8701-3aca8c2d4674', 'country', p.id, 'pt-BR', 'Ilhas Menores Distantes dos EUA'
FROM geography.countries p
WHERE p.iso2 = 'UM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'fe2ddc47-a9ee-52af-a8ed-9c7c1a0742e7', 'country', p.id, 'U.S. Outlying Islands', NULL
FROM geography.countries p
WHERE p.iso2 = 'UM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('U.S. Outlying Islands')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'aeb7a3a5-1f51-55a7-9000-d9b33d49f2c1', 'country', p.id, 'Islas menores alejadas de EE. UU.', NULL
FROM geography.countries p
WHERE p.iso2 = 'UM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Islas menores alejadas de EE. UU.')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'c376208f-a7a2-5ad5-b790-4ca2c612d0b1', 'country', p.id, 'Ilhas Menores Distantes dos EUA', NULL
FROM geography.countries p
WHERE p.iso2 = 'UM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Ilhas Menores Distantes dos EUA')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'ceb98e7c-4924-53d9-bb96-fb63db8d1da2', cont.id, 'United States', 'US', 'USA', '1'
FROM geography.continents cont
WHERE cont.code = 'NA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'US');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'b72d6e86-af65-57da-a6cd-502284e2f3a6', 'country', p.id, 'en', 'United States'
FROM geography.countries p
WHERE p.iso2 = 'US'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'c7ecffb3-3634-56f8-b52e-dad8a3d1c04e', 'country', p.id, 'es', 'Estados Unidos'
FROM geography.countries p
WHERE p.iso2 = 'US'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '0ca06562-ff4e-5c2b-a9f8-0f27ce9b0918', 'country', p.id, 'pt-BR', 'Estados Unidos'
FROM geography.countries p
WHERE p.iso2 = 'US'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '3be14358-2de2-5bb2-8fb9-4af145f06c02', 'country', p.id, 'Estados Unidos', NULL
FROM geography.countries p
WHERE p.iso2 = 'US'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Estados Unidos')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '746ba983-5721-5dc9-9e30-3471c8e3df4c', cont.id, 'Uruguay', 'UY', 'URY', '598'
FROM geography.continents cont
WHERE cont.code = 'SA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'UY');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'aefa8875-38d6-5a1b-8b77-b02985055cae', 'country', p.id, 'en', 'Uruguay'
FROM geography.countries p
WHERE p.iso2 = 'UY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'eef352d6-aba2-5189-b910-77498f0778d1', 'country', p.id, 'es', 'Uruguay'
FROM geography.countries p
WHERE p.iso2 = 'UY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '52a6f01b-c52f-5acb-bf43-7532083ac63e', 'country', p.id, 'pt-BR', 'Uruguai'
FROM geography.countries p
WHERE p.iso2 = 'UY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'aa8ba452-240d-5f0c-b376-c410e049e30a', 'country', p.id, 'Uruguai', NULL
FROM geography.countries p
WHERE p.iso2 = 'UY'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Uruguai')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '4ea5c773-6bf0-5abe-9402-3556f89928bc', cont.id, 'Uzbekistan', 'UZ', 'UZB', '998'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'UZ');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '2b6f135a-5dc4-59eb-8dec-e4e9ec910481', 'country', p.id, 'en', 'Uzbekistan'
FROM geography.countries p
WHERE p.iso2 = 'UZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '8d0c9782-eb7b-59c1-bc89-4d4c18bf9254', 'country', p.id, 'es', 'Uzbekistán'
FROM geography.countries p
WHERE p.iso2 = 'UZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '0c447f26-6e6c-543d-9d06-e4d677938d9d', 'country', p.id, 'pt-BR', 'Uzbequistão'
FROM geography.countries p
WHERE p.iso2 = 'UZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '782ef621-5f7a-58a4-930a-8eca9b102017', 'country', p.id, 'Uzbekistán', NULL
FROM geography.countries p
WHERE p.iso2 = 'UZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Uzbekistán')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'b376591b-81f7-59a2-b889-febc6a68c0ba', 'country', p.id, 'Uzbequistão', NULL
FROM geography.countries p
WHERE p.iso2 = 'UZ'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Uzbequistão')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '0702298c-e0cf-59b8-a7be-11e765c47d8e', cont.id, 'Vatican', 'VA', 'VAT', '379'
FROM geography.continents cont
WHERE cont.code = 'EU'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'VA');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '1d78de5c-3460-5591-b1a3-01b31a5dcefe', 'country', p.id, 'en', 'Vatican City'
FROM geography.countries p
WHERE p.iso2 = 'VA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '7f43519f-7d28-537f-aad3-d659cc17ff93', 'country', p.id, 'es', 'Ciudad del Vaticano'
FROM geography.countries p
WHERE p.iso2 = 'VA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '6ee52850-fa51-5f91-a0a9-4082e8f3f0e7', 'country', p.id, 'pt-BR', 'Cidade do Vaticano'
FROM geography.countries p
WHERE p.iso2 = 'VA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '016ddf69-4a8d-5c3a-9a36-154d37581e64', 'country', p.id, 'Vatican City', NULL
FROM geography.countries p
WHERE p.iso2 = 'VA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Vatican City')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '10650087-9f83-5362-9fee-21af2a530e4f', 'country', p.id, 'Ciudad del Vaticano', NULL
FROM geography.countries p
WHERE p.iso2 = 'VA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Ciudad del Vaticano')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '96a8c1b3-dd89-57df-8f8b-206aedd69e33', 'country', p.id, 'Cidade do Vaticano', NULL
FROM geography.countries p
WHERE p.iso2 = 'VA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Cidade do Vaticano')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '0214dd2d-6b29-59b3-9c17-9b9ad5380c01', cont.id, 'Saint Vincent and the Grenadines', 'VC', 'VCT', '+1-784'
FROM geography.continents cont
WHERE cont.code = 'NA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'VC');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'af2a6f40-d848-56b8-9461-96d0da39b4a5', 'country', p.id, 'en', 'St. Vincent & Grenadines'
FROM geography.countries p
WHERE p.iso2 = 'VC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'b59d71a6-ec0b-5a7e-8c19-800e37a228f9', 'country', p.id, 'es', 'San Vicente y las Granadinas'
FROM geography.countries p
WHERE p.iso2 = 'VC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'b99cba64-b859-53aa-976c-fe0663e5aa50', 'country', p.id, 'pt-BR', 'São Vicente e Granadinas'
FROM geography.countries p
WHERE p.iso2 = 'VC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'c5fa8046-09a6-5bca-8631-130fb8ec6481', 'country', p.id, 'St. Vincent & Grenadines', NULL
FROM geography.countries p
WHERE p.iso2 = 'VC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('St. Vincent & Grenadines')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'b5f003ed-fa41-5d18-bbf8-36675c312496', 'country', p.id, 'San Vicente y las Granadinas', NULL
FROM geography.countries p
WHERE p.iso2 = 'VC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('San Vicente y las Granadinas')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'd1a7e91b-af2d-5121-8a79-d375c448b4bf', 'country', p.id, 'São Vicente e Granadinas', NULL
FROM geography.countries p
WHERE p.iso2 = 'VC'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('São Vicente e Granadinas')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '295c384b-344b-5f53-986a-527be8dd5b00', cont.id, 'Venezuela', 'VE', 'VEN', '58'
FROM geography.continents cont
WHERE cont.code = 'SA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'VE');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '7788e6ac-0835-5b1d-a383-3d36f6373d18', 'country', p.id, 'en', 'Venezuela'
FROM geography.countries p
WHERE p.iso2 = 'VE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '4e20ff6c-c197-52eb-b9b7-9eefdc51099b', 'country', p.id, 'es', 'Venezuela'
FROM geography.countries p
WHERE p.iso2 = 'VE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '25b65109-135c-560f-8d9a-2e5f379ce8e7', 'country', p.id, 'pt-BR', 'Venezuela'
FROM geography.countries p
WHERE p.iso2 = 'VE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'd7db7aea-79e0-5756-862c-9527a8b21c41', cont.id, 'British Virgin Islands', 'VG', 'VGB', '+1-284'
FROM geography.continents cont
WHERE cont.code = 'NA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'VG');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '4a8c988a-b37a-5dda-9a07-7503f4d65e9f', 'country', p.id, 'en', 'British Virgin Islands'
FROM geography.countries p
WHERE p.iso2 = 'VG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '07f71c30-9ecf-5542-b0c3-3f179d3ff11c', 'country', p.id, 'es', 'Islas Vírgenes Británicas'
FROM geography.countries p
WHERE p.iso2 = 'VG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '402d04e1-8e7b-5d51-aed4-038bc675a717', 'country', p.id, 'pt-BR', 'Ilhas Virgens Britânicas'
FROM geography.countries p
WHERE p.iso2 = 'VG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '9adeca5c-faba-5ef8-92cb-a2e697af187b', 'country', p.id, 'Islas Vírgenes Británicas', NULL
FROM geography.countries p
WHERE p.iso2 = 'VG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Islas Vírgenes Británicas')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '052c032d-7f95-5431-9784-0e1165659887', 'country', p.id, 'Ilhas Virgens Britânicas', NULL
FROM geography.countries p
WHERE p.iso2 = 'VG'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Ilhas Virgens Britânicas')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '47c9fa17-35c2-5eaa-ae39-5f7ab964cd27', cont.id, 'U.S. Virgin Islands', 'VI', 'VIR', '+1-340'
FROM geography.continents cont
WHERE cont.code = 'NA'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'VI');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '12c95f2f-fbd8-5718-8c35-230ece24a4b6', 'country', p.id, 'en', 'U.S. Virgin Islands'
FROM geography.countries p
WHERE p.iso2 = 'VI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'b8c0333e-2f91-5751-bf79-703f6a8f8594', 'country', p.id, 'es', 'Islas Vírgenes de EE. UU.'
FROM geography.countries p
WHERE p.iso2 = 'VI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '179ae002-a6b1-5c73-bb47-90a85c76e013', 'country', p.id, 'pt-BR', 'Ilhas Virgens Americanas'
FROM geography.countries p
WHERE p.iso2 = 'VI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'd8bfff13-7673-5315-8e13-be989cdf7506', 'country', p.id, 'Islas Vírgenes de EE. UU.', NULL
FROM geography.countries p
WHERE p.iso2 = 'VI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Islas Vírgenes de EE. UU.')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '9be32944-ff66-56f1-89d1-76eb8617b041', 'country', p.id, 'Ilhas Virgens Americanas', NULL
FROM geography.countries p
WHERE p.iso2 = 'VI'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Ilhas Virgens Americanas')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'e29e99d7-ed6c-5fe6-81d9-888ac20c704f', cont.id, 'Vietnam', 'VN', 'VNM', '84'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'VN');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '3c4a09a6-c965-511c-a530-5f956c3e21eb', 'country', p.id, 'en', 'Vietnam'
FROM geography.countries p
WHERE p.iso2 = 'VN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'bc851236-a00e-5dcd-9e44-4d8d931efdef', 'country', p.id, 'es', 'Vietnam'
FROM geography.countries p
WHERE p.iso2 = 'VN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '23a1c72c-e7bc-5126-aa79-f579b8665c1c', 'country', p.id, 'pt-BR', 'Vietnã'
FROM geography.countries p
WHERE p.iso2 = 'VN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '4f737d27-2dc2-53ca-83a9-f2eb388cb2c6', 'country', p.id, 'Vietnã', NULL
FROM geography.countries p
WHERE p.iso2 = 'VN'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Vietnã')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '2221243d-0467-56a8-8bd9-d039b13cbbcf', cont.id, 'Vanuatu', 'VU', 'VUT', '678'
FROM geography.continents cont
WHERE cont.code = 'OC'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'VU');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'd01e308b-2261-57f3-8c86-791cdd4909d2', 'country', p.id, 'en', 'Vanuatu'
FROM geography.countries p
WHERE p.iso2 = 'VU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'c1f4b478-670c-555a-abc6-6edf4d6da174', 'country', p.id, 'es', 'Vanuatu'
FROM geography.countries p
WHERE p.iso2 = 'VU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'c0c72b39-d61d-5401-bb3c-300192f2abc0', 'country', p.id, 'pt-BR', 'Vanuatu'
FROM geography.countries p
WHERE p.iso2 = 'VU'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'e69aa205-5aca-59d4-a415-1362533104aa', cont.id, 'Wallis and Futuna', 'WF', 'WLF', '681'
FROM geography.continents cont
WHERE cont.code = 'OC'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'WF');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'bdda78df-1327-55df-a5db-b18945802816', 'country', p.id, 'en', 'Wallis & Futuna'
FROM geography.countries p
WHERE p.iso2 = 'WF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '5a09538b-ae46-5eb5-8a51-50ded1e2e8ed', 'country', p.id, 'es', 'Wallis y Futuna'
FROM geography.countries p
WHERE p.iso2 = 'WF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '31c9bde5-e388-5c54-8f43-a158743f3a42', 'country', p.id, 'pt-BR', 'Wallis e Futuna'
FROM geography.countries p
WHERE p.iso2 = 'WF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '592e4f12-5509-5aac-a5a3-5ecb3988b26f', 'country', p.id, 'Wallis & Futuna', NULL
FROM geography.countries p
WHERE p.iso2 = 'WF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Wallis & Futuna')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'a041a079-8407-5a9d-81bb-ef03e104bbf0', 'country', p.id, 'Wallis y Futuna', NULL
FROM geography.countries p
WHERE p.iso2 = 'WF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Wallis y Futuna')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'a0c9f5e1-e878-5734-8eaf-096ce3f95165', 'country', p.id, 'Wallis e Futuna', NULL
FROM geography.countries p
WHERE p.iso2 = 'WF'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Wallis e Futuna')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '4208bb71-12fb-5846-a7fb-47e2a01f36c9', cont.id, 'Samoa', 'WS', 'WSM', '685'
FROM geography.continents cont
WHERE cont.code = 'OC'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'WS');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'b44b24e7-9ebd-5ef8-b6f6-d2077ee42687', 'country', p.id, 'en', 'Samoa'
FROM geography.countries p
WHERE p.iso2 = 'WS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '216d5046-2128-57b7-a7f1-ebbe3eedd2dc', 'country', p.id, 'es', 'Samoa'
FROM geography.countries p
WHERE p.iso2 = 'WS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '90bc4787-2a3b-5645-a0fe-7e66692ed207', 'country', p.id, 'pt-BR', 'Samoa'
FROM geography.countries p
WHERE p.iso2 = 'WS'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '35b0a9e7-c17c-5f8c-a0b1-178e79d79cde', cont.id, 'Yemen', 'YE', 'YEM', '967'
FROM geography.continents cont
WHERE cont.code = 'AS'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'YE');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '46859153-32b2-585b-bf89-d3ad487306be', 'country', p.id, 'en', 'Yemen'
FROM geography.countries p
WHERE p.iso2 = 'YE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '0aa44e32-0b7f-505c-a9a7-f262a38c5b8a', 'country', p.id, 'es', 'Yemen'
FROM geography.countries p
WHERE p.iso2 = 'YE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'dbc5521f-ee29-531e-ad80-f3b270dc5431', 'country', p.id, 'pt-BR', 'Iêmen'
FROM geography.countries p
WHERE p.iso2 = 'YE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '0c7a0605-d381-5778-853c-8ee74d83ed8d', 'country', p.id, 'Iêmen', NULL
FROM geography.countries p
WHERE p.iso2 = 'YE'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Iêmen')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '6df55ebc-62c1-543a-975e-53062cfed8b4', cont.id, 'Mayotte', 'YT', 'MYT', '262'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'YT');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'cb1e1aed-a34a-5e78-a553-eb82aece2cb6', 'country', p.id, 'en', 'Mayotte'
FROM geography.countries p
WHERE p.iso2 = 'YT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '8d1ffb80-d60b-5848-b513-89682a8803c8', 'country', p.id, 'es', 'Mayotte'
FROM geography.countries p
WHERE p.iso2 = 'YT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '47d47a22-d08e-59a2-b14b-c6a78123672f', 'country', p.id, 'pt-BR', 'Mayotte'
FROM geography.countries p
WHERE p.iso2 = 'YT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT 'd4df464c-31d1-59ac-974e-a5cee309d49c', cont.id, 'South Africa', 'ZA', 'ZAF', '27'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'ZA');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '65669cd0-b58f-5e36-9cff-8b25f5f8045f', 'country', p.id, 'en', 'South Africa'
FROM geography.countries p
WHERE p.iso2 = 'ZA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'ef1eb6d0-d9f5-50be-ad36-f02f0677dbb0', 'country', p.id, 'es', 'Sudáfrica'
FROM geography.countries p
WHERE p.iso2 = 'ZA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '177559f6-f546-5198-96a5-6bc92bc8a65d', 'country', p.id, 'pt-BR', 'África do Sul'
FROM geography.countries p
WHERE p.iso2 = 'ZA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'ccf0a372-b488-592a-9e0d-89eaa2609ce9', 'country', p.id, 'Sudáfrica', NULL
FROM geography.countries p
WHERE p.iso2 = 'ZA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Sudáfrica')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '2dfbc141-59df-5fea-a533-bb4824846dcb', 'country', p.id, 'África do Sul', NULL
FROM geography.countries p
WHERE p.iso2 = 'ZA'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('África do Sul')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '8cc44509-3ade-5bef-97ce-541412cd3462', cont.id, 'Zambia', 'ZM', 'ZMB', '260'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'ZM');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'bfa828a1-85b7-5742-b717-19ee34214c24', 'country', p.id, 'en', 'Zambia'
FROM geography.countries p
WHERE p.iso2 = 'ZM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'e3c4a4d1-5103-5078-9e88-8658a0d8c7a9', 'country', p.id, 'es', 'Zambia'
FROM geography.countries p
WHERE p.iso2 = 'ZM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '4ac2b2c4-29f5-5c9d-ba1f-6e2a37856f22', 'country', p.id, 'pt-BR', 'Zâmbia'
FROM geography.countries p
WHERE p.iso2 = 'ZM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '9d95357e-6705-59de-bc2a-97e2250c5355', 'country', p.id, 'Zâmbia', NULL
FROM geography.countries p
WHERE p.iso2 = 'ZM'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Zâmbia')
  );
INSERT INTO geography.countries (id, continent_id, name, iso2, iso3, phone_code)
SELECT '83acae0e-0044-5f73-a2f0-5bd5de7045a2', cont.id, 'Zimbabwe', 'ZW', 'ZWE', '263'
FROM geography.continents cont
WHERE cont.code = 'AF'
  AND NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'ZW');
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '319d8bad-e901-543a-b695-d761562e6ebe', 'country', p.id, 'en', 'Zimbabwe'
FROM geography.countries p
WHERE p.iso2 = 'ZW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'en'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT 'efa567f0-6e25-513a-9bd4-63bcdcd259eb', 'country', p.id, 'es', 'Zimbabue'
FROM geography.countries p
WHERE p.iso2 = 'ZW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'es'
  );
INSERT INTO geography.geographic_translations (id, entity_type, entity_id, locale, translated_name)
SELECT '7890945a-d835-594a-a27d-e1c02dc9e0ca', 'country', p.id, 'pt-BR', 'Zimbábue'
FROM geography.countries p
WHERE p.iso2 = 'ZW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_translations t
    WHERE t.entity_type = 'country' AND t.entity_id = p.id AND t.locale = 'pt-BR'
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT '499653e5-b52a-52d9-8e36-fa57714de2f7', 'country', p.id, 'Zimbabue', NULL
FROM geography.countries p
WHERE p.iso2 = 'ZW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Zimbabue')
  );
INSERT INTO geography.geographic_aliases (id, entity_type, entity_id, alias, locale)
SELECT 'ede695b3-2be2-5d07-8763-81c99bb6a13c', 'country', p.id, 'Zimbábue', NULL
FROM geography.countries p
WHERE p.iso2 = 'ZW'
  AND NOT EXISTS (
    SELECT 1 FROM geography.geographic_aliases a
    WHERE a.entity_type = 'country' AND a.entity_id = p.id AND lower(a.alias) = lower('Zimbábue')
  );
COMMIT;
