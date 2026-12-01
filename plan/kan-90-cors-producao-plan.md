# KAN-90 — production e CORS por lista

## Contexto

O deploy público forçava `NODE_ENV=test` e `CORS_ALLOWED_ORIGINS=*`. Spec `107-cors-producao.md`.

## Objetivo

O deploy publica `production` e a allowlist dos três hosts. `*` em production impede o boot.

## Fora de escopo

`/metrics`, HSTS, segunda VPS.

## Abordagem

Alterar os dois sítios do `deploy-teste.sh` que escrevem o `.env`. `origensCors` lança se o ambiente é production e o valor é `*` ou `true`.

## Como testar

`npm test -- src/common/http/preparar-aplicacao.spec.ts`

## Rollback

Reverter o commit e deixar o pipeline voltar a publicar.
