-- Seed: 30 lugares relevantes do myiatrip-backend (roteiros enriquecidos)
BEGIN;

INSERT INTO catalog.place_categories (id, slug)
VALUES ('11111111-1111-1111-1111-111111111111', 'ponto-turistico')
ON CONFLICT (slug) DO NOTHING;


INSERT INTO catalog.place_category_translations (category_id, locale, name)
SELECT id, 'pt-BR', 'Ponto turístico' FROM catalog.place_categories WHERE slug = 'ponto-turistico'
ON CONFLICT DO NOTHING;


INSERT INTO catalog.place_category_translations (category_id, locale, name)
SELECT id, 'en', 'Tourist attraction' FROM catalog.place_categories WHERE slug = 'ponto-turistico'
ON CONFLICT DO NOTHING;


INSERT INTO geography.countries (id, name, iso2, iso3)
SELECT 'd87bbc3c-f725-5171-a64a-3eefc69e48a8', 'France', 'FR', 'FRA'
WHERE NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'FR');


INSERT INTO geography.countries (id, name, iso2, iso3)
SELECT '1cdef1a9-8371-5d38-a9e9-03f0f4e684fa', 'Italy', 'IT', 'ITA'
WHERE NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'IT');


INSERT INTO geography.countries (id, name, iso2, iso3)
SELECT 'c2f20cb8-3efa-588c-b5ff-52880366c240', 'Spain', 'ES', 'ESP'
WHERE NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'ES');


INSERT INTO geography.countries (id, name, iso2, iso3)
SELECT 'd47dce81-81fb-5497-bff8-04af8d5bb69e', 'United States', 'US', 'USA'
WHERE NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'US');


INSERT INTO geography.countries (id, name, iso2, iso3)
SELECT 'c1867144-fd9b-542e-a8f2-d246a1326271', 'Brazil', 'BR', 'BRA'
WHERE NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'BR');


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
SELECT 'a386151a-af53-514c-a296-d3e72284412d', c.id, 'Barcelona', 41.4036299, 2.1743558
FROM geography.countries c
WHERE c.iso2 = 'ES'
  AND NOT EXISTS (
    SELECT 1 FROM geography.cities ci
    WHERE ci.country_id = c.id AND lower(ci.name) = lower('Barcelona')
  );


INSERT INTO geography.cities (id, country_id, name, latitude, longitude)
SELECT '1ca337e4-2895-5e5c-b367-684b39b27047', c.id, 'New York', 40.785091, -73.968285
FROM geography.countries c
WHERE c.iso2 = 'US'
  AND NOT EXISTS (
    SELECT 1 FROM geography.cities ci
    WHERE ci.country_id = c.id AND lower(ci.name) = lower('New York')
  );


INSERT INTO geography.cities (id, country_id, name, latitude, longitude)
SELECT '9be33733-c2be-5bfe-9f1f-a0676e98be61', c.id, 'São Paulo', -23.5859595, -46.6584346
FROM geography.countries c
WHERE c.iso2 = 'BR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.cities ci
    WHERE ci.country_id = c.id AND lower(ci.name) = lower('São Paulo')
  );


INSERT INTO geography.cities (id, country_id, name, latitude, longitude)
SELECT '6abbe7a1-dfeb-5567-bba7-4474fe70129f', c.id, 'Madrid', 40.41526, -3.684713
FROM geography.countries c
WHERE c.iso2 = 'ES'
  AND NOT EXISTS (
    SELECT 1 FROM geography.cities ci
    WHERE ci.country_id = c.id AND lower(ci.name) = lower('Madrid')
  );


INSERT INTO geography.cities (id, country_id, name, latitude, longitude)
SELECT '97bc6735-42c1-59c0-a87a-78fe797dfd30', c.id, 'London', 51.503324, -0.1195
FROM geography.countries c
WHERE c.iso2 = 'GB'
  AND NOT EXISTS (
    SELECT 1 FROM geography.cities ci
    WHERE ci.country_id = c.id AND lower(ci.name) = lower('London')
  );


INSERT INTO geography.cities (id, country_id, name, latitude, longitude)
SELECT '546ea0b8-dd13-5e35-aea4-9f883f0d2d32', c.id, 'Milan', 45.4642, 9.1916
FROM geography.countries c
WHERE c.iso2 = 'IT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.cities ci
    WHERE ci.country_id = c.id AND lower(ci.name) = lower('Milan')
  );


INSERT INTO geography.cities (id, country_id, name, latitude, longitude)
SELECT '3e138eed-2cc8-56ec-b408-8c149b691fee', c.id, 'Pisa', 43.7229, 10.3966
FROM geography.countries c
WHERE c.iso2 = 'IT'
  AND NOT EXISTS (
    SELECT 1 FROM geography.cities ci
    WHERE ci.country_id = c.id AND lower(ci.name) = lower('Pisa')
  );


INSERT INTO geography.cities (id, country_id, name, latitude, longitude)
SELECT 'd02cae8f-3ffb-5b5e-a693-7b48c78ac230', c.id, 'Versailles', 48.804865, 2.120355
FROM geography.countries c
WHERE c.iso2 = 'FR'
  AND NOT EXISTS (
    SELECT 1 FROM geography.cities ci
    WHERE ci.country_id = c.id AND lower(ci.name) = lower('Versailles')
  );


INSERT INTO catalog.places (id, city_id, slug, name, description, latitude, longitude, website_url, phone, status)
SELECT 'fbfa1d82-724f-590b-9743-46937cabfd0b',
       (SELECT ci.id FROM geography.cities ci
          JOIN geography.countries co ON co.id = ci.country_id
         WHERE co.iso2 = 'FR' AND lower(ci.name) = lower('Paris')
         LIMIT 1),
       'torre-eiffel', 'Torre Eiffel', 'Famosa torre de ferro forjado de Gustave Eiffel de 1889, com escadas e elevadores para os observatórios.',
       48.8583701, 2.2944813, 'https://www.toureiffel.paris/fr', NULL, 'active'
WHERE NOT EXISTS (SELECT 1 FROM catalog.places WHERE slug = 'torre-eiffel')
  AND NOT EXISTS (
    SELECT 1 FROM catalog.place_external_references
    WHERE provider = 'google-places' AND external_id = 'ChIJLU7jZClu5kcR4PcOOO6p3I0'
  );


INSERT INTO catalog.place_external_references (place_id, provider, external_id, provider_metadata)
SELECT (SELECT id FROM catalog.places WHERE slug = 'torre-eiffel' LIMIT 1), 'google-places', 'ChIJLU7jZClu5kcR4PcOOO6p3I0',
       jsonb_strip_nulls(jsonb_build_object(
         'usos_roteiros', 15,
         'fonte', 'myiatrip.travel_roteiros_activities',
         'photo_reference', 'AWCwydjv7z0ckItwm853Rl5wC0TlbmHOaHesQ5uy0-Thzvme_xUTOE0BFmebcbtT0tpucBMpu_E_2d0bZTAC-BULKU-KySbacPnLY65Pb7NLYDa22AMbFANDpngVqsTJrYW10IBvu28RfCYpz7SMwLeEbpglp9--qSvg9vJTAWOR2Xw6cFrI9XoXgSuBCtj9L5sDlyxXFL9R1h9prtFXdl1KRZFC0MxIBLQ40Ase0gm8_bTmMvKWEnQ8nhSL3cVjXTs21HqovzSiY8t6NK_jSTFhx95X8oAswV8wZbOFbfUDePafyKDlxzNrzZNmoNhjIVCa4gmhMFF7-B9vCUekLJL7_wmDsoLsAUIicBY2jNJmx-7MLtoyOz1sHmi77b7xqUsQZjYf0LuPngmpkKoH-22w8s9w4ms0Wqc8h9y2Pd-IfSKVnLgp'
       ))
WHERE (SELECT id FROM catalog.places WHERE slug = 'torre-eiffel' LIMIT 1) IS NOT NULL
  AND NOT EXISTS (
    SELECT 1 FROM catalog.place_external_references
    WHERE provider = 'google-places' AND external_id = 'ChIJLU7jZClu5kcR4PcOOO6p3I0'
  );


INSERT INTO catalog.place_category_relations (place_id, category_id)
SELECT (SELECT id FROM catalog.places WHERE slug = 'torre-eiffel' LIMIT 1), (SELECT id FROM catalog.place_categories WHERE slug = 'ponto-turistico' LIMIT 1)
WHERE (SELECT id FROM catalog.places WHERE slug = 'torre-eiffel' LIMIT 1) IS NOT NULL AND (SELECT id FROM catalog.place_categories WHERE slug = 'ponto-turistico' LIMIT 1) IS NOT NULL
ON CONFLICT DO NOTHING;


INSERT INTO catalog.place_translations (place_id, locale, name, description)
SELECT (SELECT id FROM catalog.places WHERE slug = 'torre-eiffel' LIMIT 1), 'pt-BR', 'Torre Eiffel', 'Famosa torre de ferro forjado de Gustave Eiffel de 1889, com escadas e elevadores para os observatórios.'
WHERE (SELECT id FROM catalog.places WHERE slug = 'torre-eiffel' LIMIT 1) IS NOT NULL
ON CONFLICT DO NOTHING;


INSERT INTO catalog.place_addresses (place_id, line1, city_id)
SELECT (SELECT id FROM catalog.places WHERE slug = 'torre-eiffel' LIMIT 1), 'Champ de Mars, 5 Avenue Anatole France, 75007 Paris, France', p.city_id
FROM catalog.places p
WHERE p.id = (SELECT id FROM catalog.places WHERE slug = 'torre-eiffel' LIMIT 1)
  AND NOT EXISTS (SELECT 1 FROM catalog.place_addresses a WHERE a.place_id = p.id);


INSERT INTO catalog.place_ratings_summary (place_id, average_rating, total_reviews)
SELECT (SELECT id FROM catalog.places WHERE slug = 'torre-eiffel' LIMIT 1), 4.7, 492558
WHERE (SELECT id FROM catalog.places WHERE slug = 'torre-eiffel' LIMIT 1) IS NOT NULL
ON CONFLICT (place_id) DO UPDATE
SET average_rating = EXCLUDED.average_rating,
    total_reviews = EXCLUDED.total_reviews,
    updated_at = now();


INSERT INTO catalog.places (id, city_id, slug, name, description, latitude, longitude, website_url, phone, status)
SELECT '76bccbff-b1ab-57e1-9083-e310cec5b86a',
       (SELECT ci.id FROM geography.cities ci
          JOIN geography.countries co ON co.id = ci.country_id
         WHERE co.iso2 = 'IT' AND lower(ci.name) = lower('Rome')
         LIMIT 1),
       'fontana-di-trevi', 'Fontana di Trevi', 'Fonte rococó alimentada por aquedutos, projetada por Nicola Salvi e concluída em 1762 com esculturas.',
       41.902782, 12.496366, 'https://fontanaditrevi.roma.it/', '06 0608', 'active'
WHERE NOT EXISTS (SELECT 1 FROM catalog.places WHERE slug = 'fontana-di-trevi')
  AND NOT EXISTS (
    SELECT 1 FROM catalog.place_external_references
    WHERE provider = 'google-places' AND external_id = 'ChIJ1UCDJ1NgLxMRtrsCzOHxdvY'
  );


INSERT INTO catalog.place_external_references (place_id, provider, external_id, provider_metadata)
SELECT (SELECT id FROM catalog.places WHERE slug = 'fontana-di-trevi' LIMIT 1), 'google-places', 'ChIJ1UCDJ1NgLxMRtrsCzOHxdvY',
       jsonb_strip_nulls(jsonb_build_object(
         'usos_roteiros', 2,
         'fonte', 'myiatrip.travel_roteiros_activities',
         'photo_reference', 'AU_ZVEE-JkcmBKIODtDyu-j3KqctMSum3itiQzoHJcJ8K7Z2-5tLz4pynbbQdOzQ0m9iQ9mirVyngaF7I30jeaYvY2myEVAkaS8Enx_TUe00k6s5T1s1z5y9SqCaiNr8vQrXDAC6-UGdBBC8dsjyAmlnYsmtUa3s1qIWjjzmjg9QQBdDWXeJWkIO14Am6JbhNhOOHu4ebFepnirCwZqin18wWckg8HVhoMCSVX_JMd0tFOliF_6RgNNMIhbrBnN-8KY-XeQc0QX6uJZDVdP4qfqUv6spWXgX1-p-ZreolzVDztnRt-TgP3deq_zGhNOOAojqPlIvBZYll886zVMN-nvwxcABY2hb5VYDaKE4iwfKnaJiqnAxta3MszpZHGU7yMBwmkuY3VoZdADf4_yFG72sXQh4x9zXE-IT_dO9cS2IAqb6exyoSUB9FWpirexnzQ'
       ))
WHERE (SELECT id FROM catalog.places WHERE slug = 'fontana-di-trevi' LIMIT 1) IS NOT NULL
  AND NOT EXISTS (
    SELECT 1 FROM catalog.place_external_references
    WHERE provider = 'google-places' AND external_id = 'ChIJ1UCDJ1NgLxMRtrsCzOHxdvY'
  );


INSERT INTO catalog.place_category_relations (place_id, category_id)
SELECT (SELECT id FROM catalog.places WHERE slug = 'fontana-di-trevi' LIMIT 1), (SELECT id FROM catalog.place_categories WHERE slug = 'ponto-turistico' LIMIT 1)
WHERE (SELECT id FROM catalog.places WHERE slug = 'fontana-di-trevi' LIMIT 1) IS NOT NULL AND (SELECT id FROM catalog.place_categories WHERE slug = 'ponto-turistico' LIMIT 1) IS NOT NULL
ON CONFLICT DO NOTHING;


INSERT INTO catalog.place_translations (place_id, locale, name, description)
SELECT (SELECT id FROM catalog.places WHERE slug = 'fontana-di-trevi' LIMIT 1), 'pt-BR', 'Fontana di Trevi', 'Fonte rococó alimentada por aquedutos, projetada por Nicola Salvi e concluída em 1762 com esculturas.'
WHERE (SELECT id FROM catalog.places WHERE slug = 'fontana-di-trevi' LIMIT 1) IS NOT NULL
ON CONFLICT DO NOTHING;


INSERT INTO catalog.place_addresses (place_id, line1, city_id)
SELECT (SELECT id FROM catalog.places WHERE slug = 'fontana-di-trevi' LIMIT 1), 'Piazza di Trevi, 00187 Roma RM, Itália', p.city_id
FROM catalog.places p
WHERE p.id = (SELECT id FROM catalog.places WHERE slug = 'fontana-di-trevi' LIMIT 1)
  AND NOT EXISTS (SELECT 1 FROM catalog.place_addresses a WHERE a.place_id = p.id);


INSERT INTO catalog.place_ratings_summary (place_id, average_rating, total_reviews)
SELECT (SELECT id FROM catalog.places WHERE slug = 'fontana-di-trevi' LIMIT 1), 4.7, 497922
WHERE (SELECT id FROM catalog.places WHERE slug = 'fontana-di-trevi' LIMIT 1) IS NOT NULL
ON CONFLICT (place_id) DO UPDATE
SET average_rating = EXCLUDED.average_rating,
    total_reviews = EXCLUDED.total_reviews,
    updated_at = now();


INSERT INTO catalog.places (id, city_id, slug, name, description, latitude, longitude, website_url, phone, status)
SELECT '9a80e5a3-1d5d-510d-bf90-e806e8a30067',
       (SELECT ci.id FROM geography.cities ci
          JOIN geography.countries co ON co.id = ci.country_id
         WHERE co.iso2 = 'IT' AND lower(ci.name) = lower('Rome')
         LIMIT 1),
       'coliseu', 'Coliseu', 'Anfiteatro romano monumental de três níveis que já foi palco de lutas de gladiadores, com opção de visita guiada.',
       41.8902102, 12.4922316, 'https://colosseo.it/', '06 2111 5843', 'active'
WHERE NOT EXISTS (SELECT 1 FROM catalog.places WHERE slug = 'coliseu')
  AND NOT EXISTS (
    SELECT 1 FROM catalog.place_external_references
    WHERE provider = 'google-places' AND external_id = 'ChIJrRMgU7ZhLxMRxAOFkC7I8Sg'
  );


INSERT INTO catalog.place_external_references (place_id, provider, external_id, provider_metadata)
SELECT (SELECT id FROM catalog.places WHERE slug = 'coliseu' LIMIT 1), 'google-places', 'ChIJrRMgU7ZhLxMRxAOFkC7I8Sg',
       jsonb_strip_nulls(jsonb_build_object(
         'usos_roteiros', 5,
         'fonte', 'myiatrip.travel_roteiros_activities',
         'photo_reference', 'AcnlKN1LFgCrRpnQkH_xI0meXJqK-vkhb2bR0doavAhCMmK09_5aqEj3qIyjdZQMk5NBYQ1sNgBGlKA2-9Potv2Zwt-hf25DxT_iJpQzIDu8RfAr_W-ObHBoe_aS8MkeywlJ4hJ2u8DrtNOL59fSA3ctc3GSwUwko-QpMvKmxIKjoVu1Qh_ybwKBM345XMBdgiqcQVFqxe_sdIpynHOxU5DQ0T90XgwhsyE9ZnClLNPoFdxJ00yg3_hirROv0OjY8pg9xAwVarGmRRliE6L7GxrTfGckFY2bBHMVXgvD3wrFvqw56gK3-jFI2uNz8bXBid-eUj69X_17DMOirIttG589qw_xiHO0ARDVdnRnToySM0ezyJyo3kWsbHIO9j963GMeBNjNMUJuzV28S6A2TBVKyBSobJrrCrSA642hPf9b_uzeAw'
       ))
WHERE (SELECT id FROM catalog.places WHERE slug = 'coliseu' LIMIT 1) IS NOT NULL
  AND NOT EXISTS (
    SELECT 1 FROM catalog.place_external_references
    WHERE provider = 'google-places' AND external_id = 'ChIJrRMgU7ZhLxMRxAOFkC7I8Sg'
  );


INSERT INTO catalog.place_category_relations (place_id, category_id)
SELECT (SELECT id FROM catalog.places WHERE slug = 'coliseu' LIMIT 1), (SELECT id FROM catalog.place_categories WHERE slug = 'ponto-turistico' LIMIT 1)
WHERE (SELECT id FROM catalog.places WHERE slug = 'coliseu' LIMIT 1) IS NOT NULL AND (SELECT id FROM catalog.place_categories WHERE slug = 'ponto-turistico' LIMIT 1) IS NOT NULL
ON CONFLICT DO NOTHING;


INSERT INTO catalog.place_translations (place_id, locale, name, description)
SELECT (SELECT id FROM catalog.places WHERE slug = 'coliseu' LIMIT 1), 'pt-BR', 'Coliseu', 'Anfiteatro romano monumental de três níveis que já foi palco de lutas de gladiadores, com opção de visita guiada.'
WHERE (SELECT id FROM catalog.places WHERE slug = 'coliseu' LIMIT 1) IS NOT NULL
ON CONFLICT DO NOTHING;


INSERT INTO catalog.place_addresses (place_id, line1, city_id)
SELECT (SELECT id FROM catalog.places WHERE slug = 'coliseu' LIMIT 1), 'Piazza del Colosseo, 1, 00184 Roma RM, Itália', p.city_id
FROM catalog.places p
WHERE p.id = (SELECT id FROM catalog.places WHERE slug = 'coliseu' LIMIT 1)
  AND NOT EXISTS (SELECT 1 FROM catalog.place_addresses a WHERE a.place_id = p.id);


