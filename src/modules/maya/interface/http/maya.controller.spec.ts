import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CONTA_DE_TESTE, montarApp } from '../../../../testing/app-http';
import { AccessTokenGuard } from '../../../identidade/interface/http/guards/access-token.guard';
import { MayaUseCase } from '../../application/maya.use-case';
import { MayaController } from './maya.controller';

const TRIP = '5f0d6f2c-1b0e-4a52-9d4f-1d6a8c6e2b11';

describe('MayaController (HTTP)', () => {
  const maya = {
    listarConversas: vi.fn(),
    historico: vi.fn(),
    conversar: vi.fn(),
    ler: vi.fn(),
    opinar: vi.fn(),
    renomear: vi.fn(),
    apagar: vi.fn(),
  };
  let app: INestApplication;
  const http = () => request(app.getHttpServer());

  beforeEach(async () => {
    for (const mock of Object.values(maya)) mock.mockReset();
    app = await montarApp({ controllers: [MayaController], providers: [{ provide: MayaUseCase, useValue: maya }], guards: [AccessTokenGuard] });
  });
  afterEach(() => app.close());

  it('lista as conversas da conta logada, filtrando pela viagem (aparada) quando enviada', async () => {
    maya.historico.mockResolvedValue({ items: [{ id: 'c1' }], nextCursor: null });
    expect((await http().get('/v1/maya/conversations')).body).toEqual({ items: [{ id: 'c1' }], nextCursor: null });
    expect(maya.historico).toHaveBeenLastCalledWith(CONTA_DE_TESTE, 20, null);
    maya.listarConversas.mockResolvedValue([{ id: 'c1' }]);
    await http().get('/v1/maya/conversations?tripId=%20t1%20');
    expect(maya.listarConversas).toHaveBeenLastCalledWith(CONTA_DE_TESTE, 't1');
  });

  it('abre conversa com 201, apara o texto e repassa a viagem', async () => {
    maya.conversar.mockResolvedValue({ conversationId: 'c1', answer: 'oi' });
    const res = await http().post('/v1/maya/conversations').send({ content: '  Onde jantar?  ', tripId: TRIP });
    expect(res.status).toBe(201);
    expect(res.body).toEqual({ conversationId: 'c1', answer: 'oi' });
    expect(maya.conversar).toHaveBeenCalledWith(CONTA_DE_TESTE, null, 'Onde jantar?', TRIP, undefined);
  });

  it('continua uma conversa existente', async () => {
    maya.conversar.mockResolvedValue({ conversationId: 'c1' });
    const res = await http().post('/v1/maya/conversations/c1/messages').send({ content: 'e amanhã?' });
    expect(res.status).toBe(201);
    expect(maya.conversar).toHaveBeenCalledWith(CONTA_DE_TESTE, 'c1', 'e amanhã?', null, undefined);
  });

  it.each([
    ['texto vazio', { content: '' }],
    ['texto acima de 4000 caracteres', { content: 'a'.repeat(4001) }],
    ['tripId que não é UUID', { content: 'oi', tripId: 'abc' }],
    ['campo desconhecido', { content: 'oi', extra: 1 }],
    ['sem corpo', {}],
  ])('recusa %s com 400 sem chamar a Maya', async (_nome, corpo) => {
    expect((await http().post('/v1/maya/conversations').send(corpo)).status).toBe(400);
    expect(maya.conversar).not.toHaveBeenCalled();
  });

  it.each([
    ['ausente', 404, 'Conversa não encontrada.'],
    ['viagem', 404, 'Viagem não encontrada.'],
    ['sem-agente', 409, 'Nenhum agente ativo.'],
    ['cota', 429, 'Limite diário da Maya atingido. Assine o PRO ou volte amanhã.'],
  ])('resultado "%s" vira HTTP %i com a mensagem em português', async (resultado, status, mensagem) => {
    maya.conversar.mockResolvedValue(resultado);
    const res = await http().post('/v1/maya/conversations').send({ content: 'oi' });
    expect(res.status).toBe(status);
    expect(res.body.message).toBe(mensagem);
  });

  it('sem consentimento vira 403 sem repetir a mensagem', async () => {
    maya.conversar.mockResolvedValue('consentimento');
    const res = await http().post('/v1/maya/conversations').send({ content: 'oi' });
    expect(res.status).toBe(403);
    expect(res.body).toEqual({ code: 'MAYA_CONSENT_REQUIRED' });
  });

  it('lê a conversa e devolve 404 quando não é da conta', async () => {
    maya.ler.mockResolvedValueOnce({ id: 'c1', messages: [] });
    expect((await http().get('/v1/maya/conversations/c1')).body).toEqual({ id: 'c1', messages: [] });
    expect(maya.ler).toHaveBeenCalledWith(CONTA_DE_TESTE, 'c1');
    maya.ler.mockResolvedValueOnce('ausente');
    expect((await http().get('/v1/maya/conversations/x')).status).toBe(404);
  });

  describe('opinião', () => {
    it('grava nota e texto aparado; campos opcionais viram null', async () => {
      maya.opinar.mockResolvedValue({ id: 'f1' });
      const res = await http().post('/v1/maya/messages/m1/feedback').send({ rating: 4, feedbackText: '  boa  ' });
      expect(res.status).toBe(201);
      expect(maya.opinar).toHaveBeenCalledWith(CONTA_DE_TESTE, 'm1', 4, 'boa');
      await http().post('/v1/maya/messages/m1/feedback').send({});
      expect(maya.opinar).toHaveBeenLastCalledWith(CONTA_DE_TESTE, 'm1', null, null);
    });

    it.each([{ rating: 0 }, { rating: 6 }, { rating: 2.5 }, { feedbackText: 'a'.repeat(2001) }])('recusa %j', async (corpo) => {
      expect((await http().post('/v1/maya/messages/m1/feedback').send(corpo)).status).toBe(400);
      expect(maya.opinar).not.toHaveBeenCalled();
    });

    it('mensagem alheia é 404', async () => {
      maya.opinar.mockResolvedValue('ausente');
      expect((await http().post('/v1/maya/messages/m1/feedback').send({ rating: 5 })).status).toBe(404);
    });
  });
});
