import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ADMIN_DE_TESTE, montarApp } from '../../../../../testing/app-http';
import { MalaAdminUseCase } from '../../../application/mala-admin.use-case';
import { SessaoAdminUseCase } from '../../../application/sessao-admin.use-case';
import { AdminGuard } from '../guards/admin.guard';
import { MalaAdminController } from './mala-admin.controller';

const U1 = '11111111-1111-4111-8111-111111111111';

describe('MalaAdminController (HTTP)', () => {
  const mala = { listar: vi.fn(), editarCategoria: vi.fn(), editarItem: vi.fn() };
  const sessoes = { auditar: vi.fn() };
  let app: INestApplication;
  const http = () => request(app.getHttpServer());

  beforeEach(async () => {
    for (const mock of [mala.listar, mala.editarCategoria, mala.editarItem, sessoes.auditar]) mock.mockReset().mockResolvedValue([]);
    app = await montarApp({ controllers: [MalaAdminController], providers: [{ provide: MalaAdminUseCase, useValue: mala }, { provide: SessaoAdminUseCase, useValue: sessoes }], guards: [AdminGuard] });
  });
  afterEach(() => app.close());

  it('lista o catálogo da mala', async () => {
    mala.listar.mockResolvedValue([{ id: 'c1' }]);
    expect((await http().get('/v1/admin/packing')).body).toEqual([{ id: 'c1' }]);
  });

  it('edita categoria, audita e devolve a lista', async () => {
    mala.editarCategoria.mockResolvedValue([{ id: 'c1' }]);
    const res = await http().patch('/v1/admin/packing/categories/c1').send({ name: 'Roupas', sortOrder: '2', isActive: true });
    expect(res.status).toBe(200);
    expect(mala.editarCategoria).toHaveBeenCalledWith('c1', { name: 'Roupas', sortOrder: 2, isActive: true });
    expect(sessoes.auditar).toHaveBeenCalledWith(expect.objectContaining({ adminId: ADMIN_DE_TESTE, action: 'packing.category.update', entityId: 'c1' }));
  });

  it('categoria inexistente é 404 e não audita; corpo inválido é 400', async () => {
    mala.editarCategoria.mockResolvedValue('ausente');
    expect((await http().patch('/v1/admin/packing/categories/c1').send({ name: 'R', sortOrder: 1, isActive: true })).status).toBe(404);
    expect(sessoes.auditar).not.toHaveBeenCalled();
    expect((await http().patch('/v1/admin/packing/categories/c1').send({ name: '' })).status).toBe(400);
  });

  it('edita item (descrição ausente vira null) e audita', async () => {
    const res = await http().patch('/v1/admin/packing/items/i1').send({ name: 'Meia', sortOrder: 0, isDefault: true, categoryId: U1 });
    expect(res.status).toBe(200);
    expect(mala.editarItem).toHaveBeenCalledWith('i1', expect.objectContaining({ name: 'Meia', description: null, categoryId: U1 }));
    expect(sessoes.auditar).toHaveBeenCalledWith(expect.objectContaining({ action: 'packing.item.update', entityId: 'i1' }));
    await http().patch('/v1/admin/packing/items/i1').send({ name: 'Meia', description: 'lã', sortOrder: 0, isDefault: false, categoryId: U1 }).expect(200);
    expect(mala.editarItem).toHaveBeenLastCalledWith('i1', expect.objectContaining({ description: 'lã' }));
  });

  it.each([
    ['ausente', 'Item não encontrado.'],
    ['categoria', 'Categoria não encontrada.'],
  ])('item com falha "%s" é 404', async (falha, mensagem) => {
    mala.editarItem.mockResolvedValue(falha);
    const res = await http().patch('/v1/admin/packing/items/i1').send({ name: 'Meia', sortOrder: 0, isDefault: true, categoryId: U1 });
    expect(res.status).toBe(404);
    expect(res.body.message).toBe(mensagem);
    expect(sessoes.auditar).not.toHaveBeenCalled();
  });
});
