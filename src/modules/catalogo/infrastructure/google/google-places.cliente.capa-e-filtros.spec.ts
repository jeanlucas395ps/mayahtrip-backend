import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const redis = vi.hoisted(() => ({ store: new Map<string, string>(), get: vi.fn(), set: vi.fn() }));
vi.mock('ioredis', () => ({ default: class Redis { get = redis.get; set = redis.set; } }));

import { GooglePlacesHttpCliente } from './google-places.cliente';

const cfg = { apiKey: 'chave', apiUrl: 'https://places.test/v1', language: 'pt-BR', nearbyRadiusM: 5000, textRadiusM: 50000, cacheTtlSegundos: 60 };
const cliente = () => new GooglePlacesHttpCliente(cfg as never, { url: 'redis://x' } as never);
const json = (corpo: unknown, ok = true, status = 200) => ({ ok, status, json: async () => corpo, text: async () => JSON.stringify(corpo) }) as Response;
const lugar = (id: string, extra: Record<string, unknown> = {}, lat = 0, lng = 0) => ({ id, displayName: { text: `L ${id}` }, location: { latitude: lat, longitude: lng }, types: ['restaurant'], ...extra });
const redirect = (para: string | null, status = 302) => ({ status, ok: false, headers: new Headers(para ? { location: para } : {}), body: { cancel: vi.fn() } });
const png = Buffer.alloc(64, 7);
const imagem = () => ({ ok: true, headers: new Headers({ 'content-type': 'image/webp' }), arrayBuffer: async () => png.buffer.slice(png.byteOffset, png.byteOffset + png.byteLength) });
const busca = { lat: 0, lng: 0, idioma: 'pt-BR', page: 1, pageSize: 50 };

