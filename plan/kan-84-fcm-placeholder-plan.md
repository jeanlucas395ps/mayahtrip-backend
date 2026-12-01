# KAN-84 — placeholder FCM no exemplo

## Contexto

Jira KAN-84 e spec `mayahtrip-base/.specs/106-fcm-placeholder.md`. O `.env.example` público tinha um PEM em `FCM_PRIVATE_KEY`.

## Objetivo

O exemplo fica só com placeholders. O teste falha se um PEM voltar.

## Fora de escopo

Revogação na consola Google. Reescrita do histórico. Redis (KAN-93).

## Abordagem

Substituir as quatro variáveis `FCM_*` por placeholders. Teste Vitest lê o ficheiro. Workflow corre `gitleaks detect --no-git --redact`.

## Como testar

`npm test -- src/config/env-example.spec.ts`

## Rollback

Reverter o commit sem repor o PEM.
