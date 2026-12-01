import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ADMIN_DE_TESTE, montarApp } from '../../../../../testing/app-http';
import { ModeracaoUseCase } from '../../../application/moderacao.use-case';
import { SessaoAdminUseCase } from '../../../application/sessao-admin.use-case';
import { AdminGuard } from '../guards/admin.guard';
import { ModeracaoController } from './moderacao.controller';

const U1 = '11111111-1111-4111-8111-111111111111';

describe('ModeracaoController (HTTP)', () => {
  const moderacao = Object.fromEntries(
    ['denuncias', 'assumir', 'julgar', 'registrarRecurso', 'lerRecurso', 'publicacoes', 'definirPublicacao', 'definirComentario', 'abrirEditorial', 'decidir', 'pedirRemocao', 'lerTarefa'].map((n) => [n, vi.fn()]),
  ) as Record<string, ReturnType<typeof vi.fn>>;
  const sessoes = { auditar: vi.fn() };
  let app: INestApplication;
  const http = () => request(app.getHttpServer());
  const auditou = (parcial: Record<string, unknown>) => expect(sessoes.auditar).toHaveBeenCalledWith(expect.objectContaining({ adminId: ADMIN_DE_TESTE, ...parcial }));

  beforeEach(async () => {
    for (const mock of [...Object.values(moderacao), sessoes.auditar]) mock.mockReset();
    sessoes.auditar.mockResolvedValue(undefined);
    for (const nome of ['assumir', 'definirPublicacao', 'definirComentario']) moderacao[nome].mockResolvedValue('ok');
    app = await montarApp({ controllers: [ModeracaoController], providers: [{ provide: ModeracaoUseCase, useValue: moderacao }, { provide: SessaoAdminUseCase, useValue: sessoes }], guards: [AdminGuard] });
  });
  afterEach(() => app.close());

  describe('denúncias', () => {
    it('lista sem filtro e com status válido; recusa status desconhecido', async () => {
      moderacao.denuncias.mockResolvedValue([{ id: 'r1' }]);
      expect((await http().get('/v1/admin/reports')).body).toEqual([{ id: 'r1' }]);
      expect(moderacao.denuncias).toHaveBeenLastCalledWith(null);
      await http().get('/v1/admin/reports?status=pending').expect(200);
      expect(moderacao.denuncias).toHaveBeenLastCalledWith('pending');
      const res = await http().get('/v1/admin/reports?status=xx');
      expect(res.status).toBe(400);
      expect(res.body.message).toBe('Status inválido.');
    });

    it('assume a denúncia (204) auditando; denúncia fechada é 409 e ausente é 404', async () => {
      await http().post('/v1/admin/reports/r1/claim').expect(204);
      auditou({ action: 'report.claim', entityId: 'r1', newValues: { status: 'reviewing' } });
      moderacao.assumir.mockResolvedValue('fechada');
      const fechada = await http().post('/v1/admin/reports/r1/claim');
      expect(fechada.status).toBe(409);
      expect(fechada.body.message).toBe('Esta denúncia já foi julgada.');
      moderacao.assumir.mockResolvedValue('ausente');
      const ausente = await http().post('/v1/admin/reports/r1/claim');
      expect(ausente.status).toBe(404);
      expect(ausente.body.message).toBe('Registro não encontrado.');
    });

    it('julga acolhendo (motivo aparado) ou descartando, auditando cada decisão', async () => {
      moderacao.julgar.mockResolvedValue({ actionId: 'ac1' });
      const res = await http().post('/v1/admin/reports/r1/resolve').send({ decision: 'resolved', removeContent: true, deactivateAccount: false, reason: '  spam ' });
      expect(res.body).toEqual({ actionId: 'ac1' });
      expect(moderacao.julgar).toHaveBeenLastCalledWith('r1', ADMIN_DE_TESTE, { decision: 'resolved', removeContent: true, deactivateAccount: false, reason: 'spam' });
      auditou({ action: 'report.resolve' });
      await http().post('/v1/admin/reports/r1/resolve').send({ decision: 'dismissed', removeContent: false, deactivateAccount: false }).expect(201);
      expect(moderacao.julgar).toHaveBeenLastCalledWith('r1', ADMIN_DE_TESTE, expect.objectContaining({ reason: null }));
      auditou({ action: 'report.dismiss' });
    });

    it('julgamento com falha vira HTTP e corpo inválido é 400', async () => {
      moderacao.julgar.mockResolvedValue('fechada');
      const corpo = { decision: 'resolved', removeContent: false, deactivateAccount: false };
      expect((await http().post('/v1/admin/reports/r1/resolve').send(corpo)).status).toBe(409);
      expect(sessoes.auditar).not.toHaveBeenCalled();
      expect((await http().post('/v1/admin/reports/r1/resolve').send({ decision: 'talvez' })).status).toBe(400);
    });
  });

  describe('publicações e comentários', () => {
    it('lista com filtros aparados, usando null para os ausentes', async () => {
      moderacao.publicacoes.mockResolvedValue([]);
      await http().get('/v1/admin/publications').expect(200);
      expect(moderacao.publicacoes).toHaveBeenLastCalledWith({ q: null, from: null, to: null, status: null });
      await http().get('/v1/admin/publications?q=%20oi%20&from=2026-01-01&to=2026-02-01&status=removed').expect(200);
      expect(moderacao.publicacoes).toHaveBeenLastCalledWith({ q: 'oi', from: '2026-01-01', to: '2026-02-01', status: 'removed' });
    });

    it.each([
      ['/v1/admin/publications/p1/remove', 'definirPublicacao', true, 'publication.remove'],
      ['/v1/admin/publications/p1/restore', 'definirPublicacao', false, 'publication.restore'],
      ['/v1/admin/comments/p1/remove', 'definirComentario', true, 'comment.remove'],
      ['/v1/admin/comments/p1/restore', 'definirComentario', false, 'comment.restore'],
    ])('POST %s audita %s e responde 204; ausente é 404', async (rota, metodo, removida, acao) => {
      await http().post(rota).expect(204);
      expect(moderacao[metodo]).toHaveBeenCalledWith('p1', removida);
      auditou({ action: acao, entityId: 'p1' });
      sessoes.auditar.mockClear();
      moderacao[metodo].mockResolvedValue('ausente');
      await http().post(rota).expect(404);
      expect(sessoes.auditar).not.toHaveBeenCalled();
    });
  });

  describe('recursos', () => {
    const corpo = { moderationActionId: U1, requesterEmail: 'a@b.com', reason: ' ok ' };

    it('registra o recurso (201) e audita', async () => {
      moderacao.registrarRecurso.mockResolvedValue({ id: 'ap1' });
      const res = await http().post('/v1/admin/appeals').send(corpo);
      expect(res.status).toBe(201);
      expect(res.body).toEqual({ id: 'ap1' });
      expect(moderacao.registrarRecurso).toHaveBeenCalledWith(ADMIN_DE_TESTE, U1, 'a@b.com', 'ok');
      auditou({ action: 'appeal.create', entityId: 'ap1' });
    });

    it('sem motivo envia null; falha vira HTTP; e-mail inválido é 400', async () => {
      moderacao.registrarRecurso.mockResolvedValue('alvo');
      expect((await http().post('/v1/admin/appeals').send({ moderationActionId: U1, requesterEmail: 'a@b.com' })).status).toBe(404);
      expect(moderacao.registrarRecurso).toHaveBeenCalledWith(ADMIN_DE_TESTE, U1, 'a@b.com', null);
      expect((await http().post('/v1/admin/appeals').send({ ...corpo, requesterEmail: 'x' })).status).toBe(400);
    });

    it('lê o recurso ou 404', async () => {
      moderacao.lerRecurso.mockResolvedValueOnce({ id: 'ap1' });
      expect((await http().get('/v1/admin/appeals/ap1')).body).toEqual({ id: 'ap1' });
      moderacao.lerRecurso.mockResolvedValueOnce('ausente');
      await http().get('/v1/admin/appeals/ap1').expect(404);
    });
  });

  describe('revisão editorial', () => {
    it('abre a tarefa (201) auditando; item ausente é 404', async () => {
      moderacao.abrirEditorial.mockResolvedValueOnce({ id: 't1' });
      const res = await http().post('/v1/admin/content-reviews').send({ ingestionItemId: U1 });
      expect(res.status).toBe(201);
      expect(res.body).toEqual({ id: 't1' });
      auditou({ action: 'content_review.create', entityId: 't1', newValues: { ingestionItemId: U1 } });
      moderacao.abrirEditorial.mockResolvedValueOnce('ausente');
      await http().post('/v1/admin/content-reviews').send({ ingestionItemId: U1 }).expect(404);
      await http().post('/v1/admin/content-reviews').send({ ingestionItemId: 'x' }).expect(400);
    });

    it('lê a tarefa ou 404', async () => {
      moderacao.lerTarefa.mockResolvedValueOnce({ id: 't1' });
      expect((await http().get('/v1/admin/content-reviews/t1')).body).toEqual({ id: 't1' });
      moderacao.lerTarefa.mockResolvedValueOnce('ausente');
      await http().get('/v1/admin/content-reviews/t1').expect(404);
    });

    it('decide com motivo aparado (ou null), audita; falha vira HTTP', async () => {
      moderacao.decidir.mockResolvedValue({ id: 't1' });
      await http().post('/v1/admin/content-reviews/t1/decisions').send({ decision: 'approved', reason: ' ok ' }).expect(201);
      expect(moderacao.decidir).toHaveBeenLastCalledWith(ADMIN_DE_TESTE, 't1', 'approved', 'ok');
      await http().post('/v1/admin/content-reviews/t1/decisions').send({ decision: 'escalated' }).expect(201);
      expect(moderacao.decidir).toHaveBeenLastCalledWith(ADMIN_DE_TESTE, 't1', 'escalated', null);
      auditou({ action: 'content_review.decide', newValues: { decision: 'escalated' } });
      moderacao.decidir.mockResolvedValue('fechada');
      await http().post('/v1/admin/content-reviews/t1/decisions').send({ decision: 'rejected' }).expect(409);
    });

    it('pede remoção da publicação (201) com e-mail opcional; ausente é 404', async () => {
      moderacao.pedirRemocao.mockResolvedValueOnce({ id: 'rm1' });
      await http().post('/v1/admin/content-publications/p1/removals').send({ requesterEmail: 'a@b.com', reason: ' x ' }).expect(201);
      expect(moderacao.pedirRemocao).toHaveBeenLastCalledWith('p1', 'a@b.com', 'x');
      auditou({ action: 'content_publication.remove', entityId: 'p1' });
      moderacao.pedirRemocao.mockResolvedValueOnce({ id: 'rm2' });
      await http().post('/v1/admin/content-publications/p1/removals').send({}).expect(201);
      expect(moderacao.pedirRemocao).toHaveBeenLastCalledWith('p1', null, null);
      moderacao.pedirRemocao.mockResolvedValueOnce('ausente');
      await http().post('/v1/admin/content-publications/p1/removals').send({}).expect(404);
    });
  });
});
