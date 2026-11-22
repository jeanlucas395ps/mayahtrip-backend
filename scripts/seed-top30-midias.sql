BEGIN;

INSERT INTO catalog.place_media (id, place_id, media_type, storage_key, attribution, sort_order)
SELECT '77110dff-3653-5046-9e69-c64ca935b08b', p.id, 'photo', 'countries/france/cities/paris/torre-eiffel/77110dff-3653-5046-9e69-c64ca935b08b.jpg', 'Seed myiatrip', 0
FROM catalog.places p
WHERE p.slug = 'torre-eiffel'
  AND NOT EXISTS (SELECT 1 FROM catalog.place_media m WHERE m.place_id = p.id AND m.storage_key = 'countries/france/cities/paris/torre-eiffel/77110dff-3653-5046-9e69-c64ca935b08b.jpg');


INSERT INTO catalog.place_media (id, place_id, media_type, storage_key, attribution, sort_order)
SELECT 'e95ea26f-ba35-5fef-922b-b5c6f4e267e9', p.id, 'photo', 'countries/italy/cities/rome/fontana-di-trevi/e95ea26f-ba35-5fef-922b-b5c6f4e267e9.jpg', 'Seed myiatrip', 0
FROM catalog.places p
WHERE p.slug = 'fontana-di-trevi'
  AND NOT EXISTS (SELECT 1 FROM catalog.place_media m WHERE m.place_id = p.id AND m.storage_key = 'countries/italy/cities/rome/fontana-di-trevi/e95ea26f-ba35-5fef-922b-b5c6f4e267e9.jpg');


INSERT INTO catalog.place_media (id, place_id, media_type, storage_key, attribution, sort_order)
SELECT '3233f338-6d60-5708-854a-b2af63f690d5', p.id, 'photo', 'countries/italy/cities/rome/coliseu/3233f338-6d60-5708-854a-b2af63f690d5.jpg', 'Seed myiatrip', 0
FROM catalog.places p
WHERE p.slug = 'coliseu'
  AND NOT EXISTS (SELECT 1 FROM catalog.place_media m WHERE m.place_id = p.id AND m.storage_key = 'countries/italy/cities/rome/coliseu/3233f338-6d60-5708-854a-b2af63f690d5.jpg');


INSERT INTO catalog.place_media (id, place_id, media_type, storage_key, attribution, sort_order)
SELECT '808a6091-f73e-5dc9-8510-3ef7396b8a82', p.id, 'photo', 'countries/france/cities/paris/museu-do-louvre/808a6091-f73e-5dc9-8510-3ef7396b8a82.jpg', 'Seed myiatrip', 0
FROM catalog.places p
WHERE p.slug = 'museu-do-louvre'
  AND NOT EXISTS (SELECT 1 FROM catalog.place_media m WHERE m.place_id = p.id AND m.storage_key = 'countries/france/cities/paris/museu-do-louvre/808a6091-f73e-5dc9-8510-3ef7396b8a82.jpg');


INSERT INTO catalog.place_media (id, place_id, media_type, storage_key, attribution, sort_order)
SELECT 'abc48fd6-d7d8-5423-8d33-7723fe12fac5', p.id, 'photo', 'countries/france/cities/paris/disneyland-paris/abc48fd6-d7d8-5423-8d33-7723fe12fac5.jpg', 'Seed myiatrip', 0
FROM catalog.places p
WHERE p.slug = 'disneyland-paris'
  AND NOT EXISTS (SELECT 1 FROM catalog.place_media m WHERE m.place_id = p.id AND m.storage_key = 'countries/france/cities/paris/disneyland-paris/abc48fd6-d7d8-5423-8d33-7723fe12fac5.jpg');


INSERT INTO catalog.place_media (id, place_id, media_type, storage_key, attribution, sort_order)
SELECT '2b141da5-95e6-5aa9-a90f-16a89cce9d5b', p.id, 'photo', 'countries/spain/cities/barcelona/basilica-da-sagrada-familia/2b141da5-95e6-5aa9-a90f-16a89cce9d5b.jpg', 'Seed myiatrip', 0
FROM catalog.places p
WHERE p.slug = 'basilica-da-sagrada-familia'
  AND NOT EXISTS (SELECT 1 FROM catalog.place_media m WHERE m.place_id = p.id AND m.storage_key = 'countries/spain/cities/barcelona/basilica-da-sagrada-familia/2b141da5-95e6-5aa9-a90f-16a89cce9d5b.jpg');


