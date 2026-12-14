import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CatalogoUseCase, NaoAutenticadoError } from './catalogo.use-case';

const A = '11111111-1111-4111-8111-111111111111';
const B = '22222222-2222-4222-8222-222222222222';

describe('CatalogoUseCase.lugaresSalvos — KAN-358', () => {
  const catalogo = { idsSalvos: vi.fn() };
  let uc: CatalogoUseCase;

  beforeEach(() => {
    catalogo.idsSalvos.mockReset();
    uc = new CatalogoUseCase(catalogo as never, {} as never, {} as never, {} as never, {} as never, {} as never, {} as never);
  });

  it('sem conta recusa', async () => {
    await expect(uc.lugaresSalvos(null, 'pt-BR', 1, 20)).rejects.toBeInstanceOf(NaoAutenticadoError);
  });

  it('devolve as fichas na ordem salva, marca isSaved e ignora lugares que falharem', async () => {
    catalogo.idsSalvos.mockResolvedValue({ ids: [A, B], total: 2 });
    const lugar = vi.spyOn(uc, 'lugar').mockImplementation(async (id: string) => {
      if (id === B) throw new Error('sumiu');
      return { id, name: 'Torre' } as never;
    });
    const r = await uc.lugaresSalvos('u1', 'en', '1', '500');
    expect(catalogo.idsSalvos).toHaveBeenCalledWith('u1', 1, 50);
    expect(lugar).toHaveBeenCalledWith(A, 'en', { refresh: false, userId: 'u1' });
    expect(r).toEqual({ items: [{ id: A, name: 'Torre', isSaved: true }], total: 2, page: 1, pageSize: 50 });
  });
});