INSERT INTO catalog.place_ratings_summary (place_id, average_rating, total_reviews)
SELECT (SELECT id FROM catalog.places WHERE slug = 'coliseu' LIMIT 1), 4.8, 485127
WHERE (SELECT id FROM catalog.places WHERE slug = 'coliseu' LIMIT 1) IS NOT NULL
ON CONFLICT (place_id) DO UPDATE
SET average_rating = EXCLUDED.average_rating,
    total_reviews = EXCLUDED.total_reviews,
    updated_at = now();


INSERT INTO catalog.places (id, city_id, slug, name, description, latitude, longitude, website_url, phone, status)
SELECT '550e34c6-2dd7-5f1e-ac49-fda8372e8cf0',
       (SELECT ci.id FROM geography.cities ci
          JOIN geography.countries co ON co.id = ci.country_id
         WHERE co.iso2 = 'FR' AND lower(ci.name) = lower('Paris')
         LIMIT 1),
       'museu-do-louvre', 'Museu do Louvre', 'Antigo palácio histórico que abriga uma enorme coleção de artes, de esculturas romanas à "Mona Lisa" de da Vinci.',
       48.8606111, 2.337644, 'https://www.louvre.fr/', '01 40 20 53 17', 'active'
WHERE NOT EXISTS (SELECT 1 FROM catalog.places WHERE slug = 'museu-do-louvre')
  AND NOT EXISTS (
    SELECT 1 FROM catalog.place_external_references
    WHERE provider = 'google-places' AND external_id = 'ChIJD3uTd9hx5kcR1IQvGfr8dbk'
  );


INSERT INTO catalog.place_external_references (place_id, provider, external_id, provider_metadata)
SELECT (SELECT id FROM catalog.places WHERE slug = 'museu-do-louvre' LIMIT 1), 'google-places', 'ChIJD3uTd9hx5kcR1IQvGfr8dbk',
       jsonb_strip_nulls(jsonb_build_object(
         'usos_roteiros', 14,
         'fonte', 'myiatrip.travel_roteiros_activities',
         'photo_reference', 'AWCwydiaaipuk8Mpkcat2iRQKB3pthp8RPCJRN1tOSke7G3tqry21a_FBQMDaXgSBvDj1QgpxE5TZj-7akiRnMK2OODSAtX59Em-_dDh8X5h_-hR-t6DmlAe30XwGWXwBTnYyNf0KWf-NqOPDD96XM4DOAQXCIYtJDkfX9J1bCU8rk5gYUEPq9lllgKKKZSIIFtHbIBKUxT5dsgTHa9S6gHjTm08BH6mlFfV7V3mub67MZ5Dg42jzTsnFw3fMH0LVPf-XWlZC4zNTsVE-a7gz57qtBUblI779TZYrLEB5ZcSJJKS0PCy03VkIHlVlxoWbJbx6anPhvnleAv9YfR7g1__IBeUmS6Obic6fy5pK7aqfe3Nxoa8Q5OKDcx9iKMgPrBnrYNxFJDSER5gYSt8ELwxW7reg-aVBIYhqNEPOde4r9cKH2k8'
       ))
WHERE (SELECT id FROM catalog.places WHERE slug = 'museu-do-louvre' LIMIT 1) IS NOT NULL
  AND NOT EXISTS (
    SELECT 1 FROM catalog.place_external_references
    WHERE provider = 'google-places' AND external_id = 'ChIJD3uTd9hx5kcR1IQvGfr8dbk'
  );


INSERT INTO catalog.place_category_relations (place_id, category_id)
SELECT (SELECT id FROM catalog.places WHERE slug = 'museu-do-louvre' LIMIT 1), (SELECT id FROM catalog.place_categories WHERE slug = 'ponto-turistico' LIMIT 1)
WHERE (SELECT id FROM catalog.places WHERE slug = 'museu-do-louvre' LIMIT 1) IS NOT NULL AND (SELECT id FROM catalog.place_categories WHERE slug = 'ponto-turistico' LIMIT 1) IS NOT NULL
ON CONFLICT DO NOTHING;


INSERT INTO catalog.place_translations (place_id, locale, name, description)
SELECT (SELECT id FROM catalog.places WHERE slug = 'museu-do-louvre' LIMIT 1), 'pt-BR', 'Museu do Louvre', 'Antigo palácio histórico que abriga uma enorme coleção de artes, de esculturas romanas à "Mona Lisa" de da Vinci.'
WHERE (SELECT id FROM catalog.places WHERE slug = 'museu-do-louvre' LIMIT 1) IS NOT NULL
ON CONFLICT DO NOTHING;


INSERT INTO catalog.place_addresses (place_id, line1, city_id)
SELECT (SELECT id FROM catalog.places WHERE slug = 'museu-do-louvre' LIMIT 1), 'Rue de Rivoli, 75001 Paris, France', p.city_id
FROM catalog.places p
WHERE p.id = (SELECT id FROM catalog.places WHERE slug = 'museu-do-louvre' LIMIT 1)
  AND NOT EXISTS (SELECT 1 FROM catalog.place_addresses a WHERE a.place_id = p.id);


INSERT INTO catalog.place_ratings_summary (place_id, average_rating, total_reviews)
SELECT (SELECT id FROM catalog.places WHERE slug = 'museu-do-louvre' LIMIT 1), 4.7, 372513
WHERE (SELECT id FROM catalog.places WHERE slug = 'museu-do-louvre' LIMIT 1) IS NOT NULL
ON CONFLICT (place_id) DO UPDATE
SET average_rating = EXCLUDED.average_rating,
    total_reviews = EXCLUDED.total_reviews,
    updated_at = now();


INSERT INTO catalog.places (id, city_id, slug, name, description, latitude, longitude, website_url, phone, status)
SELECT '155ad7c9-39d4-5196-9505-0c38aa21541d',
       (SELECT ci.id FROM geography.cities ci
          JOIN geography.countries co ON co.id = ci.country_id
         WHERE co.iso2 = 'FR' AND lower(ci.name) = lower('Paris')
         LIMIT 1),
       'disneyland-paris', 'Disneyland Paris', 'Complexo de parques temáticos com atrações para famílias, shows, personagens caracterizados e hotéis.',
       48.8671, 2.7835, 'https://www.disneylandparis.com/', '09 69 32 60 66', 'active'
WHERE NOT EXISTS (SELECT 1 FROM catalog.places WHERE slug = 'disneyland-paris')
  AND NOT EXISTS (
    SELECT 1 FROM catalog.place_external_references
    WHERE provider = 'google-places' AND external_id = 'ChIJveJ6yhkd5kcRYOYQY8v4-lc'
  );


INSERT INTO catalog.place_external_references (place_id, provider, external_id, provider_metadata)
SELECT (SELECT id FROM catalog.places WHERE slug = 'disneyland-paris' LIMIT 1), 'google-places', 'ChIJveJ6yhkd5kcRYOYQY8v4-lc',
       jsonb_strip_nulls(jsonb_build_object(
         'usos_roteiros', 5,
         'fonte', 'myiatrip.travel_roteiros_activities',
         'photo_reference', 'AWCwydj7Fbs87JasECGncWrZ7MVnG46IoQ8_Ct0Z-JYWaRgvwCcypSBRrqXD_Fn8AzrrIdi9ovq6fUdIOl4koccxGpAmKjodz9_aWD0dnoKe8HffuFJWTvFNJv0NPjpTLlqL0BGaJV70iukVy6U7FsTc9nidtjvPjjHUNZ9x317BRQz4SjGcgSA2pFLKjCwCWGB3tTDxaM_AHAAECt7piiUTMytvdkIKJujG8gA7DM9Zyq8mpA0vMwpEO-R222LX5K9eezRRuySAAtdVJM9vpuQiE6hiGG8eK9_fDxnSIWtJZ6GU0u9VJCpmYsXWkivYCK1eiagVKGzk8gx1c9eEqb6jD8aVmb8sRXcOMjuDtcL-cptkLJQYIhU--Mw1CJ3Q79Vb79JGvwUBi_CsihjQTCjn7iBD1J8Im9TjrwjaC_gx3NRPS98'
       ))
WHERE (SELECT id FROM catalog.places WHERE slug = 'disneyland-paris' LIMIT 1) IS NOT NULL
  AND NOT EXISTS (
    SELECT 1 FROM catalog.place_external_references
    WHERE provider = 'google-places' AND external_id = 'ChIJveJ6yhkd5kcRYOYQY8v4-lc'
  );


INSERT INTO catalog.place_category_relations (place_id, category_id)
SELECT (SELECT id FROM catalog.places WHERE slug = 'disneyland-paris' LIMIT 1), (SELECT id FROM catalog.place_categories WHERE slug = 'ponto-turistico' LIMIT 1)
WHERE (SELECT id FROM catalog.places WHERE slug = 'disneyland-paris' LIMIT 1) IS NOT NULL AND (SELECT id FROM catalog.place_categories WHERE slug = 'ponto-turistico' LIMIT 1) IS NOT NULL
ON CONFLICT DO NOTHING;


INSERT INTO catalog.place_translations (place_id, locale, name, description)
SELECT (SELECT id FROM catalog.places WHERE slug = 'disneyland-paris' LIMIT 1), 'pt-BR', 'Disneyland Paris', 'Complexo de parques temáticos com atrações para famílias, shows, personagens caracterizados e hotéis.'
WHERE (SELECT id FROM catalog.places WHERE slug = 'disneyland-paris' LIMIT 1) IS NOT NULL
ON CONFLICT DO NOTHING;


INSERT INTO catalog.place_addresses (place_id, line1, city_id)
SELECT (SELECT id FROM catalog.places WHERE slug = 'disneyland-paris' LIMIT 1), '77777 Marne-la-Vallée, França', p.city_id
FROM catalog.places p
WHERE p.id = (SELECT id FROM catalog.places WHERE slug = 'disneyland-paris' LIMIT 1)
  AND NOT EXISTS (SELECT 1 FROM catalog.place_addresses a WHERE a.place_id = p.id);


INSERT INTO catalog.place_ratings_summary (place_id, average_rating, total_reviews)
SELECT (SELECT id FROM catalog.places WHERE slug = 'disneyland-paris' LIMIT 1), 4.5, 323516
WHERE (SELECT id FROM catalog.places WHERE slug = 'disneyland-paris' LIMIT 1) IS NOT NULL
ON CONFLICT (place_id) DO UPDATE
SET average_rating = EXCLUDED.average_rating,
    total_reviews = EXCLUDED.total_reviews,
    updated_at = now();


INSERT INTO catalog.places (id, city_id, slug, name, description, latitude, longitude, website_url, phone, status)
SELECT '6c31221e-2297-54c9-801b-f373f0a7e39f',
       (SELECT ci.id FROM geography.cities ci
          JOIN geography.countries co ON co.id = ci.country_id
         WHERE co.iso2 = 'ES' AND lower(ci.name) = lower('Barcelona')
         LIMIT 1),
       'basilica-da-sagrada-familia', 'Basílica da Sagrada Família', 'Famosa igreja inacabada de Antoni Gaudí, iniciada na década de 1880, com museu e vista da cidade.',
       41.4036299, 2.1743558, 'https://sagradafamilia.org/', '932 08 04 14', 'active'
WHERE NOT EXISTS (SELECT 1 FROM catalog.places WHERE slug = 'basilica-da-sagrada-familia')
  AND NOT EXISTS (
    SELECT 1 FROM catalog.place_external_references
    WHERE provider = 'google-places' AND external_id = 'ChIJk_s92NyipBIRUMnDG8Kq2Js'
  );


INSERT INTO catalog.place_external_references (place_id, provider, external_id, provider_metadata)
SELECT (SELECT id FROM catalog.places WHERE slug = 'basilica-da-sagrada-familia' LIMIT 1), 'google-places', 'ChIJk_s92NyipBIRUMnDG8Kq2Js',
       jsonb_strip_nulls(jsonb_build_object(
         'usos_roteiros', 2,
         'fonte', 'myiatrip.travel_roteiros_activities',
         'photo_reference', 'ATCDNfUeUU_PT7TF8CcCvxsaTqfoMDnCroInSVVs_PoPhddwbp7ZIRHfF-wPsefwQw4hGy4cgkqtM7qCRS11X2u9de4bWr_r6enlfWYEJ47LeTMA521jj-C-UyosRF3U_2tIZTtxokOSwf03vAn0hC3zzBBC2ok_LFfJwTpFAA2sG679rISJTbYKZFCbqVtGNi7robsw8G7_dMx9vdRwkLDP3-ulxZcZXZw-fZsra7PXlD7338avo4tlhD-cA8jnuVNZejhJ8kVgsLOvx03LjBgscbYUl7dgdCI23tZ4fnXA_bgTXP4LuaJnpeWOg60ltNmFR6dwPeedn4Xy9jGHjxD6Led3AU3vtHeXncfUxImyh9VYsFCTVXVXhnFY3nYjCzBwsdw0jbWaO9XmaCP0WfRi_AEivA5JqEgQtmc10vHs4mtI-wrN'
       ))
WHERE (SELECT id FROM catalog.places WHERE slug = 'basilica-da-sagrada-familia' LIMIT 1) IS NOT NULL
  AND NOT EXISTS (
    SELECT 1 FROM catalog.place_external_references
    WHERE provider = 'google-places' AND external_id = 'ChIJk_s92NyipBIRUMnDG8Kq2Js'
  );


INSERT INTO catalog.place_category_relations (place_id, category_id)
SELECT (SELECT id FROM catalog.places WHERE slug = 'basilica-da-sagrada-familia' LIMIT 1), (SELECT id FROM catalog.place_categories WHERE slug = 'ponto-turistico' LIMIT 1)
WHERE (SELECT id FROM catalog.places WHERE slug = 'basilica-da-sagrada-familia' LIMIT 1) IS NOT NULL AND (SELECT id FROM catalog.place_categories WHERE slug = 'ponto-turistico' LIMIT 1) IS NOT NULL
ON CONFLICT DO NOTHING;


INSERT INTO catalog.place_translations (place_id, locale, name, description)
SELECT (SELECT id FROM catalog.places WHERE slug = 'basilica-da-sagrada-familia' LIMIT 1), 'pt-BR', 'Basílica da Sagrada Família', 'Famosa igreja inacabada de Antoni Gaudí, iniciada na década de 1880, com museu e vista da cidade.'
WHERE (SELECT id FROM catalog.places WHERE slug = 'basilica-da-sagrada-familia' LIMIT 1) IS NOT NULL
ON CONFLICT DO NOTHING;


INSERT INTO catalog.place_addresses (place_id, line1, city_id)
SELECT (SELECT id FROM catalog.places WHERE slug = 'basilica-da-sagrada-familia' LIMIT 1), 'Carrer de Mallorca, 401, 08013 Barcelona, Espanha', p.city_id
FROM catalog.places p
WHERE p.id = (SELECT id FROM catalog.places WHERE slug = 'basilica-da-sagrada-familia' LIMIT 1)
  AND NOT EXISTS (SELECT 1 FROM catalog.place_addresses a WHERE a.place_id = p.id);


INSERT INTO catalog.place_ratings_summary (place_id, average_rating, total_reviews)
SELECT (SELECT id FROM catalog.places WHERE slug = 'basilica-da-sagrada-familia' LIMIT 1), 4.8, 316465
WHERE (SELECT id FROM catalog.places WHERE slug = 'basilica-da-sagrada-familia' LIMIT 1) IS NOT NULL
ON CONFLICT (place_id) DO UPDATE
SET average_rating = EXCLUDED.average_rating,
    total_reviews = EXCLUDED.total_reviews,
    updated_at = now();


INSERT INTO catalog.places (id, city_id, slug, name, description, latitude, longitude, website_url, phone, status)
SELECT 'e93d96ac-8be0-5e7e-8d39-95d97f2c5cf2',
       (SELECT ci.id FROM geography.cities ci
          JOIN geography.countries co ON co.id = ci.country_id
         WHERE co.iso2 = 'US' AND lower(ci.name) = lower('New York')
         LIMIT 1),
       'central-park', 'Central Park', 'Parque com vias de pedestres, quadras esportivas, zoológico, carrossel, aluguel de barcos e reservatório.',
       40.785091, -73.968285, 'https://www.centralparknyc.org/', '(212) 310-6600', 'active'
WHERE NOT EXISTS (SELECT 1 FROM catalog.places WHERE slug = 'central-park')
  AND NOT EXISTS (
    SELECT 1 FROM catalog.place_external_references
    WHERE provider = 'google-places' AND external_id = 'ChIJ4zGFAZpYwokRGUGph3Mf37k'
  );


INSERT INTO catalog.place_external_references (place_id, provider, external_id, provider_metadata)
SELECT (SELECT id FROM catalog.places WHERE slug = 'central-park' LIMIT 1), 'google-places', 'ChIJ4zGFAZpYwokRGUGph3Mf37k',
       jsonb_strip_nulls(jsonb_build_object(
         'usos_roteiros', 2,
         'fonte', 'myiatrip.travel_roteiros_activities',
         'photo_reference', 'AcnlKN3Cj43KwoT7oJ9xw1ozYjEoAKdJ9f1jbYHk_S9C27Nfiv2tn9bx5ztiPu7FDJLwtPg-7frPoh8a4nN7HaFKJF1dHoNLY5xCY39FxfaeENHjJ9Jdub4yBfZdfOl5Ll82Fn5GCzuMNlOLesmUtrWIlBldBsT-beNXpdhuBnSyOqEImUYK92Era3y9L2YwtIKG2L6YnqjbB8R4Gx01Tw40YXGiopPZkaKrlpUhKuOO5fbkNae1S7KfNFWGVhHmI3l_iAGqmDfsNjndrJlVTbGgeSoyzQ961iFCXf6H1NKzl4ZHYMnD6OCc2VAgsUoSRvSCXbH_vEEIw7G8nDmYFVp6d5oILKmWDPXUlfl4-r6axuwzekzYWUXnTjmulP0qMV6uvN-jWiKguhKYeh1DpDIzFB_084bq_-WN_O5CELqjwjlcWQ'
       ))
WHERE (SELECT id FROM catalog.places WHERE slug = 'central-park' LIMIT 1) IS NOT NULL
  AND NOT EXISTS (
    SELECT 1 FROM catalog.place_external_references
    WHERE provider = 'google-places' AND external_id = 'ChIJ4zGFAZpYwokRGUGph3Mf37k'
  );


INSERT INTO catalog.place_category_relations (place_id, category_id)
SELECT (SELECT id FROM catalog.places WHERE slug = 'central-park' LIMIT 1), (SELECT id FROM catalog.place_categories WHERE slug = 'ponto-turistico' LIMIT 1)
WHERE (SELECT id FROM catalog.places WHERE slug = 'central-park' LIMIT 1) IS NOT NULL AND (SELECT id FROM catalog.place_categories WHERE slug = 'ponto-turistico' LIMIT 1) IS NOT NULL
ON CONFLICT DO NOTHING;


INSERT INTO catalog.place_translations (place_id, locale, name, description)
SELECT (SELECT id FROM catalog.places WHERE slug = 'central-park' LIMIT 1), 'pt-BR', 'Central Park', 'Parque com vias de pedestres, quadras esportivas, zoológico, carrossel, aluguel de barcos e reservatório.'
WHERE (SELECT id FROM catalog.places WHERE slug = 'central-park' LIMIT 1) IS NOT NULL
ON CONFLICT DO NOTHING;