INSERT INTO catalog.place_media (id, place_id, media_type, storage_key, attribution, sort_order)
SELECT 'd8383e75-041d-5525-a379-ee250abea400', p.id, 'photo', 'countries/united-states/cities/new-york/central-park/d8383e75-041d-5525-a379-ee250abea400.jpg', 'Seed myiatrip', 0
FROM catalog.places p
WHERE p.slug = 'central-park'
  AND NOT EXISTS (SELECT 1 FROM catalog.place_media m WHERE m.place_id = p.id AND m.storage_key = 'countries/united-states/cities/new-york/central-park/d8383e75-041d-5525-a379-ee250abea400.jpg');


INSERT INTO catalog.place_media (id, place_id, media_type, storage_key, attribution, sort_order)
SELECT 'f2ff2dfd-3d39-5e12-8ece-369d11ca81a1', p.id, 'photo', 'countries/brazil/cities/sao-paulo/parque-ibirapuera/f2ff2dfd-3d39-5e12-8ece-369d11ca81a1.jpg', 'Seed myiatrip', 0
FROM catalog.places p
WHERE p.slug = 'parque-ibirapuera'
  AND NOT EXISTS (SELECT 1 FROM catalog.place_media m WHERE m.place_id = p.id AND m.storage_key = 'countries/brazil/cities/sao-paulo/parque-ibirapuera/f2ff2dfd-3d39-5e12-8ece-369d11ca81a1.jpg');


INSERT INTO catalog.place_media (id, place_id, media_type, storage_key, attribution, sort_order)
SELECT 'b15a24ec-90d8-5973-baff-1fc8d4fbb062', p.id, 'photo', 'countries/france/cities/paris/arco-do-triunfo/b15a24ec-90d8-5973-baff-1fc8d4fbb062.jpg', 'Seed myiatrip', 0
FROM catalog.places p
WHERE p.slug = 'arco-do-triunfo'
  AND NOT EXISTS (SELECT 1 FROM catalog.place_media m WHERE m.place_id = p.id AND m.storage_key = 'countries/france/cities/paris/arco-do-triunfo/b15a24ec-90d8-5973-baff-1fc8d4fbb062.jpg');


INSERT INTO catalog.place_media (id, place_id, media_type, storage_key, attribution, sort_order)
SELECT 'cca03a11-7b3c-5d60-8f67-c4621cd60b2c', p.id, 'photo', 'countries/italy/cities/rome/panteao/cca03a11-7b3c-5d60-8f67-c4621cd60b2c.jpg', 'Seed myiatrip', 0
FROM catalog.places p
WHERE p.slug = 'panteao'
  AND NOT EXISTS (SELECT 1 FROM catalog.place_media m WHERE m.place_id = p.id AND m.storage_key = 'countries/italy/cities/rome/panteao/cca03a11-7b3c-5d60-8f67-c4621cd60b2c.jpg');


INSERT INTO catalog.place_media (id, place_id, media_type, storage_key, attribution, sort_order)
SELECT '78838f40-1982-51bc-bbc2-e7905d6da9a5', p.id, 'photo', 'countries/united-states/cities/new-york/times-square/78838f40-1982-51bc-bbc2-e7905d6da9a5.jpg', 'Seed myiatrip', 0
FROM catalog.places p
WHERE p.slug = 'times-square'
  AND NOT EXISTS (SELECT 1 FROM catalog.place_media m WHERE m.place_id = p.id AND m.storage_key = 'countries/united-states/cities/new-york/times-square/78838f40-1982-51bc-bbc2-e7905d6da9a5.jpg');


INSERT INTO catalog.place_media (id, place_id, media_type, storage_key, attribution, sort_order)
SELECT 'dc93a653-a598-572f-aa28-1707d492e555', p.id, 'photo', 'countries/spain/cities/barcelona/parque-guell/dc93a653-a598-572f-aa28-1707d492e555.jpg', 'Seed myiatrip', 0
FROM catalog.places p
WHERE p.slug = 'parque-guell'
  AND NOT EXISTS (SELECT 1 FROM catalog.place_media m WHERE m.place_id = p.id AND m.storage_key = 'countries/spain/cities/barcelona/parque-guell/dc93a653-a598-572f-aa28-1707d492e555.jpg');


