import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AsaasWebhookController, classificarEvento, tokenConfere } from './asaas-webhook.controller';

describe('webhook Asaas', () => {
  const dados = { query: vi.fn() };
  const original = process.env.ASAAS_WEBHOOK_TOKEN;
  beforeEach(() => {
    dados.query.mockReset().mockResolvedValue([]);
    process.env.ASAAS_WEBHOOK_TOKEN = 'segredo';
  });
  afterEach(() => {
    if (original === undefined) delete process.env.ASAAS_WEBHOOK_TOKEN;
    else process.env.ASAAS_WEBHOOK_TOKEN = original;
  });
  const ctl = () => new AsaasWebhookController(dados as never);

  it('compara o token em tempo constante', () => {
    expect(tokenConfere('a', 'a')).toBe(true);
    expect(tokenConfere('a', 'b')).toBe(false);
    expect(tokenConfere('a', 'aa')).toBe(false);
    expect(tokenConfere('', 'a')).toBe(false);
    expect(tokenConfere('a', undefined)).toBe(false);
  });

  it.each([
    ['PAYMENT_CONFIRMED', 'pago'], ['PAYMENT_RECEIVED', 'pago'], ['PAYMENT_RECEIVED_IN_CASH', 'pago'],
    ['PAYMENT_REFUNDED', 'estornado'], ['PAYMENT_PARTIALLY_REFUNDED', 'estornado'],
    ['PAYMENT_OVERDUE', 'vencido'], ['PAYMENT_CREATED', 'ignorar'],
  ])('classifica %s como %s', (evento, efeito) => {
    expect(classificarEvento(evento)).toBe(efeito);
  });

  it('recusa token ausente, errado ou não configurado', async () => {
    await expect(ctl().receber(undefined, {})).rejects.toMatchObject({ status: 401 });
    await expect(ctl().receber('x', {})).rejects.toMatchObject({ status: 401 });
    process.env.ASAAS_WEBHOOK_TOKEN = '';
    await expect(ctl().receber('', {})).rejects.toMatchObject({ status: 401 });
    expect(dados.query).not.toHaveBeenCalled();
  });

  it('pagamento confirmado grava o evento sem segredos e baixa a fatura', async () => {
    const corpo = { event: 'PAYMENT_CONFIRMED', token: 't', creditCard: { n: 1 }, creditCardToken: 'x', payment: { id: 'pay1', subscription: 'sub1', creditCard: {}, creditCardToken: 'y' } };
    expect(await ctl().receber('segredo', corpo)).toEqual({ recebido: true });
    expect(dados.query).toHaveBeenCalledTimes(3);
    const gravado = JSON.parse(dados.query.mock.calls[0][1][2]);
    expect(gravado).not.toHaveProperty('creditCard');
    expect(gravado).not.toHaveProperty('token');
    expect(gravado.payment).not.toHaveProperty('creditCardToken');
    expect(dados.query.mock.calls[0][1]).toEqual(['PAYMENT_CONFIRMED', 'pay1', expect.any(String), 'pay1', 'sub1']);
  });

  it('estorno e vencimento atualizam o estado', async () => {
    await ctl().receber('segredo', { event: 'PAYMENT_REFUNDED', payment: { id: 'p' } });
    expect(dados.query).toHaveBeenCalledTimes(2);
    expect(dados.query.mock.calls[1][0]).toContain("'refunded'");
    dados.query.mockClear();
    await ctl().receber('segredo', { event: 'PAYMENT_OVERDUE', payment: { id: 'p', subscription: 's' } });
    expect(dados.query).toHaveBeenCalledTimes(2);
    expect(dados.query.mock.calls[1][0]).toContain("'past_due'");
  });

  it('evento desconhecido, sem pagamento, só registra', async () => {
    await ctl().receber('segredo', {});
    await ctl().receber('segredo', { event: 'PAYMENT_CONFIRMED', payment: 'x' });
    await ctl().receber('segredo', { event: 'PAYMENT_CONFIRMED', payment: {} });
    expect(dados.query).toHaveBeenCalledTimes(3);
    expect(dados.query.mock.calls[0][1][0]).toBe('unknown');
  });
});
