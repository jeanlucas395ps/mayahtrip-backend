# KAN-66 — /metrics fora da internet

## Contexto

`GET /metrics` respondia 200 a qualquer cliente. Spec no mesmo cambio em `mayahtrip-base`.

## Objetivo

Pedido público sem Bearer recebe 404. O scrape em 127.0.0.1 continua 200. O Express confia só no proxy de loopback, para o IP visto atrás do Apache ser o do cliente.

## Fora de escopo

Limites dedicados de login (KAN-94). Firewall da porta 3000 (KAN-91).

## Como testar

`npm test -- src/common/logging/metrics-acesso.spec.ts src/common/logging/logging.spec.ts`

## Rollback

Reverter o commit. O endpoint volta a ficar público.