INSERT INTO catalog.place_media (id, place_id, media_type, storage_key, attribution, sort_order)
SELECT 'c5061396-02c8-5c12-8ba8-30cbc85f15c0', p.id, 'photo', 'countries/france/cities/paris/champ-de-mars/c5061396-02c8-5c12-8ba8-30cbc85f15c0.jpg', 'Seed myiatrip', 0
FROM catalog.places p
WHERE p.slug = 'champ-de-mars'
  AND NOT EXISTS (SELECT 1 FROM catalog.place_media m WHERE m.place_id = p.id AND m.storage_key = 'countries/france/cities/paris/champ-de-mars/c5061396-02c8-5c12-8ba8-30cbc85f15c0.jpg');


INSERT INTO catalog.place_media (id, place_id, media_type, storage_key, attribution, sort_order)
SELECT '370d3dd7-36be-5360-b620-41eede342cfd', p.id, 'photo', 'countries/italy/cities/rome/praca-navona/370d3dd7-36be-5360-b620-41eede342cfd.jpg', 'Seed myiatrip', 0
FROM catalog.places p
WHERE p.slug = 'praca-navona'
  AND NOT EXISTS (SELECT 1 FROM catalog.place_media m WHERE m.place_id = p.id AND m.storage_key = 'countries/italy/cities/rome/praca-navona/370d3dd7-36be-5360-b620-41eede342cfd.jpg');


INSERT INTO catalog.place_media (id, place_id, media_type, storage_key, attribution, sort_order)
SELECT '4c79e4b4-db5c-5cd1-8d5f-6f3ffaf5c38d', p.id, 'photo', 'countries/spain/cities/barcelona/mercado-de-la-boqueria/4c79e4b4-db5c-5cd1-8d5f-6f3ffaf5c38d.jpg', 'Seed myiatrip', 0
FROM catalog.places p
WHERE p.slug = 'mercado-de-la-boqueria'
  AND NOT EXISTS (SELECT 1 FROM catalog.place_media m WHERE m.place_id = p.id AND m.storage_key = 'countries/spain/cities/barcelona/mercado-de-la-boqueria/4c79e4b4-db5c-5cd1-8d5f-6f3ffaf5c38d.jpg');


INSERT INTO catalog.place_media (id, place_id, media_type, storage_key, attribution, sort_order)
SELECT '097596c1-e4bd-5312-b2dc-6d2e8618b184', p.id, 'photo', 'countries/spain/cities/madrid/parque-do-retiro/097596c1-e4bd-5312-b2dc-6d2e8618b184.jpg', 'Seed myiatrip', 0
FROM catalog.places p
WHERE p.slug = 'parque-do-retiro'
  AND NOT EXISTS (SELECT 1 FROM catalog.place_media m WHERE m.place_id = p.id AND m.storage_key = 'countries/spain/cities/madrid/parque-do-retiro/097596c1-e4bd-5312-b2dc-6d2e8618b184.jpg');


INSERT INTO catalog.place_media (id, place_id, media_type, storage_key, attribution, sort_order)
SELECT '90d5c65d-1eb3-51e4-9dde-2996e66a038b', p.id, 'photo', 'countries/united-kingdom/cities/london/london-eye/90d5c65d-1eb3-51e4-9dde-2996e66a038b.jpg', 'Seed myiatrip', 0
FROM catalog.places p
WHERE p.slug = 'london-eye'
  AND NOT EXISTS (SELECT 1 FROM catalog.place_media m WHERE m.place_id = p.id AND m.storage_key = 'countries/united-kingdom/cities/london/london-eye/90d5c65d-1eb3-51e4-9dde-2996e66a038b.jpg');


INSERT INTO catalog.place_media (id, place_id, media_type, storage_key, attribution, sort_order)
SELECT 'd7d92c86-4acc-5270-ab16-e409c5376df5', p.id, 'photo', 'countries/italy/cities/rome/museus-vaticanos/d7d92c86-4acc-5270-ab16-e409c5376df5.jpg', 'Seed myiatrip', 0
FROM catalog.places p
WHERE p.slug = 'museus-vaticanos'
  AND NOT EXISTS (SELECT 1 FROM catalog.place_media m WHERE m.place_id = p.id AND m.storage_key = 'countries/italy/cities/rome/museus-vaticanos/d7d92c86-4acc-5270-ab16-e409c5376df5.jpg');


