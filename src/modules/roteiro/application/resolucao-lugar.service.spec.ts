import { describe, expect, it, vi, beforeEach, onTestFinished } from 'vitest';
import { GOOGLE_PLACES_CACHE_TTL_PADRAO_SEGUNDOS } from '../../../config/google-places.config';
import { PREFIXO_CACHE_LUGAR, chaveCacheRoteiroLugar, TTL_CACHE_NEGATIVO_SEGUNDOS } from '../domain/resolucao-lugar';
import { ResolucaoLugarService } from './resolucao-lugar.service';

type Rota = [string, unknown | ((sql: string, params?: unknown[]) => unknown)];

describe('ResolucaoLugarService (KAN-192)', () => {
  const query = vi.fn();
  const cache = {
    store: new Map<string, { valor: string; ttl: number }>(),
    async get(chave: string) {
      return this.store.get(chave)?.valor ?? null;
    },
    async set(chave: string, valor: string, ttlSegundos: number) {
      this.store.set(chave, { valor, ttl: ttlSegundos });
    },
  };
  const google = {
    buscasText: 0,
    buscasNearby: 0,
    detalhes: vi.fn(),
    urlFotoSeOk: vi.fn(),
    itemsText: [] as { placeId: string; name: string; lat: number; lng: number; types: string[]; address?: string; photoReference?: string | null }[],
    itemsNearby: [] as { placeId: string; name: string; lat: number; lng: number; types: string[] }[],
    async textSearch() {
      this.buscasText += 1;
      return { items: this.itemsText, total: this.itemsText.length, temMais: false };
    },
    async nearby() {
      this.buscasNearby += 1;
      return { items: this.itemsNearby, total: this.itemsNearby.length, temMais: false };
    },
  };
  const catalogo = {
    upserts: [] as unknown[],
    async upsertDeOsm(payload: { placeId: string }) {
      this.upserts.push(payload);
      return payload.placeId;
    },
    async enfileirarUpsertOsm() {
      return;
    },
  };

  const parada = {
    id: 's1',
    title: 'Torre de Belém',
    city: 'Lisboa',
    style: 'atividades',
    location_name: 'Torre de Belém',
    location_address: 'Lisboa',
    location_lat: 38.6916,
    location_lng: -9.216,
    place_id: null,
    enrichment_status: 'skeleton',
  };

  const cidade = { id: 'city-lisboa', name: 'Lisboa', latitude: 38.7, longitude: -9.14 };
  const placesCfg = { cacheTtlSegundos: GOOGLE_PLACES_CACHE_TTL_PADRAO_SEGUNDOS, language: 'pt-BR' };

  function sql(...rotas: Rota[]) {
    query.mockImplementation(async (texto: string, params?: unknown[]) => {
      for (const [trecho, valor] of rotas) {
        if (texto.includes(trecho)) return typeof valor === 'function' ? (valor as (s: string, p?: unknown[]) => unknown)(texto, params) : valor;
      }
      return [];
    });
  }

  function servico() {
    return new ResolucaoLugarService(
      { query } as never,
      google as never,
      catalogo as never,
      cache as never,
      placesCfg as never,
    );
  }

  function chaveDe(nome = 'Torre de Belém') {
    return chaveCacheRoteiroLugar({
      nome,
      cityId: 'city-lisboa',
      lat: 38.6916,
      lng: -9.216,
      idioma: 'pt-BR',
    });
  }

  beforeEach(() => {
    query.mockReset().mockResolvedValue([]);
    cache.store.clear();
    catalogo.upserts = [];
    google.buscasText = 0;
    google.buscasNearby = 0;
    google.itemsText = [];
    google.itemsNearby = [];
    google.detalhes.mockReset().mockResolvedValue(null);
    google.urlFotoSeOk.mockReset().mockResolvedValue(null);
    sql(
      ['FROM geography.cities', [cidade]],
      ['FROM catalog.places', []],
      ['UPDATE itinerary.itinerary_stops', []],
      ['UPDATE catalog.places SET city_id', []],
    );
  });

  it('AC-O1: Redis vazio e lugar ausente no BD → 1 busca Google, upsert, chave com TTL 30d e place_id', async () => {
    google.itemsText = [
      {
        placeId: 'ChIJtorre',
        name: 'Torre de Belém',
        lat: 38.6916,
        lng: -9.216,
        types: ['tourist_attraction'],
        address: 'Lisboa',
        photoReference: 'foto-1',
      },
    ];
    const r = await servico().resolverParada(parada);
    expect(r).toMatchObject({ fonte: 'google', buscasGoogle: 1, placeId: expect.any(String) });
    expect(google.buscasText).toBe(1);
    expect(google.buscasNearby).toBe(0);
    expect(catalogo.upserts).toHaveLength(1);
    const gravada = cache.store.get(chaveDe());
    expect(gravada?.ttl).toBe(GOOGLE_PLACES_CACHE_TTL_PADRAO_SEGUNDOS);
    expect(gravada?.valor).toContain('"placeId"');
    expect(chaveDe().startsWith(PREFIXO_CACHE_LUGAR)).toBe(true);
    const update = query.mock.calls.find((c) => String(c[0]).includes('UPDATE itinerary.itinerary_stops'));
    expect(update?.[1]).toEqual([parada.id, r.placeId, 'ready']);
  });

  it('KAN-194 AC-O2: transição (from_city ≠ to_city) não vai ao Google e fica pronta sem place_id', async () => {
    await servico().resolverDoRoteiro('it-1');
    const sqls = query.mock.calls.map((c) => String(c[0]));
    const limpeza = sqls.find((s) => s.includes("SET enrichment_status = 'ready', place_id = NULL"));
    expect(limpeza).toContain('s.from_city');
    expect(limpeza).toContain('s.to_city');
    const selecao = sqls.find((s) => s.includes('SELECT') && s.includes('itinerary.itinerary_stops'));
    expect(selecao).toMatch(/AND NOT \(\(COALESCE\(btrim\(s\.from_city\)/);
    expect(google.buscasText + google.buscasNearby).toBe(0);
  });

  it('AC-O2: hit no Redis → 0 chamadas ao Google', async () => {
    await cache.set(chaveDe(), JSON.stringify({ placeId: 'p-cache', googlePlaceId: 'ChIJtorre' }), 100);
    // KAN-192 (retrabalho 10456): o hit do Redis só vale se o place gravado ainda confere com a parada.
    sql(
      ['FROM geography.cities', [cidade]],
      ['FROM catalog.places WHERE id', [{ name: 'Torre de Belém', latitude: 38.6916, longitude: -9.216 }]],
      ['UPDATE itinerary.itinerary_stops', []],
    );
    const r = await servico().resolverParada(parada);
    expect(r).toEqual({ stopId: 's1', placeId: 'p-cache', fonte: 'redis', buscasGoogle: 0 });
    expect(google.buscasText + google.buscasNearby).toBe(0);
    expect(catalogo.upserts).toHaveLength(0);
  });

  it('AC-O3: Redis vazio e lugar no BD → 0 Google, chave volta ao Redis', async () => {
    sql(
      ['FROM geography.cities', [cidade]],
      ['FROM catalog.places', [{ id: 'p-bd', name: 'Torre de Belém', latitude: 38.6916, longitude: -9.216, google_place_id: 'ChIJtorre' }]],
      ['UPDATE itinerary.itinerary_stops', []],
    );
    const r = await servico().resolverParada(parada);
    expect(r).toEqual({ stopId: 's1', placeId: 'p-bd', fonte: 'catalog', buscasGoogle: 0 });
    expect(google.buscasText + google.buscasNearby).toBe(0);
    const gravada = cache.store.get(chaveDe());
    expect(gravada?.ttl).toBe(GOOGLE_PLACES_CACHE_TTL_PADRAO_SEGUNDOS);
    expect(JSON.parse(gravada!.valor)).toMatchObject({ placeId: 'p-bd', googlePlaceId: 'ChIJtorre' });
  });

  it('AC-O4: similaridade < 40% → not_found, sem place_id, dados da IA não são apagados', async () => {
    google.itemsText = [
      { placeId: 'ChIJmc', name: "McDonald's Chicago", lat: 41.8, lng: -87.6, types: ['restaurant'] },
    ];
    const r = await servico().resolverParada(parada);
    // KAN-192 retrabalho: tenta também «núcleo + cidade» antes de desistir.
    expect(r).toEqual({ stopId: 's1', placeId: null, fonte: 'not_found', buscasGoogle: 2 });
    expect(catalogo.upserts).toHaveLength(0);
    const update = query.mock.calls.find((c) => String(c[0]).includes('UPDATE itinerary.itinerary_stops'));
    expect(update?.[1]).toEqual(['s1', null, 'not_found']);
    expect(query.mock.calls.some((c) => String(c[0]).includes('location_lat') && String(c[0]).includes('NULL'))).toBe(false);
  });

  it('AC-D1: cache negativo < 24 h não chama o Google de novo', async () => {
    await cache.set(chaveDe(), JSON.stringify({ notFound: true }), TTL_CACHE_NEGATIVO_SEGUNDOS);
    const r = await servico().resolverParada(parada);
    expect(r.fonte).toBe('not_found');
    expect(r.placeId).toBeNull();
    expect(google.buscasText + google.buscasNearby).toBe(0);
    expect(cache.store.get(chaveDe())?.ttl).toBe(TTL_CACHE_NEGATIVO_SEGUNDOS);
  });

  it('textSearch vazio cai no nearby 200 m; locality-only é ignorada', async () => {
    google.itemsText = [];
    google.itemsNearby = [
      { placeId: 'cid', name: 'Lisboa', lat: 38.7, lng: -9.1, types: ['locality', 'political'] },
      { placeId: 'ChIJtorre', name: 'Torre de Belém', lat: 38.6916, lng: -9.216, types: ['tourist_attraction'] },
    ];
    const r = await servico().resolverParada(parada);
    expect(google.buscasText).toBe(1);
    expect(google.buscasNearby).toBe(1);
    expect(r.fonte).toBe('google');
    expect(r.buscasGoogle).toBe(2);
  });

  describe('retrabalho QA (comentário 10422, AC-O5 ≥ 80%)', () => {
    const ramiro = { ...parada, id: 's-ramiro', title: 'Jantar no Restaurante Ramiro', location_name: 'Jantar no Restaurante Ramiro', location_lat: null, location_lng: null };

    it('frase da IA («Jantar no Restaurante Ramiro») casa o lugar real («Cervejaria Ramiro») e prefere o resultado com foto', async () => {
      google.itemsText = [
        { placeId: 'ChIJsemfoto', name: 'Ramiro Bar', lat: 38.72, lng: -9.13, types: ['bar'] },
        { placeId: 'ChIJramiro', name: 'Cervejaria Ramiro', lat: 38.72, lng: -9.13, types: ['restaurant'], photoReference: 'foto-r' },
      ];
      const queries: string[] = [];
      const original = google.textSearch.bind(google);
      google.textSearch = async (args: { query: string }) => {
        queries.push(args.query);
        return original();
      };
      const r = await servico().resolverParada(ramiro);
      google.textSearch = original;
      expect(r.fonte).toBe('google');
      expect(queries).toEqual(['Jantar no Restaurante Ramiro']);
      expect(catalogo.upserts[0]).toMatchObject({ externalId: 'ChIJramiro' });
    });

    it('1.ª busca sem lugar relevante → 2.ª acha; no máximo 3 textSearch', async () => {
      const queries: string[] = [];
      const original = google.textSearch;
      onTestFinished(() => {
        google.textSearch = original;
      });
      google.textSearch = async function (this: typeof google, args: { query: string }) {
        this.buscasText += 1;
        queries.push(args.query);
        const items = args.query === 'Restaurante Ramiro'
          ? [{ placeId: 'ChIJramiro', name: 'Cervejaria Ramiro', lat: 38.72, lng: -9.13, types: ['restaurant'], photoReference: 'f' }]
          : [{ placeId: 'ChIJx', name: 'Pingo Doce', lat: 38.7, lng: -9.1, types: ['supermarket'] }];
        return { items, total: items.length, temMais: false };
      } as never;
      const r = await servico().resolverParada({ ...ramiro, location_name: null });
      expect(r).toMatchObject({ fonte: 'google', buscasGoogle: 2 });
      expect(queries).toEqual(['Restaurante Ramiro Lisboa', 'Restaurante Ramiro']);

      queries.length = 0;
      google.buscasText = 0;
      cache.store.clear();
      const nada = await servico().resolverParada({ ...ramiro, id: 's-n', title: 'Jantar no Tasco Inexistente', location_name: null });
      expect(nada.fonte).toBe('not_found');
      expect(google.buscasText).toBeLessThanOrEqual(3);
    });

    it('bairro («Ribeira», neighborhood) é aceite com foto e coordenadas', async () => {
      google.itemsText = [
        { placeId: 'ChIJribeira', name: 'Ribeira', lat: 41.14, lng: -8.61, types: ['neighborhood', 'political'], photoReference: 'f' },
      ];
      const r = await servico().resolverParada({ ...parada, id: 's-rib', title: 'Passeio pela Ribeira do Porto', location_name: null, city: 'Porto', location_lat: 41.14, location_lng: -8.61 });
      expect(r.fonte).toBe('google');
    });
  });

  describe('retrabalho QA (comentário 10409)', () => {
    it('GeracaoProgressivaService recebe ResolucaoLugarService por @Inject explícito (sem depender de emitDecoratorMetadata)', async () => {
      const { GeracaoProgressivaService } = await import('./geracao-progressiva.service');
      const injetados = (Reflect.getMetadata('self:paramtypes', GeracaoProgressivaService) ?? []) as { index: number; param: unknown }[];
      expect(injetados).toContainEqual({ index: 3, param: ResolucaoLugarService });
    });

    it('cidade da IA noutro idioma («Lisbon») usa o destino da viagem como viés e chama o Google', async () => {
      google.itemsText = [{ placeId: 'ChIJcastelo', name: 'Castelo de São Jorge', lat: 38.71, lng: -9.13, types: ['tourist_attraction'] }];
      sql(
        ['FROM itinerary.trip_itineraries', [cidade]],
        ['FROM itinerary.itinerary_stops s', [{ ...parada, id: 's9', title: 'Castelo de São Jorge', location_name: null, location_lat: null, location_lng: null, city: 'Lisbon' }]],
        ['FROM geography.cities', [{ id: 'outra', name: 'Porto', latitude: 41.1, longitude: -8.6 }]],
        ['FROM catalog.places', []],
        ['UPDATE itinerary.itinerary_stops', []],
        ['UPDATE catalog.places SET city_id', []],
      );
      const r = await servico().resolverDoRoteiro('it-1');
      expect(google.buscasText).toBe(1);
      expect(r[0]).toMatchObject({ stopId: 's9', fonte: 'google' });
    });

    it('chave do Places ausente gera aviso claro com o nome da variável, sem valor, e segue Redis → BD', async () => {
      const { Logger } = await import('@nestjs/common');
      const aviso = vi.spyOn(Logger.prototype, 'warn').mockImplementation(() => undefined);
      sql(
        ['FROM itinerary.trip_itineraries', [cidade]],
        ['FROM itinerary.itinerary_stops s', [parada]],
        ['FROM geography.cities', [cidade]],
        ['FROM catalog.places', []],
      );
      await servico().resolverDoRoteiro('it-2');
      const textos = aviso.mock.calls.map((c) => String(c[0]));
      expect(textos.some((m) => m.includes('GOOGLE_PLACES_API_KEY') && m.includes('chave ausente'))).toBe(true);
      const comChave = new ResolucaoLugarService({ query } as never, google as never, catalogo as never, cache as never, { ...placesCfg, apiKey: 'valor-secreto-teste' } as never);
      aviso.mockClear();
      await comChave.resolverDoRoteiro('it-3');
      expect(comChave.googleConfigurado).toBe(true);
      expect(aviso.mock.calls.map((c) => String(c[0])).join(' ')).not.toContain('valor-secreto-teste');
      aviso.mockRestore();
    });
  });

  describe('KAN-192 (retrabalho 10456): AC-O4 — relevância do nome e proximidade da cidade', () => {
    const cidadePorto = { id: 'city-porto', name: 'Porto', latitude: 41.15, longitude: -8.61 };
    const paradaPorto = {
      ...parada,
      id: 's-porto',
      title: 'Café Progresso',
      city: 'Porto',
      location_name: 'Café Progresso',
      location_lat: null,
      location_lng: null,
    };

    it('«Café Progresso» (Porto) não vira «Casa Guedes Oliveiras»: fica not_found, sem upsert e com cache negativo', async () => {
      google.itemsText = [
        { placeId: 'g-guedes', name: 'Casa Guedes Oliveiras', lat: 41.146, lng: -8.611, types: ['restaurant', 'establishment'], photoReference: 'f' },
      ];
      sql(['FROM geography.cities', [cidadePorto]], ['FROM catalog.places', []], ['UPDATE itinerary.itinerary_stops', []]);
      const r = await servico().resolverParada(paradaPorto, [{ id: 'city-porto', name: 'Porto', lat: 41.15, lng: -8.61 }]);
      expect(r).toMatchObject({ stopId: 's-porto', placeId: null, fonte: 'not_found' });
      expect(catalogo.upserts).toHaveLength(0);
      const gravados = [...cache.store.values()].map((v) => JSON.parse(v.valor));
      expect(gravados).toEqual([{ notFound: true }]);
    });

    it('o Google devolve o certo e o errado juntos: liga só o de nome relevante', async () => {
      google.itemsText = [
        { placeId: 'g-guedes', name: 'Casa Guedes Oliveiras', lat: 41.146, lng: -8.611, types: ['restaurant'], photoReference: 'f' },
        { placeId: 'g-progresso', name: 'Café Progresso', lat: 41.147, lng: -8.612, types: ['cafe', 'establishment'], photoReference: null },
      ];
      sql(['FROM geography.cities', [cidadePorto]], ['FROM catalog.places', []], ['UPDATE itinerary.itinerary_stops', []]);
      const r = await servico().resolverParada(paradaPorto, [{ id: 'city-porto', name: 'Porto', lat: 41.15, lng: -8.61 }]);
      expect(r.fonte).toBe('google');
      expect((catalogo.upserts[0] as { externalId: string }).externalId).toBe('g-progresso');
    });

    it('lugar de nome igual mas em outra cidade/país não casa (proximidade da cidade do dia)', async () => {
      google.itemsText = [
        { placeId: 'g-aero', name: 'Torre de Belém', lat: -1.385, lng: -48.481, types: ['tourist_attraction'], photoReference: 'f' },
      ];
      const r = await servico().resolverParada({ ...parada, location_lat: null, location_lng: null }, [
        { id: 'city-lisboa', name: 'Lisboa', lat: 38.7, lng: -9.14 },
      ]);
      expect(r.fonte).toBe('not_found');
      expect(catalogo.upserts).toHaveLength(0);
    });

    describe('KAN-153 (QA 10564): parada sem lugar cujo nome só existe longe da cidade declarada', () => {
      const paradaRamiro = { ...paradaPorto, id: 's-ramiro-porto', title: 'Cervejaria Ramiro', location_name: 'Cervejaria Ramiro' };
      const destinosPorto = [{ id: 'city-porto', name: 'Porto', lat: 41.15, lng: -8.61 }];
      const rotas = (): Rota[] => [
        ['FROM geography.cities', [cidadePorto]],
        ['FROM catalog.places', []],
        ['UPDATE itinerary.itinerary_stops', []],
        ['DELETE FROM itinerary.itinerary_transfers', []],
        ['DELETE FROM itinerary.itinerary_stops', []],
      ];
      const deletes = () => query.mock.calls.filter((c) => String(c[0]).startsWith('DELETE')).map((c) => [String(c[0]), c[1]]);

      it('«Cervejaria Ramiro» marcada como Porto e o Google só a acha em Lisboa (274 km) → a parada é apagada (com as transferências)', async () => {
        google.itemsText = [
          { placeId: 'g-ramiro', name: 'Cervejaria Ramiro', lat: 38.7206, lng: -9.1356, types: ['restaurant', 'establishment'], photoReference: 'f' },
        ];
        sql(...rotas());
        const r = await servico().resolverParada(paradaRamiro, destinosPorto);
        expect(r).toMatchObject({ stopId: 's-ramiro-porto', placeId: null, fonte: 'not_found', removida: true });
        expect(catalogo.upserts).toHaveLength(0);
        expect(deletes()).toEqual([
          ['DELETE FROM itinerary.itinerary_transfers WHERE from_stop_id = $1 OR to_stop_id = $1', ['s-ramiro-porto']],
          ['DELETE FROM itinerary.itinerary_stops WHERE id = $1', ['s-ramiro-porto']],
        ]);
      });

      it('na dúvida mantém: nada relevante no Google, ou homónimo longe mas a menos de 150 km, ou parada com coordenadas', async () => {
        sql(...rotas());
        google.itemsText = [];
        expect((await servico().resolverParada(paradaRamiro, destinosPorto)).removida).toBeUndefined();
        cache.store.clear();
        // Braga (~50 km do Porto): fora do raio da cidade, mas é um bate-volta possível.
        google.itemsText = [{ placeId: 'g-braga', name: 'Cervejaria Ramiro', lat: 41.5454, lng: -8.4265, types: ['restaurant'] }];
        expect((await servico().resolverParada(paradaRamiro, destinosPorto)).removida).toBeUndefined();
        cache.store.clear();
        google.itemsText = [{ placeId: 'g-ramiro', name: 'Cervejaria Ramiro', lat: 38.7206, lng: -9.1356, types: ['restaurant'] }];
        expect((await servico().resolverParada({ ...paradaRamiro, location_lat: 41.14, location_lng: -8.61 }, destinosPorto)).removida).toBeUndefined();
        expect(deletes()).toEqual([]);
      });
    });

    it('«Transição para Belém» (viagem só Lisboa) nunca consulta Redis, catálogo nem Google', async () => {
      google.itemsText = [{ placeId: 'g-aero', name: 'Aeroporto Internacional de Belém', lat: -1.385, lng: -48.481, types: ['airport'] }];
      const r = await servico().resolverParada(
        { ...parada, id: 's-trans', title: 'Transição para Belém', location_name: null, style: 'outros' },
        [{ id: 'city-lisboa', name: 'Lisboa', lat: 38.7, lng: -9.14 }],
      );
      expect(r).toEqual({ stopId: 's-trans', placeId: null, fonte: 'not_found', buscasGoogle: 0 });
      expect(google.buscasText + google.buscasNearby).toBe(0);
      expect(catalogo.upserts).toHaveLength(0);
      expect(cache.store.size).toBe(0);
      const update = query.mock.calls.map((c) => String(c[0])).find((q) => q.includes('UPDATE itinerary.itinerary_stops'));
      expect(update).toContain("enrichment_status = 'ready'");
    });

    it('transições já gravadas (inclusive from = to e só pelo título) são limpas e saem da seleção do Google', async () => {
      await servico().resolverDoRoteiro('it-1');
      const sqls = query.mock.calls.map((c) => String(c[0]));
      const limpeza = sqls.find((q) => q.includes("SET enrichment_status = 'ready', place_id = NULL"))!;
      expect(limpeza).toContain('transi[cç][aã]o');
      const selecao = sqls.find((q) => q.includes('SELECT s.id, s.title'))!;
      expect(selecao).toContain('transi[cç][aã]o');
      expect(selecao).toMatch(/AND NOT \(\(COALESCE/);
    });

    it('hit do Redis com place que não confere (nome errado ou longe da cidade) é ignorado', async () => {
      await cache.set(chaveDe(), JSON.stringify({ placeId: 'p-errado', googlePlaceId: 'g' }), 100);
      sql(
        ['FROM geography.cities', [cidade]],
        ['FROM catalog.places WHERE id', [{ name: 'Casa Guedes Oliveiras', latitude: 38.69, longitude: -9.21 }]],
        ['UPDATE itinerary.itinerary_stops', []],
      );
      const r = await servico().resolverParada(parada);
      expect(r.fonte).not.toBe('redis');
      expect(r.placeId).toBeNull();
    });

    it('hit do catálogo longe da cidade (mesmo nome) é ignorado', async () => {
      sql(
        ['FROM geography.cities', [cidade]],
        ['FROM catalog.places', [{ id: 'p-longe', name: 'Torre de Belém', latitude: -1.385, longitude: -48.481, google_place_id: 'g' }]],
        ['UPDATE itinerary.itinerary_stops', []],
      );
      const r = await servico().resolverParada({ ...parada, location_lat: null, location_lng: null });
      expect(r.fonte).not.toBe('catalog');
    });

    it('KAN-192 (QA 10545, a): «Café Majestic» acha «Majestic Café» já no BD (0 Google), mesmo sem igualdade exata', async () => {
      sql(
        ['FROM geography.cities', [cidade]],
        ['FROM catalog.places', [{ id: 'p-maj', name: 'Majestic Café', latitude: 38.71, longitude: -9.14, google_place_id: 'ChIJmaj' }]],
        ['UPDATE itinerary.itinerary_stops', []],
      );
      const r = await servico().resolverParada({ ...parada, id: 's-maj', title: 'Café Majestic', location_name: null, location_lat: null, location_lng: null });
      expect(r).toEqual({ stopId: 's-maj', placeId: 'p-maj', fonte: 'catalog', buscasGoogle: 0 });
      expect(google.buscasText + google.buscasNearby).toBe(0);
    });

    it.each([
      ['Miradouro de Santa Catarina', 'Miradouro Santa Catarina'],
      ['Palácio de Cristal', 'Jardins do Palácio de Cristal'],
      ['Fundação de Serralves', 'Fundação Serralves'],
    ])('KAN-192 (QA 10545, a): «%s» acha «%s» no BD sem ir ao Google', async (titulo, nomeBd) => {
      sql(
        ['FROM geography.cities', [cidade]],
        ['FROM catalog.places', [{ id: 'p-bd', name: nomeBd, latitude: 38.71, longitude: -9.14, google_place_id: 'g' }]],
        ['UPDATE itinerary.itinerary_stops', []],
      );
      const r = await servico().resolverParada({ ...parada, id: 's-x', title: titulo, location_name: null, location_lat: null, location_lng: null });
      expect(r.fonte).toBe('catalog');
      expect(google.buscasText + google.buscasNearby).toBe(0);
    });

    it('KAN-192 (QA 10545, a): sem nome igual, os candidatos vêm da busca por palavra distintiva (não só dos 80 primeiros)', async () => {
      const rotas: [string, unknown][] = [
        ['FROM geography.cities', [cidade]],
        ['LIKE ANY', [{ id: 'p-maj', name: 'Majestic Café', latitude: 38.71, longitude: -9.14, google_place_id: 'g' }]],
        ['FROM catalog.places', []],
        ['UPDATE itinerary.itinerary_stops', []],
      ];
      sql(...rotas);
      const r = await servico().resolverParada({ ...parada, id: 's-maj', title: 'Café Majestic', location_name: null, location_lat: null, location_lng: null });
      expect(r.fonte).toBe('catalog');
      const porToken = query.mock.calls.find((c) => String(c[0]).includes('LIKE ANY'));
      expect(porToken?.[1]).toEqual(['city-lisboa', ['%majestic%']]);
    });

    it('KAN-192 (QA 10545, c): cidade da parada fora dos destinos e não resolvida NÃO herda o destino (Castelo de São Jorge × padaria do Porto)', async () => {
      google.itemsText = [{ placeId: 'ChIJpad', name: 'São Jorge Padaria e Pastelaria', lat: 41.15, lng: -8.61, types: ['bakery', 'establishment'] }];
      sql(['FROM geography.cities', []], ['FROM catalog.places', []], ['UPDATE itinerary.itinerary_stops', []]);
      const porto = { id: 'city-porto', name: 'Porto', lat: 41.15, lng: -8.61 };
      // Sem coordenadas da parada e sem cidade resolvida: não há viés, não chama o Google e não liga a padaria do Porto.
      const semCoord = await servico().resolverParada(
        { ...parada, id: 's-cast', title: 'Castelo de São Jorge', location_name: null, city: 'Lisboa', location_lat: null, location_lng: null },
        [porto],
      );
      expect(semCoord).toMatchObject({ fonte: 'not_found', placeId: null });
      expect(google.buscasText).toBe(0);
      expect(catalogo.upserts).toHaveLength(0);
    });

    it('KAN-192 (QA 10545, c): mesmo com o Google a devolver a padaria, «Castelo de São Jorge» não casa (tipo de lugar ausente)', async () => {
      google.itemsText = [{ placeId: 'ChIJpad', name: 'São Jorge Padaria e Pastelaria', lat: 38.71, lng: -9.13, types: ['bakery', 'establishment'] }];
      sql(['FROM geography.cities', []], ['FROM catalog.places', []], ['UPDATE itinerary.itinerary_stops', []]);
      const r = await servico().resolverParada({
        ...parada,
        id: 's-cast',
        title: 'Castelo de São Jorge',
        location_name: null,
        city: 'Lisboa',
        location_lat: 38.71,
        location_lng: -9.13,
      });
      expect(r.fonte).toBe('not_found');
      expect(catalogo.upserts).toHaveLength(0);
    });

    it('KAN-192 (QA 10545, c): a cidade fora dos destinos é procurada em geography.cities por nome (sem LIMIT 500)', async () => {
      sql(['FROM geography.cities', [cidade]], ['FROM catalog.places', []], ['UPDATE itinerary.itinerary_stops', []]);
      await servico().resolverParada(
        { ...parada, id: 's-t', title: 'Castelo de São Jorge', location_name: null, city: 'Lisbon', location_lat: null, location_lng: null },
        [{ id: 'city-porto', name: 'Porto', lat: 41.15, lng: -8.61 }],
      );
      const consulta = query.mock.calls.find((c) => String(c[0]).includes('FROM geography.cities'));
      expect(String(consulta?.[0])).not.toMatch(/LIMIT 500/);
      expect(consulta?.[1]).toEqual([['lisbon', 'lisboa']]);
    });

    it('a chave do cache usa o prefixo v3', async () => {
      expect(chaveDe()).toContain('roteiro:place:v3:');
    });

    it('KAN-335: SQL de candidatos exclui nomes com prefixo [', async () => {
      sql(['FROM catalog.places', []], ['UPDATE itinerary.itinerary_stops', []]);
      await servico().resolverParada(parada, [cidade]);
      const chamada = query.mock.calls.find((c) => String(c[0]).includes('FROM catalog.places') && String(c[0]).includes("NOT LIKE"));
      expect(chamada).toBeDefined();
      expect(String(chamada?.[0])).toContain("NOT LIKE '[%'");
    });
  });
});
