import { beforeEach, describe, expect, it, vi } from 'vitest';
import { impressaoDaMala, sugerirMala } from '../domain/sugerir-mala';
import { MalaUseCase } from './mala.use-case';

describe('MalaUseCase', () => {
  const repo = {
    listar: vi.fn(), listarComoAdmin: vi.fn(), adicionar: vi.fn(), adicionarLote: vi.fn(), editar: vi.fn(), marcar: vi.fn(),
    remover: vi.fn(), esvaziar: vi.fn(), definirVistantes: vi.fn(), contexto: vi.fn(), lerCacheSugestoes: vi.fn(), gravarCacheSugestoes: vi.fn(),
  };
  let uc: MalaUseCase;

  beforeEach(() => {
    for (const mock of Object.values(repo)) mock.mockReset().mockResolvedValue({ bags: [] });
    uc = new MalaUseCase(repo as never);
  });

  it('leituras, remoção, esvaziar e vistantes vão direto ao repositório', async () => {
    await uc.listar('u', 'v');
    await uc.listarComoAdmin('v');
    await uc.remover('u', 'v', 'i');
    await uc.esvaziar('u', 'v', 'p');
    await uc.definirVistantes('u', 'v', 'p', ['a', 'b']);
    expect(repo.listar).toHaveBeenCalledWith('u', 'v');
    expect(repo.listarComoAdmin).toHaveBeenCalledWith('v');
    expect(repo.remover).toHaveBeenCalledWith('u', 'v', 'i');
    expect(repo.esvaziar).toHaveBeenCalledWith('u', 'v', 'p');
    expect(repo.definirVistantes).toHaveBeenCalledWith('u', 'v', 'p', ['a', 'b']);
  });

  describe('adicionar', () => {
    it('apara o nome e as notas, e assume quantidade 1', async () => {
      await uc.adicionar('u', 'v', 'p', { name: '  Protetor solar ', notes: '  FPS 50 ' });
      expect(repo.adicionar).toHaveBeenCalledWith('u', 'v', 'p', { name: 'Protetor solar', quantity: 1, notes: 'FPS 50' });
    });

    it('notas em branco viram null e a quantidade enviada é mantida', async () => {
      await uc.adicionar('u', 'v', 'p', { name: 'Meia', quantity: 4, notes: '   ' });
      expect(repo.adicionar).toHaveBeenCalledWith('u', 'v', 'p', { name: 'Meia', quantity: 4, notes: null });
    });

    it('KAN-345: lote apara nomes, descarta item vazio e deduplica sem diferenciar caixa', async () => {
      await uc.adicionarLote('u', 'v', 'p', [
        { name: '  Guarda-chuva ' },
        { name: 'guarda-chuva' },
        { name: '   ' },
        { name: 'Garrafa', notes: '  ' },
      ]);
      expect(repo.adicionarLote).toHaveBeenCalledWith('u', 'v', 'p', [
        { name: 'Guarda-chuva', quantity: 1, notes: null },
        { name: 'Garrafa', quantity: 1, notes: null },
      ]);
    });

    it('nome em branco é "sumido" e não chega ao banco', async () => {
      expect(await uc.adicionar('u', 'v', 'p', { name: '   ' })).toBe('sumido');
      expect(repo.adicionar).not.toHaveBeenCalled();
    });
  });

  describe('sugerir', () => {
    const porto = { cidades: ['Porto'], mes: 1, dias: 3, paradas: ['Ribeira'] };

    it('KAN-346: devolve o cache quando a viagem não mudou', async () => {
      const items = sugerirMala(porto);
      repo.contexto.mockResolvedValue(porto);
      repo.lerCacheSugestoes.mockResolvedValue({ fingerprint: impressaoDaMala(porto), items });
      await expect(uc.sugerir('u', 'v')).resolves.toEqual({ items });
      expect(repo.gravarCacheSugestoes).not.toHaveBeenCalled();
    });

    it('KAN-345: regenera sugestões se o cache com mesma impressão estiver vazio', async () => {
      repo.contexto.mockResolvedValue(porto);
      repo.lerCacheSugestoes.mockResolvedValue({ fingerprint: impressaoDaMala(porto), items: [] });
      const resposta = await uc.sugerir('u', 'v');
      expect(resposta).toMatchObject({ items: expect.arrayContaining([expect.objectContaining({ name: 'Guarda-chuva compacto' })]) });
      expect(repo.gravarCacheSugestoes).toHaveBeenCalled();
    });

    it('regenera quando o destino muda a impressão', async () => {
      repo.contexto.mockResolvedValue(porto);
      repo.lerCacheSugestoes.mockResolvedValue({ fingerprint: 'outra', items: [] });
      const resposta = await uc.sugerir('u', 'v');
      expect(resposta).toMatchObject({ items: expect.arrayContaining([expect.objectContaining({ name: 'Guarda-chuva compacto' })]) });
      expect(JSON.stringify(resposta)).not.toMatch(/Fontana|março/i);
      expect(repo.gravarCacheSugestoes).toHaveBeenCalled();
    });
  });

  describe('marcar', () => {
    it('KAN-345: só grava se o item está na mala', async () => {
      await uc.marcar('u', 'v', 'i', true);
      expect(repo.marcar).toHaveBeenCalledWith('u', 'v', 'i', true);
    });
  });

  describe('editar', () => {
    it('grava item arrumado com o estado de "na mala"', async () => {
      await uc.editar('u', 'v', 'i', { name: ' Boné ', isPacked: true });
      expect(repo.editar).toHaveBeenCalledWith('u', 'v', 'i', { name: 'Boné', quantity: 1, notes: null, isPacked: true });
      await uc.editar('u', 'v', 'i', { name: 'Boné', quantity: 2, notes: ' azul ', isPacked: false });
      expect(repo.editar).toHaveBeenLastCalledWith('u', 'v', 'i', { name: 'Boné', quantity: 2, notes: 'azul', isPacked: false });
    });

    it.each([
      ['nome em branco', { name: ' ', isPacked: true }],
      ['sem o estado isPacked', { name: 'Boné' }],
    ])('%s é "sumido"', async (_nome, entrada) => {
      expect(await uc.editar('u', 'v', 'i', entrada)).toBe('sumido');
      expect(repo.editar).not.toHaveBeenCalled();
    });
  });
});
