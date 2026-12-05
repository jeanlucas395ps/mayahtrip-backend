import { randomUUID } from 'node:crypto';
import { DataSource } from 'typeorm';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { AsaasWebhookController } from './asaas-webhook.controller';

/**
 * KAN-96 (integração, Postgres real com migrations aplicadas).
 * Roda com `npm run test:integration` (CI). Dados fictícios de sandbox;
 * o token é só de teste e não é segredo real.
 */
describe('webhook Asaas idempotente e transacional (Postgres)', () => {
  let dados: DataSource;
  let ctl: AsaasWebhookController;
  const TOKEN = 'token-de-teste-integracao';
  let assinaturaId: string;
  let subExterna: string;

  beforeAll(async () => {
    dados = new DataSource({
      type: 'postgres',
      host: process.env.DB_HOST ?? '127.0.0.1',
      port: Number(process.env.DB_PORT ?? 5432),
      username: process.env.DB_USERNAME ?? 'mayahtrip',
      password: process.env.DB_PASSWORD ?? 'mayahtrip',
      database: process.env.DB_NAME ?? 'mayahtrip',
      synchronize: false,
    });
    await dados.initialize();
    ctl = new AsaasWebhookController(dados);
    process.env.ASAAS_WEBHOOK_TOKEN = TOKEN;
  });

  afterAll(async () => {
    await dados?.destroy();
  });

  beforeEach(async () => {
    subExterna = `sub_test_${randomUUID()}`;
    const [usuario] = await dados.query(
      `INSERT INTO identity.users (email) VALUES ($1) RETURNING id`,
      [`kan96-${randomUUID()}@exemplo.com`],
    );
    const [plano] = await dados.query(`SELECT id FROM subscription.plans LIMIT 1`);
    const [assinatura] = await dados.query(
      `INSERT INTO subscription.user_subscriptions (user_id, plan_id, status, provider_subscription_id)
       VALUES ($1, $2, 'past_due', $3) RETURNING id`,
      [usuario.id, plano.id, subExterna],
    );
    assinaturaId = assinatura.id;
  });

  async function pagamento(providerId: string, criadoHaMinutos: number): Promise<string> {
    const [p] = await dados.query(
      `INSERT INTO subscription.subscription_payments (subscription_id, amount, currency, status, provider_payment_id, created_at)
       VALUES ($1, 10, 'BRL', 'pending', $2, now() - ($3 || ' minutes')::interval) RETURNING id`,
      [assinaturaId, providerId, String(criadoHaMinutos)],
    );
    return p.id;
  }

  const estado = async (id: string) =>
    (await dados.query(`SELECT status FROM subscription.subscription_payments WHERE id = $1`, [id]))[0].status;

  it('AC-O1: evt_X entregue duas vezes → 1 linha e o pagamento muda uma vez', async () => {
    const payId = `pay_${randomUUID()}`;
    const id = await pagamento(payId, 1);
    const evt = `evt_${randomUUID()}`;
    const corpo = { id: evt, event: 'PAYMENT_CONFIRMED', payment: { id: payId, subscription: subExterna } };
    expect(await ctl.receber(TOKEN, corpo)).toEqual({ recebido: true });
    expect(await ctl.receber(TOKEN, corpo)).toEqual({ recebido: true });
    const linhas = await dados.query(
      `SELECT count(*)::int AS n FROM subscription.subscription_events WHERE provider = 'asaas' AND provider_event_id = $1`,
      [evt],
    );
    expect(linhas[0].n).toBe(1);
    expect(await estado(id)).toBe('paid');
  });

  it('AC-O3: dois pending; evento do mais antigo baixa só ele', async () => {
    const antigo = `pay_${randomUUID()}`;
    const novo = `pay_${randomUUID()}`;
    const idAntigo = await pagamento(antigo, 30);
    const idNovo = await pagamento(novo, 1);
    await ctl.receber(TOKEN, { id: `evt_${randomUUID()}`, event: 'PAYMENT_CONFIRMED', payment: { id: antigo, subscription: subExterna } });
    expect(await estado(idAntigo)).toBe('paid');
    expect(await estado(idNovo)).toBe('pending');
  });

  it('AC-O2: falha no segundo UPDATE → rollback total e 5xx', async () => {
    const payId = `pay_${randomUUID()}`;
    const id = await pagamento(payId, 1);
    const evt = `evt_${randomUUID()}`;
    const falha = new AsaasWebhookController({
      transaction: (fn: (tx: unknown) => Promise<unknown>) =>
        dados.transaction(async (tx) => {
          let updates = 0;
          return fn({
            query: (sql: string, p?: unknown[]) => {
              if (sql.includes('UPDATE') && ++updates === 2) throw new Error('falha simulada');
              return tx.query(sql, p);
            },
          });
        }),
    } as never);
    await expect(falha.receber(TOKEN, { id: evt, event: 'PAYMENT_CONFIRMED', payment: { id: payId } })).rejects.toMatchObject({ status: 503 });
    const linhas = await dados.query(`SELECT count(*)::int AS n FROM subscription.subscription_events WHERE provider_event_id = $1`, [evt]);
    expect(linhas[0].n).toBe(0);
    expect(await estado(id)).toBe('pending');
  });

  it('AC-O4: sem header ou token errado → 401 e nada gravado', async () => {
    const evt = `evt_${randomUUID()}`;
    await expect(ctl.receber(undefined, { id: evt, event: 'PAYMENT_CONFIRMED' })).rejects.toMatchObject({ status: 401 });
    await expect(ctl.receber('errado', { id: evt, event: 'PAYMENT_CONFIRMED' })).rejects.toMatchObject({ status: 401 });
    const linhas = await dados.query(`SELECT count(*)::int AS n FROM subscription.subscription_events WHERE provider_event_id = $1`, [evt]);
    expect(linhas[0].n).toBe(0);
  });
});
