import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { INestApplication } from '@nestjs/common';
import { CONTA_DE_TESTE, montarApp } from '../../../../testing/app-http';
import { AccessTokenGuard } from '../../../identidade/interface/http/guards/access-token.guard';
import { NotificacaoUseCase } from '../../application/notificacao.use-case';
import { NotificacaoController } from './notificacao.controller';

describe('NotificacaoController', () => {
  const avisos = {
    listar: vi.fn(),
    marcarLidas: vi.fn(),
    marcarLida: vi.fn(),
    apagar: vi.fn(),
    apagarTodas: vi.fn(),
    registrarToken: vi.fn(),
  };
  let app: INestApplication;

  beforeEach(async () => {
    for (const mock of Object.values(avisos)) mock.mockReset();
    app = await montarApp({ controllers: [NotificacaoController], providers: [{ provide: NotificacaoUseCase, useValue: avisos }], guards: [AccessTokenGuard] });
  });
  afterEach(() => app.close());

  it('GET /notifications lista avisos com unreadCount', async () => {
    const lista = { items: [{ id: 'a', read: false }], unreadCount: 1 };
    avisos.listar.mockResolvedValue(lista);
    const r = await request(app.getHttpServer()).get('/v1/notifications').expect(200);
    expect(r.body).toEqual(lista);
    expect(avisos.listar).toHaveBeenCalledWith(CONTA_DE_TESTE);
  });

  it('POST /notifications/read marca todas como lidas → 204', async () => {
    avisos.marcarLidas.mockResolvedValue(undefined);
    await request(app.getHttpServer()).post('/v1/notifications/read').expect(204);
    expect(avisos.marcarLidas).toHaveBeenCalledWith(CONTA_DE_TESTE);
  });

  it('POST /notifications/:id/read marca uma notificação como lida → 204', async () => {
    avisos.marcarLida.mockResolvedValue('ok');
    await request(app.getHttpServer()).post('/v1/notifications/abc/read').expect(204);
    expect(avisos.marcarLida).toHaveBeenCalledWith(CONTA_DE_TESTE, 'abc');
  });

  it('POST /notifications/:id/read → 404 quando ausente', async () => {
    avisos.marcarLida.mockResolvedValue('ausente');
    await request(app.getHttpServer()).post('/v1/notifications/x/read').expect(404);
  });

  it('DELETE /notifications/:id apaga notificação → 204', async () => {
    avisos.apagar.mockResolvedValue('ok');
    await request(app.getHttpServer()).delete('/v1/notifications/abc').expect(204);
    expect(avisos.apagar).toHaveBeenCalledWith(CONTA_DE_TESTE, 'abc');
  });

  it('DELETE /notifications/:id → 404 quando ausente', async () => {
    avisos.apagar.mockResolvedValue('ausente');
    await request(app.getHttpServer()).delete('/v1/notifications/x').expect(404);
  });

  it('DELETE /notifications apaga todas → 204', async () => {
    avisos.apagarTodas.mockResolvedValue(undefined);
    await request(app.getHttpServer()).delete('/v1/notifications').expect(204);
    expect(avisos.apagarTodas).toHaveBeenCalledWith(CONTA_DE_TESTE);
  });

  describe('POST /devices/push-token', () => {
    const valido = { platform: 'android', pushToken: 'token-valido-123' };

    it('registra e devolve o id; deviceId é opcional', async () => {
      avisos.registrarToken.mockResolvedValue({ id: 'd1' });
      const r = await request(app.getHttpServer()).post('/v1/devices/push-token').send(valido).expect(201);
      expect(r.body).toEqual({ id: 'd1' });
      expect(avisos.registrarToken).toHaveBeenCalledWith(CONTA_DE_TESTE, 'android', 'token-valido-123', null);
      await request(app.getHttpServer()).post('/v1/devices/push-token').send({ ...valido, deviceId: 'aparelho-1' }).expect(201);
      expect(avisos.registrarToken).toHaveBeenLastCalledWith(CONTA_DE_TESTE, 'android', 'token-valido-123', 'aparelho-1');
    });

    it.each([
      ['plataforma desconhecida', { ...valido, platform: 'windows' }],
      ['token curto demais', { ...valido, pushToken: 'curto' }],
      ['campo extra', { ...valido, extra: 1 }],
      ['token com espaço', { ...valido, pushToken: 'token com espaço' }],
      ['token que parece Authorization', { ...valido, pushToken: 'Bearer abcdefghijkl' }],
    ])('%s → 400 sem gravar', async (_nome, corpo) => {
      await request(app.getHttpServer()).post('/v1/devices/push-token').send(corpo).expect(400);
      expect(avisos.registrarToken).not.toHaveBeenCalled();
    });
  });
});
