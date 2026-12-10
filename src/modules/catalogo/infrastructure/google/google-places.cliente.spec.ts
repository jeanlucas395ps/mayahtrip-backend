import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const redis = vi.hoisted(() => ({
  store: new Map<string, string>(),
  get: vi.fn(),
  set: vi.fn(),
}));

vi.mock('ioredis', () => ({
  default: class Redis {
    get = redis.get;
    set = redis.set;
  },
}));

import { TIPOS_LUGAR_ROTEIRO } from '../../domain/tipos-lugar-roteiro';
import { GooglePlacesHttpCliente } from './google-places.cliente';

const cfg = {
  apiKey: 'chave',
  apiUrl: 'https://places.test/v1',
  language: 'pt-BR',
  nearbyRadiusM: 5000,
  textRadiusM: 50000,
  cacheTtlSegundos: 60,
};

function cliente(sobrescrita: Partial<typeof cfg> = {}) {
  return new GooglePlacesHttpCliente({ ...cfg, ...sobrescrita } as never, { url: 'redis://x' } as never);
}

function resposta(corpo: unknown, ok = true, status = 200) {
  return { ok, status, json: async () => corpo, text: async () => JSON.stringify(corpo) } as Response;
}

const lugar = (id: string, lat: number, lng: number, extra: Record<string, unknown> = {}) => ({
  id,
  displayName: { text: `Lugar ${id}` },
  location: { latitude: lat, longitude: lng },
  types: ['restaurant'],
  ...extra,
});

