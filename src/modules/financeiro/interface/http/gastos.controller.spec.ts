import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CONTA_DE_TESTE, montarApp } from '../../../../testing/app-http';
import { AccessTokenGuard } from '../../../identidade/interface/http/guards/access-token.guard';
import { GastosUseCase } from '../../application/gastos.use-case';
import { GastosController } from './gastos.controller';

const U1 = '11111111-1111-4111-8111-111111111111';
const U2 = '22222222-2222-4222-8222-222222222222';
const PNG = Buffer.from('89504e470d0a1a0a', 'hex');
const gasto = { amount: '50.5', currency: 'BRL', categoryId: U1, context: 'on_trip', paidByParticipantId: U1, splits: [{ participantId: U1, allocationType: 'equal' }, { participantId: U2, allocationType: 'equal' }] };
const painel = { expenses: [] };

describe('GastosController (HTTP)', () => {
  const gastos = Object.fromEntries(['painel', 'criar', 'editar', 'excluir', 'guardarRecibo', 'recibo', 'acertar', 'desfazerAcerto', 'exportarCsv'].map((n) => [n, vi.fn()])) as Record<string, ReturnType<typeof vi.fn>>;
  let app: INestApplication;
  const http = () => request(app.getHttpServer());

  beforeEach(async () => {
    for (const mock of Object.values(gastos)) mock.mockReset().mockResolvedValue(painel);
    app = await montarApp({ controllers: [GastosController], providers: [{ provide: GastosUseCase, useValue: gastos }], guards: [AccessTokenGuard] });
  });
  afterEach(() => app.close());

  it('lê o painel de gastos da viagem', async () => {
    expect((await http().get('/v1/trips/t1/expenses')).body).toEqual(painel);
    expect(gastos.painel).toHaveBeenCalledWith(CONTA_DE_TESTE, 't1');
  });

  it('cria (201) convertendo o valor numérico e editando com PATCH', async () => {
    await http().post('/v1/trips/t1/expenses').send(gasto).expect(201);
    expect(gastos.criar).toHaveBeenCalledWith(CONTA_DE_TESTE, 't1', expect.objectContaining({ amount: 50.5, currency: 'BRL' }));
    await http().patch('/v1/trips/t1/expenses/e1').send(gasto).expect(200);
    expect(gastos.editar).toHaveBeenCalledWith(CONTA_DE_TESTE, 't1', 'e1', expect.objectContaining({ amount: 50.5 }));
  });

  it.each([
    ['valor zero', { amount: 0 }],
    ['moeda inválida', { currency: 'REAL' }],
    ['sem divisão', { splits: [] }],
    ['contexto desconhecido', { context: 'x' }],
    ['categoria que não é UUID', { categoryId: 'x' }],
  ])('recusa gasto com %s', async (_nome, extra) => {
    await http().post('/v1/trips/t1/expenses').send({ ...gasto, ...extra }).expect(400);
    expect(gastos.criar).not.toHaveBeenCalled();
  });

  it('exclui o gasto', async () => {
    await http().delete('/v1/trips/t1/expenses/e1').expect(200);
    expect(gastos.excluir).toHaveBeenCalledWith(CONTA_DE_TESTE, 't1', 'e1');
  });

  describe('recibo', () => {
    it('recebe a imagem e repassa bytes e mimetype', async () => {
      await http().post('/v1/trips/t1/expenses/e1/receipt').attach('arquivo', PNG, { filename: 'r.png', contentType: 'image/png' }).expect(201);
      expect(gastos.guardarRecibo).toHaveBeenCalledWith(CONTA_DE_TESTE, 't1', 'e1', expect.any(Buffer), 'image/png');
    });

    it('sem arquivo é 400', async () => {
      const res = await http().post('/v1/trips/t1/expenses/e1/receipt');
      expect(res.status).toBe(400);
      expect(res.body.message).toBe('Envie uma imagem JPG, PNG ou WebP.');
      expect(gastos.guardarRecibo).not.toHaveBeenCalled();
    });

    it('baixa o recibo com o tipo da imagem', async () => {
      gastos.recibo.mockResolvedValue({ bytes: PNG, mime: 'image/png' });
      const res = await http().get('/v1/trips/t1/expenses/e1/receipt');
      expect(res.status).toBe(200);
      expect(res.headers['content-type']).toBe('image/png');
      expect(res.body).toEqual(PNG);
    });

    it.each([
      ['ausente', 404, 'Viagem não encontrada.'],
      ['semGasto', 403, 'Você não vê os gastos desta viagem.'],
      ['recibo', 404, 'O gasto não tem recibo.'],
    ])('falha "%s" ao baixar vira HTTP %i', async (falha, status, mensagem) => {
      gastos.recibo.mockResolvedValue(falha);
      const res = await http().get('/v1/trips/t1/expenses/e1/receipt');
      expect(res.status).toBe(status);
      expect(res.body.message).toBe(mensagem);
    });
  });

  it('KAN-344: exporta CSV de gastos', async () => {
    gastos.exportarCsv.mockResolvedValue({ csv: 'Data,Título\r\n2026-01-01,Jantar' });
    const res = await http().get('/v1/trips/t1/expenses/export');
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toMatch(/text\/csv/);
    expect(res.headers['content-disposition']).toMatch(/attachment/);
    expect(res.text).toContain('Jantar');
    expect(gastos.exportarCsv).toHaveBeenCalledWith(CONTA_DE_TESTE, 't1');
  });

  it('KAN-344: exportarCsv com falha retorna HTTP adequado', async () => {
    gastos.exportarCsv.mockResolvedValue('ausente');
    const res = await http().get('/v1/trips/t1/expenses/export');
    expect(res.status).toBe(404);
  });

  describe('acertos', () => {
    const acerto = { payerParticipantId: U1, receiverParticipantId: U2, amount: '10', currency: 'BRL' };

    it('registra (201) e desfaz', async () => {
      await http().post('/v1/trips/t1/settlements').send(acerto).expect(201);
      expect(gastos.acertar).toHaveBeenCalledWith(CONTA_DE_TESTE, 't1', U1, U2, 10, 'BRL');
      await http().post('/v1/trips/t1/settlements/s1/undo').expect(201);
      expect(gastos.desfazerAcerto).toHaveBeenCalledWith(CONTA_DE_TESTE, 't1', 's1');
      await http().post('/v1/trips/t1/settlements').send({ ...acerto, amount: 0 }).expect(400);
    });
  });

  it.each([
    ['ausente', 404, 'Viagem não encontrada.'],
    ['semGasto', 403, 'Você não vê os gastos desta viagem.'],
    ['divisao', 400, 'A divisão não fecha o valor.'],
    ['moeda', 400, 'Escolha uma moeda ativa.'],
    ['categoria', 400, 'Escolha uma categoria.'],
    ['pessoa', 400, 'Escolha alguém desta viagem.'],
    ['data', 400, 'Escolha um dia da viagem.'],
    ['cambio', 502, 'Não foi possível obter a taxa do dia.'],
    ['recibo', 400, 'Envie uma imagem JPG, PNG ou WebP.'],
    ['acerto', 409, 'Este acerto já foi desfeito.'],
  ])('falha "%s" vira HTTP %i', async (falha, status, mensagem) => {
    gastos.painel.mockResolvedValue(falha);
    const res = await http().get('/v1/trips/t1/expenses');
    expect(res.status).toBe(status);
    expect(res.body.message).toBe(mensagem);
  });
});
