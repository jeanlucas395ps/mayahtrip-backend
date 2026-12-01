import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const redis = vi.hoisted(() => ({
  get: vi.fn(),
  set: vi.fn(),
  disconnect: vi.fn(),
  on: vi.fn(),
}));

vi.mock('ioredis', () => ({
  default: class Redis {
    get = redis.get;
    set = redis.set;
    disconnect = redis.disconnect;
    on = redis.on;
  },
}));

import { UnsplashHttpCliente } from './unsplash.cliente';

const cfg = { accessKey: 'k', apiUrl: 'https://unsplash.test', cacheTtlSegundos: 100 };

function cliente(redisUrl = 'redis://x', sobrescrita: Partial<typeof cfg> = {}) {
  return new UnsplashHttpCliente({ ...cfg, ...sobrescrita } as never, { url: redisUrl } as never);
}

describe('UnsplashHttpCliente', () => {
  const fetchMock = vi.fn();
  beforeEach(() => {
    fetchMock.mockReset();
    redis.get.mockReset().mockResolvedValue(null);
    redis.set.mockReset().mockResolvedValue('OK');
    redis.disconnect.mockReset();
    vi.stubGlobal('fetch', fetchMock);
  });
  afterEach(() => vi.unstubAllGlobals());

  const busca = (results: unknown[], ok = true) =>
    fetchMock.mockResolvedValueOnce({ ok, status: ok ? 200 : 403, json: async () => ({ results }) });

  it('ignora termos curtos ou sem chave de acesso', async () => {
    expect(await cliente().urlExata(' a ')).toBeNull();
    expect(await cliente('redis://x', { accessKey: '' }).urlExata('Lisboa')).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('acha a foto cujo texto casa com o termo e grava no cache', async () => {
    busca([
      { description: 'outra coisa', urls: { regular: 'https://x/0' } },
      { alt_description: 'Vista de LISBOA', urls: { small: 'https://x/small' } },
    ]);
    const c = cliente();
    expect(await c.urlExata('Lisboa')).toBe('https://x/small');
    expect(redis.set).toHaveBeenCalledWith(expect.stringContaining('unsplash:exact:v1:'), 'https://x/small', 'EX', 100);
    const url = fetchMock.mock.calls[0][0] as URL;
    expect(url.searchParams.get('query')).toBe('"Lisboa"');
  });

  it('usa tags, descarta hit sem url e cacheia o vazio', async () => {
    busca([
      { tags: [{ title: 'lisboa' }, {}] },
      { description: 'lisboa', urls: {} },
    ]);
    expect(await cliente().urlExata('lisboa')).toBeNull();
    expect(redis.set).toHaveBeenCalledWith(expect.any(String), '', 'EX', 100);
  });

  it('lê do cache: valor, vazio e erro de Redis', async () => {
    redis.get.mockResolvedValueOnce('https://cache');
    expect(await cliente().urlExata('Paris')).toBe('https://cache');
    redis.get.mockResolvedValueOnce('');
    expect(await cliente().urlExata('Paris')).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
    redis.get.mockRejectedValueOnce(new Error('x'));
    redis.set.mockRejectedValueOnce(new Error('x'));
    busca([{ description: 'paris', urls: { regular: 'https://r' } }]);
    expect(await cliente().urlExata('Paris')).toBe('https://r');
  });

  it('funciona sem Redis', async () => {
    busca([{ description: 'roma', urls: { regular: 'https://r' } }]);
    const c = cliente('');
    expect(await c.urlExata('Roma')).toBe('https://r');
    await c.onModuleDestroy();
    expect(redis.disconnect).not.toHaveBeenCalled();
  });

  it('desconecta o Redis ao destruir', async () => {
    await cliente().onModuleDestroy();
    expect(redis.disconnect).toHaveBeenCalled();
  });

  it('trata HTTP de erro, corpo sem results e exceções na busca', async () => {
    busca([], false);
    expect(await cliente().urlExata('Berlim')).toBeNull();
    fetchMock.mockResolvedValueOnce({ ok: true, json: async () => ({}) });
    expect(await cliente().urlExata('Berlim')).toBeNull();
    fetchMock.mockRejectedValueOnce(new Error('x'));
    expect(await cliente().urlExata('Berlim')).toBeNull();
    fetchMock.mockRejectedValueOnce('x');
    expect(await cliente().urlExata('Berlim')).toBeNull();
  });

  it('fotoExata baixa os bytes da imagem encontrada', async () => {
    busca([{ description: 'viena', urls: { regular: 'https://img' } }]);
    fetchMock.mockResolvedValueOnce({
      ok: true,
      headers: new Headers({ 'content-type': 'image/webp; q=1' }),
      arrayBuffer: async () => new ArrayBuffer(200),
    });
    const foto = await cliente().fotoExata('Viena');
    expect(foto?.mime).toBe('image/webp');
    expect(foto?.bytes.length).toBe(200);
  });

  it('fotoExata devolve nulo para falhas de download', async () => {
    const c = cliente('');
    expect(await c.fotoExata('x')).toBeNull();
    const comFoto = () => busca([{ description: 'viena', urls: { regular: 'https://img' } }]);
    comFoto();
    fetchMock.mockResolvedValueOnce({ ok: false });
    expect(await c.fotoExata('Viena')).toBeNull();
    comFoto();
    fetchMock.mockResolvedValueOnce({ ok: true, headers: new Headers({ 'content-type': 'text/html' }), arrayBuffer: async () => new ArrayBuffer(200) });
    expect(await c.fotoExata('Viena')).toBeNull();
    comFoto();
    fetchMock.mockResolvedValueOnce({ ok: true, headers: new Headers(), arrayBuffer: async () => new ArrayBuffer(10) });
    expect(await c.fotoExata('Viena')).toBeNull();
    comFoto();
    fetchMock.mockRejectedValueOnce(new Error('x'));
    expect(await c.fotoExata('Viena')).toBeNull();
    comFoto();
    fetchMock.mockRejectedValueOnce('x');
    expect(await c.fotoExata('Viena')).toBeNull();
  });
});