INSERT INTO catalog.place_addresses (place_id, line1, city_id)
SELECT (SELECT id FROM catalog.places WHERE slug = 'central-park' LIMIT 1), 'New York, NY, EUA', p.city_id
FROM catalog.places p
WHERE p.id = (SELECT id FROM catalog.places WHERE slug = 'central-park' LIMIT 1)
  AND NOT EXISTS (SELECT 1 FROM catalog.place_addresses a WHERE a.place_id = p.id);


INSERT INTO catalog.place_ratings_summary (place_id, average_rating, total_reviews)
SELECT (SELECT id FROM catalog.places WHERE slug = 'central-park' LIMIT 1), 4.8, 297028
WHERE (SELECT id FROM catalog.places WHERE slug = 'central-park' LIMIT 1) IS NOT NULL
ON CONFLICT (place_id) DO UPDATE
SET average_rating = EXCLUDED.average_rating,
    total_reviews = EXCLUDED.total_reviews,
    updated_at = now();


INSERT INTO catalog.places (id, city_id, slug, name, description, latitude, longitude, website_url, phone, status)
SELECT '80318857-351d-565a-8714-fa1b8113ec61',
       (SELECT ci.id FROM geography.cities ci
          JOIN geography.countries co ON co.id = ci.country_id
         WHERE co.iso2 = 'BR' AND lower(ci.name) = lower('São Paulo')
         LIMIT 1),
       'parque-ibirapuera', 'Parque Ibirapuera', 'Parque agradável com museus, planetário, auditório e áreas recreativas com ciclovias e quadras.',
       -23.5859595, -46.6584346, 'https://www.parquedoibirapuera.org/', '(11) 3889-3000', 'active'
WHERE NOT EXISTS (SELECT 1 FROM catalog.places WHERE slug = 'parque-ibirapuera')
  AND NOT EXISTS (
    SELECT 1 FROM catalog.place_external_references
    WHERE provider = 'google-places' AND external_id = 'ChIJ0RGdBvFZzpQRQeWcrwlhk8s'
  );


INSERT INTO catalog.place_external_references (place_id, provider, external_id, provider_metadata)
SELECT (SELECT id FROM catalog.places WHERE slug = 'parque-ibirapuera' LIMIT 1), 'google-places', 'ChIJ0RGdBvFZzpQRQeWcrwlhk8s',
       jsonb_strip_nulls(jsonb_build_object(
         'usos_roteiros', 1,
         'fonte', 'myiatrip.travel_roteiros_activities',
         'photo_reference', 'AcnlKN1kU1T1Dn6yzGrfUn_f_vH5bSa7q-SJw8ZuvtJjYo9FPTksusafpbYpT3uhkp-O0Qcg-pzcRvGH2Xgifwnd7fcId3hbjL1tbFSRX0qDYTlAqY_WBPAYXsIXcuXs3fs1c-O8wwlgZ9OE1bfqHwsEvFq1y1xKef4f5lh0eNt6ueU1LDP7wpeCedl5Q8Ny0vXdCGcZhnydmYrXcxwIPltpqnmVpi8B8B5uC9q_nTPXeoHRt3O0nbWL0zoCOQvMeD5pmBsuAU2aPKwb-4qAjn66g9lCR6gJEHeCdS6kngCBjT4AeuoWrnWV4Z8fHW5F-dHcnDmuiV4MnQXdMCfe1S_MkFqfMFNeRAjq-JfWJoy7jNdoEfcZlGJsFL288HEmM64ehBc7TosP80kFqtwaVMxd3v4qAUZKjbk73p6RLckxKQMEscOD'
       ))
WHERE (SELECT id FROM catalog.places WHERE slug = 'parque-ibirapuera' LIMIT 1) IS NOT NULL
  AND NOT EXISTS (
    SELECT 1 FROM catalog.place_external_references
    WHERE provider = 'google-places' AND external_id = 'ChIJ0RGdBvFZzpQRQeWcrwlhk8s'
  );


INSERT INTO catalog.place_category_relations (place_id, category_id)
SELECT (SELECT id FROM catalog.places WHERE slug = 'parque-ibirapuera' LIMIT 1), (SELECT id FROM catalog.place_categories WHERE slug = 'ponto-turistico' LIMIT 1)
WHERE (SELECT id FROM catalog.places WHERE slug = 'parque-ibirapuera' LIMIT 1) IS NOT NULL AND (SELECT id FROM catalog.place_categories WHERE slug = 'ponto-turistico' LIMIT 1) IS NOT NULL
ON CONFLICT DO NOTHING;


INSERT INTO catalog.place_translations (place_id, locale, name, description)
SELECT (SELECT id FROM catalog.places WHERE slug = 'parque-ibirapuera' LIMIT 1), 'pt-BR', 'Parque Ibirapuera', 'Parque agradável com museus, planetário, auditório e áreas recreativas com ciclovias e quadras.'
WHERE (SELECT id FROM catalog.places WHERE slug = 'parque-ibirapuera' LIMIT 1) IS NOT NULL
ON CONFLICT DO NOTHING;


INSERT INTO catalog.place_addresses (place_id, line1, city_id)
SELECT (SELECT id FROM catalog.places WHERE slug = 'parque-ibirapuera' LIMIT 1), 'Av. Pedro Álvares Cabral, s/n - Vila Mariana, São Paulo - SP, 04094-050, Brasil', p.city_id
FROM catalog.places p
WHERE p.id = (SELECT id FROM catalog.places WHERE slug = 'parque-ibirapuera' LIMIT 1)
  AND NOT EXISTS (SELECT 1 FROM catalog.place_addresses a WHERE a.place_id = p.id);


INSERT INTO catalog.place_ratings_summary (place_id, average_rating, total_reviews)
SELECT (SELECT id FROM catalog.places WHERE slug = 'parque-ibirapuera' LIMIT 1), 4.8, 293121
WHERE (SELECT id FROM catalog.places WHERE slug = 'parque-ibirapuera' LIMIT 1) IS NOT NULL
ON CONFLICT (place_id) DO UPDATE
SET average_rating = EXCLUDED.average_rating,
    total_reviews = EXCLUDED.total_reviews,
    updated_at = now();


INSERT INTO catalog.places (id, city_id, slug, name, description, latitude, longitude, website_url, phone, status)
SELECT 'b0608dcf-4d9a-5d90-bef2-c02ee07f76cc',
       (SELECT ci.id FROM geography.cities ci
          JOIN geography.countries co ON co.id = ci.country_id
         WHERE co.iso2 = 'FR' AND lower(ci.name) = lower('Paris')
         LIMIT 1),
       'arco-do-triunfo', 'Arco do Triunfo', 'Famoso Arco do Triunfo construído para comemorar as vitórias de Napoleão, com um observatório.',
       48.8738, 2.295, 'https://www.paris-arc-de-triomphe.fr/', '01 55 37 73 77', 'active'
WHERE NOT EXISTS (SELECT 1 FROM catalog.places WHERE slug = 'arco-do-triunfo')
  AND NOT EXISTS (
    SELECT 1 FROM catalog.place_external_references
    WHERE provider = 'google-places' AND external_id = 'ChIJjx37cOxv5kcRPWQuEW5ntdk'
  );


INSERT INTO catalog.place_external_references (place_id, provider, external_id, provider_metadata)
SELECT (SELECT id FROM catalog.places WHERE slug = 'arco-do-triunfo' LIMIT 1), 'google-places', 'ChIJjx37cOxv5kcRPWQuEW5ntdk',
       jsonb_strip_nulls(jsonb_build_object(
         'usos_roteiros', 4,
         'fonte', 'myiatrip.travel_roteiros_activities',
         'photo_reference', 'ATCDNfUHpfq_Zx-arJTwsldElH9FXHSuD79HYmUp7K2YRCIx8JTaG7sXOQKR9sCo1POgeu1uo3EzWZV1Q2UWXIemrUkWsNaK8lD4Nz8ZQAWFI4W8iIIyJdhj0-riovbgEvJoYZRVCBPF22LXiwol7IeMOoF9tGV-FAazSceNFY41bKnJadTwS9i5imCNlKilfozpfIJ7Rs8XnikNlcrTGBYUWiyWTdseBmIaGjyI-8ppDCkc_1hjWF89-UaxAi0QlgbLQGoGaK0A9pD_nE_IHbENMG7YuC4Hh12Miq7wkZ0T_BX7rchUhx52MnsDKm3lBM5AafBFmccqn8OkqyuFEBjbPq7xJUExwm2Ade4FoPwWNmegBq1EgNMemqpn_4aM8_nu3HuRRiy9ppDPvj87O8Z9o3JaZwRLA_R_Yzv1fQQFMqA'
       ))
WHERE (SELECT id FROM catalog.places WHERE slug = 'arco-do-triunfo' LIMIT 1) IS NOT NULL
  AND NOT EXISTS (
    SELECT 1 FROM catalog.place_external_references
    WHERE provider = 'google-places' AND external_id = 'ChIJjx37cOxv5kcRPWQuEW5ntdk'
  );


INSERT INTO catalog.place_category_relations (place_id, category_id)
SELECT (SELECT id FROM catalog.places WHERE slug = 'arco-do-triunfo' LIMIT 1), (SELECT id FROM catalog.place_categories WHERE slug = 'ponto-turistico' LIMIT 1)
WHERE (SELECT id FROM catalog.places WHERE slug = 'arco-do-triunfo' LIMIT 1) IS NOT NULL AND (SELECT id FROM catalog.place_categories WHERE slug = 'ponto-turistico' LIMIT 1) IS NOT NULL
ON CONFLICT DO NOTHING;


INSERT INTO catalog.place_translations (place_id, locale, name, description)
SELECT (SELECT id FROM catalog.places WHERE slug = 'arco-do-triunfo' LIMIT 1), 'pt-BR', 'Arco do Triunfo', 'Famoso Arco do Triunfo construído para comemorar as vitórias de Napoleão, com um observatório.'
WHERE (SELECT id FROM catalog.places WHERE slug = 'arco-do-triunfo' LIMIT 1) IS NOT NULL
ON CONFLICT DO NOTHING;


INSERT INTO catalog.place_addresses (place_id, line1, city_id)
SELECT (SELECT id FROM catalog.places WHERE slug = 'arco-do-triunfo' LIMIT 1), 'Place Charles de Gaulle, 75008 Paris, França', p.city_id
FROM catalog.places p
WHERE p.id = (SELECT id FROM catalog.places WHERE slug = 'arco-do-triunfo' LIMIT 1)
  AND NOT EXISTS (SELECT 1 FROM catalog.place_addresses a WHERE a.place_id = p.id);


INSERT INTO catalog.place_ratings_summary (place_id, average_rating, total_reviews)
SELECT (SELECT id FROM catalog.places WHERE slug = 'arco-do-triunfo' LIMIT 1), 4.7, 285870
WHERE (SELECT id FROM catalog.places WHERE slug = 'arco-do-triunfo' LIMIT 1) IS NOT NULL
ON CONFLICT (place_id) DO UPDATE
SET average_rating = EXCLUDED.average_rating,
    total_reviews = EXCLUDED.total_reviews,
    updated_at = now();


INSERT INTO catalog.places (id, city_id, slug, name, description, latitude, longitude, website_url, phone, status)
SELECT '2ec9fb48-c7bd-5cb9-aa96-615a0a21b44a',
       (SELECT ci.id FROM geography.cities ci
          JOIN geography.countries co ON co.id = ci.country_id
         WHERE co.iso2 = 'IT' AND lower(ci.name) = lower('Rome')
         LIMIT 1),
       'panteao', 'Panteão', 'Famoso templo construído por volta de 118 e 125 d.C. com uma cúpula e tumbas renascentistas, incluindo a de Raphael.',
       41.898611, 12.4769, 'https://direzionemuseiroma.cultura.gov.it/pantheon/', '06 6830 0230', 'active'
WHERE NOT EXISTS (SELECT 1 FROM catalog.places WHERE slug = 'panteao')
  AND NOT EXISTS (
    SELECT 1 FROM catalog.place_external_references
    WHERE provider = 'google-places' AND external_id = 'ChIJqUCGZ09gLxMRLM42IPpl0co'
  );


INSERT INTO catalog.place_external_references (place_id, provider, external_id, provider_metadata)
SELECT (SELECT id FROM catalog.places WHERE slug = 'panteao' LIMIT 1), 'google-places', 'ChIJqUCGZ09gLxMRLM42IPpl0co',
       jsonb_strip_nulls(jsonb_build_object(
         'usos_roteiros', 3,
         'fonte', 'myiatrip.travel_roteiros_activities',
         'photo_reference', 'ATCDNfXFFZVhABBA2T6AdGBsDW9XnDaGWwaPsCtT6tOFO2Q-9pKsF4ngLhRhrWk6XmsIiFqjMwDkrC9t2xYsnbMnHll3o8ajIh9Ly2LK9M3PkgCu4Gx2Ddkw137jU8OMraUqi-4Cd4ilymOWxxfPUibf5bKTWqvcwjkAAL54uqE17fWrQO2v-4l3PzrOSLYm1Dz3Tm-IBS0iLbJogWNj53rGBM5uQqFk64JWQbn_e4zrMpeBk5bS0QUMe6o7972eBRRdfWcmpfr80TMNam3-pFg4_5kwu1b2VHME9ZqneYvgy9nYCdGFHnJ_sYVIFD64fZoFE1cf03fj99DQ0baIpFB5W7_IfMDEeDxgZCyuAdro0EF7UC9B9CdNK3aPes7AYwTicQeMs_pw_kL_tUKyrQgFKCGanCXdoRR7x8uUKlVnXhHSWKZ7'
       ))
WHERE (SELECT id FROM catalog.places WHERE slug = 'panteao' LIMIT 1) IS NOT NULL
  AND NOT EXISTS (
    SELECT 1 FROM catalog.place_external_references
    WHERE provider = 'google-places' AND external_id = 'ChIJqUCGZ09gLxMRLM42IPpl0co'
  );


INSERT INTO catalog.place_category_relations (place_id, category_id)
SELECT (SELECT id FROM catalog.places WHERE slug = 'panteao' LIMIT 1), (SELECT id FROM catalog.place_categories WHERE slug = 'ponto-turistico' LIMIT 1)
WHERE (SELECT id FROM catalog.places WHERE slug = 'panteao' LIMIT 1) IS NOT NULL AND (SELECT id FROM catalog.place_categories WHERE slug = 'ponto-turistico' LIMIT 1) IS NOT NULL
ON CONFLICT DO NOTHING;


INSERT INTO catalog.place_translations (place_id, locale, name, description)
SELECT (SELECT id FROM catalog.places WHERE slug = 'panteao' LIMIT 1), 'pt-BR', 'Panteão', 'Famoso templo construído por volta de 118 e 125 d.C. com uma cúpula e tumbas renascentistas, incluindo a de Raphael.'
WHERE (SELECT id FROM catalog.places WHERE slug = 'panteao' LIMIT 1) IS NOT NULL
ON CONFLICT DO NOTHING;


INSERT INTO catalog.place_addresses (place_id, line1, city_id)
SELECT (SELECT id FROM catalog.places WHERE slug = 'panteao' LIMIT 1), 'Piazza della Rotonda, 00186 Roma RM, Itália', p.city_id
FROM catalog.places p
WHERE p.id = (SELECT id FROM catalog.places WHERE slug = 'panteao' LIMIT 1)
  AND NOT EXISTS (SELECT 1 FROM catalog.place_addresses a WHERE a.place_id = p.id);


INSERT INTO catalog.place_ratings_summary (place_id, average_rating, total_reviews)
SELECT (SELECT id FROM catalog.places WHERE slug = 'panteao' LIMIT 1), 4.8, 273896
WHERE (SELECT id FROM catalog.places WHERE slug = 'panteao' LIMIT 1) IS NOT NULL
ON CONFLICT (place_id) DO UPDATE
SET average_rating = EXCLUDED.average_rating,
    total_reviews = EXCLUDED.total_reviews,
    updated_at = now();


INSERT INTO catalog.places (id, city_id, slug, name, description, latitude, longitude, website_url, phone, status)
SELECT '2ea86f95-92bc-5128-83c8-047e9a071e9c',
       (SELECT ci.id FROM geography.cities ci
          JOIN geography.countries co ON co.id = ci.country_id
         WHERE co.iso2 = 'US' AND lower(ci.name) = lower('New York')
         LIMIT 1),
       'times-square', 'Times Square', 'Destino agitado no coração da área de teatros famoso por luzes brilhantes, lojas e shows.',
       40.758, -73.9855, 'https://www.timessquarenyc.org/', NULL, 'active'
WHERE NOT EXISTS (SELECT 1 FROM catalog.places WHERE slug = 'times-square')
  AND NOT EXISTS (
    SELECT 1 FROM catalog.place_external_references
    WHERE provider = 'google-places' AND external_id = 'ChIJmQJIxlVYwokRLgeuocVOGVU'
  );


INSERT INTO catalog.place_external_references (place_id, provider, external_id, provider_metadata)
SELECT (SELECT id FROM catalog.places WHERE slug = 'times-square' LIMIT 1), 'google-places', 'ChIJmQJIxlVYwokRLgeuocVOGVU',
       jsonb_strip_nulls(jsonb_build_object(
         'usos_roteiros', 1,
         'fonte', 'myiatrip.travel_roteiros_activities',
         'photo_reference', 'AcnlKN1vf_WIZolCieQxZo5C6-5waS5NldIit31NdqmKGrdq2QQlg4xkG95Xctr07pAQkIPOX3-pQrZfQrvPPjsjZqrFZbP3Va0l6iZfUgNkqYxJ0HPI3hYGFSUgN1cD1d2wdG0bFTJX1c_Ihnp5cmgiZTDnpvkO0uh8xyipWmwd06aY2R0_5tJDA89jbTO9ewyDZ-tLIoGeCpkk0ljeAVmKyEbnii0dyPBkrwvQHpEXk7oysDkzfuSw_0eF9w69-3I7IDh6g-7vb77EbYd02XiNbj9QzEvwyskcIQ0xI0hYMhzNrbPsFGFVxRZTy2dTyV8EDBjN_nnh-fl_B6TW4nvgdVGOxc4q2rA6v2_GEph_3_fU_LaN6cQwyMoWbXYvcfUeqCR-KHs-Ta5b9ztOURyzDp8gZHboXpZBF18a3vCWKcAZ4g'
       ))
WHERE (SELECT id FROM catalog.places WHERE slug = 'times-square' LIMIT 1) IS NOT NULL
  AND NOT EXISTS (
    SELECT 1 FROM catalog.place_external_references
    WHERE provider = 'google-places' AND external_id = 'ChIJmQJIxlVYwokRLgeuocVOGVU'
  );


INSERT INTO catalog.place_category_relations (place_id, category_id)
SELECT (SELECT id FROM catalog.places WHERE slug = 'times-square' LIMIT 1), (SELECT id FROM catalog.place_categories WHERE slug = 'ponto-turistico' LIMIT 1)
WHERE (SELECT id FROM catalog.places WHERE slug = 'times-square' LIMIT 1) IS NOT NULL AND (SELECT id FROM catalog.place_categories WHERE slug = 'ponto-turistico' LIMIT 1) IS NOT NULL
ON CONFLICT DO NOTHING;


