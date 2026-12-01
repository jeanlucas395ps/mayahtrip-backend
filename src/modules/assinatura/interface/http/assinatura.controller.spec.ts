import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CONTA_DE_TESTE, montarApp } from '../../../../testing/app-http';
import { AccessTokenGuard } from '../../../identidade/interface/http/guards/access-token.guard';
import { AssinaturaUseCase } from '../../application/assinatura.use-case';
import { AssinaturaController } from './assinatura.controller';

const CARTAO = { holderName: 'Ana Souza', number: '4111 1111 1111 1111', expiryMonth: '7', expiryYear: '2030', ccv: '123' };

describe('AssinaturaController (HTTP)', () => {
  const assinatura = Object.fromEntries(
    ['atual', 'planos', 'metodos', 'faturas', 'fatura', 'assinar', 'trocar', 'cancelar', 'alterarMeio', 'trocarCartao', 'resgatarCupom'].map((n) => [n, vi.fn()]),
  ) as Record<string, ReturnType<typeof vi.fn>>;
  let app: INestApplication;
  const http = () => request(app.getHttpServer());

  beforeEach(async () => {
    for (const mock of Object.values(assinatura)) mock.mockReset().mockResolvedValue({ ok: true });
    app = await montarApp({ controllers: [AssinaturaController], providers: [{ provide: AssinaturaUseCase, useValue: assinatura }], guards: [AccessTokenGuard] });
  });
  afterEach(() => app.close());

  it('leituras: assinatura atual, planos (com idioma), meios e faturas', async () => {
    await http().get('/v1/billing').expect(200);
    expect(assinatura.atual).toHaveBeenCalledWith(CONTA_DE_TESTE);
    await http().get('/v1/billing/plans?idioma=en').expect(200);
    expect(assinatura.planos).toHaveBeenCalledWith('en');
    await http().get('/v1/billing/methods').expect(200);
    await http().get('/v1/billing/invoices').expect(200);
    expect(assinatura.faturas).toHaveBeenCalledWith(CONTA_DE_TESTE);
  });

  it('fatura: devolve o dado ou 404 quando a assinatura não existe', async () => {
    await http().get('/v1/billing/invoices/f1').expect(200);
    expect(assinatura.fatura).toHaveBeenCalledWith(CONTA_DE_TESTE, 'f1');
    assinatura.fatura.mockResolvedValue('ausente');
    const res = await http().get('/v1/billing/invoices/f1');
    expect(res.status).toBe(404);
    expect(res.body.message).toBe('Assinatura não encontrada.');
  });

  describe('assinar', () => {
    it('limpa o checkout (só dígitos) antes de chamar o caso de uso e responde 201', async () => {
      const res = await http().post('/v1/billing/subscriptions').send({ planPriceId: 'pp1', method: 'credit_card', cpfCnpj: '123.456.789-09', postalCode: '01310-100', phone: '(11) 99999-0000', addressNumber: ' 10 ', card: CARTAO });
      expect(res.status).toBe(201);
      expect(assinatura.assinar).toHaveBeenCalledWith(CONTA_DE_TESTE, 'pp1', 'credit_card', {
        cpfCnpj: '12345678909',
        phone: '11999990000',
        postalCode: '01310100',
        addressNumber: '10',
        card: { holderName: 'Ana Souza', number: '4111111111111111', expiryMonth: '07', expiryYear: '2030', ccv: '123' },
      });
    });

    it('sem dados de checkout manda tudo nulo', async () => {
      await http().post('/v1/billing/subscriptions').send({ planPriceId: 'pp1', method: 'pix' }).expect(201);
      expect(assinatura.assinar).toHaveBeenCalledWith(CONTA_DE_TESTE, 'pp1', 'pix', { cpfCnpj: null, phone: null, postalCode: null, addressNumber: null, card: null });
    });

    it.each([
      ['CPF inválido', { cpfCnpj: '123' }, 'Informe um CPF ou CNPJ válido.'],
      ['CEP inválido', { postalCode: '123' }, 'Informe um CPF ou CNPJ válido.'],
      ['cartão inválido', { card: { ...CARTAO, number: '1' } }, 'Confira os dados do cartão.'],
    ])('%s é 400 e não chega ao caso de uso', async (_nome, extra, mensagem) => {
      const res = await http().post('/v1/billing/subscriptions').send({ planPriceId: 'pp1', method: 'credit_card', ...extra });
      expect(res.status).toBe(400);
      expect(res.body.message).toBe(mensagem);
      expect(assinatura.assinar).not.toHaveBeenCalled();
    });

    it('recusa meio de pagamento desconhecido e campos extras', async () => {
      await http().post('/v1/billing/subscriptions').send({ planPriceId: 'pp1', method: 'cheque' }).expect(400);
      await http().post('/v1/billing/subscriptions').send({ planPriceId: 'pp1', method: 'pix', extra: 1 }).expect(400);
    });

    it.each([
      ['plano', 404, 'Plano não encontrado.'],
      ['metodo', 409, 'Este meio de pagamento está desligado.'],
      ['cupom', 404, 'Cupom inválido.'],
      ['cobranca', 409, 'A cobrança não foi confirmada.'],
      ['documento', 400, 'Informe um CPF ou CNPJ válido.'],
      ['cartao', 400, 'Confira os dados do cartão.'],
      ['ausente', 404, 'Assinatura não encontrada.'],
    ])('falha "%s" vira HTTP %i', async (falha, status, mensagem) => {
      assinatura.assinar.mockResolvedValue(falha);
      const res = await http().post('/v1/billing/subscriptions').send({ planPriceId: 'pp1', method: 'pix' });
      expect(res.status).toBe(status);
      expect(res.body.message).toBe(mensagem);
    });
  });

  it('troca de plano, cancelamento e troca de meio', async () => {
    await http().post('/v1/billing/subscriptions/s1/plan').send({ planPriceId: 'pp2' }).expect(201);
    expect(assinatura.trocar).toHaveBeenCalledWith(CONTA_DE_TESTE, 's1', 'pp2');
    await http().post('/v1/billing/subscriptions/s1/cancel').expect(201);
    expect(assinatura.cancelar).toHaveBeenCalledWith(CONTA_DE_TESTE, 's1');
    await http().post('/v1/billing/subscriptions/s1/method').send({ method: 'boleto' }).expect(201);
    expect(assinatura.alterarMeio).toHaveBeenCalledWith(CONTA_DE_TESTE, 's1', 'boleto');
    await http().post('/v1/billing/subscriptions/s1/method').send({ method: 'x' }).expect(400);
  });

  it('troca o cartão com checkout limpo; cartão inválido é 400', async () => {
    await http().post('/v1/billing/subscriptions/s1/card').send({ card: CARTAO }).expect(201);
    expect(assinatura.trocarCartao).toHaveBeenCalledWith(CONTA_DE_TESTE, 's1', expect.objectContaining({ card: expect.objectContaining({ number: '4111111111111111' }) }));
    await http().post('/v1/billing/subscriptions/s1/card').send({ card: { ...CARTAO, ccv: '1' } }).expect(400);
  });

  it('resgata cupom com o código aparado', async () => {
    await http().post('/v1/billing/coupons').send({ code: ' BEMVINDO ' }).expect(201);
    expect(assinatura.resgatarCupom).toHaveBeenCalledWith(CONTA_DE_TESTE, 'BEMVINDO');
    await http().post('/v1/billing/coupons').send({ code: 'x' }).expect(400);
  });
});
