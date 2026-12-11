import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CONTA_DE_TESTE, montarApp } from '../../../../testing/app-http';
import { AccessTokenGuard } from '../../../identidade/interface/http/guards/access-token.guard';
import { MalaUseCase } from '../../application/mala.use-case';
import { MalaController } from './mala.controller';

const P1 = '0b8f0f2e-6d1c-4b1a-9a43-6a1a3a5d6c01';
const P2 = '0b8f0f2e-6d1c-4b1a-9a43-6a1a3a5d6c02';

describe('MalaController (HTTP)', () => {
  const malas = { listar: vi.fn(), sugerir: vi.fn(), adicionar: vi.fn(), adicionarLote: vi.fn(), editar: vi.fn(), marcar: vi.fn(), remover: vi.fn(), esvaziar: vi.fn(), definirVistantes: vi.fn() };
  let app: INestApplication;
  const http = () => request(app.getHttpServer());

  beforeEach(async () => {
    for (const mock of Object.values(malas)) mock.mockReset().mockResolvedValue({ bags: [] });
    app = await montarApp({ controllers: [MalaController], providers: [{ provide: MalaUseCase, useValue: malas }], guards: [AccessTokenGuard] });
  });
  afterEach(() => app.close());

  it('KAN-346: lê sugestões da viagem', async () => {
    malas.sugerir.mockResolvedValue({ items: [{ name: 'Sapato confortável', notes: 'Porto' }] });
    expect((await http().get('/v1/trips/t1/packing/suggestions')).body).toEqual({ items: [{ name: 'Sapato confortável', notes: 'Porto' }] });
    expect(malas.sugerir).toHaveBeenCalledWith(CONTA_DE_TESTE, 't1');
  });

  it('lê as malas da viagem', async () => {
    expect((await http().get('/v1/trips/t1/packing')).body).toEqual({ bags: [] });
    expect(malas.listar).toHaveBeenCalledWith(CONTA_DE_TESTE, 't1');
  });

  it('adiciona item na mala de um participante (201) com o nome aparado pelo DTO', async () => {
    const res = await http().post('/v1/trips/t1/packing/p1/items').send({ name: '  Casaco ', quantity: '2', notes: 'azul' });
    expect(res.status).toBe(201);
    expect(malas.adicionar).toHaveBeenCalledWith(CONTA_DE_TESTE, 't1', 'p1', expect.objectContaining({ name: 'Casaco', quantity: 2, notes: 'azul' }));
  });

  it('edita o item exigindo o estado isPacked', async () => {
    expect((await http().patch('/v1/trips/t1/packing/items/i1').send({ name: 'Casaco', isPacked: true })).status).toBe(200);
    expect(malas.editar).toHaveBeenCalledWith(CONTA_DE_TESTE, 't1', 'i1', expect.objectContaining({ isPacked: true }));
    expect((await http().patch('/v1/trips/t1/packing/items/i1').send({ name: 'Casaco' })).status).toBe(400);
    expect((await http().patch('/v1/trips/t1/packing/items/i1').send({ packed: true })).status).toBe(200);
    expect(malas.marcar).toHaveBeenCalledWith(CONTA_DE_TESTE, 't1', 'i1', true);
  });

  it('KAN-345: grava as sugestões aceitas em lote', async () => {
    const res = await http().post('/v1/trips/t1/packing/p1/items/lote').send({ items: [{ name: 'Guarda-chuva', notes: 'janeiro' }] });
    expect(res.status).toBe(201);
    expect(malas.adicionarLote).toHaveBeenCalledWith(CONTA_DE_TESTE, 't1', 'p1', [expect.objectContaining({ name: 'Guarda-chuva' })]);
  });

  it.each([
    ['nome em branco', { name: '' }],
    ['quantidade zero', { name: 'x', quantity: 0 }],
    ['campo desconhecido', { name: 'x', peso: 3 }],
  ])('recusa item com %s', async (_nome, corpo) => {
    expect((await http().post('/v1/trips/t1/packing/p1/items').send(corpo)).status).toBe(400);
    expect(malas.adicionar).not.toHaveBeenCalled();
  });

  it('remove item e esvazia a mala', async () => {
    expect((await http().delete('/v1/trips/t1/packing/items/i1')).status).toBe(200);
    expect(malas.remover).toHaveBeenCalledWith(CONTA_DE_TESTE, 't1', 'i1');
    expect((await http().delete('/v1/trips/t1/packing/p1')).status).toBe(200);
    expect(malas.esvaziar).toHaveBeenCalledWith(CONTA_DE_TESTE, 't1', 'p1');
  });

  it('define quem vê a mala, só aceitando UUIDs e até 30 pessoas', async () => {
    expect((await http().put('/v1/trips/t1/packing/p1/viewers').send({ viewerParticipantIds: [P1, P2] })).status).toBe(200);
    expect(malas.definirVistantes).toHaveBeenCalledWith(CONTA_DE_TESTE, 't1', 'p1', [P1, P2]);
    expect((await http().put('/v1/trips/t1/packing/p1/viewers').send({ viewerParticipantIds: ['x'] })).status).toBe(400);
    const muitos = Array.from({ length: 31 }, () => P1);
    expect((await http().put('/v1/trips/t1/packing/p1/viewers').send({ viewerParticipantIds: muitos })).status).toBe(400);
  });

  it.each([
    ['ausente', 404, 'Viagem não encontrada.'],
    ['proibido', 403, 'Você não mexe nesta mala.'],
    ['pessoa', 400, 'Escolha alguém desta viagem.'],
    ['categoria', 400, 'A mala não tem grupo.'],
    ['sumido', 404, 'Item não encontrado.'],
  ])('falha "%s" vira HTTP %i', async (falha, status, mensagem) => {
    malas.listar.mockResolvedValue(falha);
    const res = await http().get('/v1/trips/t1/packing');
    expect(res.status).toBe(status);
    expect(res.body.message).toBe(mensagem);
  });
});