INSERT INTO catalog.place_translations (place_id, locale, name, description)
SELECT (SELECT id FROM catalog.places WHERE slug = 'times-square' LIMIT 1), 'pt-BR', 'Times Square', 'Destino agitado no coração da área de teatros famoso por luzes brilhantes, lojas e shows.'
WHERE (SELECT id FROM catalog.places WHERE slug = 'times-square' LIMIT 1) IS NOT NULL
ON CONFLICT DO NOTHING;


INSERT INTO catalog.place_addresses (place_id, line1, city_id)
SELECT (SELECT id FROM catalog.places WHERE slug = 'times-square' LIMIT 1), 'Manhattan, NY 10036, EUA', p.city_id
FROM catalog.places p
WHERE p.id = (SELECT id FROM catalog.places WHERE slug = 'times-square' LIMIT 1)
  AND NOT EXISTS (SELECT 1 FROM catalog.place_addresses a WHERE a.place_id = p.id);


INSERT INTO catalog.place_ratings_summary (place_id, average_rating, total_reviews)
SELECT (SELECT id FROM catalog.places WHERE slug = 'times-square' LIMIT 1), 4.7, 237508
WHERE (SELECT id FROM catalog.places WHERE slug = 'times-square' LIMIT 1) IS NOT NULL
ON CONFLICT (place_id) DO UPDATE
SET average_rating = EXCLUDED.average_rating,
    total_reviews = EXCLUDED.total_reviews,
    updated_at = now();


INSERT INTO catalog.places (id, city_id, slug, name, description, latitude, longitude, website_url, phone, status)
SELECT '5628ae4e-8a3b-55e2-8cdb-db716fedffe6',
       (SELECT ci.id FROM geography.cities ci
          JOIN geography.countries co ON co.id = ci.country_id
         WHERE co.iso2 = 'ES' AND lower(ci.name) = lower('Barcelona')
         LIMIT 1),
       'parque-guell', 'Parque Güell', 'Construções revestidas de mosaico, escadas e esculturas em um parque verdejante com museu de Gaudí e vista panorâmica.',
       41.414494, 2.15274, 'https://parkguell.barcelona/', '934 09 18 31', 'active'
WHERE NOT EXISTS (SELECT 1 FROM catalog.places WHERE slug = 'parque-guell')
  AND NOT EXISTS (
    SELECT 1 FROM catalog.place_external_references
    WHERE provider = 'google-places' AND external_id = 'ChIJq0HUUq6ipBIRWM6qGqALmok'
  );


INSERT INTO catalog.place_external_references (place_id, provider, external_id, provider_metadata)
SELECT (SELECT id FROM catalog.places WHERE slug = 'parque-guell' LIMIT 1), 'google-places', 'ChIJq0HUUq6ipBIRWM6qGqALmok',
       jsonb_strip_nulls(jsonb_build_object(
         'usos_roteiros', 2,
         'fonte', 'myiatrip.travel_roteiros_activities',
         'photo_reference', 'ATCDNfUi8EQ3PZiBWnx0dOs6oxMILWv6Ulw9joi5e0rusY9AFp6xKOWACbaHFfjdtKIVXzNE7tcwWBrdJbNZThNtOx71SxDhoXHBD8XTz_9kGLTe0AJZ9HczSUnpdXJi-vOyN_pJ1EaxWLxys_1AqpsTnXk4fK8M2-zeEOhtFaB009-aEVT7xZUgEcD7-87lYa7VeopXuRPUrgBR8OL4BLYYISu5Zu6SEAs2OlMxki49V9DHDkBV7MVQ6UqzpbtHoz4eYAgjeEVj5OgP0P_qMNT_4-QccvYuZHYHH4zolmzWfRJjkHoZewWPiCwkKkUAfAUVgPVHIaM-dDP_DydlUoUrX_aOSWBRaMgYgjqbtAc1PEWI26JVcmGb_XcSg9fedbwkVpJLDUWlxE3qnIZh7RyRpYoB8uT5nHGQ8IjMGQhLGGIBgxzM'
       ))
WHERE (SELECT id FROM catalog.places WHERE slug = 'parque-guell' LIMIT 1) IS NOT NULL
  AND NOT EXISTS (
    SELECT 1 FROM catalog.place_external_references
    WHERE provider = 'google-places' AND external_id = 'ChIJq0HUUq6ipBIRWM6qGqALmok'
  );


INSERT INTO catalog.place_category_relations (place_id, category_id)
SELECT (SELECT id FROM catalog.places WHERE slug = 'parque-guell' LIMIT 1), (SELECT id FROM catalog.place_categories WHERE slug = 'ponto-turistico' LIMIT 1)
WHERE (SELECT id FROM catalog.places WHERE slug = 'parque-guell' LIMIT 1) IS NOT NULL AND (SELECT id FROM catalog.place_categories WHERE slug = 'ponto-turistico' LIMIT 1) IS NOT NULL
ON CONFLICT DO NOTHING;


INSERT INTO catalog.place_translations (place_id, locale, name, description)
SELECT (SELECT id FROM catalog.places WHERE slug = 'parque-guell' LIMIT 1), 'pt-BR', 'Parque Güell', 'Construções revestidas de mosaico, escadas e esculturas em um parque verdejante com museu de Gaudí e vista panorâmica.'
WHERE (SELECT id FROM catalog.places WHERE slug = 'parque-guell' LIMIT 1) IS NOT NULL
ON CONFLICT DO NOTHING;


INSERT INTO catalog.place_addresses (place_id, line1, city_id)
SELECT (SELECT id FROM catalog.places WHERE slug = 'parque-guell' LIMIT 1), 'Carrer d''Olot, 5, 08024 Barcelona, Espanha', p.city_id
FROM catalog.places p
WHERE p.id = (SELECT id FROM catalog.places WHERE slug = 'parque-guell' LIMIT 1)
  AND NOT EXISTS (SELECT 1 FROM catalog.place_addresses a WHERE a.place_id = p.id);


INSERT INTO catalog.place_ratings_summary (place_id, average_rating, total_reviews)
SELECT (SELECT id FROM catalog.places WHERE slug = 'parque-guell' LIMIT 1), 4.4, 229572
WHERE (SELECT id FROM catalog.places WHERE slug = 'parque-guell' LIMIT 1) IS NOT NULL
ON CONFLICT (place_id) DO UPDATE
SET average_rating = EXCLUDED.average_rating,
    total_reviews = EXCLUDED.total_reviews,
    updated_at = now();


INSERT INTO catalog.places (id, city_id, slug, name, description, latitude, longitude, website_url, phone, status)
SELECT 'c7193329-22d4-51f7-94aa-8cd6a26976ce',
       (SELECT ci.id FROM geography.cities ci
          JOIN geography.countries co ON co.id = ci.country_id
         WHERE co.iso2 = 'FR' AND lower(ci.name) = lower('Paris')
         LIMIT 1),
       'champ-de-mars', 'Champ de Mars', 'Após a visita à Torre Eiffel, aproveite para caminhar pelo Champ de Mars, um lindo parque que oferece vistas espetaculares da torre. É um ótimo lugar para relaxar e tirar mais fotos.',
       48.8555, 2.2982, 'https://www.paris.fr/lieux/parc-du-champ-de-mars-1807#acces', NULL, 'active'
WHERE NOT EXISTS (SELECT 1 FROM catalog.places WHERE slug = 'champ-de-mars')
  AND NOT EXISTS (
    SELECT 1 FROM catalog.place_external_references
    WHERE provider = 'google-places' AND external_id = 'ChIJB0gcnCBw5kcRHoIAPcTEApc'
  );


INSERT INTO catalog.place_external_references (place_id, provider, external_id, provider_metadata)
SELECT (SELECT id FROM catalog.places WHERE slug = 'champ-de-mars' LIMIT 1), 'google-places', 'ChIJB0gcnCBw5kcRHoIAPcTEApc',
       jsonb_strip_nulls(jsonb_build_object(
         'usos_roteiros', 1,
         'fonte', 'myiatrip.travel_roteiros_activities',
         'photo_reference', 'AU_ZVEEGXItSQZomtSuDxJ-EMopWzkLmHTCJILTbyXrNP30jsWWgE5iqopdMdihF-cxBHWVLfm54qk4dARf4Xd_jlXUkXSu86JP-1nhWnNuTq1PNqoq7Zsk3W3F2hG95-HeL12ogeGdq0_946f-juHsi8MIqtlawVZkFdsNMiqoqirIUSd-ryfFVvKH3XMYZEMOLoa7lrIGCkuqx093x3sRMi3MGoY3fz3s7B2PFLta6Brpg9fX-XTmy4myG3MAtV6cxoSFU-dbQ0dSqiRtvMuv_pENe4UpWnqAGo4xvxjFKUyQQc9TBSZeDQaQpMZwnmkbZC6ryoK3GIqMiMGXCff32VdBo9BUR56OOvDM_DkMYvm3yAfVDhHtm0NxnlTzMZ9M_kLvfp4iJdKD-mCXzE2qq4rxEIA0qiS4xUnSNeC9DRDoJVA'
       ))
WHERE (SELECT id FROM catalog.places WHERE slug = 'champ-de-mars' LIMIT 1) IS NOT NULL
  AND NOT EXISTS (
    SELECT 1 FROM catalog.place_external_references
    WHERE provider = 'google-places' AND external_id = 'ChIJB0gcnCBw5kcRHoIAPcTEApc'
  );


INSERT INTO catalog.place_category_relations (place_id, category_id)
SELECT (SELECT id FROM catalog.places WHERE slug = 'champ-de-mars' LIMIT 1), (SELECT id FROM catalog.place_categories WHERE slug = 'ponto-turistico' LIMIT 1)
WHERE (SELECT id FROM catalog.places WHERE slug = 'champ-de-mars' LIMIT 1) IS NOT NULL AND (SELECT id FROM catalog.place_categories WHERE slug = 'ponto-turistico' LIMIT 1) IS NOT NULL
ON CONFLICT DO NOTHING;


INSERT INTO catalog.place_translations (place_id, locale, name, description)
SELECT (SELECT id FROM catalog.places WHERE slug = 'champ-de-mars' LIMIT 1), 'pt-BR', 'Champ de Mars', 'Após a visita à Torre Eiffel, aproveite para caminhar pelo Champ de Mars, um lindo parque que oferece vistas espetaculares da torre. É um ótimo lugar para relaxar e tirar mais fotos.'
WHERE (SELECT id FROM catalog.places WHERE slug = 'champ-de-mars' LIMIT 1) IS NOT NULL
ON CONFLICT DO NOTHING;


INSERT INTO catalog.place_addresses (place_id, line1, city_id)
SELECT (SELECT id FROM catalog.places WHERE slug = 'champ-de-mars' LIMIT 1), 'Champ de Mars, 75007 Paris, França', p.city_id
FROM catalog.places p
WHERE p.id = (SELECT id FROM catalog.places WHERE slug = 'champ-de-mars' LIMIT 1)
  AND NOT EXISTS (SELECT 1 FROM catalog.place_addresses a WHERE a.place_id = p.id);


INSERT INTO catalog.place_ratings_summary (place_id, average_rating, total_reviews)
SELECT (SELECT id FROM catalog.places WHERE slug = 'champ-de-mars' LIMIT 1), 4.6, 219621
WHERE (SELECT id FROM catalog.places WHERE slug = 'champ-de-mars' LIMIT 1) IS NOT NULL
ON CONFLICT (place_id) DO UPDATE
SET average_rating = EXCLUDED.average_rating,
    total_reviews = EXCLUDED.total_reviews,
    updated_at = now();


INSERT INTO catalog.places (id, city_id, slug, name, description, latitude, longitude, website_url, phone, status)
SELECT '03d30bad-8509-56a3-8500-697f90349ecd',
       (SELECT ci.id FROM geography.cities ci
          JOIN geography.countries co ON co.id = ci.country_id
         WHERE co.iso2 = 'IT' AND lower(ci.name) = lower('Rome')
         LIMIT 1),
       'praca-navona', 'Praça Navona', 'Praça elegante do século 1 d.C. com uma fonte barroca, artistas de rua e bares.',
       41.899161, 12.473125, 'https://www.turismoroma.it/it/node/1516', NULL, 'active'
WHERE NOT EXISTS (SELECT 1 FROM catalog.places WHERE slug = 'praca-navona')
  AND NOT EXISTS (
    SELECT 1 FROM catalog.place_external_references
    WHERE provider = 'google-places' AND external_id = 'ChIJPRydwYNgLxMRSjOCLlYkV6M'
  );


INSERT INTO catalog.place_external_references (place_id, provider, external_id, provider_metadata)
SELECT (SELECT id FROM catalog.places WHERE slug = 'praca-navona' LIMIT 1), 'google-places', 'ChIJPRydwYNgLxMRSjOCLlYkV6M',
       jsonb_strip_nulls(jsonb_build_object(
         'usos_roteiros', 6,
         'fonte', 'myiatrip.travel_roteiros_activities',
         'photo_reference', 'AcnlKN39jns9Ax5G2wAT63zk8qjfEhp_ZSRAHapg9_5H_2jnuS1WNEBPwMMpzfJSeH9pyNMpqgldpyhz-mW7TmaVTkvvYl7FZ4zYnBkCTVKMCzId2Y17wxfKbrb0q38oKGQIpkuVt8HIgg2e22qSs2rzA6rccL6SCWNGJyMdPE_B5mLKMV9VSy8WMYhBFvfJJ4ogsJsUSvDSvMXdjCZoCTFWo5nEhR9OZ1UwwhV_WB0aFY7awNJWxU1g5B0bPPf1nrA5bJterao5XnUbQHoAZgbgb8dKybTs9meytvIF2BmmsaiUxvCCpauChco4qnYxFCiG3vtE0M-5Gj35lguSQB7BTESVWZLt71k02tCdUQlMGP5iP3mlrtmFWntruWXmAhWqQIEXIwZj1cCBDaxIqpgjTIZ_Dpm-J4Y5ow6yCoE1bZM'
       ))
WHERE (SELECT id FROM catalog.places WHERE slug = 'praca-navona' LIMIT 1) IS NOT NULL
  AND NOT EXISTS (
    SELECT 1 FROM catalog.place_external_references
    WHERE provider = 'google-places' AND external_id = 'ChIJPRydwYNgLxMRSjOCLlYkV6M'
  );


INSERT INTO catalog.place_category_relations (place_id, category_id)
SELECT (SELECT id FROM catalog.places WHERE slug = 'praca-navona' LIMIT 1), (SELECT id FROM catalog.place_categories WHERE slug = 'ponto-turistico' LIMIT 1)
WHERE (SELECT id FROM catalog.places WHERE slug = 'praca-navona' LIMIT 1) IS NOT NULL AND (SELECT id FROM catalog.place_categories WHERE slug = 'ponto-turistico' LIMIT 1) IS NOT NULL
ON CONFLICT DO NOTHING;


INSERT INTO catalog.place_translations (place_id, locale, name, description)
SELECT (SELECT id FROM catalog.places WHERE slug = 'praca-navona' LIMIT 1), 'pt-BR', 'Praça Navona', 'Praça elegante do século 1 d.C. com uma fonte barroca, artistas de rua e bares.'
WHERE (SELECT id FROM catalog.places WHERE slug = 'praca-navona' LIMIT 1) IS NOT NULL
ON CONFLICT DO NOTHING;


INSERT INTO catalog.place_addresses (place_id, line1, city_id)
SELECT (SELECT id FROM catalog.places WHERE slug = 'praca-navona' LIMIT 1), 'Piazza Navona, 00186 Roma RM, Itália', p.city_id
FROM catalog.places p
WHERE p.id = (SELECT id FROM catalog.places WHERE slug = 'praca-navona' LIMIT 1)
  AND NOT EXISTS (SELECT 1 FROM catalog.place_addresses a WHERE a.place_id = p.id);


INSERT INTO catalog.place_ratings_summary (place_id, average_rating, total_reviews)
SELECT (SELECT id FROM catalog.places WHERE slug = 'praca-navona' LIMIT 1), 4.7, 211603
WHERE (SELECT id FROM catalog.places WHERE slug = 'praca-navona' LIMIT 1) IS NOT NULL
ON CONFLICT (place_id) DO UPDATE
SET average_rating = EXCLUDED.average_rating,
    total_reviews = EXCLUDED.total_reviews,
    updated_at = now();


INSERT INTO catalog.places (id, city_id, slug, name, description, latitude, longitude, website_url, phone, status)
SELECT '3687daf5-0a32-5039-9e3f-817308aaa5d4',
       (SELECT ci.id FROM geography.cities ci
          JOIN geography.countries co ON co.id = ci.country_id
         WHERE co.iso2 = 'ES' AND lower(ci.name) = lower('Barcelona')
         LIMIT 1),
       'mercado-de-la-boqueria', 'Mercado de La Boqueria', 'Famoso mercado público coberto e movimentado, com produtos agrícolas, carnes, queijos e muitos outros itens.',
       41.380896, 2.173202, 'https://www.boqueria.barcelona/', '934 13 23 03', 'active'
WHERE NOT EXISTS (SELECT 1 FROM catalog.places WHERE slug = 'mercado-de-la-boqueria')
  AND NOT EXISTS (
    SELECT 1 FROM catalog.place_external_references
    WHERE provider = 'google-places' AND external_id = 'ChIJAVoetfeipBIR1a1z3FTGCoY'
  );


INSERT INTO catalog.place_external_references (place_id, provider, external_id, provider_metadata)
SELECT (SELECT id FROM catalog.places WHERE slug = 'mercado-de-la-boqueria' LIMIT 1), 'google-places', 'ChIJAVoetfeipBIR1a1z3FTGCoY',
       jsonb_strip_nulls(jsonb_build_object(
         'usos_roteiros', 2,
         'fonte', 'myiatrip.travel_roteiros_activities',
         'photo_reference', 'ATCDNfUS6Y_recdozDCeLO5WFK9Dk5D2cEf5mBLczeOSSHvPOyjjGryqawaDyFo1o8cT_UWeyDTqRRri_FGAIoZbe7cpP42V9YrV0C2W4l1K5NRA8oSUHiKkeswkEoJDCUQlMxaRcNn2YrnN9i6yr7s8xt7I9KmAQwbb69nC2M1Zgz0sZ1pTGI0PdoieW4odmHZVxAjT8g5bhJ_kSDuKD27bUmbhEaLUOOF3DnX0hVLelhQl-npiu8GHW2N5elvDVDzj57z4UPy-alzjxmC_XH5KKrrI70NnZRM790gW2-yIGiDzFfckNAchXrLxFbJq1AVjolECPVrjnPKHEA-mC1hDBv-GSTF6kcvvBgEvO48lzOLxgwnG80BlflkWCFXbZcf0akmGJP4J6b8smI6Tl9Yvc26g52u-2JhPYp5DNRBUOGE'
       ))
WHERE (SELECT id FROM catalog.places WHERE slug = 'mercado-de-la-boqueria' LIMIT 1) IS NOT NULL
  AND NOT EXISTS (
    SELECT 1 FROM catalog.place_external_references
    WHERE provider = 'google-places' AND external_id = 'ChIJAVoetfeipBIR1a1z3FTGCoY'
  );


