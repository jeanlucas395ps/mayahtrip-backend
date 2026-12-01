# 0041 — Feed “Para você”

- Status: aceito
- Data: 2026-11-30

## Contexto

A aba `para-voce` listava posts só por `created_at DESC`. O produto pediu conteúdo relevante a partir de buscas, viagens (atuais/próximas e passadas) e gostos.

## Decisão

1. Ranking heurístico no Postgres (sem ML) com pesos: destino de viagem atual/próxima > busca recente > visitados/passadas > curtidas/salvos/paradas (categoria/lugar) > engajamento/recência.
2. Buscas autenticadas gravam `catalog.user_search_events` (query + lat/lng opcional).
3. Sem sinais: fallback cronológico.

## Consequências

Explorar “Para você” prioriza posts marcados com lugares/cidades alinhados ao perfil de viagem do usuário.
