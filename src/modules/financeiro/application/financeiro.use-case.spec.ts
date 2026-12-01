import { beforeEach, describe, expect, it, vi } from 'vitest';
import { FinanceiroUseCase } from './financeiro.use-case';

describe('FinanceiroUseCase', () => {
  const repo = { moedas: vi.fn(), categorias: vi.fn(), taxa: vi.fn() };
  let uc: FinanceiroUseCase;

  beforeEach(() => {
    for (const mock of Object.values(repo)) mock.mockReset().mockResolvedValue([]);
    uc = new FinanceiroUseCase(repo as never);
  });

  describe('moedas', () => {
    it.each([
      [undefined, true],
      ['exibicao', true],
      ['gasto', false],
    ])('uso %s consulta com somenteExibicao=%s', async (uso, flag) => {
      await uc.moedas(uso);
      expect(repo.moedas).toHaveBeenCalledWith(flag);
    });

    it('uso desconhecido é "filtro" e nem consulta o banco', async () => {
      expect(await uc.moedas('outro')).toBe('filtro');
      expect(repo.moedas).not.toHaveBeenCalled();
    });
  });

  it('categorias vão direto ao repositório', async () => {
    await uc.categorias();
    expect(repo.categorias).toHaveBeenCalled();
  });

  describe('taxa', () => {
    it('normaliza as moedas para maiúsculas', async () => {
      repo.taxa.mockResolvedValue({ rate: 5 });
      expect(await uc.taxa('usd', 'brl', '2026-01-01')).toEqual({ rate: 5 });
      expect(repo.taxa).toHaveBeenCalledWith('USD', 'BRL', '2026-01-01');
    });

    it.each([
      ['sem base', undefined, 'BRL', '2026-01-01'],
      ['sem alvo', 'USD', undefined, '2026-01-01'],
      ['sem data', 'USD', 'BRL', undefined],
      ['data mal formada', 'USD', 'BRL', '01/01/2026'],
      ['base com 4 letras', 'USDX', 'BRL', '2026-01-01'],
      ['alvo com número', 'USD', 'B1L', '2026-01-01'],
    ])('%s é "filtro"', async (_nome, base, alvo, data) => {
      expect(await uc.taxa(base, alvo, data)).toBe('filtro');
      expect(repo.taxa).not.toHaveBeenCalled();
    });
  });
});
