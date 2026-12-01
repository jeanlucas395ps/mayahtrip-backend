import { describe, expect, it, vi } from 'vitest';
import { MalaAdminUseCase } from './mala-admin.use-case';

describe('MalaAdminUseCase', () => {
  const repo = { listar: vi.fn().mockResolvedValue([]), editarCategoria: vi.fn().mockResolvedValue([]), editarItem: vi.fn().mockResolvedValue([]) };
  const uc = new MalaAdminUseCase(repo as never);

  it('lista direto do repositório', async () => {
    expect(await uc.listar()).toEqual([]);
  });

  it('apara o nome da categoria', async () => {
    await uc.editarCategoria('c1', { name: '  Roupas ', sortOrder: 1, isActive: true });
    expect(repo.editarCategoria).toHaveBeenCalledWith('c1', { name: 'Roupas', sortOrder: 1, isActive: true });
  });

  it('apara nome e descrição do item; descrição em branco ou ausente vira null', async () => {
    await uc.editarItem('i1', { name: ' Meia ', description: ' lã ', sortOrder: 0, isDefault: true, categoryId: 'c' });
    expect(repo.editarItem).toHaveBeenLastCalledWith('i1', expect.objectContaining({ name: 'Meia', description: 'lã' }));
    await uc.editarItem('i1', { name: 'Meia', description: '  ', sortOrder: 0, isDefault: true, categoryId: 'c' });
    expect(repo.editarItem).toHaveBeenLastCalledWith('i1', expect.objectContaining({ description: null }));
    await uc.editarItem('i1', { name: 'Meia', description: null, sortOrder: 0, isDefault: true, categoryId: 'c' });
    expect(repo.editarItem).toHaveBeenLastCalledWith('i1', expect.objectContaining({ description: null }));
  });
});