INSERT INTO catalog.place_media (id, place_id, media_type, storage_key, attribution, sort_order)
SELECT '12283ec6-6e18-5c8b-9173-c844fd15260d', p.id, 'photo', 'countries/spain/cities/barcelona/casa-batllo/12283ec6-6e18-5c8b-9173-c844fd15260d.jpg', 'Seed myiatrip', 0
FROM catalog.places p
WHERE p.slug = 'casa-batllo'
  AND NOT EXISTS (SELECT 1 FROM catalog.place_media m WHERE m.place_id = p.id AND m.storage_key = 'countries/spain/cities/barcelona/casa-batllo/12283ec6-6e18-5c8b-9173-c844fd15260d.jpg');


INSERT INTO catalog.place_media (id, place_id, media_type, storage_key, attribution, sort_order)
SELECT '5d93b8b8-c3d2-571b-bede-9eee863c615d', p.id, 'photo', 'countries/italy/cities/milan/duomo-di-milano/5d93b8b8-c3d2-571b-bede-9eee863c615d.jpg', 'Seed myiatrip', 0
FROM catalog.places p
WHERE p.slug = 'duomo-di-milano'
  AND NOT EXISTS (SELECT 1 FROM catalog.place_media m WHERE m.place_id = p.id AND m.storage_key = 'countries/italy/cities/milan/duomo-di-milano/5d93b8b8-c3d2-571b-bede-9eee863c615d.jpg');


INSERT INTO catalog.place_media (id, place_id, media_type, storage_key, attribution, sort_order)
SELECT '6a407b46-5fd3-57e8-b2b8-e6f7f382c795', p.id, 'photo', 'countries/united-kingdom/cities/london/palacio-de-buckingham/6a407b46-5fd3-57e8-b2b8-e6f7f382c795.jpg', 'Seed myiatrip', 0
FROM catalog.places p
WHERE p.slug = 'palacio-de-buckingham'
  AND NOT EXISTS (SELECT 1 FROM catalog.place_media m WHERE m.place_id = p.id AND m.storage_key = 'countries/united-kingdom/cities/london/palacio-de-buckingham/6a407b46-5fd3-57e8-b2b8-e6f7f382c795.jpg');


INSERT INTO catalog.place_media (id, place_id, media_type, storage_key, attribution, sort_order)
SELECT 'fc8f8da4-053d-5696-8a3b-5a7978240480', p.id, 'photo', 'countries/italy/cities/pisa/torre-de-pisa/fc8f8da4-053d-5696-8a3b-5a7978240480.jpg', 'Seed myiatrip', 0
FROM catalog.places p
WHERE p.slug = 'torre-de-pisa'
  AND NOT EXISTS (SELECT 1 FROM catalog.place_media m WHERE m.place_id = p.id AND m.storage_key = 'countries/italy/cities/pisa/torre-de-pisa/fc8f8da4-053d-5696-8a3b-5a7978240480.jpg');


INSERT INTO catalog.place_media (id, place_id, media_type, storage_key, attribution, sort_order)
SELECT '7b0f1994-5a31-5b16-acc8-f3deda711f9b', p.id, 'photo', 'countries/united-kingdom/cities/london/museu-britanico/7b0f1994-5a31-5b16-acc8-f3deda711f9b.jpg', 'Seed myiatrip', 0
FROM catalog.places p
WHERE p.slug = 'museu-britanico'
  AND NOT EXISTS (SELECT 1 FROM catalog.place_media m WHERE m.place_id = p.id AND m.storage_key = 'countries/united-kingdom/cities/london/museu-britanico/7b0f1994-5a31-5b16-acc8-f3deda711f9b.jpg');


INSERT INTO catalog.place_media (id, place_id, media_type, storage_key, attribution, sort_order)
SELECT 'b4f17331-219e-5b15-beb0-cef408e3ba15', p.id, 'photo', 'countries/france/cities/versailles/palacio-de-versalhes/b4f17331-219e-5b15-beb0-cef408e3ba15.jpg', 'Seed myiatrip', 0
FROM catalog.places p
WHERE p.slug = 'palacio-de-versalhes'
  AND NOT EXISTS (SELECT 1 FROM catalog.place_media m WHERE m.place_id = p.id AND m.storage_key = 'countries/france/cities/versailles/palacio-de-versalhes/b4f17331-219e-5b15-beb0-cef408e3ba15.jpg');


