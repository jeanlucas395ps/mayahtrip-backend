import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ADMIN_DE_TESTE, montarApp } from '../../../../../testing/app-http';
import { SessaoAdminUseCase } from '../../../application/sessao-admin.use-case';
import { ViagensAdminUseCase } from '../../../application/viagens-admin.use-case';
import { AdminGuard } from '../guards/admin.guard';
import { ViagensAdminController } from './viagens-admin.controller';

describe('ViagensAdminController (HTTP)', () => {
  const viagens = { listar: vi.fn(), ficha: vi.fn(), ativar: vi.fn(), visibilidade: vi.fn(), excluir: vi.fn() };
  const sessoes = { auditar: vi.fn() };
  let app: INestApplication;
  const http = () => request(app.getHttpServer());

  beforeEach(async () => {
    for (const mock of [...Object.values(viagens), sessoes.auditar]) mock.mockReset();
    viagens.ficha.mockResolvedValue({ id: 'v1' });
    for (const nome of ['ativar', 'visibilidade', 'excluir'] as const) viagens[nome].mockResolvedValue('ok');
    sessoes.auditar.mockResolvedValue(undefined);
    app = await montarApp({ controllers: [ViagensAdminController], providers: [{ provide: ViagensAdminUseCase, useValue: viagens }, { provide: SessaoAdminUseCase, useValue: sessoes }], guards: [AdminGuard] });
  });
  afterEach(() => app.close());

  it('lista e responde 400 quando o filtro é recusado', async () => {
    viagens.listar.mockResolvedValueOnce([{ id: 'v1' }]);
    expect((await http().get('/v1/admin/trips?status=ativa')).body).toEqual([{ id: 'v1' }]);
    viagens.listar.mockResolvedValueOnce('filtro');
    const res = await http().get('/v1/admin/trips?x=1');
    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Filtro inválido.');
  });

  it('ficha: devolve a viagem ou 404', async () => {
    expect((await http().get('/v1/admin/trips/v1')).body).toEqual({ id: 'v1' });
    viagens.ficha.mockResolvedValue(null);
    expect((await http().get('/v1/admin/trips/v1')).status).toBe(404);
  });

  it('ativa e desativa auditando cada ação', async () => {
    expect((await http().post('/v1/admin/trips/v1/activate')).body).toEqual({ mensagem: 'Viagem ativada.' });
    expect(viagens.ativar).toHaveBeenLastCalledWith('v1', true);
    expect((await http().post('/v1/admin/trips/v1/deactivate')).body).toEqual({ mensagem: 'Viagem desativada.' });
    expect(viagens.ativar).toHaveBeenLastCalledWith('v1', false);
    expect(sessoes.auditar).toHaveBeenLastCalledWith(expect.objectContaining({ adminId: ADMIN_DE_TESTE, action: 'trip.deactivate', entityType: 'trip', entityId: 'v1', newValues: { isActive: false } }));
  });

  it('altera a visibilidade e devolve a ficha; valor inválido é 400', async () => {
    const res = await http().patch('/v1/admin/trips/v1/visibility').send({ visibility: 'public' });
    expect(res.body).toEqual({ id: 'v1' });
    expect(viagens.visibilidade).toHaveBeenCalledWith('v1', 'public');
    expect((await http().patch('/v1/admin/trips/v1/visibility').send({ visibility: 'x' })).status).toBe(400);
  });

  it('exclui auditando', async () => {
    expect((await http().delete('/v1/admin/trips/v1')).body).toEqual({ mensagem: 'Viagem excluída.' });
    expect(sessoes.auditar).toHaveBeenCalledWith(expect.objectContaining({ action: 'trip.delete', newValues: { deleted: true } }));
  });

  it.each([['post', '/v1/admin/trips/v1/activate'], ['delete', '/v1/admin/trips/v1']] as const)('viagem ausente em %s %s é 404 e não audita', async (metodo, rota) => {
    for (const nome of ['ativar', 'excluir'] as const) viagens[nome].mockResolvedValue('ausente');
    expect((await http()[metodo](rota)).status).toBe(404);
    expect(sessoes.auditar).not.toHaveBeenCalled();
  });
});
