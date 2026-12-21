import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ComprasUseCase } from './compras.use-case';

const item = (extra: Record<string, unknown> = {}) => ({ id: 'i1', name: 'Mochila', expenseId: null, ...extra });
const gasto = { amount: 10 } as never;
const compra = { name: 'x', quantity: 1, estimatedPrice: null, storeName: null, url: null, isPurchased: false };

describe('ComprasUseCase', () => {
  const repo = { listar: vi.fn(), listarComoAdmin: vi.fn(), criar: vi.fn(), editar: vi.fn(), marcar: vi.fn(), remover: vi.fn(), vincularGasto: vi.fn() };
  const gastos = { criar: vi.fn() };
  let uc: ComprasUseCase;

  beforeEach(() => {
    for (const mock of [...Object.values(repo), gastos.criar]) mock.mockReset();
    uc = new ComprasUseCase(repo as never, gastos as never);
  });

  it('leituras e escritas simples chegam ao repositório com quem pediu e a viagem', async () => {
    repo.listar.mockResolvedValue({ items: [] });
    repo.listarComoAdmin.mockResolvedValue('ausente');
    repo.criar.mockResolvedValue({ items: [item()] });
    repo.editar.mockResolvedValue('sumido');
    repo.remover.mockResolvedValue({ items: [] });
    expect(await uc.listar('u', 'v')).toEqual({ items: [] });
    expect(await uc.listarComoAdmin('v')).toBe('ausente');
    expect(await uc.criar('u', 'v', compra)).toEqual({ items: [item()] });
    expect(await uc.editar('u', 'v', 'i1', compra)).toBe('sumido');
    expect(await uc.remover('u', 'v', 'i1')).toEqual({ items: [] });
    expect(repo.editar).toHaveBeenCalledWith('u', 'v', 'i1', compra);
    expect(repo.remover).toHaveBeenCalledWith('u', 'v', 'i1');
    repo.marcar.mockResolvedValue({ items: [item({ isPurchased: true })] });
    expect(await uc.marcar('u', 'v', 'i1', true)).toEqual({ items: [item({ isPurchased: true })] });
    expect(repo.marcar).toHaveBeenCalledWith('u', 'v', 'i1', true);
  });

  describe('abrirGasto', () => {
    it('cria o gasto e liga ao item', async () => {
      repo.listar.mockResolvedValue({ items: [item({ id: 'outro' }), item()] });
      gastos.criar.mockResolvedValue({ expenses: [] });
      repo.vincularGasto.mockResolvedValue({ items: [item({ expenseId: 'e1' })] });
      expect(await uc.abrirGasto('u', 'v', 'i1', gasto)).toEqual({ items: [item({ expenseId: 'e1' })] });
      expect(gastos.criar).toHaveBeenCalledWith('u', 'v', gasto);
      expect(repo.vincularGasto).toHaveBeenCalledWith('u', 'v', 'i1');
    });

    it('repassa a falha de leitura sem criar gasto', async () => {
      repo.listar.mockResolvedValue('proibido');
      expect(await uc.abrirGasto('u', 'v', 'i1', gasto)).toBe('proibido');
      expect(gastos.criar).not.toHaveBeenCalled();
    });

    it('item inexistente é "sumido" e item que já tem gasto é "ligado" — nenhum gasto duplicado', async () => {
      repo.listar.mockResolvedValue({ items: [item({ id: 'outro' })] });
      expect(await uc.abrirGasto('u', 'v', 'i1', gasto)).toBe('sumido');
      repo.listar.mockResolvedValue({ items: [item({ expenseId: 'e1' })] });
      expect(await uc.abrirGasto('u', 'v', 'i1', gasto)).toBe('ligado');
      expect(gastos.criar).not.toHaveBeenCalled();
    });

    it('se o gasto é recusado, o item não é ligado', async () => {
      repo.listar.mockResolvedValue({ items: [item()] });
      gastos.criar.mockResolvedValue('moeda');
      expect(await uc.abrirGasto('u', 'v', 'i1', gasto)).toBe('moeda');
      expect(repo.vincularGasto).not.toHaveBeenCalled();
    });
  });
});