INSERT INTO catalog.place_category_relations (place_id, category_id)
SELECT (SELECT id FROM catalog.places WHERE slug = 'mercado-de-la-boqueria' LIMIT 1), (SELECT id FROM catalog.place_categories WHERE slug = 'ponto-turistico' LIMIT 1)
WHERE (SELECT id FROM catalog.places WHERE slug = 'mercado-de-la-boqueria' LIMIT 1) IS NOT NULL AND (SELECT id FROM catalog.place_categories WHERE slug = 'ponto-turistico' LIMIT 1) IS NOT NULL
ON CONFLICT DO NOTHING;


INSERT INTO catalog.place_translations (place_id, locale, name, description)
SELECT (SELECT id FROM catalog.places WHERE slug = 'mercado-de-la-boqueria' LIMIT 1), 'pt-BR', 'Mercado de La Boqueria', 'Famoso mercado público coberto e movimentado, com produtos agrícolas, carnes, queijos e muitos outros itens.'
WHERE (SELECT id FROM catalog.places WHERE slug = 'mercado-de-la-boqueria' LIMIT 1) IS NOT NULL
ON CONFLICT DO NOTHING;


INSERT INTO catalog.place_addresses (place_id, line1, city_id)
SELECT (SELECT id FROM catalog.places WHERE slug = 'mercado-de-la-boqueria' LIMIT 1), 'La Rambla, 91, 08001 Barcelona, Espanha', p.city_id
FROM catalog.places p
WHERE p.id = (SELECT id FROM catalog.places WHERE slug = 'mercado-de-la-boqueria' LIMIT 1)
  AND NOT EXISTS (SELECT 1 FROM catalog.place_addresses a WHERE a.place_id = p.id);


INSERT INTO catalog.place_ratings_summary (place_id, average_rating, total_reviews)
SELECT (SELECT id FROM catalog.places WHERE slug = 'mercado-de-la-boqueria' LIMIT 1), 4.5, 207414
WHERE (SELECT id FROM catalog.places WHERE slug = 'mercado-de-la-boqueria' LIMIT 1) IS NOT NULL
ON CONFLICT (place_id) DO UPDATE
SET average_rating = EXCLUDED.average_rating,
    total_reviews = EXCLUDED.total_reviews,
    updated_at = now();


INSERT INTO catalog.places (id, city_id, slug, name, description, latitude, longitude, website_url, phone, status)
SELECT 'c33f89db-f17a-5abb-ac40-ee8010b89d53',
       (SELECT ci.id FROM geography.cities ci
          JOIN geography.countries co ON co.id = ci.country_id
         WHERE co.iso2 = 'ES' AND lower(ci.name) = lower('Madrid')
         LIMIT 1),
       'parque-do-retiro', 'Parque do Retiro', 'Extenso parque do século XIX com lago para barcos e jardim de rosas, além de numerosas fontes e estátuas.',
       40.41526, -3.684713, 'https://www.esmadrid.com/informacion-turistica/parque-del-retiro', NULL, 'active'
WHERE NOT EXISTS (SELECT 1 FROM catalog.places WHERE slug = 'parque-do-retiro')
  AND NOT EXISTS (
    SELECT 1 FROM catalog.place_external_references
    WHERE provider = 'google-places' AND external_id = 'ChIJe4IR9Z8oQg0RrqMktRYnbJ4'
  );


INSERT INTO catalog.place_external_references (place_id, provider, external_id, provider_metadata)
SELECT (SELECT id FROM catalog.places WHERE slug = 'parque-do-retiro' LIMIT 1), 'google-places', 'ChIJe4IR9Z8oQg0RrqMktRYnbJ4',
       jsonb_strip_nulls(jsonb_build_object(
         'usos_roteiros', 1,
         'fonte', 'myiatrip.travel_roteiros_activities',
         'photo_reference', 'AcnlKN339qX0jPO8_4NcBEhl1--mPpl_flQoXjrsAJxEdSFNGNbx9vaTqwUyqGzFjOxkPojEqWoSSlcBVVF96K5RjUThf6n3oO5Kbp3c6VA6xQKY6h9iVPiRAaiLA7BVmckU0qoOTbTRLxZoNQlbPnrc14r-AZ1gg-t_oYL1uWqDlGCAbetwMiyelGkLbFkDFCqcbAOsAHSnIKedXQrGrmTVvWaXvTm15S65cQeRFgeyrNYnMSZj341e6_Ce1kksTM0SkSg-3KFAG-tj36GiJVSNCSNRnlEiinDEu1YsVL6N-W0aLLqifpsx3KyF8g4JL5btTjtTJKGtTCKGMRmriRQMknVJwW5qvfpg7S0rHUOr74kCaudTm5sTPe23py4ytd1_pMcL9iRkwr0jZBW3EFZA2tdsFoun1kqBnauDtpcTx9U'
       ))
WHERE (SELECT id FROM catalog.places WHERE slug = 'parque-do-retiro' LIMIT 1) IS NOT NULL
  AND NOT EXISTS (
    SELECT 1 FROM catalog.place_external_references
    WHERE provider = 'google-places' AND external_id = 'ChIJe4IR9Z8oQg0RrqMktRYnbJ4'
  );


INSERT INTO catalog.place_category_relations (place_id, category_id)
SELECT (SELECT id FROM catalog.places WHERE slug = 'parque-do-retiro' LIMIT 1), (SELECT id FROM catalog.place_categories WHERE slug = 'ponto-turistico' LIMIT 1)
WHERE (SELECT id FROM catalog.places WHERE slug = 'parque-do-retiro' LIMIT 1) IS NOT NULL AND (SELECT id FROM catalog.place_categories WHERE slug = 'ponto-turistico' LIMIT 1) IS NOT NULL
ON CONFLICT DO NOTHING;


INSERT INTO catalog.place_translations (place_id, locale, name, description)
SELECT (SELECT id FROM catalog.places WHERE slug = 'parque-do-retiro' LIMIT 1), 'pt-BR', 'Parque do Retiro', 'Extenso parque do século XIX com lago para barcos e jardim de rosas, além de numerosas fontes e estátuas.'
WHERE (SELECT id FROM catalog.places WHERE slug = 'parque-do-retiro' LIMIT 1) IS NOT NULL
ON CONFLICT DO NOTHING;


INSERT INTO catalog.place_addresses (place_id, line1, city_id)
SELECT (SELECT id FROM catalog.places WHERE slug = 'parque-do-retiro' LIMIT 1), 'Plaza de la Independencia, 7, 28001 Madrid, Espanha', p.city_id
FROM catalog.places p
WHERE p.id = (SELECT id FROM catalog.places WHERE slug = 'parque-do-retiro' LIMIT 1)
  AND NOT EXISTS (SELECT 1 FROM catalog.place_addresses a WHERE a.place_id = p.id);


INSERT INTO catalog.place_ratings_summary (place_id, average_rating, total_reviews)
SELECT (SELECT id FROM catalog.places WHERE slug = 'parque-do-retiro' LIMIT 1), 4.8, 208075
WHERE (SELECT id FROM catalog.places WHERE slug = 'parque-do-retiro' LIMIT 1) IS NOT NULL
ON CONFLICT (place_id) DO UPDATE
SET average_rating = EXCLUDED.average_rating,
    total_reviews = EXCLUDED.total_reviews,
    updated_at = now();


INSERT INTO catalog.places (id, city_id, slug, name, description, latitude, longitude, website_url, phone, status)
SELECT '481482da-4827-5abd-9b27-08dcea2d0f4f',
       (SELECT ci.id FROM geography.cities ci
          JOIN geography.countries co ON co.id = ci.country_id
         WHERE co.iso2 = 'GB' AND lower(ci.name) = lower('London')
         LIMIT 1),
       'london-eye', 'London Eye', 'Termine o dia com um passeio romântico na London Eye, a famosa roda-gigante de Londres. À noite, a cidade se ilumina, proporcionando vistas deslumbrantes da paisagem urbana. A experiência é perfeita para casais, oferecendo momentos de contemplação e beleza enquanto você aprecia as luzes da cidade a partir de uma das melhores vistas panorâmicas de Londres.',
       51.503324, -0.1195, 'https://www.londoneye.com/', '020 7967 8021', 'active'
WHERE NOT EXISTS (SELECT 1 FROM catalog.places WHERE slug = 'london-eye')
  AND NOT EXISTS (
    SELECT 1 FROM catalog.place_external_references
    WHERE provider = 'google-places' AND external_id = 'ChIJc2nSALkEdkgRkuoJJBfzkUI'
  );


INSERT INTO catalog.place_external_references (place_id, provider, external_id, provider_metadata)
SELECT (SELECT id FROM catalog.places WHERE slug = 'london-eye' LIMIT 1), 'google-places', 'ChIJc2nSALkEdkgRkuoJJBfzkUI',
       jsonb_strip_nulls(jsonb_build_object(
         'usos_roteiros', 8,
         'fonte', 'myiatrip.travel_roteiros_activities',
         'photo_reference', 'AcnlKN0y9qzjFxZ1XUXd34VMRzkpCN0aJyPbtjOq-WwiEGg33HJkXEgeP-rTiGeYxqTuVrxmLCNEno5vLXTPznnU2N4_5qtBO04JaaG_hykezEYT7NDqsERoylzADQ2FBt4pQpMdNbYWLGa4KgLblba509jb15IBkDfuB3C8BoS_ETSHAgJKYbpJ1qLviUqAUQv4we5eVOOnFw35gLe9sDi6WOI8npccVnoWz-QsCimmZJKaWa4eMWyrewqzkLPwxzlNKR-OKE07AS0DNcSDss1XMapLhcIAvJdWvYTVe87RY-ObPKbOXIIs5ZTpu4AiCvgHjDCp80xC8g66LbjyJdlfSArHQUJhgcNXT_4Hml-LZJY_EOenl-D5XfWoUBFEhGJQ1UVQS6wUXnW-dMYiO1a8EtS4cW7Ve9wPVwPnfF-HejQ'
       ))
WHERE (SELECT id FROM catalog.places WHERE slug = 'london-eye' LIMIT 1) IS NOT NULL
  AND NOT EXISTS (
    SELECT 1 FROM catalog.place_external_references
    WHERE provider = 'google-places' AND external_id = 'ChIJc2nSALkEdkgRkuoJJBfzkUI'
  );


INSERT INTO catalog.place_category_relations (place_id, category_id)
SELECT (SELECT id FROM catalog.places WHERE slug = 'london-eye' LIMIT 1), (SELECT id FROM catalog.place_categories WHERE slug = 'ponto-turistico' LIMIT 1)
WHERE (SELECT id FROM catalog.places WHERE slug = 'london-eye' LIMIT 1) IS NOT NULL AND (SELECT id FROM catalog.place_categories WHERE slug = 'ponto-turistico' LIMIT 1) IS NOT NULL
ON CONFLICT DO NOTHING;


INSERT INTO catalog.place_translations (place_id, locale, name, description)
SELECT (SELECT id FROM catalog.places WHERE slug = 'london-eye' LIMIT 1), 'pt-BR', 'London Eye', 'Termine o dia com um passeio romântico na London Eye, a famosa roda-gigante de Londres. À noite, a cidade se ilumina, proporcionando vistas deslumbrantes da paisagem urbana. A experiência é perfeita para casais, oferecendo momentos de contemplação e beleza enquanto você aprecia as luzes da cidade a partir de uma das melhores vistas panorâmicas de Londres.'
WHERE (SELECT id FROM catalog.places WHERE slug = 'london-eye' LIMIT 1) IS NOT NULL
ON CONFLICT DO NOTHING;


INSERT INTO catalog.place_addresses (place_id, line1, city_id)
SELECT (SELECT id FROM catalog.places WHERE slug = 'london-eye' LIMIT 1), 'Riverside Building, County Hall, Westminster Bridge Rd, London SE1 7PB, Reino Unido', p.city_id
FROM catalog.places p
WHERE p.id = (SELECT id FROM catalog.places WHERE slug = 'london-eye' LIMIT 1)
  AND NOT EXISTS (SELECT 1 FROM catalog.place_addresses a WHERE a.place_id = p.id);


INSERT INTO catalog.place_ratings_summary (place_id, average_rating, total_reviews)
SELECT (SELECT id FROM catalog.places WHERE slug = 'london-eye' LIMIT 1), 4.5, 197457
WHERE (SELECT id FROM catalog.places WHERE slug = 'london-eye' LIMIT 1) IS NOT NULL
ON CONFLICT (place_id) DO UPDATE
SET average_rating = EXCLUDED.average_rating,
    total_reviews = EXCLUDED.total_reviews,
    updated_at = now();


INSERT INTO catalog.places (id, city_id, slug, name, description, latitude, longitude, website_url, phone, status)
SELECT '75f27cba-a313-55e3-96c0-cdc4f9564b6f',
       (SELECT ci.id FROM geography.cities ci
          JOIN geography.countries co ON co.id = ci.country_id
         WHERE co.iso2 = 'IT' AND lower(ci.name) = lower('Rome')
         LIMIT 1),
       'museus-vaticanos', 'Museus Vaticanos', 'Diversas galerias de obras-primas clássicas e renascentistas, além dos afrescos da Capela Sistina.',
       41.906487, 12.453629, 'https://www.museivaticani.va/content/museivaticani/it.html', '06 6988 3145', 'active'
WHERE NOT EXISTS (SELECT 1 FROM catalog.places WHERE slug = 'museus-vaticanos')
  AND NOT EXISTS (
    SELECT 1 FROM catalog.place_external_references
    WHERE provider = 'google-places' AND external_id = 'ChIJKcGbg2NgLxMRthZkUqDs4M8'
  );


INSERT INTO catalog.place_external_references (place_id, provider, external_id, provider_metadata)
SELECT (SELECT id FROM catalog.places WHERE slug = 'museus-vaticanos' LIMIT 1), 'google-places', 'ChIJKcGbg2NgLxMRthZkUqDs4M8',
       jsonb_strip_nulls(jsonb_build_object(
         'usos_roteiros', 4,
         'fonte', 'myiatrip.travel_roteiros_activities',
         'photo_reference', 'AcnlKN3LWQldtVNiZRJ5ZSObvx3yX1FJWEx3UQ2gjHugaclZ5K19VLMs2nqAPzj1AJx2ZC-hrJMnVgOx8Qe7lpCG3szrjNB-G6aDhP7vvFbucS_030UaQ_kOeakc_oeJQOcRd_YJpRFhw-bEbYPk_B_2DNPfAAOlQ2jMA8fJThdSqhv-bOlDTdCtL5obyl_r6TApVTZKL5-bC3F2piU8PvJ40-HpoCZRnPfWWL39qYM8A-Au-r79fhDWlw3AOYhKndUMIv2-nNgJjeHGhW_TGZVzQfjiY8Bgnnvn3g5PxSd8QvGAUmp1UDI6NZxFFE1dRHPNrowca6IsER6OexarZy5IRe9oTfs7gCvmwq3oA9nDG8o6vHqVzjhSn3a2NdZvoKCj1A50qEeCIYIkcY_TIvalf8Gju9S7_QlnAfZzhSd-BF6g-kcr'
       ))
WHERE (SELECT id FROM catalog.places WHERE slug = 'museus-vaticanos' LIMIT 1) IS NOT NULL
  AND NOT EXISTS (
    SELECT 1 FROM catalog.place_external_references
    WHERE provider = 'google-places' AND external_id = 'ChIJKcGbg2NgLxMRthZkUqDs4M8'
  );


INSERT INTO catalog.place_category_relations (place_id, category_id)
SELECT (SELECT id FROM catalog.places WHERE slug = 'museus-vaticanos' LIMIT 1), (SELECT id FROM catalog.place_categories WHERE slug = 'ponto-turistico' LIMIT 1)
WHERE (SELECT id FROM catalog.places WHERE slug = 'museus-vaticanos' LIMIT 1) IS NOT NULL AND (SELECT id FROM catalog.place_categories WHERE slug = 'ponto-turistico' LIMIT 1) IS NOT NULL
ON CONFLICT DO NOTHING;


INSERT INTO catalog.place_translations (place_id, locale, name, description)
SELECT (SELECT id FROM catalog.places WHERE slug = 'museus-vaticanos' LIMIT 1), 'pt-BR', 'Museus Vaticanos', 'Diversas galerias de obras-primas clássicas e renascentistas, além dos afrescos da Capela Sistina.'
WHERE (SELECT id FROM catalog.places WHERE slug = 'museus-vaticanos' LIMIT 1) IS NOT NULL
ON CONFLICT DO NOTHING;


INSERT INTO catalog.place_addresses (place_id, line1, city_id)
SELECT (SELECT id FROM catalog.places WHERE slug = 'museus-vaticanos' LIMIT 1), 'Viale Vaticano, 00165 Roma RM, Itália', p.city_id
FROM catalog.places p
WHERE p.id = (SELECT id FROM catalog.places WHERE slug = 'museus-vaticanos' LIMIT 1)
  AND NOT EXISTS (SELECT 1 FROM catalog.place_addresses a WHERE a.place_id = p.id);


INSERT INTO catalog.place_ratings_summary (place_id, average_rating, total_reviews)
SELECT (SELECT id FROM catalog.places WHERE slug = 'museus-vaticanos' LIMIT 1), 4.6, 200484
WHERE (SELECT id FROM catalog.places WHERE slug = 'museus-vaticanos' LIMIT 1) IS NOT NULL
ON CONFLICT (place_id) DO UPDATE
SET average_rating = EXCLUDED.average_rating,
    total_reviews = EXCLUDED.total_reviews,
    updated_at = now();


INSERT INTO catalog.places (id, city_id, slug, name, description, latitude, longitude, website_url, phone, status)
SELECT '753d3262-eacf-5a46-9cf8-5911b80e21c1',
       (SELECT ci.id FROM geography.cities ci
          JOIN geography.countries co ON co.id = ci.country_id
         WHERE co.iso2 = 'ES' AND lower(ci.name) = lower('Barcelona')
         LIMIT 1),
       'casa-batllo', 'Casa Batlló', 'Fantástico bloco de apartamentos curvo criado pelo arquiteto Antoni Gaudí, hoje transformado em museu.',
       41.3917, 2.1649, 'https://www.casabatllo.es/', '932 16 03 06', 'active'
WHERE NOT EXISTS (SELECT 1 FROM catalog.places WHERE slug = 'casa-batllo')
  AND NOT EXISTS (
    SELECT 1 FROM catalog.place_external_references
    WHERE provider = 'google-places' AND external_id = 'ChIJYUFLSe2ipBIRD04uni940kA'
  );


INSERT INTO catalog.place_external_references (place_id, provider, external_id, provider_metadata)
SELECT (SELECT id FROM catalog.places WHERE slug = 'casa-batllo' LIMIT 1), 'google-places', 'ChIJYUFLSe2ipBIRD04uni940kA',
       jsonb_strip_nulls(jsonb_build_object(
         'usos_roteiros', 2,
         'fonte', 'myiatrip.travel_roteiros_activities',
         'photo_reference', 'ATCDNfUA9V_DFTgVmnqSQ5lKkP4fpfS6odlPrEfbh0QcAI0L0FR_1xG0_p8XgGin0PXrvokPNpYEwpZ1-QUY5Qh_xD7-hbC0hF_fKqbanLt_BGHeT9LlOgkx7cpd2vHkDCZ1VTFzzADQTzUOWjzOeSPjQi8yom-A1oI211AuHZPDcotOWwXNFxVaiDaLubNz0oJk1zM9JqpOwOKldCrTqMl8Q9WSOKFZfJcXQR5XDb6pU1z4o-oQFAO1QExU3JbdvhaPmwIpxlCpNExlYCC1_hgL1Av51DCqZluZZ0sfVecfRN3hcarcQZGPjXmb-_OUzX5yBOcCSObDGYHON16uUmsaF5b6mtmvykB1OsZnwutqg84P5QyhMeM6fngjmBcCoG_y3qlSwpOKS0POmL22tj-9sTt40DJNtrc8qR0'
       ))
