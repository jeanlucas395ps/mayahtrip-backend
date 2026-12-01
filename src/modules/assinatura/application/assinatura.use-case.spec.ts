import { beforeEach, describe, expect, it, vi } from 'vitest';
import { BancoFalso } from '../../../testing/banco-falso';
import { CheckoutLimpo } from '../domain/checkout';
import { AssinaturaUseCase } from './assinatura.use-case';

const U = 'user-1';
const SUB = 'sub-1';
const PRECO = 'preco-1';

const checkout = (extra: Partial<CheckoutLimpo> = {}): CheckoutLimpo => ({
  cpfCnpj: '12345678901', phone: '11999999999', postalCode: '01001000', addressNumber: '10',
  card: { holderName: 'ANA', number: '4111111111111111', expiryMonth: '12', expiryYear: '2030', ccv: '123' },
  ...extra,
});

const cobrado = (extra: Record<string, unknown> = {}) => ({
  estado: 'pago', providerPaymentId: 'pay-1', providerSubscriptionId: 'asaas-sub-1', providerCustomerId: 'cus-1',
  invoiceUrl: 'https://fatura', bankSlipUrl: null, pixPayload: null, pixImage: null, cardBrand: 'VISA', cardLast4: '1111', ...extra,
});

const linhaAssinatura = (extra: Record<string, unknown> = {}) => ({
  id: SUB, code: 'pro', name: 'Pro', status: 'active', current_period_end: new Date('2026-06-01T00:00:00Z'), cancel_at_period_end: false,
  coupon_id: null, promo_grant_id: null, provider_subscription_id: 'asaas-sub-1', amount: '29.90', currency: 'BRL', billing_period: 'monthly', ...extra,
});

