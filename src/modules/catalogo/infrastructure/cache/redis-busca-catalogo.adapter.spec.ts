import { beforeEach, describe, expect, it, vi } from 'vitest';

const redis = vi.hoisted(() => ({
  dados: new Map<string, string>(),
  get: vi.fn(),
  set: vi.fn(),
  del: vi.fn(),
  disconnect: vi.fn(),
  opcoes: undefined as unknown,
  aoErrar: undefined as undefined | (() => void),
}));

vi.mock('ioredis', () => ({
  default: class Redis {
    constructor(_url: string, opcoes: unknown) {
      redis.opcoes = opcoes;
    }
    on(evento: string, ouvinte: () => void) {
      if (evento === 'error') redis.aoErrar = ouvinte;
    }
    get = redis.get;
    set = redis.set;
    del = redis.del;
    disconnect = redis.disconnect;
  },
}));

import { TTL_BUSCA_SEGUNDOS } from '../../domain/ports/cache-busca.port';
import { RedisBuscaCatalogo } from './redis-busca-catalogo.adapter';

const pagina = { items: [{ id: 'a' }], total: 1, page: 1, pageSize: 50 } as never;

describe('RedisBuscaCatalogo', () => {
  let cache: RedisBuscaCatalogo;

  beforeEach(() => {
    redis.dados.clear();
    redis.get.mockReset().mockImplementation(async (k: string) => redis.dados.get(k) ?? null);
    redis.set.mockReset().mockImplementation(async (k: string, v: string) => (redis.dados.set(k, v), 'OK'));
    redis.del.mockReset().mockImplementation(async (k: string) => (redis.dados.delete(k) ? 1 : 0));
    redis.disconnect.mockReset();
    cache = new RedisBuscaCatalogo({ url: 'redis://x' } as never);
  });

  it('erros de conexão do cliente são engolidos (o app sobe sem Redis)', () => {
    expect(redis.aoErrar).toBeTypeOf('function');
    expect(() => redis.aoErrar?.()).not.toThrow();
    expect(cache).toBeDefined();
  });

  it('não enfileira comandos offline e limita as tentativas (falha rápido sem Redis)', () => {
    expect(redis.opcoes).toEqual({ maxRetriesPerRequest: 1, enableOfflineQueue: false });
  });

  describe('busca', () => {
    it('grava com prefixo versionado e TTL padrão de 24 h, e lê de volta', async () => {
      await cache.gravar('k1', pagina);
      expect(redis.set).toHaveBeenCalledWith('catalog:search:v1:k1', JSON.stringify(pagina), 'EX', TTL_BUSCA_SEGUNDOS);
      expect(TTL_BUSCA_SEGUNDOS).toBe(86_400);
      expect(await cache.ler('k1')).toEqual(pagina);
      await cache.gravar('k2', pagina, 30);
      expect(redis.set).toHaveBeenLastCalledWith('catalog:search:v1:k2', expect.any(String), 'EX', 30);
    });

    it('chave inexistente → nulo; Redis ou JSON quebrado → nulo, sem lançar', async () => {
      expect(await cache.ler('nada')).toBeNull();
      redis.dados.set('catalog:search:v1:ruim', '{json');
      expect(await cache.ler('ruim')).toBeNull();
      redis.get.mockRejectedValueOnce(new Error('fora'));
      expect(await cache.ler('k')).toBeNull();
      redis.get.mockRejectedValueOnce('texto');
      expect(await cache.ler('k')).toBeNull();
    });

    it('falha ao gravar não lança (Error ou valor qualquer)', async () => {
      redis.set.mockRejectedValueOnce(new Error('fora'));
      await expect(cache.gravar('k', pagina)).resolves.toBeUndefined();
      redis.set.mockRejectedValueOnce('texto');
      await expect(cache.gravar('k', pagina)).resolves.toBeUndefined();
    });
  });

  describe('lugares pendentes', () => {
    it('grava, lê e apaga com o prefixo próprio, sem misturar com a busca', async () => {
      await cache.gravarPendente('p1', { name: 'Bar' });
      expect(redis.set).toHaveBeenCalledWith('catalog:osm:pending:p1', '{"name":"Bar"}', 'EX', TTL_BUSCA_SEGUNDOS);
      expect(await cache.lerPendente('p1')).toEqual({ name: 'Bar' });
      expect(await cache.ler('p1')).toBeNull();
      await cache.apagarPendente('p1');
      expect(redis.del).toHaveBeenCalledWith('catalog:osm:pending:p1');
      expect(await cache.lerPendente('p1')).toBeNull();
    });

    it('TTL customizado; falhas do Redis são engolidas', async () => {
      await cache.gravarPendente('p2', {}, 10);
      expect(redis.set).toHaveBeenLastCalledWith('catalog:osm:pending:p2', '{}', 'EX', 10);
      redis.get.mockRejectedValueOnce(new Error('x'));
      expect(await cache.lerPendente('p2')).toBeNull();
      redis.set.mockRejectedValueOnce(new Error('x'));
      await expect(cache.gravarPendente('p3', {})).resolves.toBeUndefined();
      redis.set.mockRejectedValueOnce('texto');
      await expect(cache.gravarPendente('p3', {})).resolves.toBeUndefined();
      redis.del.mockRejectedValueOnce(new Error('x'));
      await expect(cache.apagarPendente('p3')).resolves.toBeUndefined();
    });
  });

  it('ao encerrar o módulo desconecta do Redis', async () => {
    await cache.onModuleDestroy();
    expect(redis.disconnect).toHaveBeenCalledOnce();
  });
});
