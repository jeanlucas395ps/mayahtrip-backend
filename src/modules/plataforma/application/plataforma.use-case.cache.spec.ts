import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

/** Redis falso em memória: só o IO é falso, o escaneamento, o lote e as regras de prefixo são do caso de uso. */
const redis = vi.hoisted(() => ({
  chaves: new Map<string, number>(),
  conectar: vi.fn(),
  desconectar: vi.fn(),
  apagadas: [] as string[][],
  scans: 0,
}));

vi.mock('ioredis', () => ({
  default: class Redis {
    on() {}
    connect = redis.conectar;
    disconnect = redis.desconectar;
    /** Pagina de 3 em 3 chaves para exercitar o cursor. */
    async scan(cursor: string, _match: string, padrao: string) {
      redis.scans += 1;
      const prefixo = padrao.slice(0, -1);
      const todas = [...redis.chaves.keys()].filter((chave) => chave.startsWith(prefixo));
      const inicio = Number(cursor);
      const proximo = inicio + 3 >= todas.length ? '0' : String(inicio + 3);
      return [proximo, todas.slice(inicio, inicio + 3)] as [string, string[]];
    }
    async ttl(chave: string) {
      return redis.chaves.get(chave) ?? -2;
    }
    async del(...chaves: string[]) {
      redis.apagadas.push(chaves);
      return chaves.filter((chave) => redis.chaves.delete(chave)).length;
    }
  },
}));

import { PlataformaUseCase } from './plataforma.use-case';

describe('PlataformaUseCase — cache Redis', () => {
  const envOriginal = process.env.REDIS_URL;
  let uc: PlataformaUseCase;

  beforeEach(() => {
    redis.chaves.clear();
    redis.apagadas.length = 0;
    redis.scans = 0;
    redis.conectar.mockReset().mockResolvedValue(undefined);
    redis.desconectar.mockReset();
    process.env.REDIS_URL = 'redis://falso:6379';
    uc = new PlataformaUseCase({} as never, {} as never);
  });
  afterEach(() => {
    if (envOriginal === undefined) delete process.env.REDIS_URL;
    else process.env.REDIS_URL = envOriginal;
  });

  describe('sem REDIS_URL', () => {
    beforeEach(() => delete process.env.REDIS_URL);

    it('lista os grupos zerados, sem conectar', async () => {
      const { groups } = await uc.cachesRedis();
      expect(groups.map((g) => [g.id, g.keyCount, g.sample])).toEqual([['gplaces', 0, []], ['unsplash', 0, []], ['catalog', 0, []]]);
      expect(redis.conectar).not.toHaveBeenCalled();
    });

    it('limpar e apagar chave respondem "fora" (mas o prefixo é validado antes)', async () => {
      expect(await uc.limparCacheRedis('catalog')).toBe('fora');
      expect(await uc.limparCacheRedis('inexistente')).toBe('invalido');
      expect(await uc.apagarChaveCacheRedis('catalog:x')).toBe('fora');
    });
  });

  describe('cachesRedis', () => {
    it('conta as chaves de cada prefixo, amostra até 25 com o TTL (ou nulo sem expiração) e desconecta', async () => {
      for (let i = 0; i < 30; i++) redis.chaves.set(`gplaces:${i}`, i === 0 ? -1 : 100 + i);
      redis.chaves.set('catalog:a', 60);
      redis.chaves.set('jti:abc', 60); // sessão: nunca aparece
      const { groups } = await uc.cachesRedis();
      const gplaces = groups.find((g) => g.id === 'gplaces')!;
      expect(gplaces.keyCount).toBe(30);
      expect(gplaces.sample).toHaveLength(25);
      expect(gplaces.sample[0]).toEqual({ key: 'gplaces:0', ttlSeconds: null });
      expect(gplaces.sample[1]).toEqual({ key: 'gplaces:1', ttlSeconds: 101 });
      expect(groups.find((g) => g.id === 'catalog')).toMatchObject({ keyCount: 1, sample: [{ key: 'catalog:a', ttlSeconds: 60 }] });
      expect(groups.find((g) => g.id === 'unsplash')).toMatchObject({ keyCount: 0, sample: [] });
      expect(redis.desconectar).toHaveBeenCalledOnce();
    });

    it('limita a varredura a 200 chaves por grupo', async () => {
      for (let i = 0; i < 250; i++) redis.chaves.set(`unsplash:${i}`, 10);
      expect((await uc.cachesRedis()).groups.find((g) => g.id === 'unsplash')!.keyCount).toBe(200);
    });

    it('falha de conexão propaga e ainda assim desconecta', async () => {
      redis.conectar.mockRejectedValueOnce(new Error('recusou'));
      await expect(uc.cachesRedis()).rejects.toThrow('recusou');
      expect(redis.desconectar).toHaveBeenCalledOnce();
    });
  });

  describe('limparCacheRedis', () => {
    it('grupo desconhecido → inválido, sem tocar no Redis', async () => {
      expect(await uc.limparCacheRedis('jti:')).toBe('invalido');
      expect(redis.conectar).not.toHaveBeenCalled();
    });

    it('aceita o id ou o prefixo do grupo e só apaga chaves daquele prefixo, em lotes de 200', async () => {
      for (let i = 0; i < 450; i++) redis.chaves.set(`catalog:${i}`, 10);
      redis.chaves.set('gplaces:keep', 10);
      redis.chaves.set('jti:sessao', 10);
      expect(await uc.limparCacheRedis('catalog')).toEqual({ deleted: 450 });
      expect(redis.apagadas.map((lote) => lote.length)).toEqual([200, 200, 50]);
      expect([...redis.chaves.keys()].sort()).toEqual(['gplaces:keep', 'jti:sessao']);
      redis.chaves.set('catalog:novo', 10);
      expect(await uc.limparCacheRedis('catalog:')).toEqual({ deleted: 1 });
      expect(redis.desconectar).toHaveBeenCalledTimes(2);
    });

    it('grupo vazio → 0 apagadas sem chamar DEL', async () => {
      expect(await uc.limparCacheRedis('unsplash')).toEqual({ deleted: 0 });
      expect(redis.apagadas).toEqual([]);
    });

    it('para de varrer em 5000 chaves', async () => {
      for (let i = 0; i < 5100; i++) redis.chaves.set(`gplaces:${i}`, 10);
      expect(await uc.limparCacheRedis('gplaces')).toEqual({ deleted: 5000 });
    });
  });

  describe('apagarChaveCacheRedis', () => {
    it.each([['', 'vazia'], ['   ', 'só espaços'], ['jti:abc', 'sessão'], ['familia:x', 'família de refresh'], ['outro:chave', 'fora dos grupos'], ['xgplaces:1', 'prefixo no meio']])(
      'chave %j (%s) é recusada sem conectar',
      async (chave) => {
        expect(await uc.apagarChaveCacheRedis(chave)).toBe('invalido');
        expect(redis.conectar).not.toHaveBeenCalled();
      },
    );

    it('apaga só a chave pedida (aparada) de um grupo permitido', async () => {
      redis.chaves.set('unsplash:a', 1);
      redis.chaves.set('unsplash:b', 1);
      expect(await uc.apagarChaveCacheRedis('  unsplash:a ')).toEqual({ deleted: 1 });
      expect([...redis.chaves.keys()]).toEqual(['unsplash:b']);
      expect(redis.desconectar).toHaveBeenCalledOnce();
    });

    it('chave que não existe → 0', async () => {
      expect(await uc.apagarChaveCacheRedis('catalog:nada')).toEqual({ deleted: 0 });
    });
  });
});
