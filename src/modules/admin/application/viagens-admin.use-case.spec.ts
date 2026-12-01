import { describe, expect, it, vi } from 'vitest';
import { ViagensAdminUseCase } from './viagens-admin.use-case';

describe('ViagensAdminUseCase', () => {
  it('repassa cada operação ao repositório e devolve o que ele responde', async () => {
    const repo = { listar: vi.fn().mockResolvedValue([]), ficha: vi.fn().mockResolvedValue({ id: 'v1' }), ativar: vi.fn().mockResolvedValue('ok'), visibilidade: vi.fn().mockResolvedValue('ok'), excluir: vi.fn().mockResolvedValue('ausente') };
    const uc = new ViagensAdminUseCase(repo as never);
    expect(await uc.listar({ q: 'x' } as never)).toEqual([]);
    expect(await uc.ficha('v1')).toEqual({ id: 'v1' });
    expect(await uc.ativar('v1', false)).toBe('ok');
    expect(await uc.visibilidade('v1', 'public')).toBe('ok');
    expect(await uc.excluir('v1')).toBe('ausente');
    expect(repo.listar).toHaveBeenCalledWith({ q: 'x' });
    expect(repo.ativar).toHaveBeenCalledWith('v1', false);
    expect(repo.visibilidade).toHaveBeenCalledWith('v1', 'public');
    expect(repo.excluir).toHaveBeenCalledWith('v1');
  });
});