WHERE (SELECT id FROM catalog.places WHERE slug = 'casa-batllo' LIMIT 1) IS NOT NULL
  AND NOT EXISTS (
    SELECT 1 FROM catalog.place_external_references
    WHERE provider = 'google-places' AND external_id = 'ChIJYUFLSe2ipBIRD04uni940kA'
  );


INSERT INTO catalog.place_category_relations (place_id, category_id)
SELECT (SELECT id FROM catalog.places WHERE slug = 'casa-batllo' LIMIT 1), (SELECT id FROM catalog.place_categories WHERE slug = 'ponto-turistico' LIMIT 1)
WHERE (SELECT id FROM catalog.places WHERE slug = 'casa-batllo' LIMIT 1) IS NOT NULL AND (SELECT id FROM catalog.place_categories WHERE slug = 'ponto-turistico' LIMIT 1) IS NOT NULL
ON CONFLICT DO NOTHING;


INSERT INTO catalog.place_translations (place_id, locale, name, description)
SELECT (SELECT id FROM catalog.places WHERE slug = 'casa-batllo' LIMIT 1), 'pt-BR', 'Casa Batlló', 'Fantástico bloco de apartamentos curvo criado pelo arquiteto Antoni Gaudí, hoje transformado em museu.'
WHERE (SELECT id FROM catalog.places WHERE slug = 'casa-batllo' LIMIT 1) IS NOT NULL
ON CONFLICT DO NOTHING;


INSERT INTO catalog.place_addresses (place_id, line1, city_id)
SELECT (SELECT id FROM catalog.places WHERE slug = 'casa-batllo' LIMIT 1), 'Passeig de Gràcia, 43, 08007 Barcelona, Espanha', p.city_id
FROM catalog.places p
WHERE p.id = (SELECT id FROM catalog.places WHERE slug = 'casa-batllo' LIMIT 1)
  AND NOT EXISTS (SELECT 1 FROM catalog.place_addresses a WHERE a.place_id = p.id);


INSERT INTO catalog.place_ratings_summary (place_id, average_rating, total_reviews)
SELECT (SELECT id FROM catalog.places WHERE slug = 'casa-batllo' LIMIT 1), 4.7, 198382
WHERE (SELECT id FROM catalog.places WHERE slug = 'casa-batllo' LIMIT 1) IS NOT NULL
ON CONFLICT (place_id) DO UPDATE
SET average_rating = EXCLUDED.average_rating,
    total_reviews = EXCLUDED.total_reviews,
    updated_at = now();


INSERT INTO catalog.places (id, city_id, slug, name, description, latitude, longitude, website_url, phone, status)
SELECT '272de645-e14e-5c3e-bc66-543d4bcde732',
       (SELECT ci.id FROM geography.cities ci
          JOIN geography.countries co ON co.id = ci.country_id
         WHERE co.iso2 = 'IT' AND lower(ci.name) = lower('Milan')
         LIMIT 1),
       'duomo-di-milano', 'Duomo di Milano', 'Uma das maiores catedrais do mundo, esta impressionante obra-prima levou mais de 600 anos para ser construída.',
       45.4642, 9.1916, 'https://www.duomomilano.it/', '02 361691', 'active'
WHERE NOT EXISTS (SELECT 1 FROM catalog.places WHERE slug = 'duomo-di-milano')
  AND NOT EXISTS (
    SELECT 1 FROM catalog.place_external_references
    WHERE provider = 'google-places' AND external_id = 'ChIJoTZGw67GhkcREy4aECdOf6s'
  );


INSERT INTO catalog.place_external_references (place_id, provider, external_id, provider_metadata)
SELECT (SELECT id FROM catalog.places WHERE slug = 'duomo-di-milano' LIMIT 1), 'google-places', 'ChIJoTZGw67GhkcREy4aECdOf6s',
       jsonb_strip_nulls(jsonb_build_object(
         'usos_roteiros', 1,
         'fonte', 'myiatrip.travel_roteiros_activities',
         'photo_reference', 'AcnlKN1J3rhn2d2Vr3N6cgue2x1YNevZv4zhldNM6QgOD9xzoOAFgN_iaNpymdhv3O3_W7wZ979Izz-MsN4weIqcVCR3RjqSehTaVGOojwkePKKglVVdI4cEygountdDuk3pWDiHBWfVkds4wsUqhLMkwOmzOuEnxe41RL2_-6zp7XE3MAqKU523K7hez9kWYJt7Bd3k1q6wfQFVW_6JYKcsUGB9hwjvluCkq78qqfHuyVKLruH1R0Qt9uQLoiF1vfbsgXZCRoJMlz9tFWMVgR3Wfn6yAbQWWXbjEfMQQCp_QhO7gmUYe3u5LH64x0JWZMKqXS7cX4i6_Z6aVYfl5ZqOPwCdX6YFa2N06POoIPwK15Y4TQ-gsD4pux7THTLRVz3cvivr6QUTHbV30CarkqjyhgFph4JmzQuvDPyvJFCfeACRuSGK2HRRX4b9o9JRGHw3'
       ))
WHERE (SELECT id FROM catalog.places WHERE slug = 'duomo-di-milano' LIMIT 1) IS NOT NULL
  AND NOT EXISTS (
    SELECT 1 FROM catalog.place_external_references
    WHERE provider = 'google-places' AND external_id = 'ChIJoTZGw67GhkcREy4aECdOf6s'
  );


INSERT INTO catalog.place_category_relations (place_id, category_id)
SELECT (SELECT id FROM catalog.places WHERE slug = 'duomo-di-milano' LIMIT 1), (SELECT id FROM catalog.place_categories WHERE slug = 'ponto-turistico' LIMIT 1)
WHERE (SELECT id FROM catalog.places WHERE slug = 'duomo-di-milano' LIMIT 1) IS NOT NULL AND (SELECT id FROM catalog.place_categories WHERE slug = 'ponto-turistico' LIMIT 1) IS NOT NULL
ON CONFLICT DO NOTHING;


INSERT INTO catalog.place_translations (place_id, locale, name, description)
SELECT (SELECT id FROM catalog.places WHERE slug = 'duomo-di-milano' LIMIT 1), 'pt-BR', 'Duomo di Milano', 'Uma das maiores catedrais do mundo, esta impressionante obra-prima levou mais de 600 anos para ser construída.'
WHERE (SELECT id FROM catalog.places WHERE slug = 'duomo-di-milano' LIMIT 1) IS NOT NULL
ON CONFLICT DO NOTHING;


INSERT INTO catalog.place_addresses (place_id, line1, city_id)
SELECT (SELECT id FROM catalog.places WHERE slug = 'duomo-di-milano' LIMIT 1), 'Piazza del Duomo, 20122 Milano MI, Itália', p.city_id
FROM catalog.places p
WHERE p.id = (SELECT id FROM catalog.places WHERE slug = 'duomo-di-milano' LIMIT 1)
  AND NOT EXISTS (SELECT 1 FROM catalog.place_addresses a WHERE a.place_id = p.id);


INSERT INTO catalog.place_ratings_summary (place_id, average_rating, total_reviews)
SELECT (SELECT id FROM catalog.places WHERE slug = 'duomo-di-milano' LIMIT 1), 4.8, 195536
WHERE (SELECT id FROM catalog.places WHERE slug = 'duomo-di-milano' LIMIT 1) IS NOT NULL
ON CONFLICT (place_id) DO UPDATE
SET average_rating = EXCLUDED.average_rating,
    total_reviews = EXCLUDED.total_reviews,
    updated_at = now();


INSERT INTO catalog.places (id, city_id, slug, name, description, latitude, longitude, website_url, phone, status)
SELECT 'cadbaca9-5b5c-547f-a14d-f7ec67be0d11',
       (SELECT ci.id FROM geography.cities ci
          JOIN geography.countries co ON co.id = ci.country_id
         WHERE co.iso2 = 'GB' AND lower(ci.name) = lower('London')
         LIMIT 1),
       'palacio-de-buckingham', 'Palácio de Buckingham', 'Os visitantes conhecem as luxuosas salas particulares e públicas do palácio e assistem à troca da guarda.',
       51.5014, -0.14189, 'https://www.rct.uk/visit/buckingham-palace', '0303 123 7300', 'active'
WHERE NOT EXISTS (SELECT 1 FROM catalog.places WHERE slug = 'palacio-de-buckingham')
  AND NOT EXISTS (
    SELECT 1 FROM catalog.place_external_references
    WHERE provider = 'google-places' AND external_id = 'ChIJtV5bzSAFdkgRpwLZFPWrJgo'
  );


INSERT INTO catalog.place_external_references (place_id, provider, external_id, provider_metadata)
SELECT (SELECT id FROM catalog.places WHERE slug = 'palacio-de-buckingham' LIMIT 1), 'google-places', 'ChIJtV5bzSAFdkgRpwLZFPWrJgo',
       jsonb_strip_nulls(jsonb_build_object(
         'usos_roteiros', 4,
         'fonte', 'myiatrip.travel_roteiros_activities',
         'photo_reference', 'AcnlKN2fXXFS90WQ_4OImPkK2rSS7EwBi9YgPweeCZTf6OAdAsTS4Er4CWO728-CudfFhxaVFMDbzB782WyIKI9zmpX8Nhe_kY_1tqaB8N4awHeIpWT1Qm3mkul0Qpopf3HHRpwxHSH0wD0Mzcs5zUoDzsMWiMcA0RKPaAOZ6hIefYr3KN1YV5WVZnNmVxIdDkgvXCQECn1hMwEopB8d6WIW4cX5eAMvl5eju9QkIAE2Zs-wARl71jHjv0voRhXyFHTiV1YpYfpCY5F0diYHIISr3QTnQrEw0uqrNmDi0QquV-vU_R1A7n0ZMPbDt_WFKuAVXX4W0_vfMVfdJG0g4IgY0eq2mkJpG1O_oAThleir9fC-Ny8pMhQVvOYxVStsLBu3mc3XSCfVFnxdWk3JqclHe2Y2ik3BiW9ZyQs8L87i47v1NXJ5'
       ))
WHERE (SELECT id FROM catalog.places WHERE slug = 'palacio-de-buckingham' LIMIT 1) IS NOT NULL
  AND NOT EXISTS (
    SELECT 1 FROM catalog.place_external_references
    WHERE provider = 'google-places' AND external_id = 'ChIJtV5bzSAFdkgRpwLZFPWrJgo'
  );


INSERT INTO catalog.place_category_relations (place_id, category_id)
SELECT (SELECT id FROM catalog.places WHERE slug = 'palacio-de-buckingham' LIMIT 1), (SELECT id FROM catalog.place_categories WHERE slug = 'ponto-turistico' LIMIT 1)
WHERE (SELECT id FROM catalog.places WHERE slug = 'palacio-de-buckingham' LIMIT 1) IS NOT NULL AND (SELECT id FROM catalog.place_categories WHERE slug = 'ponto-turistico' LIMIT 1) IS NOT NULL
ON CONFLICT DO NOTHING;


INSERT INTO catalog.place_translations (place_id, locale, name, description)
SELECT (SELECT id FROM catalog.places WHERE slug = 'palacio-de-buckingham' LIMIT 1), 'pt-BR', 'Palácio de Buckingham', 'Os visitantes conhecem as luxuosas salas particulares e públicas do palácio e assistem à troca da guarda.'
WHERE (SELECT id FROM catalog.places WHERE slug = 'palacio-de-buckingham' LIMIT 1) IS NOT NULL
ON CONFLICT DO NOTHING;


INSERT INTO catalog.place_addresses (place_id, line1, city_id)
SELECT (SELECT id FROM catalog.places WHERE slug = 'palacio-de-buckingham' LIMIT 1), 'Westminster, Londres SW1A 1AA, Reino Unido', p.city_id
FROM catalog.places p
WHERE p.id = (SELECT id FROM catalog.places WHERE slug = 'palacio-de-buckingham' LIMIT 1)
  AND NOT EXISTS (SELECT 1 FROM catalog.place_addresses a WHERE a.place_id = p.id);


INSERT INTO catalog.place_ratings_summary (place_id, average_rating, total_reviews)
SELECT (SELECT id FROM catalog.places WHERE slug = 'palacio-de-buckingham' LIMIT 1), 4.5, 188951
WHERE (SELECT id FROM catalog.places WHERE slug = 'palacio-de-buckingham' LIMIT 1) IS NOT NULL
ON CONFLICT (place_id) DO UPDATE
SET average_rating = EXCLUDED.average_rating,
    total_reviews = EXCLUDED.total_reviews,
    updated_at = now();


INSERT INTO catalog.places (id, city_id, slug, name, description, latitude, longitude, website_url, phone, status)
SELECT '6c15a70c-519c-5d50-9e78-a8890f023352',
       (SELECT ci.id FROM geography.cities ci
          JOIN geography.countries co ON co.id = ci.country_id
         WHERE co.iso2 = 'IT' AND lower(ci.name) = lower('Pisa')
         LIMIT 1),
       'torre-de-pisa', 'Torre de Pisa', 'Torre do século XIV detalhadamente decorada (56 metros em seu ponto mais alto) com uma inclinação mundialmente famosa.',
       43.7229, 10.3966, 'https://www.opapisa.it/visita/torre-pendente/', '050 835011', 'active'
WHERE NOT EXISTS (SELECT 1 FROM catalog.places WHERE slug = 'torre-de-pisa')
  AND NOT EXISTS (
    SELECT 1 FROM catalog.place_external_references
    WHERE provider = 'google-places' AND external_id = 'ChIJzYhOxKaR1RIRA_xU1bGp7DI'
  );


INSERT INTO catalog.place_external_references (place_id, provider, external_id, provider_metadata)
SELECT (SELECT id FROM catalog.places WHERE slug = 'torre-de-pisa' LIMIT 1), 'google-places', 'ChIJzYhOxKaR1RIRA_xU1bGp7DI',
       jsonb_strip_nulls(jsonb_build_object(
         'usos_roteiros', 2,
         'fonte', 'myiatrip.travel_roteiros_activities',
         'photo_reference', 'AU_ZVEHJ5o9aPPHbYyx3pJzst6hN_ypbqUbpJqFWRxbobRhl90-THafUb9ofrW4CP9dCMcUIYvieDjuFefJqgyXNFtNm4j76LKjkfmg6MJq2xLh4gRZMVRSQ84jYXgxDYFX22IeI4JRzC7lnk3ud5KkXirykkphVi3zDUHenzHR58X7041ynCdPyu9OUSRhiKJ9gEBlJ0e-RxDlKmokwVa7POWaSmlYI6AsUo_hfnoSXFZqyRx6uIMpW6k7ucFSq_8xskgiKxMUtkzHgIakWwfDobEBvIO28nhfvbCOJKRXq8qGc7a6XxUwTbj-CWQwPbAWHeWsP7uoTObAyPevQwFd8LWfzDnX_f-wL7oZJ5SbbNZC-gbDCULENqmCKkvL-XdtQkWFuy9_8BRUXXk_2TbGod78guz-Is7Bpyn2rCcApYmc'
       ))
WHERE (SELECT id FROM catalog.places WHERE slug = 'torre-de-pisa' LIMIT 1) IS NOT NULL
  AND NOT EXISTS (
    SELECT 1 FROM catalog.place_external_references
    WHERE provider = 'google-places' AND external_id = 'ChIJzYhOxKaR1RIRA_xU1bGp7DI'
  );


INSERT INTO catalog.place_category_relations (place_id, category_id)
SELECT (SELECT id FROM catalog.places WHERE slug = 'torre-de-pisa' LIMIT 1), (SELECT id FROM catalog.place_categories WHERE slug = 'ponto-turistico' LIMIT 1)
WHERE (SELECT id FROM catalog.places WHERE slug = 'torre-de-pisa' LIMIT 1) IS NOT NULL AND (SELECT id FROM catalog.place_categories WHERE slug = 'ponto-turistico' LIMIT 1) IS NOT NULL
ON CONFLICT DO NOTHING;


INSERT INTO catalog.place_translations (place_id, locale, name, description)
SELECT (SELECT id FROM catalog.places WHERE slug = 'torre-de-pisa' LIMIT 1), 'pt-BR', 'Torre de Pisa', 'Torre do século XIV detalhadamente decorada (56 metros em seu ponto mais alto) com uma inclinação mundialmente famosa.'
WHERE (SELECT id FROM catalog.places WHERE slug = 'torre-de-pisa' LIMIT 1) IS NOT NULL
ON CONFLICT DO NOTHING;


INSERT INTO catalog.place_addresses (place_id, line1, city_id)
SELECT (SELECT id FROM catalog.places WHERE slug = 'torre-de-pisa' LIMIT 1), 'Piazza dei Miracoli, 56126 Pisa PI, Itália', p.city_id
FROM catalog.places p
WHERE p.id = (SELECT id FROM catalog.places WHERE slug = 'torre-de-pisa' LIMIT 1)
  AND NOT EXISTS (SELECT 1 FROM catalog.place_addresses a WHERE a.place_id = p.id);


INSERT INTO catalog.place_ratings_summary (place_id, average_rating, total_reviews)
SELECT (SELECT id FROM catalog.places WHERE slug = 'torre-de-pisa' LIMIT 1), 4.7, 189747
WHERE (SELECT id FROM catalog.places WHERE slug = 'torre-de-pisa' LIMIT 1) IS NOT NULL
ON CONFLICT (place_id) DO UPDATE
SET average_rating = EXCLUDED.average_rating,
    total_reviews = EXCLUDED.total_reviews,
    updated_at = now();


INSERT INTO catalog.places (id, city_id, slug, name, description, latitude, longitude, website_url, phone, status)
SELECT 'b05863dc-a84f-55c0-a788-742d6eda526f',
       (SELECT ci.id FROM geography.cities ci
          JOIN geography.countries co ON co.id = ci.country_id
         WHERE co.iso2 = 'GB' AND lower(ci.name) = lower('London')
         LIMIT 1),
       'museu-britanico', 'Museu Britânico', 'Grande museu de antiguidades do mundo todo, incluindo múmias egípcias e esculturas gregas.',
       51.519413, -0.126956, 'https://www.britishmuseum.org/', '020 7323 8000', 'active'
WHERE NOT EXISTS (SELECT 1 FROM catalog.places WHERE slug = 'museu-britanico')
  AND NOT EXISTS (
    SELECT 1 FROM catalog.place_external_references
    WHERE provider = 'google-places' AND external_id = 'ChIJB9OTMDIbdkgRp0JWbQGZsS8'
  );


