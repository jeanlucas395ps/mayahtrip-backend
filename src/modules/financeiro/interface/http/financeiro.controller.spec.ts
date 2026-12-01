import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { montarApp } from '../../../../testing/app-http';
import { AccessTokenGuard } from '../../../identidade/interface/http/guards/access-token.guard';
import { FinanceiroUseCase } from '../../application/financeiro.use-case';
import { FinanceiroController } from './financeiro.controller';

describe('FinanceiroController (HTTP)', () => {
  const financeiro = { moedas: vi.fn(), taxa: vi.fn(), categorias: vi.fn() };
  let app: INestApplication;
  const http = () => request(app.getHttpServer());

  beforeEach(async () => {
    for (const mock of Object.values(financeiro)) mock.mockReset();
    app = await montarApp({ controllers: [FinanceiroController], providers: [{ provide: FinanceiroUseCase, useValue: financeiro }], guards: [AccessTokenGuard] });
  });
  afterEach(() => app.close());

  it('lista moedas e responde 400 quando o filtro é inválido', async () => {
    financeiro.moedas.mockResolvedValueOnce([{ code: 'BRL' }]);
    expect((await http().get('/v1/finance/currencies?uso=gasto')).body).toEqual([{ code: 'BRL' }]);
    expect(financeiro.moedas).toHaveBeenCalledWith('gasto');
    financeiro.moedas.mockResolvedValueOnce('filtro');
    const res = await http().get('/v1/finance/currencies?uso=x');
    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Filtro inválido.');
  });

  it('devolve a taxa de câmbio', async () => {
    financeiro.taxa.mockResolvedValue({ rate: 5.1 });
    expect((await http().get('/v1/finance/exchange-rates?base=USD&target=BRL&date=2026-01-01')).body).toEqual({ rate: 5.1 });
    expect(financeiro.taxa).toHaveBeenCalledWith('USD', 'BRL', '2026-01-01');
  });

  it.each([
    ['filtro', 400, 'Informe a moeda de origem, a de destino e a data.'],
    ['moeda', 400, 'Escolha uma moeda ativa.'],
    ['cambio', 502, 'Não foi possível obter a taxa do dia.'],
    ['ausente', 502, 'Não foi possível obter a taxa do dia.'],
  ])('taxa com resultado "%s" vira HTTP %i', async (resultado, status, mensagem) => {
    financeiro.taxa.mockResolvedValue(resultado);
    const res = await http().get('/v1/finance/exchange-rates');
    expect(res.status).toBe(status);
    expect(res.body.message).toBe(mensagem);
  });

  it('lista as categorias de gasto', async () => {
    financeiro.categorias.mockResolvedValue([{ id: 'c1' }]);
    expect((await http().get('/v1/finance/expense-categories')).body).toEqual([{ id: 'c1' }]);
  });
});
