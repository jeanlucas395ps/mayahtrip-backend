import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CONTA_DE_TESTE, montarApp } from '../../../../testing/app-http';
import { DataSource } from 'typeorm';
import { AccessTokenGuard } from '../../../identidade/interface/http/guards/access-token.guard';
import { RoteiroUseCase } from '../../application/roteiro.use-case';
import { RoteiroController } from './roteiro.controller';

const VIAGEM = '11111111-1111-4111-8111-111111111111';
const BASE = `/v1/trips/${VIAGEM}/itinerary`;
const ROTEIRO = { days: [] };

describe('RoteiroController (HTTP)', () => {
  const roteiros = Object.fromEntries(['ler', 'criarDia', 'definirCidadeDoDia', 'definirCidadesDoDia', 'criarParada', 'criarDeslocamento', 'gerar', 'ouvirGeracao', 'rehidratarGeracao', 'otimizar', 'marcarFeito', 'removerParada', 'reordenarParadas'].map((n) => [n, vi.fn()])) as Record<string, ReturnType<typeof vi.fn>>;
  const dados = { query: vi.fn() };
  let app: INestApplication;
  const http = () => request(app.getHttpServer());

  beforeEach(async () => {
    for (const mock of [...Object.values(roteiros), dados.query]) mock.mockReset();
    dados.query.mockResolvedValue([{ maya_ai_consent: { granted: true, version: '2026-12' } }]);
    app = await montarApp({
      controllers: [RoteiroController],
      providers: [{ provide: RoteiroUseCase, useValue: roteiros }, { provide: DataSource, useValue: dados }],
      guards: [AccessTokenGuard],
    });
  });
  afterEach(() => app.close());

  it('lê o roteiro da viagem em nome da conta logada', async () => {
    roteiros.ler.mockResolvedValue(ROTEIRO);
    expect((await http().get(BASE).expect(200)).body).toEqual(ROTEIRO);
    expect(roteiros.ler).toHaveBeenCalledWith(CONTA_DE_TESTE, VIAGEM);
  });

  it('KAN-301: ?day= devolve só esse dia e recusa dia inválido', async () => {
    roteiros.ler.mockResolvedValue(ROTEIRO);
    await http().get(`${BASE}?day=2`).expect(200);
    expect(roteiros.ler).toHaveBeenCalledWith(CONTA_DE_TESTE, VIAGEM, 2);
    await http().get(`${BASE}?day=0`).expect(400);
    await http().get(`${BASE}?day=367`).expect(400);
    await http().get(`${BASE}?day=dois`).expect(400);
  });

  describe('falhas do caso de uso viram HTTP', () => {
    it.each([
      ['ausente', 404, 'Viagem não encontrada.'],
      ['semEdicao', 403, 'Você não pode editar o roteiro.'],
      ['dia', 404, 'Dia não encontrado.'],
      ['parada', 404, 'Parada não encontrada.'],
      ['destino', 404, 'Destino não encontrado.'],
      ['roteiro', 404, 'A viagem ainda não tem roteiro.'],
      ['longa', 409, 'Viagens com mais de 14 dias não geram roteiro automático.'],
      ['passado', 409, 'Viagens que já terminaram não geram roteiro com a IA.'],
    ])('%s → %i', async (falha, status, mensagem) => {
      roteiros.ler.mockResolvedValue(falha);
      roteiros.gerar.mockResolvedValue(falha);
      expect((await http().get(BASE).expect(status)).body.message).toBe(mensagem);
      expect((await http().post(`${BASE}/generate`).send({}).expect(status)).body.message).toBe(mensagem);
    });
  });

  describe('edição', () => {
    beforeEach(() => Object.values(roteiros).forEach((m) => m.mockResolvedValue(ROTEIRO)));

    it('cria dia (201), com coerção numérica e validação', async () => {
      await http().post(`${BASE}/days`).send({ dayNumber: '2', date: '2026-05-01', title: 'Centro' }).expect(201);
      expect(roteiros.criarDia).toHaveBeenCalledWith(CONTA_DE_TESTE, VIAGEM, expect.objectContaining({ dayNumber: 2, date: '2026-05-01' }));
      for (const invalido of [{ dayNumber: 0 }, { dayNumber: 367 }, { dayNumber: 1, date: '01/05/2026' }, { dayNumber: 1, extra: 1 }]) await http().post(`${BASE}/days`).send(invalido).expect(400);
    });

    it('KAN-243: grava 0 ou várias cidades e recusa destino de fora', async () => {
      const ids = ['11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222222'];
      await http().put(`${BASE}/days/d1/cities`).send({ destinationIds: ids }).expect(200);
      expect(roteiros.definirCidadesDoDia).toHaveBeenCalledWith(CONTA_DE_TESTE, VIAGEM, 'd1', ids);
      await http().put(`${BASE}/days/d1/cities`).send({ destinationIds: [] }).expect(200);
      roteiros.definirCidadesDoDia.mockResolvedValueOnce({ falha: 'cidadeFora', id: ids[1] });
      expect((await http().put(`${BASE}/days/d1/cities`).send({ destinationIds: ids }).expect(422)).body.message).toBe(
        `O destino ${ids[1]} não pertence a esta viagem.`,
      );
      roteiros.definirCidadesDoDia.mockResolvedValueOnce({ falha: 'cidadeRepetida', id: ids[0] });
      expect((await http().put(`${BASE}/days/d1/cities`).send({ destinationIds: [ids[0], ids[0]] }).expect(422)).body.message).toBe(
        `O destino ${ids[0]} está repetido.`,
      );
      await http().put(`${BASE}/days/d1/cities`).send({ destinationIds: ['não-uuid'] }).expect(400);
      await http().put(`${BASE}/days/d1/cities`).send({}).expect(400);
    });

    it('KAN-243: o PATCH antigo grava uma cidade ou limpa com null', async () => {
      await http().patch(`${BASE}/days/d1/city`).send({ cityName: 'Viena' }).expect(200);
      expect(roteiros.definirCidadeDoDia).toHaveBeenCalledWith(CONTA_DE_TESTE, VIAGEM, 'd1', 'Viena');
      await http().patch(`${BASE}/days/d1/city`).send({ cityName: null }).expect(200);
      expect(roteiros.definirCidadeDoDia).toHaveBeenLastCalledWith(CONTA_DE_TESTE, VIAGEM, 'd1', null);
      await http().patch(`${BASE}/days/d1/city`).send({ cityName: '' }).expect(400);
    });

    it('cria parada e deslocamento no dia informado', async () => {
      await http().post(`${BASE}/days/d1/stops`).send({ title: 'Museu', sortOrder: 0, startTime: '09:30', durationMinutes: 60 }).expect(201);
      expect(roteiros.criarParada).toHaveBeenCalledWith(CONTA_DE_TESTE, VIAGEM, 'd1', expect.objectContaining({ title: 'Museu', startTime: '09:30' }));
      await http().post(`${BASE}/days/d1/stops`).send({ title: '', sortOrder: 0 }).expect(400);
      await http().post(`${BASE}/days/d1/stops`).send({ title: 'X', sortOrder: 0, startTime: '9h' }).expect(400);
      await http().post(`${BASE}/days/d1/stops`).send({ title: 'X', sortOrder: 0, placeId: 'não-uuid' }).expect(400);
      await http().post(`${BASE}/days/d1/transfers`).send({ transportType: 'walk', durationSeconds: '300' }).expect(201);
      expect(roteiros.criarDeslocamento).toHaveBeenCalledWith(CONTA_DE_TESTE, VIAGEM, 'd1', expect.objectContaining({ transportType: 'walk', durationSeconds: 300 }));
      await http().post(`${BASE}/days/d1/transfers`).send({}).expect(400);
    });

    it('aceita ônibus, carro e barco e recusa chegada antes da partida', async () => {
      const barco = {
        title: 'Viena · Danúbio',
        sortOrder: 0,
        kind: 'boat',
        originLabel: 'Viena · Danúbio',
        destinationLabel: 'Bratislava · Danúbio',
        departureAt: '2026-12-28T09:00:00+01:00',
        arrivalAt: '2026-12-28T10:30:00+01:00',
      };
      await http().post(`${BASE}/days/d1/stops`).send(barco).expect(201);
      expect(roteiros.criarParada).toHaveBeenCalledWith(CONTA_DE_TESTE, VIAGEM, 'd1', expect.objectContaining({ kind: 'boat', departureAt: barco.departureAt }));
      await http().post(`${BASE}/days/d1/stops`).send({ ...barco, kind: 'bus' }).expect(201);
      await http().post(`${BASE}/days/d1/stops`).send({ ...barco, kind: 'car' }).expect(201);
      await http().post(`${BASE}/days/d1/stops`).send({ ...barco, kind: 'ferry' }).expect(400);
      roteiros.criarParada.mockResolvedValue({ falha: 'transporteChegada' });
      const recusa = await http()
        .post(`${BASE}/days/d1/stops`)
        .send({ ...barco, arrivalAt: '2026-12-28T08:00:00+01:00' })
        .expect(422);
      expect(recusa.body.message).toBe('A chegada precisa ser depois da partida.');
    });

    it('aceita momento manual da hospedagem e exige o tipo do momento', async () => {
      const momento = {
        title: 'Pernoite',
        sortOrder: 3,
        kind: 'lodging',
        lodgingId: '44444444-4444-4444-8444-444444444444',
        lodgingMoment: 'overnight',
        startTime: '21:00',
      };
      await http().post(`${BASE}/days/d1/stops`).send(momento).expect(201);
      expect(roteiros.criarParada).toHaveBeenCalledWith(CONTA_DE_TESTE, VIAGEM, 'd1', expect.objectContaining({ lodgingMoment: 'overnight' }));
      await http().post(`${BASE}/days/d1/stops`).send({ ...momento, lodgingMoment: undefined }).expect(400);
    });

    it('otimiza, marca/desmarca como feita, remove e reordena paradas', async () => {
      await http().post(`${BASE}/optimize`).expect(201);
      expect(roteiros.otimizar).toHaveBeenCalledWith(CONTA_DE_TESTE, VIAGEM);
      await http().post(`${BASE}/stops/s1/done`).expect(201);
      expect(roteiros.marcarFeito).toHaveBeenLastCalledWith(CONTA_DE_TESTE, VIAGEM, 's1', true);
      await http().delete(`${BASE}/stops/s1/done`).expect(200);
      expect(roteiros.marcarFeito).toHaveBeenLastCalledWith(CONTA_DE_TESTE, VIAGEM, 's1', false);
      await http().delete(`${BASE}/stops/s1`).expect(200);
      expect(roteiros.removerParada).toHaveBeenCalledWith(CONTA_DE_TESTE, VIAGEM, 's1');
      await http().patch(`${BASE}/days/d1/stops/order`).send({ stopIds: ['b', 'a'] }).expect(200);
      expect(roteiros.reordenarParadas).toHaveBeenCalledWith(CONTA_DE_TESTE, VIAGEM, 'd1', ['b', 'a']);
      await http().patch(`${BASE}/days/d1/stops/order`).send({ stopIds: 'a' }).expect(400);
      await http().patch(`${BASE}/days/d1/stops/order`).send({ stopIds: Array(101).fill('x') }).expect(400);
    });
  });

  describe('geração', () => {
    it('AC-O4: sem agente itinerary_day → 409 com code agent_missing', async () => {
      roteiros.gerar.mockResolvedValue('agenteAusente');
      const r = await http().post(`${BASE}/generate`).send({}).expect(409);
      expect(r.body).toEqual({
        code: 'agent_missing',
        message: 'O agente de geração de roteiro não está configurado.',
      });
    });

    it('sem aceite da Maya devolve 403 e não gera', async () => {
      dados.query.mockResolvedValue([{ maya_ai_consent: { granted: false, version: '2026-12' } }]);
      const res = await http().post(`${BASE}/generate`).send({}).expect(403);
      expect(res.body).toEqual({ code: 'MAYA_CONSENT_REQUIRED' });
      expect(roteiros.gerar).not.toHaveBeenCalled();
    });

    it('aceita (202) sem chave de idempotência, com preferências, e repassa a chave aparada', async () => {
      roteiros.gerar.mockResolvedValue({ jobId: 'j1' });
      dados.query.mockResolvedValue([{ maya_ai_consent: { granted: true, version: '2026-12' } }]);
      expect((await http().post(`${BASE}/generate`).send({ interests: ['museus'], pace: 'calmo' }).expect(202)).body).toEqual({ jobId: 'j1' });
      expect(roteiros.gerar).toHaveBeenLastCalledWith(CONTA_DE_TESTE, VIAGEM, { interests: ['museus'], pace: 'calmo' }, null);
      await http().post(`${BASE}/generate`).set('Idempotency-Key', '  chave-valida-9 ').send({}).expect(202);
      expect(roteiros.gerar).toHaveBeenLastCalledWith(CONTA_DE_TESTE, VIAGEM, {}, 'chave-valida-9');
      await http().post(`${BASE}/generate`).set('Idempotency-Key', '   ').send({}).expect(202);
      expect(roteiros.gerar).toHaveBeenLastCalledWith(CONTA_DE_TESTE, VIAGEM, {}, null);
    });

    it('chave de idempotência inválida → 400 sem gerar; preferências inválidas também', async () => {
      for (const chave of ['curta', 'com espaço aqui', 'x'.repeat(256)]) {
        expect((await http().post(`${BASE}/generate`).set('Idempotency-Key', chave).send({}).expect(400)).body.message).toBe('A chave de idempotência é inválida.');
      }
      await http().post(`${BASE}/generate`).send({ interests: Array(21).fill('a') }).expect(400);
      await http().post(`${BASE}/generate`).send({ pace: 'x'.repeat(41) }).expect(400);
      expect(roteiros.gerar).not.toHaveBeenCalled();
    });

    describe('stream SSE', () => {
      const stream = `${BASE}/generate/job-1/stream`;

      it('job que não é da viagem/usuário → 404 sem abrir o stream', async () => {
        dados.query.mockResolvedValue([]);
        expect((await http().get(stream).expect(404)).body.message).toBe('Job de geração não encontrado.');
        expect(dados.query.mock.calls[0][1]).toEqual(['job-1', VIAGEM, CONTA_DE_TESTE]);
        expect(roteiros.ouvirGeracao).not.toHaveBeenCalled();
      });

      it('repassa os eventos como SSE e fecha ao receber "done"', async () => {
        dados.query.mockResolvedValue([{ id: 'job-1' }]);
        const desligar = vi.fn();
        roteiros.ouvirGeracao.mockImplementation((_job: string, ouvinte: (e: unknown) => void) => {
          queueMicrotask(() => {
            ouvinte({ type: 'day_started', jobId: 'job-1', dayNumber: 1, date: '2026-06-01' });
            ouvinte({ type: 'done', jobId: 'job-1', status: 'completed', stats: { days: 1, stops: 1, placesResolved: 1, placesNotFound: 0, tokens: 10 } });
          });
          return desligar;
        });
        const r = await http().get(stream).buffer(true).parse((res, cb) => {
          let corpo = '';
          res.on('data', (parte) => (corpo += parte));
          res.on('end', () => cb(null, corpo));
        });
        expect(r.status).toBe(200);
        expect(r.headers['content-type']).toMatch(/text\/event-stream/);
        const eventos = String(r.body).split('\n').filter((linha) => linha.startsWith('data:')).map((linha) => JSON.parse(linha.slice(5)));
        expect(eventos).toEqual([
          { type: 'day_started', jobId: 'job-1', dayNumber: 1, date: '2026-06-01' },
          { type: 'done', jobId: 'job-1', status: 'completed', stats: { days: 1, stops: 1, placesResolved: 1, placesNotFound: 0, tokens: 10 } },
        ]);
        expect(roteiros.rehidratarGeracao).toHaveBeenCalledWith('job-1');
        expect(roteiros.ouvirGeracao).toHaveBeenCalledWith('job-1', expect.any(Function));
        await vi.waitFor(() => expect(desligar).toHaveBeenCalled());
      });

      it('também encerra o stream em "error"', async () => {
        dados.query.mockResolvedValue([{ id: 'job-1' }]);
        roteiros.ouvirGeracao.mockImplementation((_job: string, ouvinte: (e: unknown) => void) => {
          queueMicrotask(() => ouvinte({ type: 'error', message: 'falhou' }));
          return () => undefined;
        });
        const r = await http().get(stream).buffer(true).parse((res, cb) => {
          let corpo = '';
          res.on('data', (parte) => (corpo += parte));
          res.on('end', () => cb(null, corpo));
        });
        expect(String(r.body)).toContain('"type":"error"');
      });
    });
  });
});
