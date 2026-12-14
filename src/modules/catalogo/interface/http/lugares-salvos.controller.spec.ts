import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CONTA_DE_TESTE, montarApp } from '../../../../testing/app-http';
import { AccessTokenOpcionalGuard } from '../../../identidade/interface/http/guards/access-token.guard';
import { CatalogoUseCase, LugarAusenteError, NaoAutenticadoError } from '../../application/catalogo.use-case';
import { LugaresSalvosController } from './lugares-salvos.controller';

const L = '11111111-1111-4111-8111-111111111111';

describe('LugaresSalvosController (KAN-358, /v1/me/saved-places)', () => {
  const catalogo = { lugaresSalvos: vi.fn(), salvarLugar: vi.fn() };
  let app: INestApplication;
  const http = () => request(app.getHttpServer());

  beforeEach(async () => {
    for (const mock of Object.values(catalogo)) mock.mockReset();
    app = await montarApp({
      controllers: [LugaresSalvosController],
      providers: [{ provide: CatalogoUseCase, useValue: catalogo }],
      guards: [AccessTokenOpcionalGuard],
    });
  });
  afterEach(() => app.close());

  it('GET lista os salvos da conta com idioma e paginação', async () => {
    catalogo.lugaresSalvos.mockResolvedValue({ items: [{ id: L, name: 'Torre', isSaved: true }], total: 1, page: 2, pageSize: 5 });
    const res = await http().get('/v1/me/saved-places?idioma=en&page=2&pageSize=5');
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ total: 1, items: [{ id: L, isSaved: true }] });
    expect(catalogo.lugaresSalvos).toHaveBeenCalledWith(CONTA_DE_TESTE, 'en', '2', '5');
  });

  it('POST salva e DELETE remove (204)', async () => {
    catalogo.salvarLugar.mockResolvedValue(undefined);
    expect((await http().post('/v1/me/saved-places/' + L)).status).toBe(204);
    expect(catalogo.salvarLugar).toHaveBeenCalledWith(CONTA_DE_TESTE, L, true);
    expect((await http().delete('/v1/me/saved-places/' + L)).status).toBe(204);
    expect(catalogo.salvarLugar).toHaveBeenLastCalledWith(CONTA_DE_TESTE, L, false);
  });

  it('sem conta → 401; id inválido → 404', async () => {
    catalogo.lugaresSalvos.mockRejectedValue(new NaoAutenticadoError());
    const anon = await http().get('/v1/me/saved-places');
    expect([anon.status, anon.body.message]).toEqual([401, 'Faça login para salvar lugares.']);
    catalogo.salvarLugar.mockRejectedValue(new LugarAusenteError());
    expect((await http().post('/v1/me/saved-places/xpto')).status).toBe(404);
  });
});
