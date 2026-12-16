import { beforeEach, describe, expect, it, vi } from 'vitest';
import { idEstavelOsm } from '../domain/categoria-lugar';
import { textoCanonico } from '../domain/aliases-lugar';
import { CatalogoUseCase, LugarAusenteError, MidiaAusenteError, apresentarCatalogo, consultaComCidade } from './catalogo.use-case';
import { LugarBuscado } from '../domain/ports/catalogo.port';

const ID = '11111111-1111-4111-8111-111111111111';
const MIDIA = '22222222-2222-4222-8222-222222222222';

const pagina = (items: unknown[] = [], total = items.length) => ({ items, total, page: 1, pageSize: 50 });
const hit = (extra: Record<string, unknown> = {}) => ({ placeId: 'g1', name: 'Praça', lat: -23.55, lng: -46.63, types: ['park'], address: 'Rua X', rating: 4.5, userRatingsTotal: 9, photoReference: 'ph', ...extra });
const osm = (extra: Record<string, unknown> = {}) => ({ osmType: 'node', osmId: '1', name: 'Bar do Zé', lat: -23.56, lng: -46.64, classe: 'amenity', tipo: 'bar', cityName: 'SP', countryCode: 'BR', neighborhood: 'Centro', line1: 'Rua Y', displayName: 'Bar do Zé, SP', ...extra });

describe('consultaComCidade (KAN-214)', () => {
  it('junta o texto com a cidade e não duplica', () => {
    expect(consultaComCidade('', 'Budapeste')).toBe('Budapeste');
    expect(consultaComCidade('museu', 'Budapeste')).toBe('museu Budapeste');
    expect(consultaComCidade('Museu de Budapeste', 'Budapeste')).toBe('Museu de Budapeste');
    expect(consultaComCidade('museu', '')).toBe('museu');
  });
});

function lugar(parcial: Partial<LugarBuscado> & Pick<LugarBuscado, 'id' | 'name'>): LugarBuscado {
  return {
    slug: parcial.id,
    cityId: null,
    cityName: 'Roma',
    categories: [],
    categorySlug: null,
    averageRating: null,
    totalReviews: 0,
    mediaCount: 0,
    coverMediaId: null,
    ...parcial,
  };
}

describe('aliases (KAN-235)', () => {
  it('apelido em português ou inglês vira o nome local, e o resto fica', () => {
    expect(textoCanonico('coliseu')).toBe('Colosseo');
    expect(textoCanonico('Colosseum')).toBe('Colosseo');
    expect(textoCanonico('museu')).toBe('museu');
    expect(consultaComCidade(textoCanonico('torre eiffel'), 'Paris')).toBe('Tour Eiffel Paris');
  });

  it('a lista mostra o nome original, não a tradução', () => {
    const traduzido = lugar({ id: 'a', name: 'Colosseum', cityName: 'Roma', averageRating: 4, mediaCount: 1, coverMediaId: 'f' });
    const local = lugar({ id: 'b', name: 'Colosseo', cityName: 'Roma', averageRating: 5, mediaCount: 3, coverMediaId: 'g' });
    const lista = apresentarCatalogo([traduzido, local]);
    expect(lista).toHaveLength(1);
    expect(lista[0].name).toBe('Colosseo');
  });
});

describe('apresentarCatalogo (KAN-223)', () => {
  it('fica com a entrada mais completa e manda a incompleta para o fim', () => {
    const incompleto = lugar({
      id: 'a',
      name: 'Coliseu',
      averageRating: 0,
      categorySlug: 'outros',
      categories: [{ id: 'c', slug: 'outros', name: 'Outros e não identificados', parentId: null }],
    });
    const completo = lugar({
      id: 'b',
      name: 'Coliseu',
      averageRating: 4.7,
      mediaCount: 2,
      coverMediaId: 'foto',
      categorySlug: 'historico',
      categories: [{ id: 'h', slug: 'historico', name: 'Histórico', parentId: null }],
    });
    const outro = lugar({
      id: 'c',
      name: 'Trevi',
      averageRating: 4.5,
      categorySlug: 'atracao',
      categories: [{ id: 't', slug: 'atracao', name: 'Atração', parentId: null }],
    });
    const lista = apresentarCatalogo([incompleto, outro, completo]);
    expect(lista.map((item) => item.id)).toEqual(['b', 'c']);
  });
});

