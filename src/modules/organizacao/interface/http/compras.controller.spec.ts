import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CONTA_DE_TESTE, montarApp } from '../../../../testing/app-http';
import { AccessTokenGuard } from '../../../identidade/interface/http/guards/access-token.guard';
import { ComprasUseCase } from '../../application/compras.use-case';
import { ComprasController } from './compras.controller';

const U = '9b2b5c57-5a1e-4c59-8f34-2f6f8d0a1a11';
const gastoValido = {
  amount: 50, currency: 'BRL', categoryId: U, context: 'planned', paidByParticipantId: U,
  splits: [{ participantId: U, allocationType: 'equal' }],
};

describe('ComprasController (HTTP)', () => {
  const compras = { listar: vi.fn(), criar: vi.fn(), editar: vi.fn(), marcar: vi.fn(), remover: vi.fn(), abrirGasto: vi.fn() };
  let app: INestApplication;
  const http = () => request(app.getHttpServer());

  beforeEach(async () => {
    for (const mock of Object.values(compras)) mock.mockReset();
    app = await montarApp({ controllers: [ComprasController], providers: [{ provide: ComprasUseCase, useValue: compras }], guards: [AccessTokenGuard] });
  });
  afterEach(() => app.close());

  it('lista a lista de compras da viagem para a conta logada', async () => {
    compras.listar.mockResolvedValue({ items: [] });
    expect((await http().get('/v1/trips/t1/shopping')).body).toEqual({ items: [] });
    expect(compras.listar).toHaveBeenCalledWith(CONTA_DE_TESTE, 't1');
  });

  it('cria com 201 aplicando os padrões e aparando loja e link', async () => {
    compras.criar.mockResolvedValue({ items: [] });
    const res = await http().post('/v1/trips/t1/shopping').send({ name: '  Câmera ', storeName: '  Loja X ', url: '   ' });
    expect(res.status).toBe(201);
    expect(compras.criar).toHaveBeenCalledWith(CONTA_DE_TESTE, 't1', {
      name: 'Câmera', quantity: 1, estimatedPrice: null, storeName: 'Loja X', url: null, isPurchased: false,
    });
  });

  it('converte números enviados como texto e respeita os valores informados', async () => {
    compras.criar.mockResolvedValue({ items: [] });
    await http().post('/v1/trips/t1/shopping').send({ name: 'Tênis', quantity: '2', estimatedPrice: '199.9', isPurchased: true, url: ' https://l ' });
    expect(compras.criar).toHaveBeenCalledWith(CONTA_DE_TESTE, 't1', expect.objectContaining({ quantity: 2, estimatedPrice: 199.9, isPurchased: true, url: 'https://l' }));
  });

  it.each([
    ['nome em branco', { name: '   ' }],
    ['quantidade zero', { name: 'x', quantity: 0 }],
    ['preço negativo', { name: 'x', estimatedPrice: -1 }],
    ['quantidade fracionada', { name: 'x', quantity: 1.5 }],
    ['campo desconhecido', { name: 'x', cor: 'azul' }],
  ])('recusa %s com 400 sem chamar o use case', async (_nome, corpo) => {
    expect((await http().post('/v1/trips/t1/shopping').send(corpo)).status).toBe(400);
    expect(compras.criar).not.toHaveBeenCalled();
  });

  it('KAN-347: marca/desmarca comprado com PATCH { isPurchased } sem exigir name e preserva preço decimal 12.9', async () => {
    compras.marcar.mockResolvedValue({ items: [] });
    compras.criar.mockResolvedValue({ items: [] });
    expect((await http().patch('/v1/trips/t1/shopping/i1').send({ isPurchased: true })).status).toBe(200);
    expect(compras.marcar).toHaveBeenCalledWith(CONTA_DE_TESTE, 't1', 'i1', true);
    expect((await http().patch('/v1/trips/t1/shopping/i1').send({ isPurchased: false })).status).toBe(200);
    expect(compras.marcar).toHaveBeenCalledWith(CONTA_DE_TESTE, 't1', 'i1', false);
    expect((await http().patch('/v1/trips/t1/shopping/i1').send({})).status).toBe(400);
    expect((await http().post('/v1/trips/t1/shopping').send({ name: 'Adaptador', estimatedPrice: 12.9 })).status).toBe(201);
    expect(compras.criar).toHaveBeenCalledWith(CONTA_DE_TESTE, 't1', expect.objectContaining({ name: 'Adaptador', estimatedPrice: 12.9 }));
  });

  it('edita e remove um item', async () => {
    compras.editar.mockResolvedValue({ items: [] });
    compras.remover.mockResolvedValue({ items: [] });
    expect((await http().patch('/v1/trips/t1/shopping/i1').send({ name: 'Novo' })).status).toBe(200);
    expect(compras.editar).toHaveBeenCalledWith(CONTA_DE_TESTE, 't1', 'i1', expect.objectContaining({ name: 'Novo' }));
    expect((await http().delete('/v1/trips/t1/shopping/i1')).status).toBe(200);
    expect(compras.remover).toHaveBeenCalledWith(CONTA_DE_TESTE, 't1', 'i1');
  });

  it('abre o gasto do item com 201 e valida o corpo do gasto', async () => {
    compras.abrirGasto.mockResolvedValue({ items: [] });
    const res = await http().post('/v1/trips/t1/shopping/i1/expense').send(gastoValido);
    expect(res.status).toBe(201);
    expect(compras.abrirGasto).toHaveBeenCalledWith(CONTA_DE_TESTE, 't1', 'i1', expect.objectContaining({ amount: 50, currency: 'BRL' }));
    expect((await http().post('/v1/trips/t1/shopping/i1/expense').send({ ...gastoValido, splits: [] })).status).toBe(400);
  });

  it.each([
    ['ausente', 404, 'Viagem não encontrada.'],
    ['proibido', 403, 'Você não vê as compras desta viagem.'],
    ['ligado', 409, 'Este item já abriu um gasto.'],
    ['sumido', 404, 'Item não encontrado.'],
    ['divisao', 400, 'A divisão não fecha o valor.'],
    ['moeda', 400, 'Escolha uma moeda ativa.'],
    ['categoria', 400, 'Escolha uma categoria.'],
    ['pessoa', 400, 'Escolha alguém desta viagem.'],
    ['data', 400, 'Escolha um dia da viagem.'],
    ['cambio', 502, 'Não foi possível obter a taxa do dia.'],
    ['semGasto', 403, 'Você não vê as compras desta viagem.'],
    ['recibo', 400, 'Não foi possível abrir o gasto.'],
  ])('falha "%s" vira HTTP %i com mensagem própria', async (falha, status, mensagem) => {
    compras.abrirGasto.mockResolvedValue(falha);
    const res = await http().post('/v1/trips/t1/shopping/i1/expense').send(gastoValido);
    expect(res.status).toBe(status);
    expect(res.body.message).toBe(mensagem);
  });
});
