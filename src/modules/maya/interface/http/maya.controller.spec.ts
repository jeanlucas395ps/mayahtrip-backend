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
    conversaDaViagem: vi.fn(),
    limparDaViagem: vi.fn(),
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
    ['texto vazio', { content: '' }, 'A mensagem é obrigatória e deve ter entre 1 e 2000 caracteres.'],
    ['só espaços', { content: '    ' }, 'A mensagem é obrigatória e deve ter entre 1 e 2000 caracteres.'],
    ['texto de 2001 caracteres (KAN-197 AC-O4)', { content: 'a'.repeat(2001) }, 'A mensagem é obrigatória e deve ter entre 1 e 2000 caracteres.'],
    ['sem corpo', {}, 'A mensagem é obrigatória e deve ter entre 1 e 2000 caracteres.'],
    ['tripId que não é UUID', { content: 'oi', tripId: 'abc' }, 'Pedido inválido.'],
    ['campo desconhecido', { content: 'oi', extra: 1 }, 'Pedido inválido.'],
  ])('recusa %s com 422 e mensagem clara sem chamar a Maya', async (_nome, corpo, mensagem) => {
    for (const caminho of ['/v1/maya/conversations', '/v1/maya/conversations/c1/messages', `/v1/maya/trips/${TRIP}/messages`]) {
      const res = await http().post(caminho).send(corpo);
      expect(res.status).toBe(422);
      expect(res.body).toMatchObject({ code: 'invalid_message', message: mensagem });
    }
    expect(maya.conversar).not.toHaveBeenCalled();
  });

  it('aceita exatamente 2000 caracteres', async () => {
    maya.conversar.mockResolvedValue({ conversationId: 'c1' });
    expect((await http().post(`/v1/maya/trips/${TRIP}/messages`).send({ content: 'a'.repeat(2000) })).status).toBe(201);
  });

  describe('rotas da viagem (KAN-197)', () => {
    it('POST trips/:tripId/messages apara e envia na conversa da viagem', async () => {
      maya.conversar.mockResolvedValue({ conversationId: 'c1', answer: 'oi' });
      const res = await http().post(`/v1/maya/trips/${TRIP}/messages`).send({ content: '  e o dia 2?  ' });
      expect(res.status).toBe(201);
      expect(maya.conversar).toHaveBeenCalledWith(CONTA_DE_TESTE, null, 'e o dia 2?', TRIP, { reutilizar: true });
    });

    it('AC-O3: GET trips/:tripId/conversation devolve as boas-vindas do use case', async () => {
      const corpo = { conversationId: null, tripId: TRIP, plan: 'free', welcome: true, messages: [{ id: null, role: 'assistant', content: 'Olá!', createdAt: null }] };
      maya.conversaDaViagem.mockResolvedValue(corpo);
      const res = await http().get(`/v1/maya/trips/${TRIP}/conversation`);
      expect(res.status).toBe(200);
      expect(res.body).toEqual(corpo);
      expect(maya.conversaDaViagem).toHaveBeenCalledWith(CONTA_DE_TESTE, TRIP);
    });

    it('AC-O6: DELETE trips/:tripId/conversation limpa e responde 200', async () => {
      maya.limparDaViagem.mockResolvedValue({ tripId: TRIP, cleared: 4 });
      const res = await http().delete(`/v1/maya/trips/${TRIP}/conversation`);
      expect(res.status).toBe(200);
      expect(res.body).toEqual({ tripId: TRIP, cleared: 4 });
    });

    it('AC-O5: viagem alheia → 404 trip_not_found nas três rotas', async () => {
      maya.conversar.mockResolvedValue('viagem');
      maya.conversaDaViagem.mockResolvedValue('viagem');
      maya.limparDaViagem.mockResolvedValue('viagem');
      for (const pedido of [
        http().post(`/v1/maya/trips/${TRIP}/messages`).send({ content: 'oi' }),
        http().get(`/v1/maya/trips/${TRIP}/conversation`),
        http().delete(`/v1/maya/trips/${TRIP}/conversation`),
      ]) {
        const res = await pedido;
        expect(res.status).toBe(404);
        expect(res.body.code).toBe('trip_not_found');
      }
    });

    it('tripId que não é UUID → 404 sem chamar o use case (não vaza existência)', async () => {
      expect((await http().get('/v1/maya/trips/abc/conversation')).status).toBe(404);
      expect((await http().delete('/v1/maya/trips/abc/conversation')).status).toBe(404);
      expect((await http().post('/v1/maya/trips/abc/messages').send({ content: 'oi' })).status).toBe(404);
      expect(maya.conversaDaViagem).not.toHaveBeenCalled();
      expect(maya.limparDaViagem).not.toHaveBeenCalled();
      expect(maya.conversar).not.toHaveBeenCalled();
    });
  });

  it.each([
    ['ausente', 404, 'conversation_not_found', 'Conversa não encontrada.'],
    ['viagem', 404, 'trip_not_found', 'Viagem não encontrada.'],
    ['sem-agente', 409, 'agent_missing', 'Nenhum agente ativo.'],
    ['cota', 429, 'quota_exceeded', 'Limite diário da Maya atingido. Assine o PRO ou volte amanhã.'],
  ])('resultado "%s" vira HTTP %i com code %s e a mensagem em português (KAN-196 AC-O3 para agent_missing)', async (resultado, status, code, mensagem) => {
    maya.conversar.mockResolvedValue(resultado);
    const res = await http().post('/v1/maya/conversations').send({ content: 'oi' });
    expect(res.status).toBe(status);
    expect(res.body).toMatchObject({ code, message: mensagem });
  });

  it('KAN-196 AC-O2: falha da OpenAI vira 503 maya_unavailable com a desculpa e o id da conversa (abrir e continuar)', async () => {
    const falha = { erro: 'maya_unavailable', message: 'Lo siento, tengo dificultades…', conversationId: 'c1' };
    maya.conversar.mockResolvedValue(falha);
    for (const caminho of ['/v1/maya/conversations', '/v1/maya/conversations/c1/messages']) {
      const res = await http().post(caminho).send({ content: 'oi' });
      expect(res.status).toBe(503);
      expect(res.body).toMatchObject({ code: 'maya_unavailable', message: falha.message, conversationId: 'c1' });
      expect(res.body.answer).toBeUndefined();
    }
  });

  it('sem consentimento vira 403 sem repetir a mensagem', async () => {
    maya.conversar.mockResolvedValue('consentimento');
    const res = await http().post('/v1/maya/conversations').send({ content: 'oi' });
    expect(res.status).toBe(403);
    expect(res.body).toEqual({ code: 'MAYA_CONSENT_REQUIRED' });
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
