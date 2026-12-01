# 0040 — Maya: contexto da viagem e várias sessões

- Status: aceito
- Data: 2026-11-30
- Supersede parcial: `0036-maya.md` (frase fixa / sem LLM)

## Contexto

A Maya já chama OpenAI e aplica cotas Free/PRO. Faltava amarrar conversa à viagem, injetar contexto no prompt e permitir várias sessões por viagem (`maya.maya_conversations.trip_id` já existia no schema).

## Decisão

1. `POST /maya/conversations` aceita `tripId` opcional. Nova conversa grava `trip_id`.
2. `GET /maya/conversations?tripId=` lista sessões do usuário (filtradas pela viagem quando informado).
3. Em toda mensagem com conversa ligada a uma viagem (ou `tripId` na abertura), o system prompt inclui um bloco de contexto: título, datas, destinos e até 12 paradas do roteiro ativo. Só leitura; a Maya não muta dados.
4. Cotas e modelo seguem `MAYA_*_DAILY_LIMIT` e o agente ativo do painel (ADR base 0002).

## Consequências

O app pode abrir a Maya na capa da viagem com histórico por viagem e “nova conversa”. Sem `tripId`, o comportamento global permanece.