INSERT INTO catalog.place_media (id, place_id, media_type, storage_key, attribution, sort_order)
SELECT '3020b63d-2f5d-5508-878d-a893520a81c6', p.id, 'photo', 'countries/italy/cities/rome/basilica-de-sao-pedro/3020b63d-2f5d-5508-878d-a893520a81c6.jpg', 'Seed myiatrip', 0
FROM catalog.places p
WHERE p.slug = 'basilica-de-sao-pedro'
  AND NOT EXISTS (SELECT 1 FROM catalog.place_media m WHERE m.place_id = p.id AND m.storage_key = 'countries/italy/cities/rome/basilica-de-sao-pedro/3020b63d-2f5d-5508-878d-a893520a81c6.jpg');


INSERT INTO catalog.place_media (id, place_id, media_type, storage_key, attribution, sort_order)
SELECT '868af0c8-5a0e-5752-9643-2f196caa4fc0', p.id, 'photo', 'countries/france/cities/paris/basilica-de-sacre-c-ur/868af0c8-5a0e-5752-9643-2f196caa4fc0.jpg', 'Seed myiatrip', 0
FROM catalog.places p
WHERE p.slug = 'basilica-de-sacre-c-ur'
  AND NOT EXISTS (SELECT 1 FROM catalog.place_media m WHERE m.place_id = p.id AND m.storage_key = 'countries/france/cities/paris/basilica-de-sacre-c-ur/868af0c8-5a0e-5752-9643-2f196caa4fc0.jpg');


INSERT INTO catalog.place_media (id, place_id, media_type, storage_key, attribution, sort_order)
SELECT '5b934676-8ad4-5cda-8e98-123d99255cd9', p.id, 'photo', 'countries/spain/cities/madrid/mercado-de-san-miguel/5b934676-8ad4-5cda-8e98-123d99255cd9.jpg', 'Seed myiatrip', 0
FROM catalog.places p
WHERE p.slug = 'mercado-de-san-miguel'
  AND NOT EXISTS (SELECT 1 FROM catalog.place_media m WHERE m.place_id = p.id AND m.storage_key = 'countries/spain/cities/madrid/mercado-de-san-miguel/5b934676-8ad4-5cda-8e98-123d99255cd9.jpg');


INSERT INTO catalog.place_media (id, place_id, media_type, storage_key, attribution, sort_order)
SELECT 'c7ab1983-9b0f-5ec1-bbe4-43d63f9703fd', p.id, 'photo', 'countries/france/cities/paris/trocadero/c7ab1983-9b0f-5ec1-bbe4-43d63f9703fd.jpg', 'Seed myiatrip', 0
FROM catalog.places p
WHERE p.slug = 'trocadero'
  AND NOT EXISTS (SELECT 1 FROM catalog.place_media m WHERE m.place_id = p.id AND m.storage_key = 'countries/france/cities/paris/trocadero/c7ab1983-9b0f-5ec1-bbe4-43d63f9703fd.jpg');


INSERT INTO catalog.place_media (id, place_id, media_type, storage_key, attribution, sort_order)
SELECT 'f331d3c9-953e-5e61-9080-d90bff88f8e0', p.id, 'photo', 'countries/united-kingdom/cities/london/hyde-park/f331d3c9-953e-5e61-9080-d90bff88f8e0.jpg', 'Seed myiatrip', 0
FROM catalog.places p
WHERE p.slug = 'hyde-park'
  AND NOT EXISTS (SELECT 1 FROM catalog.place_media m WHERE m.place_id = p.id AND m.storage_key = 'countries/united-kingdom/cities/london/hyde-park/f331d3c9-953e-5e61-9080-d90bff88f8e0.jpg');


INSERT INTO catalog.place_media (id, place_id, media_type, storage_key, attribution, sort_order)
SELECT '59ca3771-523b-5b5a-8cbc-ad6f8586102e', p.id, 'photo', 'countries/spain/cities/madrid/museu-do-prado/59ca3771-523b-5b5a-8cbc-ad6f8586102e.jpg', 'Seed myiatrip', 0
FROM catalog.places p
WHERE p.slug = 'museu-do-prado'
  AND NOT EXISTS (SELECT 1 FROM catalog.place_media m WHERE m.place_id = p.id AND m.storage_key = 'countries/spain/cities/madrid/museu-do-prado/59ca3771-523b-5b5a-8cbc-ad6f8586102e.jpg');

COMMIT;