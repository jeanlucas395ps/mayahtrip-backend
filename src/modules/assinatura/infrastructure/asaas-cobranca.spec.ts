import { describe, expect, it, vi } from 'vitest';
import { AsaasCobranca } from './asaas-cobranca';
import { AsaasHttp, RespostaAsaas } from './asaas-http';
import { PedidoDeCobranca } from '../domain/cobranca.port';

function httpFalso(rotas: (method: string, caminho: string, corpo?: Record<string, unknown>) => RespostaAsaas) {
  const pedidos: { method: string; caminho: string; corpo?: Record<string, unknown> }[] = [];
  const http = new AsaasHttp(vi.fn(), { ASAAS_API_KEY: 'chave', ASAAS_API_URL: 'https://asaas.test/v3' });
  http.pedir = (method, caminho, corpo) => {
    pedidos.push({ method, caminho, corpo });
    return Promise.resolve(rotas(method, caminho, corpo));
  };
  return { http, pedidos, cobranca: new AsaasCobranca(http) };
}

const pessoa = { userId: 'u1', name: 'Ana', email: 'ana@example.com', cpfCnpj: '12345678909', phone: '11999999999', postalCode: '01310100', addressNumber: '10' };

function pedido(parcial: Partial<PedidoDeCobranca> = {}): PedidoDeCobranca {
  return { amount: 29.9, method: 'pix', description: 'pro', customer: pessoa, ...parcial };
}

function ok(json: Record<string, unknown>): RespostaAsaas {
  return { ok: true, status: 200, json };
}