describe('AssinaturaUseCase', () => {
  let banco: BancoFalso;
  let cobranca: {
    cobrar: ReturnType<typeof vi.fn>; estornar: ReturnType<typeof vi.fn>; cancelarAssinatura?: ReturnType<typeof vi.fn>;
    atualizarPlano?: ReturnType<typeof vi.fn>; alterarMeio?: ReturnType<typeof vi.fn>; trocarCartao?: ReturnType<typeof vi.fn>; detalhe?: ReturnType<typeof vi.fn>;
  };
  let uc: AssinaturaUseCase;

  const criar = () => {
    uc = new AssinaturaUseCase(banco as never, cobranca as never);
  };

  const ATUAL = 'LEFT JOIN subscription.plan_prices preco ON preco.id = assinatura.plan_price_id';
  const CHECKOUT_DE = 'SELECT evento.payload FROM subscription.subscription_events evento';

  beforeEach(() => {
    banco = new BancoFalso().quando('INSERT INTO integration.integration_logs', []);
    cobranca = {
      cobrar: vi.fn(), estornar: vi.fn(), cancelarAssinatura: vi.fn(), atualizarPlano: vi.fn(), alterarMeio: vi.fn(), trocarCartao: vi.fn(), detalhe: vi.fn(),
    };
    criar();
  });

  const logsGravados = () => banco.executadas('INSERT INTO integration.integration_logs').map((c) => c.parametros);

  describe('atual', () => {
    it('sem assinatura é o plano Free, sem cartão nem checkout', async () => {
      banco.quando(ATUAL, []).quando(CHECKOUT_DE, []);
      expect(await uc.atual(U)).toEqual({
        code: 'free', name: 'Free', status: 'active', source: 'free', renewsAt: null, cancelAtPeriodEnd: false,
        amount: null, currency: null, billingPeriod: null, card: null, checkout: null,
      });
    });

    it('assinatura paga mostra renovação em ISO, preço e o cartão do último checkout', async () => {
      banco.quando(ATUAL, [linhaAssinatura()]).quando(CHECKOUT_DE, [{ payload: { method: 'credit_card', cardBrand: 'VISA', cardLast4: '1111' } }]);
      expect(await uc.atual(U)).toEqual({
        id: SUB, code: 'pro', name: 'Pro', status: 'active', source: 'paid', renewsAt: '2026-06-01T00:00:00.000Z', cancelAtPeriodEnd: false,
        amount: '29.90', currency: 'BRL', billingPeriod: 'monthly', card: { brand: 'VISA', last4: '1111' },
        checkout: { method: 'credit_card', invoiceUrl: null, bankSlipUrl: null, pixPayload: null, pixImage: null, cardBrand: 'VISA', cardLast4: '1111' },
      });
    });

    it.each([
      ['promoção', { provider_subscription_id: null, promo_grant_id: 'g1' }, 'promo'],
      ['cupom', { provider_subscription_id: null, coupon_id: 'c1' }, 'coupon'],
      ['sem origem e sem provedor', { provider_subscription_id: null }, 'paid'],
    ])('origem %s', async (_nome, extra, origem) => {
      banco.quando(ATUAL, [linhaAssinatura({ ...extra, current_period_end: null })]).quando(CHECKOUT_DE, [{ payload: { invoiceUrl: 'x' } }]);
      const r = await uc.atual(U);
      expect(r).toMatchObject({ source: origem, renewsAt: null, card: null });
      expect((r as { checkout: { method: string | null } }).checkout.method).toBeNull();
    });
  });

  describe('catálogo', () => {
    it('planos no idioma pedido (desconhecido cai em pt-BR) com features vazias quando nulas', async () => {
      banco.quando('LEFT JOIN subscription.plan_translations', [{ id: 'p', features: null }, { id: 'q', features: [{ key: 'a', value: 'b' }] }]);
      expect(await uc.planos('fr')).toEqual([{ id: 'p', features: [] }, { id: 'q', features: [{ key: 'a', value: 'b' }] }]);
      expect(banco.chamadas[0].parametros).toEqual(['pt-BR']);
      await uc.planos('en');
      await uc.planos('es');
      expect(banco.chamadas.slice(1).map((c) => c.parametros[0])).toEqual(['en', 'es']);
      await uc.planos();
      expect(banco.chamadas.at(-1)!.parametros).toEqual(['pt-BR']);
    });

    it('métodos de pagamento', async () => {
      banco.quando('FROM subscription.payment_method_settings ORDER BY method', [{ method: 'pix', isEnabled: true }]);
      expect(await uc.metodos()).toEqual([{ method: 'pix', isEnabled: true }]);
    });
  });

  describe('assinar', () => {
    const PRECOS = 'FROM subscription.plan_prices preco JOIN subscription.plans plano ON plano.id = preco.plan_id WHERE preco.id = $1';
    const METODO = 'method::text = $1 AND is_enabled';
    const PESSOA = 'FROM identity.users conta LEFT JOIN identity.user_profiles perfil';
    const preco = (extra: Record<string, unknown> = {}) => ({ plan_id: 'plano-1', amount: '29.90', code: 'pro', name: 'Pro', billing_period: 'monthly', duration_days: null, ...extra });

    beforeEach(() => {
      banco
        .quando(PRECOS, [preco()])
        .quando(METODO, [{}])
        .quando(PESSOA, [{ email: 'ana@x.com', name: 'Ana', customer_id: null }])
        .quando('INSERT INTO subscription.user_subscriptions (user_id, plan_id, plan_price_id', [{ id: SUB }])
        .quando('INSERT INTO subscription.subscription_payments', [])
        .quando('INSERT INTO subscription.subscription_events', [])
        .quando("VALUES ('user', $1, 'asaas', $2)", [])
        .quando(ATUAL, [linhaAssinatura()])
        .quando(CHECKOUT_DE, []);
    });

    it('plano inativo ou gratuito é recusado antes de qualquer cobrança', async () => {
      banco.quando(PRECOS, []);
      expect(await uc.assinar(U, PRECO, 'pix', checkout())).toBe('plano');
      expect(cobranca.cobrar).not.toHaveBeenCalled();
    });

    it('método desligado é recusado antes da cobrança', async () => {
      banco.quando(METODO, []);
      expect(await uc.assinar(U, PRECO, 'boleto', checkout())).toBe('metodo');
      expect(cobranca.cobrar).not.toHaveBeenCalled();
    });

    it('cobrança aprovada cria assinatura ativa por 30 dias, registra pagamento pago, checkout e cliente', async () => {
      cobranca.cobrar.mockResolvedValue(cobrado());
      const r = await uc.assinar(U, PRECO, 'credit_card', checkout());
      expect(r).toMatchObject({ code: 'pro', source: 'paid' });
      expect(cobranca.cobrar).toHaveBeenCalledWith(expect.objectContaining({
        amount: 29.9, method: 'credit_card', description: 'Pro', cycle: 'MONTHLY', customerId: null,
        customer: expect.objectContaining({ userId: U, name: 'Ana', email: 'ana@x.com', cpfCnpj: '12345678901' }),
        card: expect.objectContaining({ number: '4111111111111111' }),
      }));
      expect(banco.executadas('INSERT INTO subscription.user_subscriptions (user_id, plan_id, plan_price_id')[0].parametros).toEqual([U, 'plano-1', PRECO, 'active', 'asaas-sub-1', 30]);
      expect(banco.executadas('INSERT INTO subscription.subscription_payments')[0].parametros).toEqual([SUB, 'pay-1', '29.90', 'paid', true]);
      const evento = banco.executadas('INSERT INTO subscription.subscription_events')[0].parametros;
      expect(JSON.parse(evento[2] as string)).toMatchObject({ method: 'credit_card', providerPaymentId: 'pay-1', cardLast4: '1111' });
      expect(banco.executadas("VALUES ('user', $1, 'asaas', $2)")[0].parametros).toEqual([U, 'cus-1']);
      expect(logsGravados()).toEqual([['asaas', 'subscription.create', 'ok', 200]]);
    });

    it('boleto/pix aguardando pagamento entra como past_due, anual dura 365 dias e duration_days manda no prazo', async () => {
      cobranca.cobrar.mockResolvedValue(cobrado({ estado: 'aguardando', providerCustomerId: null }));
      banco.quando(PRECOS, [preco({ billing_period: 'yearly' })]);
      await uc.assinar(U, PRECO, 'pix', checkout());
      expect(banco.executadas('INSERT INTO subscription.user_subscriptions (user_id, plan_id, plan_price_id')[0].parametros).toEqual([U, 'plano-1', PRECO, 'past_due', 'asaas-sub-1', 365]);
      expect(cobranca.cobrar).toHaveBeenLastCalledWith(expect.objectContaining({ cycle: 'YEARLY' }));
      expect(banco.executadas('INSERT INTO subscription.subscription_payments')[0].parametros).toEqual([SUB, 'pay-1', '29.90', 'pending', false]);
      expect(banco.executadas("VALUES ('user', $1, 'asaas', $2)")).toHaveLength(0);
      banco.quando(PRECOS, [preco({ duration_days: 90 })]);
      await uc.assinar(U, PRECO, 'pix', checkout());
      expect(banco.executadas('INSERT INTO subscription.user_subscriptions (user_id, plan_id, plan_price_id').at(-1)!.parametros[5]).toBe(90);
    });

    it('sem CPF ou sem conta não envia dados do cliente; cliente já existente é reaproveitado', async () => {
      cobranca.cobrar.mockResolvedValue(cobrado());
      await uc.assinar(U, PRECO, 'pix', checkout({ cpfCnpj: null, card: null }));
      expect(cobranca.cobrar.mock.lastCall![0]).toMatchObject({ customer: undefined, card: undefined });
      banco.quando(PESSOA, []);
      await uc.assinar(U, PRECO, 'pix', checkout());
      expect(cobranca.cobrar.mock.lastCall![0]).toMatchObject({ customer: undefined, customerId: undefined });
      banco.quando(PESSOA, [{ email: 'ana@x.com', name: null, customer_id: 'cus-9' }]);
      await uc.assinar(U, PRECO, 'pix', checkout());
      expect(cobranca.cobrar.mock.lastCall![0]).toMatchObject({ customerId: 'cus-9', customer: expect.objectContaining({ name: 'ana@x.com' }) });
    });

    it('cobrança recusada pelo provedor não cria assinatura e deixa log de falha', async () => {
      cobranca.cobrar.mockResolvedValue(cobrado({ estado: 'falhou' }));
      expect(await uc.assinar(U, PRECO, 'credit_card', checkout())).toBe('cobranca');
      expect(banco.executadas('INSERT INTO subscription.user_subscriptions')).toHaveLength(0);
      expect(logsGravados()).toEqual([['asaas', 'subscription.create', 'failed', 502]]);
    });
  });

  describe('trocar de plano', () => {
    const DONA = "WHERE id = $1 AND user_id = $2 AND status = 'active' AND provider_subscription_id IS NOT NULL";
    const NOVO = 'FROM subscription.plan_prices WHERE id = $1 AND is_active';
    beforeEach(() => {
      banco
        .quando(DONA, [{ provider_subscription_id: 'asaas-sub-1' }])
        .quando(NOVO, [{ plan_id: 'plano-2', amount: '99.00', billing_period: 'yearly' }])
        .quando('UPDATE subscription.user_subscriptions SET plan_id = $2', [])
        .quando(ATUAL, [linhaAssinatura()])
        .quando(CHECKOUT_DE, []);
    });

    it('assinatura que não é da pessoa ou sem provedor é "ausente"; preço inativo é "plano"', async () => {
      banco.quando(DONA, []);
      expect(await uc.trocar(U, SUB, PRECO)).toBe('ausente');
      banco.quando(DONA, [{ provider_subscription_id: 'x' }]).quando(NOVO, []);
      expect(await uc.trocar(U, SUB, PRECO)).toBe('plano');
    });

    it('atualiza o plano no provedor e só então no banco', async () => {
      cobranca.atualizarPlano!.mockResolvedValue(true);
      expect(await uc.trocar(U, SUB, PRECO)).toMatchObject({ code: 'pro' });
      expect(cobranca.atualizarPlano).toHaveBeenCalledWith('asaas-sub-1', 99, 'YEARLY');
      expect(banco.executadas('UPDATE subscription.user_subscriptions SET plan_id = $2')[0].parametros).toEqual([SUB, 'plano-2', PRECO]);
      expect(logsGravados()).toEqual([['asaas', 'subscription.change', 'pago', 200]]);
    });

    it('provedor recusou: nada muda no banco', async () => {
      cobranca.atualizarPlano!.mockResolvedValue(false);
      expect(await uc.trocar(U, SUB, PRECO)).toBe('cobranca');
      expect(banco.executadas('UPDATE subscription.user_subscriptions')).toHaveLength(0);
      expect(logsGravados()).toEqual([['asaas', 'subscription.change', 'falhou', 502]]);
    });

    it('provedor sem atualização de plano cobra no cartão: pago confirma, senão recusa', async () => {
      delete cobranca.atualizarPlano;
      criar();
      cobranca.cobrar.mockResolvedValueOnce(cobrado());
      expect(await uc.trocar(U, SUB, PRECO)).toMatchObject({ code: 'pro' });
      expect(cobranca.cobrar).toHaveBeenCalledWith({ amount: 99, method: 'credit_card', description: 'troca' });
      cobranca.cobrar.mockResolvedValueOnce(cobrado({ estado: 'aguardando' }));
      expect(await uc.trocar(U, SUB, PRECO)).toBe('cobranca');
    });
  });

  describe('cancelar', () => {
    const DONA = "SELECT provider_subscription_id FROM subscription.user_subscriptions WHERE id = $1 AND user_id = $2 AND status = 'active'";
    beforeEach(() => {
      banco.quando('SET cancel_at_period_end = true', []).quando(ATUAL, [linhaAssinatura({ cancel_at_period_end: true })]).quando(CHECKOUT_DE, []);
    });

    it('assinatura inexistente é "ausente"', async () => {
      banco.quando(DONA, []);
      expect(await uc.cancelar(U, SUB)).toBe('ausente');
    });

    it('cancela no provedor e marca para encerrar no fim do ciclo', async () => {
      banco.quando(DONA, [{ provider_subscription_id: 'asaas-sub-1' }]);
      cobranca.cancelarAssinatura!.mockResolvedValue(true);
      expect(await uc.cancelar(U, SUB)).toMatchObject({ cancelAtPeriodEnd: true });
      expect(cobranca.cancelarAssinatura).toHaveBeenCalledWith('asaas-sub-1');
      expect(banco.executadas('SET cancel_at_period_end = true')[0].parametros).toEqual([SUB]);
    });

    it('se o provedor falha, a assinatura segue ativa', async () => {
      banco.quando(DONA, [{ provider_subscription_id: 'asaas-sub-1' }]);
      cobranca.cancelarAssinatura!.mockResolvedValue(false);
      expect(await uc.cancelar(U, SUB)).toBe('cobranca');
      expect(banco.executadas('SET cancel_at_period_end = true')).toHaveLength(0);
    });

    it('assinatura sem provedor (cupom/promo) é cancelada só no banco', async () => {
      banco.quando(DONA, [{ provider_subscription_id: null }]);
      await uc.cancelar(U, SUB);
      expect(cobranca.cancelarAssinatura).not.toHaveBeenCalled();
      expect(banco.executadas('SET cancel_at_period_end = true')).toHaveLength(1);
    });
  });

  describe('alterar meio de pagamento', () => {
    const DONA = "status IN ('active', 'past_due') AND provider_subscription_id IS NOT NULL";
    beforeEach(() => {
      banco.quando('method::text = $1 AND is_enabled', [{}]).quando(DONA, [{ provider_subscription_id: 'asaas-sub-1' }]).quando(ATUAL, [linhaAssinatura()]).quando(CHECKOUT_DE, []);
    });

    it('método desligado, assinatura ausente, provedor sem suporte e recusa do provedor', async () => {
      banco.quando('method::text = $1 AND is_enabled', []);
      expect(await uc.alterarMeio(U, SUB, 'pix')).toBe('metodo');
      banco.quando('method::text = $1 AND is_enabled', [{}]).quando(DONA, []);
      expect(await uc.alterarMeio(U, SUB, 'pix')).toBe('ausente');
      banco.quando(DONA, [{ provider_subscription_id: 'asaas-sub-1' }]);
      cobranca.alterarMeio!.mockResolvedValueOnce(false);
      expect(await uc.alterarMeio(U, SUB, 'pix')).toBe('cobranca');
      delete cobranca.alterarMeio;
      criar();
      expect(await uc.alterarMeio(U, SUB, 'pix')).toBe('cobranca');
    });

    it('altera no provedor e devolve a assinatura atual', async () => {
      cobranca.alterarMeio!.mockResolvedValue(true);
      expect(await uc.alterarMeio(U, SUB, 'boleto')).toMatchObject({ code: 'pro' });
      expect(cobranca.alterarMeio).toHaveBeenCalledWith('asaas-sub-1', 'boleto');
    });
  });

  describe('trocar cartão', () => {
    const DONA = 'WHERE id = $1 AND user_id = $2 AND provider_subscription_id IS NOT NULL';
    beforeEach(() => {
      banco
        .quando(DONA, [{ provider_subscription_id: 'asaas-sub-1' }])
        .quando('FROM identity.users conta LEFT JOIN identity.user_profiles perfil', [{ email: 'ana@x.com', name: 'Ana', customer_id: 'cus-1' }])
        .quando('INSERT INTO subscription.subscription_events', [])
        .quando("VALUES ('user', $1, 'asaas', $2)", [])
        .quando(ATUAL, [linhaAssinatura()])
        .quando(CHECKOUT_DE, []);
    });

    it('exige cartão e CPF antes de qualquer consulta', async () => {
      expect(await uc.trocarCartao(U, SUB, checkout({ card: null }))).toBe('cartao');
      expect(await uc.trocarCartao(U, SUB, checkout({ cpfCnpj: null }))).toBe('cartao');
      expect(banco.chamadas).toHaveLength(0);
    });

    it('assinatura ausente, provedor sem suporte e conta apagada', async () => {
      banco.quando(DONA, []);
      expect(await uc.trocarCartao(U, SUB, checkout())).toBe('ausente');
      banco.quando(DONA, [{ provider_subscription_id: 'asaas-sub-1' }]).quando('FROM identity.users conta LEFT JOIN identity.user_profiles perfil', []);
      expect(await uc.trocarCartao(U, SUB, checkout())).toBe('conta');
      delete cobranca.trocarCartao;
      criar();
      expect(await uc.trocarCartao(U, SUB, checkout())).toBe('cobranca');
    });

    it('troca o cartão no provedor, guarda o novo checkout e o cliente', async () => {
      cobranca.trocarCartao!.mockResolvedValue(cobrado());
      expect(await uc.trocarCartao(U, SUB, checkout())).toMatchObject({ code: 'pro' });
      expect(cobranca.trocarCartao).toHaveBeenCalledWith(expect.objectContaining({ amount: 0, subscriptionId: 'asaas-sub-1', customerId: 'cus-1' }));
      expect(banco.executadas('INSERT INTO subscription.subscription_events')[0].parametros[0]).toBe(SUB);
      expect(logsGravados()).toEqual([['asaas', 'subscription.card', 'ok', 200]]);
    });

    it('provedor recusou o cartão', async () => {
      cobranca.trocarCartao!.mockResolvedValue(cobrado({ estado: 'falhou' }));
      expect(await uc.trocarCartao(U, SUB, checkout())).toBe('cobranca');
      expect(banco.executadas('INSERT INTO subscription.subscription_events')).toHaveLength(0);
    });
  });

  describe('faturas', () => {
    it('lista as faturas da pessoa', async () => {
      banco.quando('WHERE assinatura.user_id = $1 ORDER BY pagamento.created_at DESC', [{ id: 'f1' }]);
      expect(await uc.faturas(U)).toEqual([{ id: 'f1' }]);
    });

    describe('fatura', () => {
      const LER = 'WHERE pagamento.id = $1 AND assinatura.user_id = $2';
      it('fatura de outra pessoa é "ausente"', async () => {
        banco.quando(LER, []);
        expect(await uc.fatura(U, 'f1')).toBe('ausente');
      });

      it('remove dados de cartão do checkout e anexa o detalhe ao vivo do provedor', async () => {
        banco.quando(LER, [{ id: 'f1', providerPaymentId: 'pay-1', checkout: { method: 'credit_card', creditCard: { number: '4111' }, creditCardToken: 't', token: 'x', payment: { creditCardToken: 'y', creditCard: {}, id: 'p' } } }]);
        cobranca.detalhe!.mockResolvedValue({ invoiceUrl: 'https://ao-vivo' });
        const r = (await uc.fatura(U, 'f1')) as { checkout: Record<string, unknown>; aoVivo: unknown };
        expect(r.checkout).toEqual({ method: 'credit_card', payment: { id: 'p' } });
        expect(r.aoVivo).toEqual({ invoiceUrl: 'https://ao-vivo' });
        expect(cobranca.detalhe).toHaveBeenCalledWith('pay-1');
      });

      it('sem checkout, sem id no provedor ou sem detalhe: ao vivo nulo e checkout vazio', async () => {
        banco.quando(LER, [{ id: 'f1', providerPaymentId: null, checkout: null }]);
        expect(await uc.fatura(U, 'f1')).toMatchObject({ checkout: {}, aoVivo: null });
        expect(cobranca.detalhe).not.toHaveBeenCalled();
        banco.quando(LER, [{ id: 'f1', providerPaymentId: 'pay-1', checkout: {} }]);
        delete cobranca.detalhe;
        criar();
        expect(await uc.fatura(U, 'f1')).toMatchObject({ aoVivo: null });
      });
    });
  });

  describe('cupons e promoções', () => {
    const PLANO_PAGO = 'FROM subscription.plans WHERE is_active AND NOT is_free ORDER BY created_at LIMIT 1';
    const ABERTAS = 'provider_subscription_id IS NULL ORDER BY current_period_end DESC NULLS LAST LIMIT 1';
    beforeEach(() => {
      banco.quando(ATUAL, [linhaAssinatura({ provider_subscription_id: null, coupon_id: 'c1' })]).quando(CHECKOUT_DE, []);
    });

    it('cupom inexistente, vencido ou inativo é "cupom"', async () => {
      banco.quando('FROM subscription.coupons WHERE lower(code) = lower($1)', []);
      expect(await uc.resgatarCupom(U, 'X')).toBe('cupom');
    });

    it('cupom válido sem plano pago cadastrado é "plano"', async () => {
      banco.quando('FROM subscription.coupons WHERE lower(code) = lower($1)', [{ id: 'c1', free_days: 15 }]).quando(PLANO_PAGO, []);
      expect(await uc.resgatarCupom(U, 'X')).toBe('plano');
    });

    it('cupom cria assinatura gratuita quando a pessoa não tem nenhuma aberta', async () => {
      banco
        .quando('FROM subscription.coupons WHERE lower(code) = lower($1)', [{ id: 'c1', free_days: 15 }])
        .quando(PLANO_PAGO, [{ id: 'plano-1' }])
        .quando(ABERTAS, [])
        .quando('INSERT INTO subscription.user_subscriptions (user_id, plan_id, coupon_id', []);
      expect(await uc.resgatarCupom(U, 'X')).toMatchObject({ source: 'coupon' });
      const insert = banco.executadas('INSERT INTO subscription.user_subscriptions (user_id, plan_id, coupon_id')[0];
      expect(insert.parametros).toEqual([U, 'plano-1', 'c1', null]);
      expect(insert.sql).toContain('make_interval(days => 15)');
    });

    it('cupom estende a assinatura aberta em vez de criar outra', async () => {
      banco
        .quando('FROM subscription.coupons WHERE lower(code) = lower($1)', [{ id: 'c1', free_days: 15 }])
        .quando(PLANO_PAGO, [{ id: 'plano-1' }])
        .quando(ABERTAS, [{ id: 'aberta-1' }])
        .quando('SET current_period_end = GREATEST', []);
      await uc.resgatarCupom(U, 'X');
      expect(banco.executadas('SET current_period_end = GREATEST')[0].parametros).toEqual(['aberta-1', 'c1', null]);
    });

    describe('conceder promoção', () => {
      const CONTA = "FROM identity.users WHERE id = $1 AND deleted_at IS NULL AND status = 'active'";
      it('conta inativa é "conta" e sem plano pago é "plano"', async () => {
        banco.quando(CONTA, []);
        expect(await uc.concederPromo('adm', U)).toBe('conta');
        banco.quando(CONTA, [{}]).quando(PLANO_PAGO, []);
        expect(await uc.concederPromo('adm', U)).toBe('plano');
      });

      it('grava a concessão de 30 dias e aplica o benefício', async () => {
        banco
          .quando(CONTA, [{}])
          .quando(PLANO_PAGO, [{ id: 'plano-1' }])
          .quando('INSERT INTO subscription.promo_grants', [{ id: 'g1' }])
          .quando(ABERTAS, [])
          .quando('INSERT INTO subscription.user_subscriptions (user_id, plan_id, coupon_id', []);
        expect(await uc.concederPromo('adm', U)).toEqual({ id: 'g1' });
        expect(banco.executadas('INSERT INTO subscription.promo_grants')[0].parametros).toEqual([U, 'adm']);
        expect(banco.executadas('INSERT INTO subscription.user_subscriptions (user_id, plan_id, coupon_id')[0].parametros).toEqual([U, 'plano-1', null, 'g1']);
      });
    });

    it('revogar promoção: inexistente é "ausente"; existente (nos dois formatos do driver) devolve a assinatura à regra do cupom', async () => {
      banco.quando('UPDATE subscription.promo_grants SET revoked_at', []);
      expect(await uc.revogarPromo('g1')).toBe('ausente');
      banco.quando('UPDATE subscription.promo_grants SET revoked_at', [{ user_id: U }]).quando('SET promo_grant_id = NULL', []);
      expect(await uc.revogarPromo('g1')).toBe('ok');
      expect(banco.executadas('SET promo_grant_id = NULL')[0].parametros).toEqual([U, 'g1']);
      banco.quando('UPDATE subscription.promo_grants SET revoked_at', [[{ user_id: 'u2' }], 1] as never);
      expect(await uc.revogarPromo('g2')).toBe('ok');
      expect(banco.executadas('SET promo_grant_id = NULL')[1].parametros).toEqual(['u2', 'g2']);
    });

    describe('cadastro de cupons', () => {
      beforeEach(() => banco.quando('FROM subscription.coupons ORDER BY created_at DESC', [{ id: 'c1' }]));
      const novo = { code: 'BEMVINDO', freeDays: 7, validUntil: null, isActive: true };

      it('cria, lista e trata código repetido (23505 direto ou dentro do driverError)', async () => {
        banco.quando('INSERT INTO subscription.coupons', []);
        expect(await uc.salvarCupom(novo)).toEqual([{ id: 'c1' }]);
        banco.quando('INSERT INTO subscription.coupons', () => { throw Object.assign(new Error('dup'), { code: '23505' }); });
        expect(await uc.salvarCupom(novo)).toBe('cupom');
        banco.quando('INSERT INTO subscription.coupons', () => { throw Object.assign(new Error('dup'), { driverError: { code: '23505' } }); });
        expect(await uc.salvarCupom(novo)).toBe('cupom');
      });

      it('outros erros do banco não são engolidos', async () => {
        banco.quando('INSERT INTO subscription.coupons', () => { throw new Error('conexão'); });
        await expect(uc.salvarCupom(novo)).rejects.toThrow('conexão');
        banco.quando('INSERT INTO subscription.coupons', () => { throw 'texto'; });
        await expect(uc.salvarCupom(novo)).rejects.toBe('texto');
        banco.quando('INSERT INTO subscription.coupons', () => { throw Object.assign(new Error('x'), { code: 42 }); });
        await expect(uc.salvarCupom(novo)).rejects.toThrow('x');
        banco.quando('INSERT INTO subscription.coupons', () => { throw Object.assign(new Error('x'), { driverError: { code: 7 } }); });
        await expect(uc.salvarCupom(novo)).rejects.toThrow('x');
      });

      it('edita por id; id inexistente é "ausente"', async () => {
        banco.quando('UPDATE subscription.coupons SET code = $2', [{ id: 'c1' }]);
        expect(await uc.salvarCupom({ ...novo, id: 'c1' })).toEqual([{ id: 'c1' }]);
        expect(banco.executadas('UPDATE subscription.coupons SET code = $2')[0].parametros).toEqual(['c1', 'BEMVINDO', 7, null, true]);
        banco.quando('UPDATE subscription.coupons SET code = $2', []);
        expect(await uc.salvarCupom({ ...novo, id: 'x' })).toBe('ausente');
      });

      it('não exclui cupom já usado; exclui o livre; inexistente é "ausente"', async () => {
        banco.quando('SELECT 1 FROM subscription.user_subscriptions WHERE coupon_id = $1', [{}]);
        expect(await uc.excluirCupom('c1')).toBe('cupom');
        banco.quando('SELECT 1 FROM subscription.user_subscriptions WHERE coupon_id = $1', []).quando('DELETE FROM subscription.coupons', [{ id: 'c1' }]);
        expect(await uc.excluirCupom('c1')).toBe('ok');
        banco.quando('DELETE FROM subscription.coupons', []);
        expect(await uc.excluirCupom('c1')).toBe('ausente');
      });
    });
  });

  describe('métodos de pagamento (admin)', () => {
    const OUTROS = 'WHERE is_enabled AND method::text <> $1';
    const ATUALIZAR = 'UPDATE subscription.payment_method_settings SET is_enabled';
    beforeEach(() => banco.quando('FROM subscription.payment_method_settings ORDER BY method', [{ method: 'pix', isEnabled: true }]));

    it('não deixa desligar o último método ligado', async () => {
      banco.quando(OUTROS, []);
      expect(await uc.definirMetodo('pix', false)).toBe('ultimo');
      expect(banco.executadas(ATUALIZAR)).toHaveLength(0);
    });

    it('desliga havendo outro ligado, liga sem checar, e método desconhecido é "ausente"', async () => {
      banco.quando(OUTROS, [{}]).quando(ATUALIZAR, [{ method: 'pix' }]);
      expect(await uc.definirMetodo('boleto', false)).toEqual([{ method: 'pix', isEnabled: true }]);
      banco.chamadas.length = 0;
      await uc.definirMetodo('boleto', true);
      expect(banco.executadas(OUTROS)).toHaveLength(0);
      banco.quando(ATUALIZAR, []);
      expect(await uc.definirMetodo('cripto', true)).toBe('ausente');
    });
  });

  describe('janelas e estornos', () => {
    const GARANTIR = 'INSERT INTO platform.system_settings';
    const LER = "WHERE setting_key IN ('refund.trial_days'";
    beforeEach(() => banco.quando(GARANTIR, []).quando(LER, [{ setting_key: 'refund.trial_days', setting_value: 3 }]));

    it('janelas usam o valor salvo e o padrão (7 e 60) para o que falta', async () => {
      expect(await uc.janelas()).toEqual({ trialDays: 3, duplicateDays: 60 });
      banco.quando(LER, []);
      expect(await uc.janelas()).toEqual({ trialDays: 7, duplicateDays: 60 });
    });

    it('salvar grava as duas janelas com o admin responsável e devolve o resultado', async () => {
      banco.quando('UPDATE platform.system_settings SET setting_value', []);
      await uc.salvarJanelas('adm', 5, 90);
      const updates = banco.executadas('UPDATE platform.system_settings SET setting_value');
      expect(updates.map((c) => c.parametros)).toEqual([[5, 'adm'], [90, 'adm']]);
    });

    it('elegíveis consulta pela maior janela', async () => {
      banco.quando(LER, [{ setting_key: 'refund.trial_days', setting_value: 7 }, { setting_key: 'refund.duplicate_days', setting_value: 30 }])
        .quando('AND pagamento.paid_at > clock_timestamp() - make_interval(days => $1::int)', [{ id: 's1' }]);
      expect(await uc.elegiveis()).toEqual([{ id: 's1' }]);
      expect(banco.executadas('make_interval(days => $1::int)')[0].parametros).toEqual([30]);
    });

    describe('estornar', () => {
      const ELEGIVEL = 'SELECT pagamento.id AS payment_id';
      beforeEach(() => banco.quando(ELEGIVEL, [{ payment_id: 'pg1', provider_payment_id: 'pay-1' }]));

      it('fora da janela é "janela" e nada é cobrado; usa a janela do motivo', async () => {
        banco.quando(ELEGIVEL, []);
        expect(await uc.estornar('adm', SUB, 'trial')).toBe('janela');
        expect(banco.executadas(ELEGIVEL)[0].parametros).toEqual([SUB, 3]);
        await uc.estornar('adm', SUB, 'duplicate_charge');
        expect(banco.executadas(ELEGIVEL)[1].parametros).toEqual([SUB, 60]);
        expect(cobranca.estornar).not.toHaveBeenCalled();
      });

      it('estorno confirmado registra o reembolso, marca o pagamento e cancela a assinatura', async () => {
        cobranca.estornar.mockResolvedValue({ estado: 'estornado', providerRefundId: 'ref-1' });
        banco
          .quando("INSERT INTO subscription.refunds (subscription_id, payment_id, approved_by_admin_id, status, provider_refund_id", [{ id: 'r1' }])
          .quando("UPDATE subscription.subscription_payments SET status = 'refunded'", [])
          .quando("UPDATE subscription.user_subscriptions SET status = 'cancelled'", []);
        expect(await uc.estornar('adm', SUB, 'trial')).toEqual({ id: 'r1' });
        expect(cobranca.estornar).toHaveBeenCalledWith('pay-1');
        expect(banco.executadas('INSERT INTO subscription.refunds')[0].parametros).toEqual([SUB, 'pg1', 'adm', 'ref-1', 'trial']);
        expect(banco.executadas("SET status = 'refunded'")[0].parametros).toEqual(['pg1']);
        expect(banco.executadas("SET status = 'cancelled'")[0].parametros).toEqual([SUB]);
      });

      it('estorno não confirmado grava a falha e não mexe no pagamento nem na assinatura', async () => {
        cobranca.estornar.mockResolvedValue({ estado: 'falhou', providerRefundId: null });
        banco.quando("status, reason, failure_reason)", []);
        expect(await uc.estornar('adm', SUB, 'duplicate_charge')).toBe('cobranca');
        expect(banco.executadas('failure_reason')[0].parametros).toEqual([SUB, 'pg1', 'adm', 'duplicate_charge']);
        expect(banco.executadas("SET status = 'refunded'")).toHaveLength(0);
      });
    });
  });

  describe('integração (admin)', () => {
    it.each([
      ['espaço', 'chave com espaço'], ['curta', 'ab'], ['longa', 'a'.repeat(151)], ['variável', '$ENV'],
      ['segredo aact_', 'aact_123456'], ['bearer', 'Bearer-abc'], ['sk-', 'sk-123'], ['símbolo', 'a/b/c'],
    ])('referência de credencial inválida (%s) é recusada sem gravar', async (_nome, ref) => {
      expect(await uc.criarConta('asaas', 'Conta', ref)).toBe('conta');
      expect(banco.chamadas).toHaveLength(0);
    });

    it('referência válida cria a conta do provedor', async () => {
      banco.quando('INSERT INTO integration.external_provider_accounts', [{ id: 'acc' }]);
      expect(await uc.criarConta('asaas', 'Conta', 'vault:asaas.prod_1')).toEqual({ id: 'acc' });
    });

    it('sincronizar: conta inexistente é "ausente"; existente registra o job e o log', async () => {
      banco.quando('SELECT 1 FROM integration.external_provider_accounts WHERE id = $1', []);
      expect(await uc.sincronizar('acc')).toBe('ausente');
      banco.quando('SELECT 1 FROM integration.external_provider_accounts WHERE id = $1', [{}]).quando('INSERT INTO integration.external_sync_jobs', [{ id: 'job' }]);
      expect(await uc.sincronizar('acc')).toEqual({ id: 'job' });
      expect(logsGravados()).toEqual([['asaas', 'sync', 'completed', 200]]);
    });

    it('referenciar grava o vínculo externo', async () => {
      banco.quando('VALUES ($1, $2, $3, $4) RETURNING id', [{ id: 'ref' }]);
      expect(await uc.referenciar('user', 'u1', 'asaas', 'cus-1')).toEqual({ id: 'ref' });
      expect(banco.chamadas[0].parametros).toEqual(['user', 'u1', 'asaas', 'cus-1']);
    });
  });

  describe('consultas do painel', () => {
    it('logs, promoções e cupons são leituras diretas', async () => {
      banco.quando('FROM integration.integration_logs ORDER BY created_at DESC', [{ id: 'l' }]).quando('FROM subscription.promo_grants concessao', [{ id: 'p' }]);
      expect(await uc.logs()).toEqual([{ id: 'l' }]);
      expect(await uc.promocoes()).toEqual([{ id: 'p' }]);
    });

    it('pagamentos transforma o e-mail em ILIKE %e-mail% e repassa os demais filtros', async () => {
      banco.quando('pagamento.status = $1)', []);
      await uc.pagamentos({ status: 'paid', email: 'ana', from: '2026-01-01', to: null });
      expect(banco.chamadas[0].parametros).toEqual(['paid', '%ana%', '2026-01-01', null]);
      await uc.pagamentos({ status: null, email: null, from: null, to: '2026-02-01' });
      expect(banco.chamadas[1].parametros).toEqual([null, null, null, '2026-02-01']);
    });

    it('assinaturas transforma e-mail e plano em ILIKE e mantém os booleanos', async () => {
      banco.quando('assinatura.refunded_at IS NOT NULL AS refunded', []);
      await uc.assinaturas({ email: 'ana', status: 'active', plan: 'pro', cancelled: true, refunded: false, provider: null });
      expect(banco.chamadas[0].parametros).toEqual(['%ana%', 'active', '%pro%', true, false, null]);
      await uc.assinaturas({ email: null, status: null, plan: null, cancelled: null, refunded: null, provider: true });
      expect(banco.chamadas[1].parametros).toEqual([null, null, null, null, null, true]);
    });

    it('eventos escondem segredos do payload e toleram payload nulo', async () => {
      const criado = new Date('2026-01-01');
      banco.quando('FROM subscription.subscription_events ORDER BY created_at DESC LIMIT 50', [
        { id: 'e1', event_type: 'checkout.created', provider_event_id: 'pe', created_at: criado, payload: { method: 'credit_card', creditCard: { number: '4111' }, token: 't' } },
        { id: 'e2', event_type: 'x', provider_event_id: null, created_at: criado, payload: null },
      ]);
      expect(await uc.eventos()).toEqual([
        { id: 'e1', eventType: 'checkout.created', providerEventId: 'pe', createdAt: criado, payload: { method: 'credit_card' } },
        { id: 'e2', eventType: 'x', providerEventId: null, createdAt: criado, payload: {} },
      ]);
    });
  });
});