describe('GooglePlacesHttpCliente — capa de cidade, URLs de foto e filtros de texto', () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    redis.store.clear();
    redis.get.mockReset().mockImplementation(async (k: string) => redis.store.get(k) ?? null);
    redis.set.mockReset().mockImplementation(async (k: string, v: string) => { redis.store.set(k, v); return 'OK'; });
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
  });
  afterEach(() => vi.unstubAllGlobals());

  describe('capaCidade', () => {
    const entrada = { cityId: 'c1', query: ' São Paulo ', lat: -23.5, lng: -46.6, idioma: 'pt-BR' };

    it.each([
      ['sem cityId', { ...entrada, cityId: '' }],
      ['consulta em branco', { ...entrada, query: '   ' }],
    ])('%s → nulo sem rede', async (_nome, dados) => {
      expect(await cliente().capaCidade(dados)).toBeNull();
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it('busca a primeira foto entre os resultados, baixa a imagem e memoriza a referência da cidade', async () => {
      fetchMock
        .mockResolvedValueOnce(json({ places: [lugar('sem-foto'), lugar('com-foto', { photos: [{ name: 'places/com-foto/photos/f1' }] })] }))
        .mockResolvedValueOnce(imagem());
      const c = cliente();
      expect(await c.capaCidade(entrada)).toEqual({ bytes: png, mime: 'image/webp' });
      const corpo = JSON.parse(String((fetchMock.mock.calls[0][1] as RequestInit).body));
      expect(corpo.textQuery).toBe('São Paulo');
      expect(corpo.locationBias.circle.center).toEqual({ latitude: -23.5, longitude: -46.6 });
      expect(JSON.parse(redis.store.get('gplaces:city-cover:v2:c1')!)).toEqual({ photoRef: 'places/com-foto/photos/f1' });
      // Segunda chamada: referência e bytes vêm do cache, sem rede nova.
      fetchMock.mockClear();
      expect(await c.capaCidade(entrada)).toEqual({ bytes: png, mime: 'image/webp' });
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it('coordenadas ausentes viram 0,0 e o idioma cai no padrão da configuração', async () => {
      fetchMock.mockResolvedValueOnce(json({ places: [] }));
      await cliente().capaCidade({ ...entrada, lat: null, lng: null, idioma: '' });
      const corpo = JSON.parse(String((fetchMock.mock.calls[0][1] as RequestInit).body));
      expect(corpo.languageCode).toBe('pt-BR');
      expect(corpo.locationBias.circle.center).toEqual({ latitude: 0, longitude: 0 });
    });

    it('sem foto nos resultados memoriza "sem foto" e não refaz a busca', async () => {
      fetchMock.mockResolvedValueOnce(json({ places: [lugar('a'), { id: '', displayName: { text: 'x' } }] }));
      const c = cliente();
      expect(await c.capaCidade(entrada)).toBeNull();
      expect(JSON.parse(redis.store.get('gplaces:city-cover:v2:c1')!)).toEqual({ photoRef: null });
      expect(await c.capaCidade(entrada)).toBeNull();
      expect(fetchMock).toHaveBeenCalledOnce();
    });

    it('busca que falha (HTTP ou erro do Google) também resulta em nulo', async () => {
      fetchMock.mockResolvedValueOnce(json({}, false, 500));
      expect(await cliente().capaCidade(entrada)).toBeNull();
      fetchMock.mockResolvedValueOnce(json({ error: { status: 'X' } }));
      expect(await cliente().capaCidade({ ...entrada, cityId: 'c2' })).toBeNull();
    });
  });

  describe('urlFotoSeOk', () => {
    it('referência curta vira places/unknown/photos/<ref>; a URL final perde a chave e fica memorizada', async () => {
      fetchMock.mockResolvedValueOnce(redirect('/foto?key=segredo&x=1')).mockResolvedValueOnce({ status: 200, ok: true, headers: new Headers(), body: { cancel: vi.fn() } });
      const c = cliente();
      expect(await c.urlFotoSeOk('abc', 5)).toBe('https://places.test/foto?x=1');
      expect(String(fetchMock.mock.calls[0][0])).toBe('https://places.test/v1/places/unknown/photos/abc/media?maxWidthPx=100');
      expect(fetchMock.mock.calls[0][1]).toMatchObject({ redirect: 'manual' });
    });

    it('referência com "/" é usada como está', async () => {
      fetchMock.mockResolvedValueOnce({ status: 200, ok: true, headers: new Headers(), body: { cancel: vi.fn() } });
      await cliente().urlFotoSeOk('x/photos/y', 9999);
      expect(String(fetchMock.mock.calls[0][0])).toBe('https://places.test/v1/x/photos/y/media?maxWidthPx=1600');
    });

    it('redirect sem Location, destino que não é 200 e laço de redirects → nulo (e memoriza o nulo)', async () => {
      const c = cliente();
      fetchMock.mockResolvedValueOnce(redirect(null));
      expect(await c.urlFotoSeOk('r1')).toBeNull();
      fetchMock.mockResolvedValueOnce(redirect('https://cdn/x')).mockResolvedValueOnce({ status: 403, ok: false, headers: new Headers(), body: null });
      expect(await c.urlFotoSeOk('r2')).toBeNull();
      fetchMock.mockResolvedValue(redirect('https://cdn/loop'));
      expect(await c.urlFotoSeOk('r3')).toBeNull();
      expect(fetchMock.mock.calls.filter(([url]) => String(url).includes('cdn/loop'))).toHaveLength(5); // 6 saltos, o primeiro é a API
      fetchMock.mockClear();
      expect(await c.urlFotoSeOk('r1')).toBeNull();
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it('falha de rede (Error ou valor qualquer) → nulo e o corpo que não cancela não atrapalha', async () => {
      fetchMock.mockRejectedValueOnce(new Error('rede'));
      expect(await cliente().urlFotoSeOk('e1')).toBeNull();
      fetchMock.mockRejectedValueOnce('texto');
      expect(await cliente().urlFotoSeOk('e2')).toBeNull();
      fetchMock.mockResolvedValueOnce({ status: 200, ok: true, headers: new Headers(), body: { cancel: () => { throw new Error('já fechado'); } } });
      expect(await cliente().urlFotoSeOk('e3')).toMatch(/media/);
    });

    it('Location que não é URL válida encerra como falha (nulo), sem lançar', async () => {
      fetchMock.mockResolvedValueOnce(redirect('http://[invalida'));
      expect(await cliente().urlFotoSeOk('i1')).toBeNull();
    });
  });

  describe('detalhes', () => {
    it('aceita o id com prefixo places/ e reaproveita o prefixo na URL; vazio ou sem id → nulo', async () => {
      fetchMock.mockResolvedValueOnce(json(lugar('p1')));
      expect((await cliente().detalhes('places/p1', 'en'))?.placeId).toBe('p1');
      const url = new URL(String(fetchMock.mock.calls[0][0]));
      expect([url.pathname, url.searchParams.get('languageCode')]).toEqual(['/v1/places/p1', 'en']);
      expect((fetchMock.mock.calls[0][1] as RequestInit).headers).toMatchObject({ 'X-Goog-Api-Key': 'chave', 'X-Goog-FieldMask': expect.stringContaining('regularOpeningHours') });
      fetchMock.mockResolvedValueOnce(json({}));
      expect(await cliente().detalhes('p2', 'en')).toBeNull();
      fetchMock.mockResolvedValueOnce(json({ id: 'p3', displayName: { text: '' }, location: { latitude: 1, longitude: 1 } }));
      expect(await cliente().detalhes('p3', 'en')).toBeNull();
      fetchMock.mockRejectedValueOnce(new Error('rede'));
      expect(await cliente().detalhes('p4', 'en')).toBeNull();
      fetchMock.mockRejectedValueOnce('texto');
      expect(await cliente().detalhes('p5', 'en')).toBeNull();
      expect(await cliente().detalhes('', 'en')).toBeNull();
    });

    it('usa o idioma padrão quando vazio; resumo editorial cai em "overview"; preço em texto desconhecido e número', async () => {
      fetchMock.mockResolvedValueOnce(json({ ...lugar('p6', { priceLevel: 'PRICE_LEVEL_UNSPECIFIED', editorialSummary: { overview: 'Visão geral' } }) }));
      const d = await cliente().detalhes('p6', '');
      expect(new URL(String(fetchMock.mock.calls[0][0])).searchParams.get('languageCode')).toBe('pt-BR');
      expect(d).toMatchObject({ description: 'Visão geral', priceLevel: null });
      fetchMock.mockResolvedValueOnce(json(lugar('p7', { priceLevel: 3, businessStatus: 'CLOSED_TEMPORARILY', rating: 'x', userRatingCount: 'y', types: 'z' })));
      expect(await cliente().detalhes('p7', 'en')).toMatchObject({ priceLevel: 3, businessStatus: 'CLOSED_TEMPORARILY', rating: null, userRatingsTotal: null, types: [] });
    });

    it('períodos: ignora os sem dia de abertura, aceita fechamento ausente e limita horas/minutos', async () => {
      fetchMock.mockResolvedValueOnce(json(lugar('p8', {
        regularOpeningHours: {
          periods: [
            { open: { hour: 9 } },
            { open: { day: 0 } },
            { open: { day: 2, hour: 99, minute: -5 }, close: { day: 3, hour: 7, minute: 61 } },
            { open: { day: 4, hour: 8, minute: 30 }, close: {} },
          ],
        },
      })));
      const d = await cliente().detalhes('p8', 'en');
      expect(d?.openingHoursPeriods).toEqual([
        { open: { day: 0, time: '0000' }, close: undefined },
        { open: { day: 2, time: '2300' }, close: { day: 3, time: '0759' } },
        { open: { day: 4, time: '0830' }, close: undefined },
      ]);
      expect(d?.openingHoursWeekdayText).toEqual([]);
    });
  });

  describe('textSearch: o que conta como lugar útil', () => {
    it('KAN-430: buscarLocalidade mantém a cidade que o textSearch do roteiro descarta', async () => {
      fetchMock.mockResolvedValueOnce(json({
        places: [lugar('lisboa', { types: ['locality', 'political'] })],
      }));
      const hits = await cliente().buscarLocalidade({ query: 'Lisboa, Portugal', lat: 38.7, lng: -9.1, idioma: 'pt-BR' });
      expect(hits.map((h) => h.placeId)).toEqual(['lisboa']);
    });

    it('fica só com tipo da lista do roteiro', async () => {
      fetchMock.mockResolvedValueOnce(json({
        places: [
          lugar('cidade', { types: ['locality', 'political'] }),
          lugar('pais', { types: ['country'] }),
          lugar('misto', { types: ['locality', 'park'] }),
          lugar('vazio', { types: [] }),
          lugar('longo', { types: ['locality', 'political', 'country', 'neighborhood'] }),
          lugar('outro', { types: ['bus_station'] }),
        ],
      }));
      const r = await cliente().textSearch({ ...busca, query: 'sp' });
      expect(r.items.map((i) => i.placeId).sort()).toEqual(['misto', 'outro']);
    });

    it('lote cacheado é reaproveitado e a paginação respeita o limite de 50 por página', async () => {
      const places = Array.from({ length: 60 }, (_, i) => lugar(`l${i}`, {}, i / 1000, 0));
      fetchMock.mockResolvedValueOnce(json({ places: places.slice(0, 20), nextPageToken: 't1' })).mockResolvedValueOnce(json({ places: places.slice(20, 40), nextPageToken: 't2' })).mockResolvedValueOnce(json({ places: places.slice(40), nextPageToken: 't3' }));
      const c = cliente();
      const primeira = await c.textSearch({ ...busca, query: 'bar', pageSize: 500 });
      expect([primeira.items.length, primeira.total, primeira.temMais]).toEqual([50, 60, true]);
      expect(fetchMock).toHaveBeenCalledTimes(3); // só 3 páginas, mesmo com token na terceira
      expect(JSON.parse(String((fetchMock.mock.calls[1][1] as RequestInit).body)).pageToken).toBe('t1');
      expect(JSON.parse(String((fetchMock.mock.calls[0][1] as RequestInit).body)).pageToken).toBeUndefined();
      const segunda = await c.textSearch({ ...busca, query: 'bar', page: 2, pageSize: 500 });
      expect([segunda.items.length, segunda.temMais]).toEqual([10, false]);
      expect(fetchMock).toHaveBeenCalledTimes(3);
      expect((await c.textSearch({ ...busca, query: 'bar', page: 99 })).items).toEqual([]);
      expect((await c.textSearch({ ...busca, query: 'bar', pageSize: 0 })).items).toHaveLength(1);
    });

    it('página que falha no meio encerra a coleta com o que já veio', async () => {
      fetchMock.mockResolvedValueOnce(json({ places: [lugar('a')], nextPageToken: 't' })).mockResolvedValueOnce(json({}, false, 500));
      const r = await cliente().textSearch({ ...busca, query: 'x' });
      expect(r.total).toBe(1);
    });

    it('resposta sem a lista "places" é tratada como vazia', async () => {
      fetchMock.mockResolvedValueOnce(json({}));
      expect((await cliente().textSearch({ ...busca, query: 'x' })).total).toBe(0);
    });
  });
});