describe('GooglePlacesHttpCliente', () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    redis.store.clear();
    redis.get.mockReset().mockImplementation(async (k: string) => redis.store.get(k) ?? null);
    redis.set.mockReset().mockImplementation(async (k: string, v: string) => {
      redis.store.set(k, v);
      return 'OK';
    });
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('sem chave de API devolve vazio sem chamar rede', async () => {
    const c = cliente({ apiKey: '' });
    expect(await c.nearby({ lat: 1, lng: 1, idioma: 'pt-BR', page: 1, pageSize: 10 })).toEqual({ items: [], total: 0, temMais: false });
    expect(await c.textSearch({ query: 'x', lat: 1, lng: 1, idioma: 'pt-BR', page: 1, pageSize: 10 })).toEqual({ items: [], total: 0, temMais: false });
    expect(await c.detalhes('p', 'pt-BR')).toBeNull();
    expect(await c.foto('ref')).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('textSearch com texto vazio devolve vazio', async () => {
    const r = await cliente().textSearch({ query: '   ', lat: 1, lng: 1, idioma: 'pt-BR', page: 1, pageSize: 10 });
    expect(r.items).toEqual([]);
  });

  it('nearby filtra a tipos iniciais, deduplica, ordena por distância, fatia e cacheia', async () => {
    fetchMock
      .mockResolvedValueOnce(
        resposta({
          nextPageToken: 'tok',
          places: [
            lugar('longe', 10, 10, {
              rating: 4.5,
              userRatingCount: 10,
              priceLevel: 'PRICE_LEVEL_MODERATE',
              businessStatus: 'OPERATIONAL',
              formattedAddress: 'Rua A',
              photos: [{ name: 'places/longe/photos/ph' }],
            }),
            lugar('perto', 0.001, 0.001),
            { id: '', displayName: { text: 'sem id' }, location: { latitude: 1, longitude: 1 } },
            {
              id: 'cidade',
              displayName: { text: 'Cidade' },
              location: { latitude: 0, longitude: 0 },
              types: ['locality', 'political'],
            },
            lugar('loja', 0.5, 0.5, { types: ['store', 'establishment'] }),
          ],
        }),
      )
      .mockResolvedValueOnce(
        resposta({
          places: [
            lugar('perto', 0.001, 0.001),
            lugar('museu', 1, 1, { types: ['museum', 'tourist_attraction'] }),
          ],
        }),
      );
    const c = cliente();
    const r = await c.nearby({ lat: 0, lng: 0, idioma: 'pt-BR', page: 1, pageSize: 2 });
    expect(r.items.map((i) => i.placeId)).toEqual(['perto', 'museu']);
    expect(r.total).toBe(3);
    expect(r.temMais).toBe(true);
    expect(redis.set).toHaveBeenCalledOnce();
    expect(fetchMock).toHaveBeenCalledTimes(2);
    const corpoNearby = JSON.parse(String((fetchMock.mock.calls[0][1] as RequestInit).body));
    expect(corpoNearby.includedTypes).toEqual([...TIPOS_LUGAR_ROTEIRO]);
    expect(corpoNearby.rankPreference).toBe('DISTANCE');

    const segunda = await c.nearby({ lat: 0, lng: 0, idioma: 'pt-BR', page: 2, pageSize: 2 });
    expect(segunda.items.map((i) => i.placeId)).toEqual(['longe']);
    expect(segunda.items[0]).toMatchObject({
      address: 'Rua A',
      rating: 4.5,
      userRatingsTotal: 10,
      priceLevel: 2,
      photoReference: 'places/longe/photos/ph',
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('textSearch monta a consulta com bias e trata erro do Google', async () => {
    fetchMock.mockResolvedValueOnce(
      resposta({ error: { status: 'PERMISSION_DENIED', message: 'negado' } }),
    );
    const c = cliente();
    const r = await c.textSearch({ query: ' pizza ', lat: 1, lng: 2, idioma: '', page: 0, pageSize: 999 });
    expect(r).toEqual({ items: [], total: 0, temMais: false });
    const url = String(fetchMock.mock.calls[0][0]);
    expect(url).toContain('places:searchText');
    const init = fetchMock.mock.calls[0][1] as RequestInit;
    expect(init.method).toBe('POST');
    const corpo = JSON.parse(String(init.body));
    expect(corpo.textQuery).toBe('pizza');
    expect(corpo.includedType).toBeUndefined();
    expect(corpo.includedTypes).toBeUndefined();
    expect(corpo.languageCode).toBe('pt-BR');
    expect(corpo.locationBias.circle.radius).toBe(50000);
  });

  it('ZERO_RESULTS e falhas HTTP/rede não quebram', async () => {
    fetchMock.mockResolvedValueOnce(resposta({ places: [] }));
    const c = cliente();
    expect((await c.nearby({ lat: 1, lng: 1, idioma: 'en', page: 1, pageSize: 5 })).total).toBe(0);
    fetchMock.mockResolvedValueOnce(resposta({}, false, 500));
    expect((await c.nearby({ lat: 2, lng: 2, idioma: 'en', page: 1, pageSize: 5 })).total).toBe(0);
    fetchMock.mockRejectedValueOnce(new Error('rede'));
    expect((await c.nearby({ lat: 3, lng: 3, idioma: 'en', page: 1, pageSize: 5 })).total).toBe(0);
    fetchMock.mockRejectedValueOnce('texto');
    expect((await c.nearby({ lat: 4, lng: 4, idioma: 'en', page: 1, pageSize: 5 })).total).toBe(0);
  });

  it('ignora Redis quebrado na leitura, na gravação e JSON inválido', async () => {
    redis.get.mockRejectedValueOnce(new Error('redis'));
    redis.set.mockRejectedValue(new Error('redis'));
    fetchMock.mockResolvedValue(resposta({ places: [lugar('a', 1, 1)] }));
    const c = cliente({ cacheTtlSegundos: Number.NaN });
    expect((await c.nearby({ lat: 1, lng: 1, idioma: 'pt', page: 1, pageSize: 5 })).total).toBe(1);
    redis.set.mockRejectedValueOnce('str');
    redis.get.mockResolvedValueOnce('{json inválido');
    expect((await c.nearby({ lat: 1, lng: 1, idioma: 'pt', page: 1, pageSize: 5 })).total).toBe(1);
    expect(redis.set.mock.calls[0][3]).toBe(30 * 24 * 60 * 60);
  });

  it('detalhes mapeia, cacheia e devolve do cache; falha devolve nulo', async () => {
    fetchMock.mockResolvedValueOnce(
      resposta({
        ...lugar('d1', 5, 6),
        nationalPhoneNumber: '123',
        websiteUri: 'https://x.test',
        editorialSummary: { text: 'Resumo' },
        regularOpeningHours: { weekdayDescriptions: ['seg'] },
        reviews: Array.from({ length: 12 }, (_, i) => ({
          authorAttribution: { displayName: `a${i}` },
          rating: 5,
          text: { text: 't' },
          relativePublishTimeDescription: 'ontem',
        })),
        photos: [{ name: 'places/d1/photos/p1', widthPx: 1, heightPx: 2 }, { widthPx: 3 }],
      }),
    );
    const c = cliente();
    const d = await c.detalhes('d1', 'pt-BR');
    expect(d).toMatchObject({
      placeId: 'd1',
      phone: '123',
      website: 'https://x.test',
      description: 'Resumo',
      openingHoursWeekdayText: ['seg'],
    });
    expect(d?.reviews).toHaveLength(10);
    expect(d?.photos).toEqual([{ reference: 'places/d1/photos/p1', width: 1, height: 2 }]);
    expect(await c.detalhes('d1', 'pt-BR')).toEqual(d);
    expect(fetchMock).toHaveBeenCalledOnce();

    fetchMock.mockResolvedValueOnce(resposta({}, false, 404));
    expect(await c.detalhes('d2', '')).toBeNull();
    fetchMock.mockResolvedValueOnce(resposta({ ...lugar('d3', 1, 1), reviews: undefined }));
    const sem = await c.detalhes('d3', 'en');
    expect(sem).toMatchObject({
      phone: null,
      website: null,
      description: null,
      openingHoursWeekdayText: [],
      reviews: [],
      photos: [],
    });
  });

  it('foto baixa, limita largura, cacheia e usa o cache', async () => {
    const bytes = Buffer.alloc(64, 1);
    fetchMock.mockResolvedValueOnce({
      ok: true,
      headers: new Headers({ 'content-type': 'image/png; charset=x' }),
      arrayBuffer: async () => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
    });
    const c = cliente();
    const f = await c.foto('places/x/photos/ref-1', 5000);
    expect(f?.mime).toBe('image/png');
    expect(String(fetchMock.mock.calls[0][0])).toContain('maxWidthPx=1600');
    const cacheada = await c.foto('places/x/photos/ref-1', 5000);
    expect(cacheada?.bytes.length).toBe(64);
    expect(fetchMock).toHaveBeenCalledOnce();
  });

  it('foto trata resposta ruim, arquivo curto, cache curto e erro de rede', async () => {
    const c = cliente();
    fetchMock.mockResolvedValueOnce({ ok: false });
    expect(await c.foto('a', 10)).toBeNull();
    fetchMock.mockResolvedValueOnce({ ok: true, headers: new Headers(), arrayBuffer: async () => new ArrayBuffer(4) });
    expect(await c.foto('b')).toBeNull();
    redis.get.mockResolvedValueOnce(JSON.stringify({ mime: '', b64: Buffer.alloc(4).toString('base64') }));
    fetchMock.mockResolvedValueOnce({ ok: true, headers: new Headers(), arrayBuffer: async () => new ArrayBuffer(40) });
    expect((await c.foto('c'))?.mime).toBe('image/jpeg');
    fetchMock.mockRejectedValueOnce(new Error('boom'));
    expect(await c.foto('d')).toBeNull();
    fetchMock.mockRejectedValueOnce('boom');
    expect(await c.foto('e')).toBeNull();
    expect(await c.foto('')).toBeNull();
  });

  it('urlFotoSeOk só devolve URL final com HTTP 200 e cacheia', async () => {
    const c = cliente();
    fetchMock.mockResolvedValueOnce({
      status: 302,
      ok: false,
      headers: new Headers({ location: 'https://cdn.test/foto.jpg?key=secret' }),
      body: { cancel: vi.fn() },
    });
    fetchMock.mockResolvedValueOnce({
      status: 200,
      ok: true,
      headers: new Headers(),
      body: { cancel: vi.fn() },
    });
    expect(await c.urlFotoSeOk('places/x/photos/ref-ok', 800)).toBe('https://cdn.test/foto.jpg');
    expect(await c.urlFotoSeOk('places/x/photos/ref-ok', 800)).toBe('https://cdn.test/foto.jpg');
    expect(fetchMock).toHaveBeenCalledTimes(2);

    fetchMock.mockResolvedValueOnce({ status: 404, ok: false, headers: new Headers(), body: null });
    expect(await c.urlFotoSeOk('places/x/photos/ref-bad')).toBeNull();
    expect(await c.urlFotoSeOk('')).toBeNull();
  });

  it('detalhes inclui períodos de horário quando o Google envia', async () => {
    fetchMock.mockResolvedValueOnce(
      resposta({
        ...lugar('h1', 1, 2),
        regularOpeningHours: {
          weekdayDescriptions: ['Mon'],
          periods: [{ open: { day: 1, hour: 9, minute: 0 }, close: { day: 1, hour: 18, minute: 0 } }],
        },
      }),
    );
    const d = await cliente().detalhes('h1', 'pt-BR');
    expect(d?.openingHoursPeriods).toEqual([{ open: { day: 1, time: '0900' }, close: { day: 1, time: '1800' } }]);
  });
});
