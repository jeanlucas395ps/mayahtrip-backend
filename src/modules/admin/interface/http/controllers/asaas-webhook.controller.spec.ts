import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AsaasWebhookController, chaveDoEvento, classificarEvento, tokenConfere } from './asaas-webhook.controller';

/** Banco falso: `transaction` executa o callback com um `tx` próprio. */
function bancoFalso() {
  const tx = { query: vi.fn() };
  const dados = {
    query: vi.fn(),
    transaction: vi.fn(async (fn: (t: typeof tx) => Promise<unknown>) => fn(tx)),
  };
  return { dados, tx };
}

const sqlDe = (tx: { query: ReturnType<typeof vi.fn> }) => tx.query.mock.calls.map((c) => String(c[0]));

describe('webhook Asaas', () => {
  let banco: ReturnType<typeof bancoFalso>;
  const original = process.env.ASAAS_WEBHOOK_TOKEN;
  beforeEach(() => {
    banco = bancoFalso();
    // INSERT do evento devolve a linha criada (evento novo) por padrão.
    banco.tx.query.mockImplementation(async (sql: string) =>
      sql.includes('INSERT INTO subscription.subscription_events') ? [{ id: 'ev-1' }] : [],
    );
    process.env.ASAAS_WEBHOOK_TOKEN = 'token-de-teste';
  });
  afterEach(() => {
    if (original === undefined) delete process.env.ASAAS_WEBHOOK_TOKEN;
    else process.env.ASAAS_WEBHOOK_TOKEN = original;
  });
  const ctl = () => new AsaasWebhookController(banco.dados as never);
  const TOKEN = 'token-de-teste';

  it('compara o token em tempo constante', () => {
    expect(tokenConfere('a', 'a')).toBe(true);
    expect(tokenConfere('a', 'b')).toBe(false);
    expect(tokenConfere('a', 'aa')).toBe(false);
    expect(tokenConfere('', 'a')).toBe(false);
    expect(tokenConfere('a', undefined)).toBe(false);
  });

  it.each([
    ['PAYMENT_CONFIRMED', 'pago'], ['PAYMENT_RECEIVED', 'pago'], ['PAYMENT_RECEIVED_IN_CASH', 'pago'],
    ['PAYMENT_REFUNDED', 'estornado'], ['PAYMENT_PARTIALLY_REFUNDED', 'estornoParcial'],
    ['PAYMENT_OVERDUE', 'vencido'], ['PAYMENT_CREATED', 'ignorar'],
  ])('classifica %s como %s', (evento, efeito) => {
    expect(classificarEvento(evento)).toBe(efeito);
  });

  it('chave do evento: id do evento Asaas; sem id, evento + pagamento', () => {
    expect(chaveDoEvento({ id: 'evt_X' }, 'PAYMENT_CONFIRMED', 'pay1')).toBe('evt_X');
    expect(chaveDoEvento({}, 'PAYMENT_CONFIRMED', 'pay1')).toBe('PAYMENT_CONFIRMED:pay1');
    expect(chaveDoEvento({}, 'unknown', null)).toBeNull();
  });

  it('AC-O4: recusa token ausente, errado ou não configurado sem gravar nada', async () => {
    await expect(ctl().receber(undefined, {})).rejects.toMatchObject({ status: 401 });
    await expect(ctl().receber('x', {})).rejects.toMatchObject({ status: 401 });
    process.env.ASAAS_WEBHOOK_TOKEN = '';
    await expect(ctl().receber('', {})).rejects.toMatchObject({ status: 401 });
    expect(banco.dados.transaction).not.toHaveBeenCalled();
    expect(banco.dados.query).not.toHaveBeenCalled();
    expect(banco.tx.query).not.toHaveBeenCalled();
  });

  it('pagamento confirmado: tudo numa transação, evento sem segredos e chave do evento', async () => {
    const corpo = { id: 'evt_X', event: 'PAYMENT_CONFIRMED', token: 't', creditCard: { n: 1 }, creditCardToken: 'x', payment: { id: 'pay1', subscription: 'sub1', creditCard: {}, creditCardToken: 'y' } };
    expect(await ctl().receber(TOKEN, corpo)).toEqual({ recebido: true });
    expect(banco.dados.transaction).toHaveBeenCalledTimes(1);
    expect(banco.dados.query).not.toHaveBeenCalled();
    const [sqlInsert, params] = banco.tx.query.mock.calls[0];
    expect(sqlInsert).toContain('ON CONFLICT');
    expect(sqlInsert).toContain('DO NOTHING');
    expect(params[0]).toBe('PAYMENT_CONFIRMED');
    expect(params[1]).toBe('evt_X');
    const gravado = JSON.parse(params[2]);
    expect(gravado).not.toHaveProperty('creditCard');
    expect(gravado).not.toHaveProperty('token');
    expect(gravado.payment).not.toHaveProperty('creditCardToken');
    expect(sqlDe(banco.tx).some((s) => s.includes("SET status = 'paid'"))).toBe(true);
  });

  it('AC-O1: reenvio do mesmo evento (conflito) devolve 200 sem efeito', async () => {
    banco.tx.query.mockImplementation(async () => []);
    expect(await ctl().receber(TOKEN, { id: 'evt_X', event: 'PAYMENT_CONFIRMED', payment: { id: 'pay1' } })).toEqual({ recebido: true });
    expect(banco.tx.query).toHaveBeenCalledTimes(1);
    expect(sqlDe(banco.tx).some((s) => s.includes('UPDATE'))).toBe(false);
  });

  it('AC-O3: baixa só o pagamento com o id exato do evento (nunca o pending mais recente)', async () => {
    await ctl().receber(TOKEN, { id: 'evt_A', event: 'PAYMENT_CONFIRMED', payment: { id: 'pay-antigo', subscription: 'sub1' } });
    const pago = banco.tx.query.mock.calls.find((c) => String(c[0]).includes("SET status = 'paid'"))!;
    expect(String(pago[0])).not.toMatch(/ORDER BY created_at DESC/);
    expect(String(pago[0])).toContain('provider_payment_id = $1');
    // Fallback só para pending SEM id de provedor, e só se houver exatamente um.
    expect(String(pago[0])).toContain('provider_payment_id IS NULL');
    expect(String(pago[0])).toMatch(/count\(\*\)\s*=\s*1/i);
    expect(pago[1]).toEqual(['pay-antigo', 'sub1']);
  });

  it('AC-O2: falha no segundo UPDATE propaga 5xx (rollback pela transação)', async () => {
    let updates = 0;
    banco.tx.query.mockImplementation(async (sql: string) => {
      if (sql.includes('INSERT INTO subscription.subscription_events')) return [{ id: 'ev-1' }];
      if (sql.includes('UPDATE')) {
        updates += 1;
        if (updates === 2) throw new Error('falha simulada');
      }
      return [];
    });
    await expect(ctl().receber(TOKEN, { id: 'evt_X', event: 'PAYMENT_CONFIRMED', payment: { id: 'pay1' } })).rejects.toMatchObject({ status: 503 });
    expect(banco.dados.transaction).toHaveBeenCalledTimes(1);
  });

  it('estorno total marca refunded; estorno parcial só registra', async () => {
    await ctl().receber(TOKEN, { id: 'e1', event: 'PAYMENT_REFUNDED', payment: { id: 'p' } });
    expect(sqlDe(banco.tx).some((s) => s.includes("'refunded'"))).toBe(true);
    banco.tx.query.mockClear();
    await ctl().receber(TOKEN, { id: 'e2', event: 'PAYMENT_PARTIALLY_REFUNDED', payment: { id: 'p' } });
    expect(banco.tx.query).toHaveBeenCalledTimes(1);
    expect(sqlDe(banco.tx).some((s) => s.includes("'refunded'"))).toBe(false);
  });

  it('vencimento marca past_due', async () => {
    await ctl().receber(TOKEN, { id: 'e3', event: 'PAYMENT_OVERDUE', payment: { id: 'p', subscription: 's' } });
    expect(sqlDe(banco.tx).some((s) => s.includes("'past_due'"))).toBe(true);
  });

  it('evento desconhecido ou sem pagamento só registra', async () => {
    await ctl().receber(TOKEN, {});
    await ctl().receber(TOKEN, { event: 'PAYMENT_CONFIRMED', payment: 'x' });
    await ctl().receber(TOKEN, { event: 'PAYMENT_CONFIRMED', payment: {} });
    expect(banco.tx.query).toHaveBeenCalledTimes(3);
    expect(banco.tx.query.mock.calls[0][1][0]).toBe('unknown');
  });
});
