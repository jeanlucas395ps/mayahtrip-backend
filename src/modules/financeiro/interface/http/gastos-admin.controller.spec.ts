import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { montarApp } from '../../../../testing/app-http';
import { AdminGuard } from '../../../admin/interface/http/guards/admin.guard';
import { GastosUseCase } from '../../application/gastos.use-case';
import { GastosAdminController } from './gastos-admin.controller';

describe('GastosAdminController (HTTP)', () => {
  const gastos = { painelComoAdmin: vi.fn() };
  let app: INestApplication;

  beforeEach(async () => {
    gastos.painelComoAdmin.mockReset();
    app = await montarApp({ controllers: [GastosAdminController], providers: [{ provide: GastosUseCase, useValue: gastos }], guards: [AdminGuard] });
  });
  afterEach(() => app.close());

  it('devolve o painel da viagem', async () => {
    gastos.painelComoAdmin.mockResolvedValue({ expenses: [] });
    const res = await request(app.getHttpServer()).get('/v1/admin/trips/t1/expenses');
    expect(res.body).toEqual({ expenses: [] });
    expect(gastos.painelComoAdmin).toHaveBeenCalledWith('t1');
  });

  it.each([
    ['ausente', 404, 'Viagem não encontrada.'],
    ['semGasto', 400, 'Não foi possível carregar os gastos.'],
  ])('falha "%s" vira HTTP %i', async (falha, status, mensagem) => {
    gastos.painelComoAdmin.mockResolvedValue(falha);
    const res = await request(app.getHttpServer()).get('/v1/admin/trips/t1/expenses');
    expect(res.status).toBe(status);
    expect(res.body.message).toBe(mensagem);
  });
});
