import { beforeEach, describe, expect, it, vi } from 'vitest';

const redis = vi.hoisted(() => ({
  set: vi.fn(),
  get: vi.fn(),
  sadd: vi.fn(),
  expire: vi.fn(),
  smembers: vi.fn(),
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
    set = redis.set;
    get = redis.get;
    sadd = redis.sadd;
    expire = redis.expire;
    smembers = redis.smembers;
    disconnect = redis.disconnect;
  },
}));

import { RedisListaDeRevogacao } from './redis-lista-de-revogacao.adapter';

describe('RedisListaDeRevogacao', () => {
  let lista: RedisListaDeRevogacao;

  beforeEach(() => {
    for (const fn of [redis.set, redis.get, redis.sadd, redis.expire, redis.smembers, redis.disconnect]) fn.mockReset();
    lista = new RedisListaDeRevogacao({ url: 'redis://x' } as never);
  });

  it('erros de conexão do cliente são engolidos (o app sobe sem Redis)', () => {
    expect(redis.aoErrar).toBeTypeOf('function');
    expect(() => redis.aoErrar?.()).not.toThrow();
    expect(lista).toBeDefined();
  });

  it('configura cliente para falhar rápido', () => {
    expect(redis.opcoes).toEqual({ maxRetriesPerRequest: 1, enableOfflineQueue: false });
  });

  it('revoga jti com TTL positivo e ignora TTL ≤ 0', async () => {
    await lista.revogar('j1', 60);
    expect(redis.set).toHaveBeenCalledWith('jti:revogado:j1', '1', 'EX', 60);
    redis.set.mockClear();
    await lista.revogar('j2', 0);
    await lista.revogar('j3', -1);
    expect(redis.set).not.toHaveBeenCalled();
  });

  it('estaRevogado reflete presença da chave', async () => {
    redis.get.mockResolvedValueOnce('1');
    expect(await lista.estaRevogado('j1')).toBe(true);
    redis.get.mockResolvedValueOnce(null);
    expect(await lista.estaRevogado('j1')).toBe(false);
  });

  it('lembra jtis da família com TTL e lista smembers; TTL ≤ 0 não grava', async () => {
    await lista.lembrarJti('fam', 'j1', 30);
    expect(redis.sadd).toHaveBeenCalledWith('familia:jti:fam', 'j1');
    expect(redis.expire).toHaveBeenCalledWith('familia:jti:fam', 30);
    redis.sadd.mockClear();
    await lista.lembrarJti('fam', 'j2', 0);
    expect(redis.sadd).not.toHaveBeenCalled();
    redis.smembers.mockResolvedValueOnce(['j1']);
    expect(await lista.jtisDaFamilia('fam')).toEqual(['j1']);
  });

  it('desconecta no destroy', async () => {
    await lista.onModuleDestroy();
    expect(redis.disconnect).toHaveBeenCalledOnce();
  });
});
