import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ADMIN_DE_TESTE, montarApp } from '../../../../testing/app-http';
import { SessaoAdminUseCase } from '../../../admin/application/sessao-admin.use-case';
import { AdminGuard } from '../../../admin/interface/http/guards/admin.guard';
import { AssinaturaUseCase } from '../../application/assinatura.use-case';
import { AssinaturaAdminController } from './assinatura-admin.controller';

const U1 = '11111111-1111-4111-8111-111111111111';

describe('AssinaturaAdminController (HTTP)', () => {
  const assinatura = Object.fromEntries(
    ['cupons', 'salvarCupom', 'excluirCupom', 'concederPromo', 'revogarPromo', 'pagamentos', 'assinaturas', 'promocoes', 'elegiveis', 'estornar', 'janelas', 'salvarJanelas', 'metodos', 'definirMetodo', 'criarConta', 'sincronizar', 'referenciar', 'logs', 'eventos'].map((n) => [n, vi.fn()]),
  ) as Record<string, ReturnType<typeof vi.fn>>;
  const sessoes = { auditar: vi.fn() };
  let app: INestApplication;
  const http = () => request(app.getHttpServer());

  beforeEach(async () => {
    for (const mock of [...Object.values(assinatura), sessoes.auditar]) mock.mockReset().mockResolvedValue({ id: 'x1' });
    app = await montarApp({ controllers: [AssinaturaAdminController], providers: [{ provide: AssinaturaUseCase, useValue: assinatura }, { provide: SessaoAdminUseCase, useValue: sessoes }], guards: [AdminGuard] });
  });
  afterEach(() => app.close());

  describe('cupons', () => {
    const cupom = { code: ' BEM ', freeDays: 7, isActive: true };

    it('lista, cria (código aparado, validade nula) e edita', async () => {
      await http().get('/v1/admin/coupons').expect(200);
      await http().post('/v1/admin/coupons').send(cupom).expect(201);
      expect(assinatura.salvarCupom).toHaveBeenLastCalledWith({ code: 'BEM', freeDays: 7, validUntil: null, isActive: true });
      await http().patch('/v1/admin/coupons/c1').send({ ...cupom, validUntil: '2027-01-01' }).expect(200);
      expect(assinatura.salvarCupom).toHaveBeenLastCalledWith({ id: 'c1', code: 'BEM', freeDays: 7, validUntil: '2027-01-01', isActive: true });
    });

    it('recusa dias fora do intervalo e devolve falha do caso de uso', async () => {
      await http().post('/v1/admin/coupons').send({ ...cupom, freeDays: 0 }).expect(400);
      assinatura.salvarCupom.mockResolvedValue('cupom');
      const res = await http().post('/v1/admin/coupons').send(cupom);
      expect(res.status).toBe(409);
      expect(res.body.message).toBe('Cupom inválido.');
    });

    it('exclui (204) ou falha com 409 (cupom em uso) / 404 (ausente)', async () => {
      assinatura.excluirCupom.mockResolvedValueOnce('ok');
      await http().delete('/v1/admin/coupons/c1').expect(204);
      assinatura.excluirCupom.mockResolvedValueOnce('cupom');
      await http().delete('/v1/admin/coupons/c1').expect(409);
      assinatura.excluirCupom.mockResolvedValueOnce('qualquer');
      const res = await http().delete('/v1/admin/coupons/c1');
      expect(res.status).toBe(404);
      expect(res.body.message).toBe('Registro não encontrado.');
    });
  });

  describe('promoções', () => {
    it('concede promoção auditando; conta e plano ausentes são 404', async () => {
      const res = await http().post('/v1/admin/promo').send({ userId: U1 });
      expect(res.status).toBe(201);
      expect(assinatura.concederPromo).toHaveBeenCalledWith(ADMIN_DE_TESTE, U1);
      expect(sessoes.auditar).toHaveBeenCalledWith(expect.objectContaining({ action: 'promo.grant', entityId: 'x1', newValues: { userId: U1 } }));
      sessoes.auditar.mockClear();
      assinatura.concederPromo.mockResolvedValueOnce('conta');
      expect((await http().post('/v1/admin/promo').send({ userId: U1 })).body.message).toBe('Conta não encontrada.');
      assinatura.concederPromo.mockResolvedValueOnce('plano');
      expect((await http().post('/v1/admin/promo').send({ userId: U1 })).body.message).toBe('Plano não encontrado.');
      expect(sessoes.auditar).not.toHaveBeenCalled();
      await http().post('/v1/admin/promo').send({ userId: 'x' }).expect(400);
    });

    it('revoga auditando (204) ou 404', async () => {
      assinatura.revogarPromo.mockResolvedValueOnce('ok');
      await http().post('/v1/admin/promo/p1/revoke').expect(204);
      expect(sessoes.auditar).toHaveBeenCalledWith(expect.objectContaining({ action: 'promo.revoke', entityId: 'p1' }));
      assinatura.revogarPromo.mockResolvedValueOnce('ausente');
      await http().post('/v1/admin/promo/p1/revoke').expect(404);
    });

    it('lista promoções', async () => {
      await http().get('/v1/admin/promo').expect(200);
      expect(assinatura.promocoes).toHaveBeenCalled();
    });
  });

  describe('consultas', () => {
    it('pagamentos: filtros ausentes viram null', async () => {
      await http().get('/v1/admin/payments').expect(200);
      expect(assinatura.pagamentos).toHaveBeenLastCalledWith({ status: null, email: null, from: null, to: null });
      await http().get('/v1/admin/payments?status=paid&email=a@b.com&from=2026-01-01&to=2026-02-01').expect(200);
      expect(assinatura.pagamentos).toHaveBeenLastCalledWith({ status: 'paid', email: 'a@b.com', from: '2026-01-01', to: '2026-02-01' });
    });

    it('assinaturas: converte "true"/"false" em booleano e o resto em null', async () => {
      await http().get('/v1/admin/subscriptions').expect(200);
      expect(assinatura.assinaturas).toHaveBeenLastCalledWith({ email: null, status: null, plan: null, cancelled: null, refunded: null, provider: null });
      await http().get('/v1/admin/subscriptions?email=a@b.com&status=active&plan=pro&cancelled=true&refunded=false&provider=talvez').expect(200);
      expect(assinatura.assinaturas).toHaveBeenLastCalledWith({ email: 'a@b.com', status: 'active', plan: 'pro', cancelled: true, refunded: false, provider: null });
    });

    it('lista elegíveis a estorno, janelas, meios, logs e eventos', async () => {
      for (const rota of ['refunds/eligible', 'refund-windows', 'payment-methods', 'integration-logs', 'asaas-events']) await http().get(`/v1/admin/${rota}`).expect(200);
      for (const nome of ['elegiveis', 'janelas', 'metodos', 'logs', 'eventos']) expect(assinatura[nome]).toHaveBeenCalled();
    });
  });

  describe('estornos e configurações', () => {
    it('estorna (201); janela fechada é 409 e cobrança recusada é 502', async () => {
      const corpo = { subscriptionId: U1, reason: 'trial' };
      await http().post('/v1/admin/refunds').send(corpo).expect(201);
      expect(assinatura.estornar).toHaveBeenCalledWith(ADMIN_DE_TESTE, U1, 'trial');
      assinatura.estornar.mockResolvedValueOnce('janela');
      expect((await http().post('/v1/admin/refunds').send(corpo)).body.message).toBe('Esta assinatura não cabe no estorno.');
      assinatura.estornar.mockResolvedValueOnce('cobranca');
      await http().post('/v1/admin/refunds').send(corpo).expect(502);
      await http().post('/v1/admin/refunds').send({ ...corpo, reason: 'x' }).expect(400);
    });

    it('salva janelas de estorno com limites 1..365', async () => {
      await http().patch('/v1/admin/refund-windows').send({ trialDays: 7, duplicateDays: 30 }).expect(200);
      expect(assinatura.salvarJanelas).toHaveBeenCalledWith(ADMIN_DE_TESTE, 7, 30);
      await http().patch('/v1/admin/refund-windows').send({ trialDays: 0, duplicateDays: 30 }).expect(400);
    });

    it('liga/desliga meio de pagamento; o último ligado não pode ser desligado', async () => {
      await http().patch('/v1/admin/payment-methods').send({ method: 'pix', isEnabled: false }).expect(200);
      expect(assinatura.definirMetodo).toHaveBeenCalledWith('pix', false);
      assinatura.definirMetodo.mockResolvedValueOnce('ultimo');
      const res = await http().patch('/v1/admin/payment-methods').send({ method: 'pix', isEnabled: false });
      expect(res.status).toBe(409);
      expect(res.body.message).toBe('Pelo menos um meio fica ligado.');
    });

    it('cria conta de provedor (valores aparados) e sincroniza', async () => {
      await http().post('/v1/admin/providers').send({ provider: ' asaas ', accountName: ' Conta ', credentialsReference: ' ref-1 ' }).expect(201);
      expect(assinatura.criarConta).toHaveBeenCalledWith('asaas', 'Conta', 'ref-1');
      await http().post('/v1/admin/providers/p1/sync').expect(201);
      expect(assinatura.sincronizar).toHaveBeenCalledWith('p1');
      assinatura.sincronizar.mockResolvedValueOnce('ausente');
      await http().post('/v1/admin/providers/p1/sync').expect(404);
    });

    it('registra referência externa', async () => {
      await http().post('/v1/admin/references').send({ entityType: 'subscription', entityId: U1, provider: 'asaas', externalId: 'sub_1' }).expect(201);
      expect(assinatura.referenciar).toHaveBeenCalledWith('subscription', U1, 'asaas', 'sub_1');
    });
  });
});