INSERT INTO catalog.place_external_references (place_id, provider, external_id, provider_metadata)
SELECT (SELECT id FROM catalog.places WHERE slug = 'museu-britanico' LIMIT 1), 'google-places', 'ChIJB9OTMDIbdkgRp0JWbQGZsS8',
       jsonb_strip_nulls(jsonb_build_object(
         'usos_roteiros', 10,
         'fonte', 'myiatrip.travel_roteiros_activities',
         'photo_reference', 'AcnlKN1MU4llXLh9JLfKSeivB0Xh1Hv7l_GdRt8zKg_RmwI6iNU8YL_IHDfmIChMV3WTwM6fK0_-DNScMuzz0hnSVBGGpBGI9S7d3mMTuKZ4ppi3dZj1gwJtFDQoP26-0bNHEUgu8YNb5_C2usrkruY_L19c1ZnmGJhGPJ990_zzM0lmQllow5k0rOcicm878iXPC6vaP4ZVnq93DI3hZ0Ani4TDVA8YdScPSLww3dmPhG37R2ooad1pXSTOvOiu0w1OhyeZR_z2X_aIhKopa1wrLt7mEWZ97o6DQ0KD9PoYJRumXUHCkJzkbwC0Y-8ICamDprhZHq_3EXDBvQM6dT9Olh0XtGugXPnr3CkfAwW4I6vea3D0eQGVFO4UXkZkwwmUftvm0wrgjt2yWAXlN9loSoMgtLnerEhBNCCSumqEC7081SoM'
       ))
WHERE (SELECT id FROM catalog.places WHERE slug = 'museu-britanico' LIMIT 1) IS NOT NULL
  AND NOT EXISTS (
    SELECT 1 FROM catalog.place_external_references
    WHERE provider = 'google-places' AND external_id = 'ChIJB9OTMDIbdkgRp0JWbQGZsS8'
  );


INSERT INTO catalog.place_category_relations (place_id, category_id)
SELECT (SELECT id FROM catalog.places WHERE slug = 'museu-britanico' LIMIT 1), (SELECT id FROM catalog.place_categories WHERE slug = 'ponto-turistico' LIMIT 1)
WHERE (SELECT id FROM catalog.places WHERE slug = 'museu-britanico' LIMIT 1) IS NOT NULL AND (SELECT id FROM catalog.place_categories WHERE slug = 'ponto-turistico' LIMIT 1) IS NOT NULL
ON CONFLICT DO NOTHING;


INSERT INTO catalog.place_translations (place_id, locale, name, description)
SELECT (SELECT id FROM catalog.places WHERE slug = 'museu-britanico' LIMIT 1), 'pt-BR', 'Museu Britânico', 'Grande museu de antiguidades do mundo todo, incluindo múmias egípcias e esculturas gregas.'
WHERE (SELECT id FROM catalog.places WHERE slug = 'museu-britanico' LIMIT 1) IS NOT NULL
ON CONFLICT DO NOTHING;


INSERT INTO catalog.place_addresses (place_id, line1, city_id)
SELECT (SELECT id FROM catalog.places WHERE slug = 'museu-britanico' LIMIT 1), 'Great Russell St, Londres WC1B 3DG, Reino Unido', p.city_id
FROM catalog.places p
WHERE p.id = (SELECT id FROM catalog.places WHERE slug = 'museu-britanico' LIMIT 1)
  AND NOT EXISTS (SELECT 1 FROM catalog.place_addresses a WHERE a.place_id = p.id);


INSERT INTO catalog.place_ratings_summary (place_id, average_rating, total_reviews)
SELECT (SELECT id FROM catalog.places WHERE slug = 'museu-britanico' LIMIT 1), 4.7, 170307
WHERE (SELECT id FROM catalog.places WHERE slug = 'museu-britanico' LIMIT 1) IS NOT NULL
ON CONFLICT (place_id) DO UPDATE
SET average_rating = EXCLUDED.average_rating,
    total_reviews = EXCLUDED.total_reviews,
    updated_at = now();


INSERT INTO catalog.places (id, city_id, slug, name, description, latitude, longitude, website_url, phone, status)
SELECT '5a58d222-e2e7-5455-8c85-efd89533d91d',
       (SELECT ci.id FROM geography.cities ci
          JOIN geography.countries co ON co.id = ci.country_id
         WHERE co.iso2 = 'FR' AND lower(ci.name) = lower('Versailles')
         LIMIT 1),
       'palacio-de-versalhes', 'Palácio de Versalhes', 'Imenso palácio do século XVIII com apartamentos dourados, Sala de Espelhos com candelabros e espetáculo de fontes.',
       48.804865, 2.120355, 'https://www.chateauversailles.fr/', '01 30 83 78 00', 'active'
WHERE NOT EXISTS (SELECT 1 FROM catalog.places WHERE slug = 'palacio-de-versalhes')
  AND NOT EXISTS (
    SELECT 1 FROM catalog.place_external_references
    WHERE provider = 'google-places' AND external_id = 'ChIJdUyx15R95kcRj85ZX8H8OAU'
  );


INSERT INTO catalog.place_external_references (place_id, provider, external_id, provider_metadata)
SELECT (SELECT id FROM catalog.places WHERE slug = 'palacio-de-versalhes' LIMIT 1), 'google-places', 'ChIJdUyx15R95kcRj85ZX8H8OAU',
       jsonb_strip_nulls(jsonb_build_object(
         'usos_roteiros', 5,
         'fonte', 'myiatrip.travel_roteiros_activities',
         'photo_reference', 'AWCwydig5dsWFMDtAdnqFgbPoVukN4ndIH8RO37NqQFtRaSZb47d0SIg8um6RVxGOUtHvoMcpMdzkzDU2vfL-3sNZP-BgdP2HP3iaMAcUZwTWkEmuCrsDH6SgQ7z2rTnCmZ-hWv9e2FrkZqXVdYQX3_eiVS-mz1VnzQCfS5xObWD2fC0WqZ6rnE9dDdfDWw3WdzkpVTuvwoX-S6Bp4jbNSjbW2yHDTvvPeZBoIYRtZ8L0qcfH-W5sOzwI9EdCG7YXKHKe9TMLVLDcNmNm7A90tplXzTjX4dQgFhGQ9BpriAsx-Q8MBK9-AYbtZ16qNxmzpcDmkqk7LruKm818A-W-vtc2npByRTjkDpsJMrmV7sDWLm6Adi5PfmvT8_e5JbUHcHCagkNboBEGTf8XeFoLkRkHBHxYajoL0ojxYVWB7B3BXNH066b'
       ))
WHERE (SELECT id FROM catalog.places WHERE slug = 'palacio-de-versalhes' LIMIT 1) IS NOT NULL
  AND NOT EXISTS (
    SELECT 1 FROM catalog.place_external_references
    WHERE provider = 'google-places' AND external_id = 'ChIJdUyx15R95kcRj85ZX8H8OAU'
  );


INSERT INTO catalog.place_category_relations (place_id, category_id)
SELECT (SELECT id FROM catalog.places WHERE slug = 'palacio-de-versalhes' LIMIT 1), (SELECT id FROM catalog.place_categories WHERE slug = 'ponto-turistico' LIMIT 1)
WHERE (SELECT id FROM catalog.places WHERE slug = 'palacio-de-versalhes' LIMIT 1) IS NOT NULL AND (SELECT id FROM catalog.place_categories WHERE slug = 'ponto-turistico' LIMIT 1) IS NOT NULL
ON CONFLICT DO NOTHING;


INSERT INTO catalog.place_translations (place_id, locale, name, description)
SELECT (SELECT id FROM catalog.places WHERE slug = 'palacio-de-versalhes' LIMIT 1), 'pt-BR', 'Palácio de Versalhes', 'Imenso palácio do século XVIII com apartamentos dourados, Sala de Espelhos com candelabros e espetáculo de fontes.'
WHERE (SELECT id FROM catalog.places WHERE slug = 'palacio-de-versalhes' LIMIT 1) IS NOT NULL
ON CONFLICT DO NOTHING;


INSERT INTO catalog.place_addresses (place_id, line1, city_id)
SELECT (SELECT id FROM catalog.places WHERE slug = 'palacio-de-versalhes' LIMIT 1), 'Place d''Armes, 78000 Versailles, França', p.city_id
FROM catalog.places p
WHERE p.id = (SELECT id FROM catalog.places WHERE slug = 'palacio-de-versalhes' LIMIT 1)
  AND NOT EXISTS (SELECT 1 FROM catalog.place_addresses a WHERE a.place_id = p.id);


INSERT INTO catalog.place_ratings_summary (place_id, average_rating, total_reviews)
SELECT (SELECT id FROM catalog.places WHERE slug = 'palacio-de-versalhes' LIMIT 1), 4.6, 169093
WHERE (SELECT id FROM catalog.places WHERE slug = 'palacio-de-versalhes' LIMIT 1) IS NOT NULL
ON CONFLICT (place_id) DO UPDATE
SET average_rating = EXCLUDED.average_rating,
    total_reviews = EXCLUDED.total_reviews,
    updated_at = now();


INSERT INTO catalog.places (id, city_id, slug, name, description, latitude, longitude, website_url, phone, status)
SELECT 'b0881718-3a73-59e0-a097-4d7b8a853815',
       (SELECT ci.id FROM geography.cities ci
          JOIN geography.countries co ON co.id = ci.country_id
         WHERE co.iso2 = 'IT' AND lower(ci.name) = lower('Rome')
         LIMIT 1),
       'basilica-de-sao-pedro', 'Basílica de São Pedro', 'Igreja do final do período renascentista de Michelangelo e outros arquitetos, que comporta até 20.000 pessoas.',
       41.902912, 12.4534, 'https://www.basilicasanpietro.va/it/', '06 6988 3462', 'active'
WHERE NOT EXISTS (SELECT 1 FROM catalog.places WHERE slug = 'basilica-de-sao-pedro')
  AND NOT EXISTS (
    SELECT 1 FROM catalog.place_external_references
    WHERE provider = 'google-places' AND external_id = 'ChIJWZsUt2FgLxMRg1KHzXfwS3I'
  );


INSERT INTO catalog.place_external_references (place_id, provider, external_id, provider_metadata)
SELECT (SELECT id FROM catalog.places WHERE slug = 'basilica-de-sao-pedro' LIMIT 1), 'google-places', 'ChIJWZsUt2FgLxMRg1KHzXfwS3I',
       jsonb_strip_nulls(jsonb_build_object(
         'usos_roteiros', 2,
         'fonte', 'myiatrip.travel_roteiros_activities',
         'photo_reference', 'ATCDNfW8vGcvGo1lJMDX2G3_JICm52SZuZHjXFZy0sjEHjyN0kzqYBp_OYdNDdvGNrR99ybSmSBNFkvQF22q9-UAaxvCiAcZNQbOcjW62NKJR1hCpQ-iswu8hseR-_oPomrncWI-H_LdhIeZnoqZsEZBhw4nrYy0q6tjtzNJ67iz1058BSDJ0aHzh-ADcewaci2gDtkkphO49fDtIBFOOscsy34Zi0wpRiG27OXhf_uKyMNDtbgzpUShNc7B2fVGz9cxcbTB5ChdJE9hQQISFYoY6b4s4JkMht2P1WFsfUSow3_vDkyX4D0i20w-FTiSKcR87iw_c0Bzb04HQeHoidfP3CC4v5NvWTSIAkuUg4vaHqbFwXmyYBYKyRJTOfe5PokQ98XIm_e9AobJ1sZz1xdX7xpvMFChcpEG1JD17CImT2XYNSuE'
       ))
WHERE (SELECT id FROM catalog.places WHERE slug = 'basilica-de-sao-pedro' LIMIT 1) IS NOT NULL
  AND NOT EXISTS (
    SELECT 1 FROM catalog.place_external_references
    WHERE provider = 'google-places' AND external_id = 'ChIJWZsUt2FgLxMRg1KHzXfwS3I'
  );


INSERT INTO catalog.place_category_relations (place_id, category_id)
SELECT (SELECT id FROM catalog.places WHERE slug = 'basilica-de-sao-pedro' LIMIT 1), (SELECT id FROM catalog.place_categories WHERE slug = 'ponto-turistico' LIMIT 1)
WHERE (SELECT id FROM catalog.places WHERE slug = 'basilica-de-sao-pedro' LIMIT 1) IS NOT NULL AND (SELECT id FROM catalog.place_categories WHERE slug = 'ponto-turistico' LIMIT 1) IS NOT NULL
ON CONFLICT DO NOTHING;


INSERT INTO catalog.place_translations (place_id, locale, name, description)
SELECT (SELECT id FROM catalog.places WHERE slug = 'basilica-de-sao-pedro' LIMIT 1), 'pt-BR', 'Basílica de São Pedro', 'Igreja do final do período renascentista de Michelangelo e outros arquitetos, que comporta até 20.000 pessoas.'
WHERE (SELECT id FROM catalog.places WHERE slug = 'basilica-de-sao-pedro' LIMIT 1) IS NOT NULL
ON CONFLICT DO NOTHING;


INSERT INTO catalog.place_addresses (place_id, line1, city_id)
SELECT (SELECT id FROM catalog.places WHERE slug = 'basilica-de-sao-pedro' LIMIT 1), 'Piazza San Pietro, 00120 Città del Vaticano, Vaticano', p.city_id
FROM catalog.places p
WHERE p.id = (SELECT id FROM catalog.places WHERE slug = 'basilica-de-sao-pedro' LIMIT 1)
  AND NOT EXISTS (SELECT 1 FROM catalog.place_addresses a WHERE a.place_id = p.id);


INSERT INTO catalog.place_ratings_summary (place_id, average_rating, total_reviews)
SELECT (SELECT id FROM catalog.places WHERE slug = 'basilica-de-sao-pedro' LIMIT 1), 4.8, 172059
WHERE (SELECT id FROM catalog.places WHERE slug = 'basilica-de-sao-pedro' LIMIT 1) IS NOT NULL
ON CONFLICT (place_id) DO UPDATE
SET average_rating = EXCLUDED.average_rating,
    total_reviews = EXCLUDED.total_reviews,
    updated_at = now();


INSERT INTO catalog.places (id, city_id, slug, name, description, latitude, longitude, website_url, phone, status)
SELECT '417385fb-77a4-5d8b-b77c-242f42c49dd8',
       (SELECT ci.id FROM geography.cities ci
          JOIN geography.countries co ON co.id = ci.country_id
         WHERE co.iso2 = 'FR' AND lower(ci.name) = lower('Paris')
         LIMIT 1),
       'basilica-de-sacre-c-ur', 'Basílica de Sacré-Cœur', 'Igreja branca com cúpula, finalizada em 1914, com mosaicos na parte interna, vitrais e criptas.',
       48.8867, 2.3431, 'https://www.sacre-coeur-montmartre.com/', '01 53 41 89 00', 'active'
WHERE NOT EXISTS (SELECT 1 FROM catalog.places WHERE slug = 'basilica-de-sacre-c-ur')
  AND NOT EXISTS (
    SELECT 1 FROM catalog.place_external_references
    WHERE provider = 'google-places' AND external_id = 'ChIJ442GNENu5kcRGYUrvgqHw88'
  );


INSERT INTO catalog.place_external_references (place_id, provider, external_id, provider_metadata)
SELECT (SELECT id FROM catalog.places WHERE slug = 'basilica-de-sacre-c-ur' LIMIT 1), 'google-places', 'ChIJ442GNENu5kcRGYUrvgqHw88',
       jsonb_strip_nulls(jsonb_build_object(
         'usos_roteiros', 1,
         'fonte', 'myiatrip.travel_roteiros_activities',
         'photo_reference', 'AWCwydg_3LRhstw8ouLRKcQ85JN4BGke0u02FstYDuqQ274MUwvDnOWOqcliG6rRH9_VZMpLJnCJKxSURZSAD9b9es-vlw6gNmHOiM1S_n2q7VxMocPqkKkYvhBQW0pcc89fnR628d1nI9nGHykS3WRoKyBXFvZ9XzcOokQ55AYV7GbsTxrS0n6jRk8gumyo6tqRQQel1F4dhgTs17Qodgs2M1tN5PxuHNVgceHrNWar0yU7SFXXcaUgAWSrDdYJQPIIQcCtuXRFZV2BQnMjoCJW26sXyr08LYs5EKrPzuK_fc_TVay_H5hvGAgwoFx1t1wMg0qfnzlh0RCGGyhCbfy5p3Jiux2JEtuyAGkoZuIdlD5sBv9YfG7wUSC1NW37IFnFT5G1Nm48JI9vNy95-ZfDT3FIyYfDEV6oMyvk2qhX1JdsSQ'
       ))
WHERE (SELECT id FROM catalog.places WHERE slug = 'basilica-de-sacre-c-ur' LIMIT 1) IS NOT NULL
  AND NOT EXISTS (
    SELECT 1 FROM catalog.place_external_references
    WHERE provider = 'google-places' AND external_id = 'ChIJ442GNENu5kcRGYUrvgqHw88'
  );


INSERT INTO catalog.place_category_relations (place_id, category_id)
SELECT (SELECT id FROM catalog.places WHERE slug = 'basilica-de-sacre-c-ur' LIMIT 1), (SELECT id FROM catalog.place_categories WHERE slug = 'ponto-turistico' LIMIT 1)
WHERE (SELECT id FROM catalog.places WHERE slug = 'basilica-de-sacre-c-ur' LIMIT 1) IS NOT NULL AND (SELECT id FROM catalog.place_categories WHERE slug = 'ponto-turistico' LIMIT 1) IS NOT NULL
ON CONFLICT DO NOTHING;


INSERT INTO catalog.place_translations (place_id, locale, name, description)
SELECT (SELECT id FROM catalog.places WHERE slug = 'basilica-de-sacre-c-ur' LIMIT 1), 'pt-BR', 'Basílica de Sacré-Cœur', 'Igreja branca com cúpula, finalizada em 1914, com mosaicos na parte interna, vitrais e criptas.'
WHERE (SELECT id FROM catalog.places WHERE slug = 'basilica-de-sacre-c-ur' LIMIT 1) IS NOT NULL
ON CONFLICT DO NOTHING;


INSERT INTO catalog.place_addresses (place_id, line1, city_id)
SELECT (SELECT id FROM catalog.places WHERE slug = 'basilica-de-sacre-c-ur' LIMIT 1), '35 Rue du Chevalier de la Barre, 75018 Paris, França', p.city_id
FROM catalog.places p
WHERE p.id = (SELECT id FROM catalog.places WHERE slug = 'basilica-de-sacre-c-ur' LIMIT 1)
  AND NOT EXISTS (SELECT 1 FROM catalog.place_addresses a WHERE a.place_id = p.id);


INSERT INTO catalog.place_ratings_summary (place_id, average_rating, total_reviews)
SELECT (SELECT id FROM catalog.places WHERE slug = 'basilica-de-sacre-c-ur' LIMIT 1), 4.7, 166641
WHERE (SELECT id FROM catalog.places WHERE slug = 'basilica-de-sacre-c-ur' LIMIT 1) IS NOT NULL
ON CONFLICT (place_id) DO UPDATE
SET average_rating = EXCLUDED.average_rating,
    total_reviews = EXCLUDED.total_reviews,
    updated_at = now();


INSERT INTO catalog.places (id, city_id, slug, name, description, latitude, longitude, website_url, phone, status)
SELECT '21f4f331-b79c-504c-a41b-453c2a946c13',
       (SELECT ci.id FROM geography.cities ci
          JOIN geography.countries co ON co.id = ci.country_id
         WHERE co.iso2 = 'ES' AND lower(ci.name) = lower('Madrid')
         LIMIT 1),
       'mercado-de-san-miguel', 'Mercado de San Miguel', 'Mercado coberto construído por volta de 1916 com culinária local, iguarias e eventos em um ambiente elegante.',
       40.415363, -3.708911, 'https://mercadodesanmiguel.es/', '915 42 49 36', 'active'