describe('AsaasCobranca', () => {
  it('não chama a rede sem chave ou sem pagador', async () => {
    const semChave = new AsaasCobranca(new AsaasHttp(vi.fn(), {}));
    expect((await semChave.cobrar(pedido())).estado).toBe('aguardando');
    expect((await semChave.cobrar({ amount: 10, method: 'pix', description: 'teste' })).providerPaymentId).toBeNull();
    expect(await semChave.estornar('pay_1')).toEqual({ estado: 'falhou', providerRefundId: null });
    expect(await semChave.estornar(null)).toEqual({ estado: 'falhou', providerRefundId: null });
    expect(await semChave.cancelarAssinatura('sub_1')).toBe(false);
    expect(await semChave.cancelarAssinatura('')).toBe(false);
    expect(await semChave.atualizarPlano('sub_1', 10, 'MONTHLY')).toBe(false);
    expect(await semChave.alterarMeio('sub_1', 'pix')).toBe(false);
    expect((await semChave.trocarCartao(pedido({ subscriptionId: 'sub_1', card: cartao() }))).estado).toBe('falhou');
    expect(await semChave.detalhe('pay_1')).toBeNull();
    expect(await semChave.detalhe('')).toBeNull();
  });

  it('cria cliente, assinatura Pix e devolve o QR', async () => {
    const { cobranca, pedidos } = httpFalso((method, caminho) => {
      if (method === 'POST' && caminho === '/customers') return ok({ id: 'cus_1' });
      if (method === 'POST' && caminho === '/subscriptions') return ok({ id: 'sub_1' });
      if (caminho.endsWith('/payments')) return ok({ data: [{ id: 'pay_1', status: 'PENDING', invoiceUrl: 'https://fatura', billingType: 'PIX' }] });
      if (caminho.endsWith('/pixQrCode')) return ok({ payload: '000201', encodedImage: 'aaaa' });
      if (caminho.endsWith('/billingInfo')) return ok({});
      return { ok: false, status: 500, json: null };
    });
    const resultado = await cobranca.cobrar(pedido());
    expect(resultado).toMatchObject({
      estado: 'aguardando',
      providerCustomerId: 'cus_1',
      providerSubscriptionId: 'sub_1',
      providerPaymentId: 'pay_1',
      pixPayload: '000201',
      pixImage: 'aaaa',
      invoiceUrl: 'https://fatura',
    });
    expect(JSON.stringify(pedidos)).not.toContain('ccv');
  });

  it('reaproveita o cliente conhecido e confirma o cartão', async () => {
    const { cobranca, pedidos } = httpFalso((method, caminho) => {
      if (method === 'PUT' && caminho.startsWith('/customers/')) return ok({ id: 'cus_9' });
      if (caminho === '/creditCard/tokenizeCreditCard') return ok({ creditCardToken: 'tok_1' });
      if (method === 'POST' && caminho === '/subscriptions') return ok({ id: 'sub_9' });
      if (caminho.endsWith('/payments')) return ok({ data: [{ id: 'pay_9', status: 'CONFIRMED', billingType: 'CREDIT_CARD' }] });
      if (caminho.endsWith('/billingInfo')) return ok({ creditCard: { creditCardBrand: 'VISA', creditCardNumber: '1111' } });
      return { ok: false, status: 500, json: null };
    });
    const resultado = await cobranca.cobrar(pedido({ method: 'credit_card', customerId: 'cus_9', card: cartao(), cycle: 'YEARLY' }));
    expect(resultado.estado).toBe('pago');
    expect(resultado.cardBrand).toBe('VISA');
    expect(resultado.cardLast4).toBe('1111');
    expect(pedidos.some((item) => item.corpo && 'creditCardToken' in item.corpo)).toBe(true);
    expect(JSON.stringify(resultado)).not.toContain(cartao().number);
    expect(JSON.stringify(resultado)).not.toContain(cartao().ccv);
  });

  it('procura o cliente pelo e-mail e lê o token aninhado', async () => {
    const { cobranca } = httpFalso((method, caminho) => {
      if (method === 'POST' && caminho === '/customers') return { ok: false, status: 400, json: { errors: [{ description: 'existe' }] } };
      if (caminho.startsWith('/customers?email=')) return ok({ data: [{ id: 'cus_email' }] });
      if (caminho === '/creditCard/tokenizeCreditCard') return ok({ creditCard: { creditCardToken: 'tok_aninhado' } });
      if (caminho === '/subscriptions') return ok({ id: 'sub_b' });
      if (caminho.endsWith('/payments')) return ok({ data: [{ id: 'pay_b', status: 'AWAITING_RISK_ANALYSIS', bankSlipUrl: 'https://boleto', billingType: 'BOLETO' }] });
      if (caminho.endsWith('/billingInfo')) return ok({ creditCard: { creditCardBrand: 1 } });
      return ok({});
    });
    const resultado = await cobranca.cobrar(pedido({ method: 'boleto', card: cartao() }));
    expect(resultado.providerCustomerId).toBe('cus_email');
    expect(resultado.estado).toBe('aguardando');
    expect(resultado.bankSlipUrl).toBe('https://boleto');
  });

  it('falha quando o cliente, o cartão ou a assinatura não saem', async () => {
    const semCliente = httpFalso(() => ({ ok: false, status: 400, json: { data: [] } }));
    expect((await semCliente.cobranca.cobrar(pedido())).estado).toBe('falhou');

    const semLista = httpFalso((method, caminho) => {
      if (caminho === '/customers') return { ok: false, status: 400, json: null };
      return { ok: false, status: 400, json: { data: 'nao' } };
    });
    expect((await semLista.cobranca.cobrar(pedido())).estado).toBe('falhou');

    const semCartao = httpFalso((method, caminho) => (caminho === '/customers' ? ok({ id: 'cus_1' }) : ok({})));
    expect((await semCartao.cobranca.cobrar(pedido({ method: 'credit_card' }))).estado).toBe('falhou');

    const tokenRuim = httpFalso((method, caminho) => {
      if (caminho === '/customers') return ok({ id: 'cus_1' });
      return { ok: false, status: 400, json: {} };
    });
    expect((await tokenRuim.cobranca.cobrar(pedido({ method: 'credit_card', card: cartao() }))).estado).toBe('falhou');

    const assinaturaRuim = httpFalso((method, caminho) => {
      if (caminho === '/customers') return ok({ id: 'cus_1' });
      return { ok: false, status: 422, json: {} };
    });
    expect((await assinaturaRuim.cobranca.cobrar(pedido())).estado).toBe('falhou');

    const semCobranca = httpFalso((method, caminho) => {
      if (caminho === '/customers') return ok({ id: 'cus_1' });
      if (caminho === '/subscriptions') return ok({ id: 'sub_1' });
      return ok({ data: [] });
    });
    const vazio = await semCobranca.cobranca.cobrar(pedido());
    expect(vazio.providerSubscriptionId).toBe('sub_1');
    expect(vazio.providerPaymentId).toBeNull();
    expect(vazio.estado).toBe('aguardando');
  });

  it('estorna, cancela, troca plano, meio e cartão, e lê o detalhe', async () => {
    const { cobranca } = httpFalso((method, caminho) => {
      if (method === 'POST' && caminho.endsWith('/refund')) return ok({ id: 'ref_1' });
      if (method === 'DELETE') return ok({});
      if (method === 'PUT' && caminho.endsWith('/creditCard')) return ok({});
      if (method === 'PUT') return ok({});
      if (caminho === '/customers') return ok({ id: 'cus_1' });
      if (caminho === '/creditCard/tokenizeCreditCard') return ok({ creditCardToken: 'tok_1' });
      if (caminho.endsWith('/payments') && method === 'GET' && caminho.includes('/subscriptions/')) {
        return ok({ data: [{ id: 'pay_1', status: 'RECEIVED', billingType: 'CREDIT_CARD' }] });
      }
      if (caminho === '/payments/pay_1') return ok({ id: 'pay_1', invoiceUrl: 'https://fatura', billingType: 'PIX' });
      if (caminho.endsWith('/pixQrCode')) return ok({ payload: 'pix', encodedImage: 'img' });
      if (caminho.endsWith('/billingInfo')) return ok({});
      return { ok: false, status: 500, json: null };
    });
    expect(await cobranca.estornar('pay_1')).toEqual({ estado: 'estornado', providerRefundId: 'ref_1' });
    expect(await cobranca.cancelarAssinatura('sub_1')).toBe(true);
    expect(await cobranca.atualizarPlano('sub_1', 40, 'YEARLY')).toBe(true);
    expect(await cobranca.alterarMeio('sub_1', 'boleto')).toBe(true);
    const troca = await cobranca.trocarCartao(pedido({ subscriptionId: 'sub_1', customerId: 'cus_1', card: cartao() }));
    expect(troca.estado).toBe('pago');
    expect(await cobranca.detalhe('pay_1')).toMatchObject({ invoiceUrl: 'https://fatura', pixPayload: 'pix' });
  });

  it('cobre as falhas de estorno, atualização e detalhe', async () => {
    const { cobranca } = httpFalso((method, caminho) => {
      if (caminho.endsWith('/refund')) return { ok: true, status: 200, json: {} };
      if (method === 'DELETE') return { ok: false, status: 400, json: null };
      if (method === 'PUT') return { ok: false, status: 400, json: null };
      if (caminho === '/payments/ausente') return { ok: false, status: 404, json: null };
      if (caminho === '/customers') return { ok: false, status: 400, json: { data: [{}] } };
      return { ok: false, status: 400, json: null };
    });
    expect((await cobranca.estornar('pay_1')).providerRefundId).toBe('refund_pay_1');
    expect(await cobranca.cancelarAssinatura('sub_1')).toBe(false);
    expect(await cobranca.atualizarPlano('sub_1', 10, 'MONTHLY')).toBe(false);
    expect(await cobranca.alterarMeio('sub_1', 'pix')).toBe(false);
    expect(await cobranca.detalhe('ausente')).toBeNull();
    expect((await cobranca.trocarCartao(pedido({ subscriptionId: 'sub_1', card: cartao() }))).estado).toBe('falhou');
    expect((await cobranca.trocarCartao(pedido())).estado).toBe('falhou');
  });
});

function cartao() {
  return { holderName: 'Ana Silva', number: '4111111111111111', expiryMonth: '12', expiryYear: '2030', ccv: '123' };
}
