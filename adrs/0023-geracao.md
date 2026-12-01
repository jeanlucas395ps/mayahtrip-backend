# 0023 — Geração do roteiro

- Status: aceito
- Data: 2026-11-18

## Contexto

A geração é assíncrona e recusada acima de 14 dias. O job grava a outbox. Nome de tópico, contrato e retentativa continuam abertos. A Maya não escreve o roteiro.

## Decisão

1. Acima de 14 dias a rota responde conflito e não grava job.
2. Até 14 dias, a mesma transação grava o job, o resultado, os dias vazios e a outbox com `itinerary_generation_requested`.
3. Caminho feliz: preenche paradas do catálogo da cidade (`filledBy: catalog`). Nenhuma parada inventada fora do catálogo.
4. Tópico Kafka: `itinerary.generation_requested` (ADR base 0002). Worker dedicado permanece opcional enquanto a API preenche de forma síncrona.

## Consequências

O consumidor Kafka, quando existir, lê a outbox e não recria dias se o roteiro já os tiver.

## Referências

- `mayahtrip-base/.docs/BUSINESS/14-nova-viagem.md`
- `mayahtrip-base/.docs/TECH/mayahtrip.sql`, `platform.outbox_events`
