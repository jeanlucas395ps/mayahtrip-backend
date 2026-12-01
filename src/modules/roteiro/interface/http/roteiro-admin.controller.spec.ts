import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { montarApp } from '../../../../testing/app-http';
import { AdminGuard } from '../../../admin/interface/http/guards/admin.guard';
import { RoteiroUseCase } from '../../application/roteiro.use-case';
import { RoteiroAdminController } from './roteiro-admin.controller';

describe('RoteiroAdminController (HTTP)', () => {
  const roteiros = { lerComoAdmin: vi.fn() };
  let app: INestApplication;

  beforeEach(async () => {
    roteiros.lerComoAdmin.mockReset();
    app = await montarApp({ controllers: [RoteiroAdminController], providers: [{ provide: RoteiroUseCase, useValue: roteiros }], guards: [AdminGuard] });
  });
  afterEach(() => app.close());

  it('devolve o roteiro da viagem', async () => {
    roteiros.lerComoAdmin.mockResolvedValue({ days: [] });
    const res = await request(app.getHttpServer()).get('/v1/admin/trips/t1/itinerary');
    expect(res.body).toEqual({ days: [] });
    expect(roteiros.lerComoAdmin).toHaveBeenCalledWith('t1');
  });

  it('viagem inexistente é 404', async () => {
    roteiros.lerComoAdmin.mockResolvedValue('ausente');
    const res = await request(app.getHttpServer()).get('/v1/admin/trips/t1/itinerary');
    expect(res.status).toBe(404);
    expect(res.body.message).toBe('Viagem não encontrada.');
  });
});