describe('CatalogoUseCase', () => {
  const catalogo = {
    buscar: vi.fn(),
    lugar: vi.fn(),
    chaveDeMidia: vi.fn(),
    urlExternaDeMidia: vi.fn(),
    idsPorOsm: vi.fn(),
    enfileirarUpsertOsm: vi.fn(),
    upsertDeOsm: vi.fn(),
    cidadeMaisProxima: vi.fn(),
  };
  const arquivos = { ler: vi.fn() };
  const google = { nearby: vi.fn(), textSearch: vi.fn(), detalhes: vi.fn(), foto: vi.fn(), urlFotoSeOk: vi.fn() };
  const osmCliente = { buscar: vi.fn() };
  const cache = { ler: vi.fn(), gravar: vi.fn(), lerPendente: vi.fn(), gravarPendente: vi.fn(), apagarPendente: vi.fn() };
  const dados = { query: vi.fn() };
  let uc: CatalogoUseCase;

  beforeEach(() => {
    for (const grupo of [catalogo, arquivos, google, osmCliente, cache, dados]) for (const m of Object.values(grupo)) m.mockReset();
    cache.ler.mockResolvedValue(null);
    catalogo.idsPorOsm.mockResolvedValue(new Map());
    catalogo.buscar.mockResolvedValue(pagina());
    dados.query.mockResolvedValue([]);
    uc = new CatalogoUseCase(catalogo as never, arquivos as never, google as never, osmCliente as never, cache as never, { topicPlaceUpsert: 'topico' } as never, dados as never);
  });

  describe('buscar', () => {
    it('devolve o cache quando existe', async () => {
      cache.ler.mockResolvedValueOnce(pagina([{ id: 'c', cityName: 'Lisboa' }]));
      // KAN-356: sem lat/lng a distância sai null.
      expect(await uc.buscar('x', 'en', 1, 10)).toEqual(pagina([{ id: 'c', cityName: 'Lisboa', distanceKm: null }]));
      expect(google.nearby).not.toHaveBeenCalled();
    });

    it('KAN-356: nearby sem coordenadas válidas retorna lista vazia (sem fallback para SP)', async () => {
      // coords 'zz'/'yy' são inválidas → sem fallback de SP → página vazia
      const r = await uc.buscar(undefined, 'xx', 'abc', '999', 'zz', 'yy');
      expect(google.nearby).not.toHaveBeenCalled();
      expect(r).toEqual({ items: [], total: 0, page: 1, pageSize: 50 });
    });

    it('nearby devolve hits Google com coordenadas válidas', async () => {
      google.nearby.mockResolvedValue({
        items: [hit(), hit({ placeId: 'g2', photoReference: null, rating: null, userRatingsTotal: null, address: null })],
        total: 2,
        temMais: false,
      });
      catalogo.cidadeMaisProxima.mockResolvedValue(null);
      catalogo.enfileirarUpsertOsm.mockRejectedValueOnce(new Error('outbox'));
      const r = await uc.buscar(undefined, 'xx', 'abc', '999', -23.5, -46.6);
      expect(google.nearby).toHaveBeenCalledWith(expect.objectContaining({ lat: -23.5, idioma: 'pt-BR', page: 1, pageSize: 50 }));
      expect(r.items).toHaveLength(1);
      expect(r.items[0]).toMatchObject({ source: 'google_places', cityName: null, name: 'Praça' });
      expect(catalogo.buscar).not.toHaveBeenCalled();
      expect(cache.gravarPendente).toHaveBeenCalledTimes(2);
      expect(cache.gravar).toHaveBeenCalledOnce();
      catalogo.enfileirarUpsertOsm.mockRejectedValueOnce('texto');
      await uc.buscar(undefined, 'en', 1, 5, 10, 20);
    });

    it('KAN-214: «Porto» sem coordenadas usa o Porto de Portugal, não São Paulo', async () => {
      dados.query.mockResolvedValueOnce([
        { nome: 'Porto', pais: 'Portugal', latitude: '41.1496', longitude: '-8.6109' },
      ]);
      google.textSearch.mockResolvedValue({
        items: [
          hit({ placeId: 'g-sp', name: 'Porto Geral', lat: -23.55, lng: -46.63 }),
          hit({ placeId: 'g-po', name: 'Torre dos Clérigos', lat: 41.145, lng: -8.614 }),
        ],
        total: 2,
        temMais: false,
      });
      catalogo.cidadeMaisProxima.mockImplementation(async (lat: number) =>
        lat < 0 ? { id: 'sp', name: 'São Paulo' } : { id: 'po', name: 'Porto' },
      );
      const r = await uc.buscar(undefined, 'pt-BR', 1, 50, undefined, undefined, null, 'Porto');
      expect(google.nearby).not.toHaveBeenCalled();
      expect(google.textSearch).toHaveBeenCalledWith(
        expect.objectContaining({ query: 'Porto, Portugal', lat: 41.1496, lng: -8.6109 }),
      );
      expect(r.items.map((item) => item.name)).toEqual(['Torre dos Clérigos']);
    });

    it('KAN-243: várias cidades juntam os lugares das duas; sem cidade, usa as da viagem', async () => {
      const tripId = '11111111-1111-4111-8111-111111111111';
      dados.query.mockImplementation(async (sql: string, params?: unknown[]) => {
        if (String(sql).includes('trip_destinations')) return [{ nome: 'Viena' }, { nome: 'Bratislava' }];
        if (String(sql).includes('lower(c.name)')) {
          const nome = String(params?.[0]);
          if (nome.toLowerCase() === 'viena') return [{ nome: 'Viena', pais: 'Áustria', latitude: '48.21', longitude: '16.37' }];
          return [{ nome: 'Bratislava', pais: 'Eslováquia', latitude: '48.14', longitude: '17.11' }];
        }
        return [];
      });
      google.textSearch.mockImplementation(async (opcoes: { lat: number }) => ({
        items: [hit({ placeId: opcoes.lat > 48.17 ? 'g-viena' : 'g-bratislava', lat: opcoes.lat, lng: opcoes.lat > 48.17 ? 16.37 : 17.11 })],
        total: 1,
        temMais: false,
      }));
      catalogo.cidadeMaisProxima.mockImplementation(async (lat: number) =>
        lat > 48.17 ? { id: 'v', name: 'Viena' } : { id: 'b', name: 'Bratislava' },
      );
      const duas = await uc.buscar('museu', 'pt-BR', 1, 10, undefined, undefined, null, ['Viena', 'Bratislava']);
      expect(duas.items.map((item) => item.cityName).sort()).toEqual(['Bratislava', 'Viena']);
      google.textSearch.mockClear();
      const todas = await uc.buscar('cafe', 'pt-BR', 1, 10, undefined, undefined, 'usuario', undefined, undefined, tripId);
      expect(google.textSearch).toHaveBeenCalledTimes(2);
      expect(todas.items.map((item) => item.cityName).sort()).toEqual(['Bratislava', 'Viena']);
    });

    it('KAN-214: cidade do dia vira text search, não nearby do GPS', async () => {
      google.textSearch.mockResolvedValue({ items: [hit({ name: 'Parlamento' })], total: 1, temMais: false });
      catalogo.cidadeMaisProxima.mockResolvedValue({ id: 'c-bud', name: 'Budapeste' });
      await uc.buscar(undefined, 'pt-BR', 1, 10, -23.55, -46.63, null, 'Budapeste');
      expect(google.nearby).not.toHaveBeenCalled();
      expect(google.textSearch).toHaveBeenCalledWith(expect.objectContaining({ query: 'Budapeste' }));
    });

    it('preenche cityId/cityName no nearby quando a geografia resolve', async () => {
      google.nearby.mockResolvedValue({ items: [hit()], total: 1, temMais: false });
      catalogo.cidadeMaisProxima.mockResolvedValue({ id: 'c-sp', name: 'São Paulo' });
      const r = await uc.buscar(undefined, 'pt-BR', 1, 10, -23.55, -46.63);
      expect(r.items[0]).toMatchObject({ cityId: 'c-sp', cityName: 'São Paulo', source: 'google_places' });
      expect(catalogo.upsertDeOsm).toHaveBeenCalledWith(expect.objectContaining({ cityId: 'c-sp', cityName: 'São Paulo' }));
    });

    it('cache devolve a página completa (itens sem cidade incluídos)', async () => {
      cache.ler.mockResolvedValueOnce(
        pagina([
          { id: 'ok', cityName: 'Lisboa' },
          { id: 'sem', cityName: null },
          { id: 'vazio', cityName: '  ' },
        ]),
      );
      const r = await uc.buscar('x', 'en', 1, 10);
      expect(r.items).toHaveLength(3);
      expect(r.total).toBe(3);
    });

    it('com texto usa text search e registra o sinal do usuário (só na página 1)', async () => {
      google.textSearch.mockResolvedValue({ items: [hit()], total: 1, temMais: false });
      catalogo.buscar.mockResolvedValue(pagina([{ id: 'l', cityName: 'SP' }]));
      osmCliente.buscar.mockResolvedValue([]);
      await uc.buscar('  pizza  ', 'es', 1, 10, 1, 2, 'u1');
      expect(google.textSearch).toHaveBeenCalledWith(expect.objectContaining({ query: 'pizza', idioma: 'es', lat: 1, lng: 2 }));
      await vi.waitFor(() => expect(dados.query).toHaveBeenCalledOnce());
      dados.query.mockClear();
      await uc.buscar('pizza', 'es', 2, 10, 1, 2, 'u1');
      await uc.buscar('p', 'es', 1, 10, 1, 2, 'u1');
      expect(dados.query).not.toHaveBeenCalled();
    });

    it('ignora falha ao gravar o sinal de busca', async () => {
      google.textSearch.mockResolvedValue({ items: [hit()], total: 1, temMais: false });
      catalogo.buscar.mockResolvedValue(pagina([{ id: 'l', cityName: 'SP' }]));
      osmCliente.buscar.mockResolvedValue([]);
      dados.query.mockRejectedValueOnce(new Error('db'));
      await uc.buscar('pizza', 'pt-BR', 1, 10, 1, 2, 'u1');
      dados.query.mockRejectedValueOnce('texto');
      await uc.buscar('pizza2', 'pt-BR', 1, 10, 1, 2, 'u1');
      await vi.waitFor(() => expect(dados.query).toHaveBeenCalledTimes(2));
    });

    it('sem resultado do Google e sem texto cai na base local e cacheia', async () => {
      google.nearby.mockResolvedValue({ items: [], total: 0, temMais: false });
      catalogo.buscar.mockResolvedValue(pagina([{ id: 'l', cityName: 'Rio' }]));
      expect(await uc.buscar('', 'pt-BR', 1, 10, -22.9, -43.2)).toEqual(pagina([{ id: 'l', cityName: 'Rio' }]));
      expect(cache.gravar).toHaveBeenCalledOnce();
    });

    it('com texto sem resultado do Google mescla a base local com o OSM (cidade opcional)', async () => {
      google.textSearch.mockResolvedValue({ items: [], total: 0, temMais: false });
      const local = { ...pagina([{ id: 'local-1', cityName: 'SP', distanceKm: 50 }], 1), pageSize: 10 };
      catalogo.buscar.mockResolvedValue(local);
      catalogo.cidadeMaisProxima.mockResolvedValue(null);
      osmCliente.buscar.mockResolvedValue([
        osm({ osmId: '1' }),
        osm({ osmId: '2' }),
        osm({ osmId: '3', cityName: undefined, countryCode: undefined, neighborhood: undefined, line1: undefined, displayName: undefined }),
        osm({ osmId: '2' }),
      ]);
      catalogo.idsPorOsm.mockResolvedValue(new Map([['node/2', 'local-1'], ['node/1', 'existente-1']]));
      catalogo.enfileirarUpsertOsm.mockRejectedValueOnce(new Error('x')).mockRejectedValueOnce('y');
      const r = await uc.buscar('bar', 'pt-BR', 1, 10);
      const ids = r.items.map((i) => i.id);
      expect(ids).toContain('local-1');
      expect(ids).toContain('existente-1');
      // osmId 3 sem cityName continua na lista (cidade opcional)
      expect(ids).toContain(idEstavelOsm('node', '3'));
      expect(r.items.find((i) => i.id === 'existente-1')).toMatchObject({ skeleton: true, source: 'osm', cityName: 'SP' });
    });

    it('KAN-179 (QA 10579): a cidade do hit OSM usa o município do Nominatim como dica', async () => {
      google.textSearch.mockResolvedValue({ items: [], total: 0, temMais: false });
      catalogo.buscar.mockResolvedValue({ ...pagina([], 0), pageSize: 10 });
      catalogo.cidadeMaisProxima.mockResolvedValue({ id: 'c-sp', name: 'São Paulo' });
      osmCliente.buscar.mockResolvedValue([
        osm({ osmId: '9', lat: -23.6004, lng: -46.728, cityName: 'São Paulo', displayName: 'Praça Cidade de Lisboa, Butantã, São Paulo, Brasil' }),
      ]);
      const r = await uc.buscar('Lisboa', 'pt-BR', 1, 10);
      expect(catalogo.cidadeMaisProxima).toHaveBeenCalledWith(-23.6004, -46.728, 'pt-BR', expect.stringContaining('São Paulo'));
      expect(r.items[0]).toMatchObject({ cityId: 'c-sp', cityName: 'São Paulo' });
      expect(catalogo.upsertDeOsm).toHaveBeenCalledWith(expect.objectContaining({ cityId: 'c-sp', cityName: 'São Paulo' }));
    });

    it('sem hits do OSM devolve só o local; páginas seguintes vão direto à base local', async () => {
      google.textSearch.mockResolvedValue({ items: [], total: 0, temMais: false });
      catalogo.buscar.mockResolvedValue(pagina([{ id: 'l', cityName: 'SP' }]));
      osmCliente.buscar.mockResolvedValue([]);
      expect(await uc.buscar('bar', 'pt-BR', 1, 10)).toEqual(pagina([{ id: 'l', cityName: 'SP', distanceKm: null }]));
      await uc.buscar('bar', 'pt-BR', 3, 10);
      expect(osmCliente.buscar).toHaveBeenCalledTimes(1);
      expect(catalogo.buscar).toHaveBeenLastCalledWith(expect.objectContaining({ page: 3 }));
    });
  });

  describe('lugar', () => {
    it('recusa id inválido e lugar desconhecido', async () => {
      await expect(uc.lugar('x', 'pt-BR')).rejects.toBeInstanceOf(LugarAusenteError);
      catalogo.lugar.mockResolvedValue(null);
      cache.lerPendente.mockResolvedValue(null);
      await expect(uc.lugar(ID, undefined)).rejects.toThrow('ausente');
    });

    it('devolve o lugar persistido', async () => {
      catalogo.lugar.mockResolvedValue({ id: ID });
      expect(await uc.lugar(ID, 'en')).toMatchObject({ id: ID, communityTips: [], galleryMedia: [] });
    });

    const pendenteOsm = { placeId: ID, provider: 'osm', externalId: 'node/1', osmType: 'node', osmId: '1', name: 'Bar', lat: 1, lng: 2, categorySlug: 'bar-e-vida-noturna', cityName: 'SP', countryCode: 'BR', neighborhood: 'Centro', line1: 'Rua', displayName: 'Bar' };

    it('promove o pendente (upsert síncrono) e devolve o lugar gravado', async () => {
      catalogo.lugar.mockResolvedValueOnce(null).mockResolvedValueOnce({ id: ID, gravado: true });
      cache.lerPendente.mockResolvedValue(pendenteOsm);
      expect(await uc.lugar(ID, 'pt-BR')).toMatchObject({ id: ID, gravado: true, communityTips: [] });
      expect(cache.apagarPendente).toHaveBeenCalledWith(ID);
    });

    it('cai na ficha esqueleto OSM quando o upsert falha', async () => {
      catalogo.lugar.mockResolvedValue(null);
      cache.lerPendente.mockResolvedValue(pendenteOsm);
      catalogo.upsertDeOsm.mockRejectedValueOnce(new Error('db'));
      const ficha = await uc.lugar(ID, 'pt-BR');
      expect(ficha).toMatchObject({ skeleton: true, source: 'osm', slug: 'osm-node-1', googlePlaceId: null });
      expect(ficha.addresses).toHaveLength(1);
      catalogo.upsertDeOsm.mockRejectedValueOnce('texto');
      cache.lerPendente.mockResolvedValue({ ...pendenteOsm, line1: null, neighborhood: null });
      expect((await uc.lugar(ID, 'pt-BR')).addresses).toEqual([]);
    });

    it('usa os detalhes do Google para pendentes do Google; sem detalhes cai no esqueleto', async () => {
      const pendenteGoogle = { ...pendenteOsm, provider: 'google_places', externalId: 'gp1', googlePhotoReference: 'ph', rating: 4, userRatingsTotal: 3 };
      catalogo.lugar.mockResolvedValue(null);
      cache.lerPendente.mockResolvedValue(pendenteGoogle);
      google.urlFotoSeOk.mockResolvedValue(null);
      google.detalhes.mockResolvedValue({
        placeId: 'gp1', name: 'Museu', address: 'Rua Z', lat: 1, lng: 2, rating: 5, userRatingsTotal: 10, types: ['museum'], phone: '1', website: 'w', description: 'd',
        photos: [{ reference: 'p1' }],
        reviews: [{ authorName: 'A', text: 'ótimo' }, { authorName: 'B', text: '  ' }, { authorName: 'C', text: null }],
      });
      const ficha = await uc.lugar(ID, 'pt-BR');
      expect(ficha).toMatchObject({ source: 'google_places', name: 'Museu', categorySlug: 'museu-e-arte', googlePhotoReference: 'p1' });
      expect(ficha.communityTips).toHaveLength(1);
      expect(ficha.addresses).toHaveLength(1);

      google.detalhes.mockResolvedValue({ placeId: 'gp2', name: 'Sem nada', lat: 1, lng: 2, types: [], photos: [], photoReference: 'ref' });
      const minima = await uc.lugar(ID, 'pt-BR');
      expect(minima).toMatchObject({ mediaCount: 0, googlePhotoReference: 'ref', addresses: [], communityTips: [], averageRating: null });

      google.detalhes.mockResolvedValue(null);
      expect(await uc.lugar(ID, 'pt-BR')).toMatchObject({ source: 'google_places', skeleton: false, googlePlaceId: 'gp1' });
    });
  });

  describe('midia e capa', () => {
    it('midia valida ids, chave e arquivo', async () => {
      await expect(uc.midia('x', MIDIA)).rejects.toBeInstanceOf(MidiaAusenteError);
      await expect(uc.midia(ID, 'x')).rejects.toBeInstanceOf(MidiaAusenteError);
      catalogo.chaveDeMidia.mockResolvedValueOnce(null);
      catalogo.urlExternaDeMidia.mockResolvedValueOnce(null);
      await expect(uc.midia(ID, MIDIA)).rejects.toBeInstanceOf(MidiaAusenteError);
      catalogo.chaveDeMidia.mockResolvedValue('k');
      arquivos.ler.mockResolvedValueOnce(null);
      catalogo.urlExternaDeMidia.mockResolvedValueOnce(null);
      await expect(uc.midia(ID, MIDIA)).rejects.toBeInstanceOf(MidiaAusenteError);
      arquivos.ler.mockResolvedValueOnce({ bytes: Buffer.from('x'), mime: 'image/png' });
      expect(await uc.midia(ID, MIDIA)).toMatchObject({ mime: 'image/png' });
    });

    it('capa recusa id inválido', async () => {
      await expect(uc.capa('x', undefined)).rejects.toBeInstanceOf(MidiaAusenteError);
    });

    it('capa usa a mídia local do lugar', async () => {
      catalogo.lugar.mockResolvedValue({ id: ID, name: 'L', coverMediaId: MIDIA });
      catalogo.chaveDeMidia.mockResolvedValue('k');
      arquivos.ler.mockResolvedValue({ bytes: Buffer.from('x'), mime: 'image/webp' });
      expect(await uc.capa(ID, 'pt-BR')).toMatchObject({ mime: 'image/webp' });
      catalogo.lugar.mockResolvedValue({ id: ID, name: 'L', coverMediaId: null, media: [{ id: MIDIA }] });
      expect(await uc.capa(ID, 'pt-BR')).toMatchObject({ mime: 'image/webp' });
    });

    it('capa cai na foto do Google usando a referência da referência externa', async () => {
      catalogo.lugar.mockResolvedValue({
        id: ID, name: 'L', coverMediaId: MIDIA,
        externalReferences: [{ provider: 'google_places', externalId: 'gp', providerMetadata: { googlePhotoReference: 'refX' } }],
      });
      catalogo.chaveDeMidia.mockResolvedValue(null);
      catalogo.urlExternaDeMidia.mockResolvedValue(null);
      google.foto.mockResolvedValue({ bytes: Buffer.from('f'), mime: 'image/jpeg' });
      expect(await uc.capa(ID, 'pt-BR')).toMatchObject({ mime: 'image/jpeg' });
      expect(google.foto).toHaveBeenCalledWith('refX', 800);
    });

    it('capa busca detalhes do Google quando não há mídia local', async () => {
      catalogo.lugar.mockResolvedValue({ id: ID, name: '', googlePlaceId: 'gp', categorySlug: 'restaurante' });
      google.detalhes.mockResolvedValue({ name: 'Nome', photos: [{ reference: 'r1' }] });
      google.foto.mockResolvedValueOnce({ bytes: Buffer.from('g'), mime: 'image/jpeg' });
      expect(await uc.capa(ID, 'pt-BR')).toMatchObject({ mime: 'image/jpeg' });
    });

    it('KAN-160: lugar existente sem foto real → MidiaAusenteError (404), nunca PNG 39752', async () => {
      catalogo.lugar.mockResolvedValue({ id: ID, name: 'Champ de Mars', categorySlug: 'monumento-e-historia' });
      google.detalhes.mockResolvedValue(null);
      google.foto.mockResolvedValue(null);
      await expect(uc.capa(ID, 'pt-BR')).rejects.toBeInstanceOf(MidiaAusenteError);
    });

    it('KAN-160: aceita provider google-places e photo_reference do seed', async () => {
      catalogo.lugar.mockResolvedValue({
        id: ID,
        name: 'Champ de Mars',
        coverMediaId: null,
        media: [],
        externalReferences: [
          {
            provider: 'google-places',
            externalId: 'ChIJB0gcnCBw5kcRHoIAPcTEApc',
            providerMetadata: { photo_reference: 'refSeed' },
          },
        ],
      });
      google.foto.mockResolvedValue({ bytes: Buffer.from('jpeg'), mime: 'image/jpeg' });
      expect(await uc.capa(ID, 'pt-BR')).toMatchObject({ mime: 'image/jpeg' });
      expect(google.foto).toHaveBeenCalledWith('refSeed', 800);
    });

    it('capa usa o pendente do cache quando o lugar não existe', async () => {
      catalogo.lugar.mockResolvedValue(null);
      cache.lerPendente.mockResolvedValue({
        provider: 'google_places',
        externalId: 'gp',
        name: 'Pend',
        googlePhotoReference: 'pr',
        categorySlug: 'outros',
      });
      google.foto.mockResolvedValue({ bytes: Buffer.from('f'), mime: 'image/jpeg' });
      expect(await uc.capa(ID, 'pt-BR')).toMatchObject({ mime: 'image/jpeg' });
      expect(google.foto).toHaveBeenCalledWith('pr', 800);

      cache.lerPendente.mockResolvedValue({ provider: 'google_places', externalId: 'gp', name: 'Pend', categorySlug: 'outros' });
      google.detalhes.mockResolvedValue(null);
      google.foto.mockResolvedValue(null);
      await expect(uc.capa(ID, 'pt-BR')).rejects.toBeInstanceOf(MidiaAusenteError);

      cache.lerPendente.mockResolvedValue({ provider: 'osm', name: 'Osm', categorySlug: 'cafe-e-doces' });
      await expect(uc.capa(ID, 'pt-BR')).rejects.toBeInstanceOf(MidiaAusenteError);

      cache.lerPendente.mockResolvedValue(null);
      await expect(uc.capa(ID, 'pt-BR')).rejects.toBeInstanceOf(MidiaAusenteError);
    });
  });
});