WHERE NOT EXISTS (SELECT 1 FROM catalog.places WHERE slug = 'mercado-de-san-miguel')
  AND NOT EXISTS (
    SELECT 1 FROM catalog.place_external_references
    WHERE provider = 'google-places' AND external_id = 'ChIJLW4ZIXkoQg0R6JDRTdPmLxY'
  );


INSERT INTO catalog.place_external_references (place_id, provider, external_id, provider_metadata)
SELECT (SELECT id FROM catalog.places WHERE slug = 'mercado-de-san-miguel' LIMIT 1), 'google-places', 'ChIJLW4ZIXkoQg0R6JDRTdPmLxY',
       jsonb_strip_nulls(jsonb_build_object(
         'usos_roteiros', 1,
         'fonte', 'myiatrip.travel_roteiros_activities',
         'photo_reference', 'AcnlKN0xb5MkYOqnA8NYPzGy2dAkZ1f1Pxr23dfaF2pjM7QdRh5pyJJ9ZCtclpjAEGbYjKahfdHlxe6CfPycizsMJZX7mNrOQH0k7utLJGzdyuxhaVv1c-HwjD6DMDbfjz6Cq1pMV8_K-a0gpYFCgCtwGBt59sgr7C44DYS6LUwzhQ5izG8ViERJza-U_SXFi65guuggBJKcPMm3EE0yXkGLEvpl5KN1zzCTvXzmxi4x03_EqoF3XmhDR5qRHAW4gsAkeFSfmTKXqKTOpQwjoSebjgP4IDEfzuj262zAohPE8tobnTbEVkto8RWEGB4dYolwdFCQBMuP-h5BGD2DoykekB5RLRurifKIYylEYMWpqqR14wSu7ssk4u7a0eEJQFQ79RCeZpHIi45frx3vhGTgkXu_k59XKUAEchi2aKioL7MxQZFPB3r0QWvq36d5dZBR'
       ))
WHERE (SELECT id FROM catalog.places WHERE slug = 'mercado-de-san-miguel' LIMIT 1) IS NOT NULL
  AND NOT EXISTS (
    SELECT 1 FROM catalog.place_external_references
    WHERE provider = 'google-places' AND external_id = 'ChIJLW4ZIXkoQg0R6JDRTdPmLxY'
  );


INSERT INTO catalog.place_category_relations (place_id, category_id)
SELECT (SELECT id FROM catalog.places WHERE slug = 'mercado-de-san-miguel' LIMIT 1), (SELECT id FROM catalog.place_categories WHERE slug = 'ponto-turistico' LIMIT 1)
WHERE (SELECT id FROM catalog.places WHERE slug = 'mercado-de-san-miguel' LIMIT 1) IS NOT NULL AND (SELECT id FROM catalog.place_categories WHERE slug = 'ponto-turistico' LIMIT 1) IS NOT NULL
ON CONFLICT DO NOTHING;


INSERT INTO catalog.place_translations (place_id, locale, name, description)
SELECT (SELECT id FROM catalog.places WHERE slug = 'mercado-de-san-miguel' LIMIT 1), 'pt-BR', 'Mercado de San Miguel', 'Mercado coberto construído por volta de 1916 com culinária local, iguarias e eventos em um ambiente elegante.'
WHERE (SELECT id FROM catalog.places WHERE slug = 'mercado-de-san-miguel' LIMIT 1) IS NOT NULL
ON CONFLICT DO NOTHING;


INSERT INTO catalog.place_addresses (place_id, line1, city_id)
SELECT (SELECT id FROM catalog.places WHERE slug = 'mercado-de-san-miguel' LIMIT 1), 'Plaza de San Miguel, s/n, 28005 Madrid, Espanha', p.city_id
FROM catalog.places p
WHERE p.id = (SELECT id FROM catalog.places WHERE slug = 'mercado-de-san-miguel' LIMIT 1)
  AND NOT EXISTS (SELECT 1 FROM catalog.place_addresses a WHERE a.place_id = p.id);


INSERT INTO catalog.place_ratings_summary (place_id, average_rating, total_reviews)
SELECT (SELECT id FROM catalog.places WHERE slug = 'mercado-de-san-miguel' LIMIT 1), 4.4, 156678
WHERE (SELECT id FROM catalog.places WHERE slug = 'mercado-de-san-miguel' LIMIT 1) IS NOT NULL
ON CONFLICT (place_id) DO UPDATE
SET average_rating = EXCLUDED.average_rating,
    total_reviews = EXCLUDED.total_reviews,
    updated_at = now();


INSERT INTO catalog.places (id, city_id, slug, name, description, latitude, longitude, website_url, phone, status)
SELECT '2430ba68-229c-5513-be8c-34422ded6ce8',
       (SELECT ci.id FROM geography.cities ci
          JOIN geography.countries co ON co.id = ci.country_id
         WHERE co.iso2 = 'FR' AND lower(ci.name) = lower('Paris')
         LIMIT 1),
       'trocadero', 'Trocadéro', 'Parque público, criado em 1937, com esculturas e uma fonte central com 20 jatos de água.',
       48.862245, 2.287298, 'https://www.paris.fr/lieux/jardins-du-trocadero-1789', NULL, 'active'
WHERE NOT EXISTS (SELECT 1 FROM catalog.places WHERE slug = 'trocadero')
  AND NOT EXISTS (
    SELECT 1 FROM catalog.place_external_references
    WHERE provider = 'google-places' AND external_id = 'ChIJoxY3R-Nv5kcRWsRDGBoNIOk'
  );


INSERT INTO catalog.place_external_references (place_id, provider, external_id, provider_metadata)
SELECT (SELECT id FROM catalog.places WHERE slug = 'trocadero' LIMIT 1), 'google-places', 'ChIJoxY3R-Nv5kcRWsRDGBoNIOk',
       jsonb_strip_nulls(jsonb_build_object(
         'usos_roteiros', 1,
         'fonte', 'myiatrip.travel_roteiros_activities',
         'photo_reference', 'AWCwydi7sl3Zu5dbavflo_fxKd9iCGZKDarGjPPXGsJDo-9a_pNw9BIpiyyfTXEEFiy9329KrYZgXChQHTcWYwjirT_kqz-4ELPjR0k5Abo1bnnkQDCrBFvVRo9DTINn_ZyISKK7AkWQNso-2R9Zyn45QcbXHF1xSKwVvS2HfEe-9MtyRPlepdfsyPdiDzDWvbaJOSqiuoF_xU6XjJ0y_y3KFg2PApX8qbThNDpA8MbqzfrBvzi0mSDtCM2visQwp-oy62lkMB-n9FX9S0THPGLur1A6-DZOjXw_Vq6nfGVWLAgeEJyU1LBpm5qCg4ghdvGP5pZBCmBBVUWY0cutMk_1iIvP0e0Ui6yTyvLQmhSLo-fa7Ov4WOa5p60_-979OGNrwBLCTNPsIiare76TzpydOy6nYnE-30E_MicfNUeGtIpEAToc'
       ))
WHERE (SELECT id FROM catalog.places WHERE slug = 'trocadero' LIMIT 1) IS NOT NULL
  AND NOT EXISTS (
    SELECT 1 FROM catalog.place_external_references
    WHERE provider = 'google-places' AND external_id = 'ChIJoxY3R-Nv5kcRWsRDGBoNIOk'
  );


INSERT INTO catalog.place_category_relations (place_id, category_id)
SELECT (SELECT id FROM catalog.places WHERE slug = 'trocadero' LIMIT 1), (SELECT id FROM catalog.place_categories WHERE slug = 'ponto-turistico' LIMIT 1)
WHERE (SELECT id FROM catalog.places WHERE slug = 'trocadero' LIMIT 1) IS NOT NULL AND (SELECT id FROM catalog.place_categories WHERE slug = 'ponto-turistico' LIMIT 1) IS NOT NULL
ON CONFLICT DO NOTHING;


INSERT INTO catalog.place_translations (place_id, locale, name, description)
SELECT (SELECT id FROM catalog.places WHERE slug = 'trocadero' LIMIT 1), 'pt-BR', 'Trocadéro', 'Parque público, criado em 1937, com esculturas e uma fonte central com 20 jatos de água.'
WHERE (SELECT id FROM catalog.places WHERE slug = 'trocadero' LIMIT 1) IS NOT NULL
ON CONFLICT DO NOTHING;


INSERT INTO catalog.place_addresses (place_id, line1, city_id)
SELECT (SELECT id FROM catalog.places WHERE slug = 'trocadero' LIMIT 1), 'Place du Trocadéro et du 11 Novembre, 75016 Paris, França', p.city_id
FROM catalog.places p
WHERE p.id = (SELECT id FROM catalog.places WHERE slug = 'trocadero' LIMIT 1)
  AND NOT EXISTS (SELECT 1 FROM catalog.place_addresses a WHERE a.place_id = p.id);


INSERT INTO catalog.place_ratings_summary (place_id, average_rating, total_reviews)
SELECT (SELECT id FROM catalog.places WHERE slug = 'trocadero' LIMIT 1), 4.6, 151497
WHERE (SELECT id FROM catalog.places WHERE slug = 'trocadero' LIMIT 1) IS NOT NULL
ON CONFLICT (place_id) DO UPDATE
SET average_rating = EXCLUDED.average_rating,
    total_reviews = EXCLUDED.total_reviews,
    updated_at = now();


INSERT INTO catalog.places (id, city_id, slug, name, description, latitude, longitude, website_url, phone, status)
SELECT '66e8b145-1205-583d-b9bf-9ed881e9dba7',
       (SELECT ci.id FROM geography.cities ci
          JOIN geography.countries co ON co.id = ci.country_id
         WHERE co.iso2 = 'GB' AND lower(ci.name) = lower('London')
         LIMIT 1),
       'hyde-park', 'Hyde Park', 'Grande área verde que abriga o memorial da Princesa Diana. Oferece passeio de barco e nado no Lago Serpentine.',
       51.5074, -0.1657, 'https://www.royalparks.org.uk/visit/parks/hyde-park?utm_source=google&utm_medium=organic&utm_campaign=google-my-business&utm_content=hyde-park', '0300 061 2000', 'active'
WHERE NOT EXISTS (SELECT 1 FROM catalog.places WHERE slug = 'hyde-park')
  AND NOT EXISTS (
    SELECT 1 FROM catalog.place_external_references
    WHERE provider = 'google-places' AND external_id = 'ChIJhRoYKUkFdkgRDL20SU9sr9E'
  );


INSERT INTO catalog.place_external_references (place_id, provider, external_id, provider_metadata)
SELECT (SELECT id FROM catalog.places WHERE slug = 'hyde-park' LIMIT 1), 'google-places', 'ChIJhRoYKUkFdkgRDL20SU9sr9E',
       jsonb_strip_nulls(jsonb_build_object(
         'usos_roteiros', 10,
         'fonte', 'myiatrip.travel_roteiros_activities',
         'photo_reference', 'AcnlKN3MSeHKPLKbMOyoET4oZ-WiB5sFKYI-bXTc_WCX-whOJjsnFDYCX89s5m1Lu-wvJE4NawR2Dm98LIxys9SFv7gp9DXYzmphGsofBOKcqiq74jf900b66WIDJgqiPI9mNK3hJ0Tg4mWhFKt6BcrzFlr5QA70jsuScwr71mGWXESQ1wPUBVqApKkDvD6MazpamamEW1n4gshBlb1Ay5i_ToRMnCfklMhhs5Lg-jTghPIByzYZ2D7_L-2_w-eJf5SCCWsLvmc11a7N3R6VHF-mWBPIIabQAwYY-B2jF1zPilbFzhbiKYlcjz2WtYhJ_vfaDUwiZ_T7fNcng15uMViXTRm3Pn1FQAD9p6au5_DQ9ooLJqQVA3eIrdFRaY776SBBKqvTa_G-oESnJxiH8glZZz0AXUZOI-gVQgeEMFiQKBHDlg'
       ))
WHERE (SELECT id FROM catalog.places WHERE slug = 'hyde-park' LIMIT 1) IS NOT NULL
  AND NOT EXISTS (
    SELECT 1 FROM catalog.place_external_references
    WHERE provider = 'google-places' AND external_id = 'ChIJhRoYKUkFdkgRDL20SU9sr9E'
  );


INSERT INTO catalog.place_category_relations (place_id, category_id)
SELECT (SELECT id FROM catalog.places WHERE slug = 'hyde-park' LIMIT 1), (SELECT id FROM catalog.place_categories WHERE slug = 'ponto-turistico' LIMIT 1)
WHERE (SELECT id FROM catalog.places WHERE slug = 'hyde-park' LIMIT 1) IS NOT NULL AND (SELECT id FROM catalog.place_categories WHERE slug = 'ponto-turistico' LIMIT 1) IS NOT NULL
ON CONFLICT DO NOTHING;


INSERT INTO catalog.place_translations (place_id, locale, name, description)
SELECT (SELECT id FROM catalog.places WHERE slug = 'hyde-park' LIMIT 1), 'pt-BR', 'Hyde Park', 'Grande área verde que abriga o memorial da Princesa Diana. Oferece passeio de barco e nado no Lago Serpentine.'
WHERE (SELECT id FROM catalog.places WHERE slug = 'hyde-park' LIMIT 1) IS NOT NULL
ON CONFLICT DO NOTHING;


INSERT INTO catalog.place_addresses (place_id, line1, city_id)
SELECT (SELECT id FROM catalog.places WHERE slug = 'hyde-park' LIMIT 1), 'Londres W2 2UH, Reino Unido', p.city_id
FROM catalog.places p
WHERE p.id = (SELECT id FROM catalog.places WHERE slug = 'hyde-park' LIMIT 1)
  AND NOT EXISTS (SELECT 1 FROM catalog.place_addresses a WHERE a.place_id = p.id);


INSERT INTO catalog.place_ratings_summary (place_id, average_rating, total_reviews)
SELECT (SELECT id FROM catalog.places WHERE slug = 'hyde-park' LIMIT 1), 4.7, 140065
WHERE (SELECT id FROM catalog.places WHERE slug = 'hyde-park' LIMIT 1) IS NOT NULL
ON CONFLICT (place_id) DO UPDATE
SET average_rating = EXCLUDED.average_rating,
    total_reviews = EXCLUDED.total_reviews,
    updated_at = now();


INSERT INTO catalog.places (id, city_id, slug, name, description, latitude, longitude, website_url, phone, status)
SELECT '3ffe87e3-96f6-5518-a4c6-cf4d111dc709',
       (SELECT ci.id FROM geography.cities ci
          JOIN geography.countries co ON co.id = ci.country_id
         WHERE co.iso2 = 'ES' AND lower(ci.name) = lower('Madrid')
         LIMIT 1),
       'museu-do-prado', 'Museu do Prado', 'Museu de arte com obras de Velázquez, Goya e El Greco que fazem parte de uma vasta coleção dos séc. XII a XIX.',
       40.4137807, -3.6921271, 'https://www.museodelprado.es/', '913 30 28 00', 'active'
WHERE NOT EXISTS (SELECT 1 FROM catalog.places WHERE slug = 'museu-do-prado')
  AND NOT EXISTS (
    SELECT 1 FROM catalog.place_external_references
    WHERE provider = 'google-places' AND external_id = 'ChIJ7aLYZp0oQg0RWoitk33wlBA'
  );


INSERT INTO catalog.place_external_references (place_id, provider, external_id, provider_metadata)
SELECT (SELECT id FROM catalog.places WHERE slug = 'museu-do-prado' LIMIT 1), 'google-places', 'ChIJ7aLYZp0oQg0RWoitk33wlBA',
       jsonb_strip_nulls(jsonb_build_object(
         'usos_roteiros', 1,
         'fonte', 'myiatrip.travel_roteiros_activities',
         'photo_reference', 'AcnlKN2ILLJPoyr7nb88CSTZwFb0J2-KKwEqfRNyvV1AvnPBtDYAi0dXt0jTnozMbmKHcuDxCkw84r0M-WkeIdpGMccg6xvkOG2RXS2oXP5ZrjP1Su4_c64htw_eLijbcl80abOsb905BnShq-6T3Hrm5mnyY-DR5tdQ4xTiGIJmmCY__w9xKXcUaabIXG-RoYXDGMIgu2hbss_JnFWe10BWgqSuMRzFxR_egWXBiLiSPID1BYd4TSqKCS1MwNv_I4nywoiziW_7IdAwotb1KPH0QPMViYmbtDxxl4VRG5YE877626YGNpNcik2UBqEZHGFTESX2s16qLGisMqiBcRQDe2U7xev4H249IRBugRTsoSVv14QWcCmN1E1fLNQfVF5Sza0BbeAoo54qfvOJxPR7EFciEukRNXazJJ3YbaqKurxkrU-5'
       ))
WHERE (SELECT id FROM catalog.places WHERE slug = 'museu-do-prado' LIMIT 1) IS NOT NULL
  AND NOT EXISTS (
    SELECT 1 FROM catalog.place_external_references
    WHERE provider = 'google-places' AND external_id = 'ChIJ7aLYZp0oQg0RWoitk33wlBA'
  );


INSERT INTO catalog.place_category_relations (place_id, category_id)
SELECT (SELECT id FROM catalog.places WHERE slug = 'museu-do-prado' LIMIT 1), (SELECT id FROM catalog.place_categories WHERE slug = 'ponto-turistico' LIMIT 1)
WHERE (SELECT id FROM catalog.places WHERE slug = 'museu-do-prado' LIMIT 1) IS NOT NULL AND (SELECT id FROM catalog.place_categories WHERE slug = 'ponto-turistico' LIMIT 1) IS NOT NULL
ON CONFLICT DO NOTHING;


INSERT INTO catalog.place_translations (place_id, locale, name, description)
SELECT (SELECT id FROM catalog.places WHERE slug = 'museu-do-prado' LIMIT 1), 'pt-BR', 'Museu do Prado', 'Museu de arte com obras de Velázquez, Goya e El Greco que fazem parte de uma vasta coleção dos séc. XII a XIX.'
WHERE (SELECT id FROM catalog.places WHERE slug = 'museu-do-prado' LIMIT 1) IS NOT NULL
ON CONFLICT DO NOTHING;


INSERT INTO catalog.place_addresses (place_id, line1, city_id)
SELECT (SELECT id FROM catalog.places WHERE slug = 'museu-do-prado' LIMIT 1), 'Paseo del Prado, s/n, 28014 Madrid, Espanha', p.city_id
FROM catalog.places p
WHERE p.id = (SELECT id FROM catalog.places WHERE slug = 'museu-do-prado' LIMIT 1)
  AND NOT EXISTS (SELECT 1 FROM catalog.place_addresses a WHERE a.place_id = p.id);


INSERT INTO catalog.place_ratings_summary (place_id, average_rating, total_reviews)
SELECT (SELECT id FROM catalog.places WHERE slug = 'museu-do-prado' LIMIT 1), 4.7, 148526
WHERE (SELECT id FROM catalog.places WHERE slug = 'museu-do-prado' LIMIT 1) IS NOT NULL
ON CONFLICT (place_id) DO UPDATE
SET average_rating = EXCLUDED.average_rating,
    total_reviews = EXCLUDED.total_reviews,
    updated_at = now();

COMMIT;