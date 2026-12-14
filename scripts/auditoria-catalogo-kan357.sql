-- KAN-357 — auditoria (somente leitura) de candidatos a lixo no catálogo.
-- O Jean revisa a lista; nada é apagado por este script.
-- Sinais: sem fotos, sem reviews, sem site/telefone, sem categoria, nome curto/genérico.
SELECT p.id,
       p.name,
       p.status,
       (SELECT count(*) FROM catalog.place_media m WHERE m.place_id = p.id)               AS fotos,
       (SELECT count(*) FROM catalog.place_category_relations r WHERE r.place_id = p.id)  AS categorias,
       COALESCE(rs.total_reviews, 0)                                                      AS reviews,
       (p.website_url IS NOT NULL OR p.phone IS NOT NULL)                                 AS tem_contato,
       p.created_at
  FROM catalog.places p
  LEFT JOIN catalog.place_ratings_summary rs ON rs.place_id = p.id
 WHERE p.status = 'active'
   AND (
         NOT EXISTS (SELECT 1 FROM catalog.place_media m WHERE m.place_id = p.id)
      OR COALESCE(rs.total_reviews, 0) < 5
      OR (p.website_url IS NULL AND p.phone IS NULL)
      OR lower(p.name) ~ '(teste|test|meu |minha |estabelecimento|palestrante|igreja)'
   )
 ORDER BY reviews ASC, fotos ASC, p.created_at DESC
 LIMIT 500;
