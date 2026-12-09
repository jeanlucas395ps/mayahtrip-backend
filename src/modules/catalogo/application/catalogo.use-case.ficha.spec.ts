import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { idEstavelGoogle } from '../domain/categoria-lugar';
import { CatalogoUseCase, MidiaAusenteError } from './catalogo.use-case';

const ID = '11111111-1111-4111-8111-111111111111';
const MIDIA = '22222222-2222-4222-8222-222222222222';

const gref = (providerMetadata: Record<string, unknown> | null, externalId = 'gp1') => ({ provider: 'google_places', externalId, providerMetadata });
const midia = (id: string, attribution: string | null, extra: Record<string, unknown> = {}) => ({ id, attribution, ...extra });
const pngGrande = Buffer.alloc(64, 1);

function resposta(corpo: Buffer, { ok = true, tipo = 'image/png; charset=x' as string | null } = {}) {
  return { ok, headers: { get: () => tipo }, arrayBuffer: async () => corpo.buffer.slice(corpo.byteOffset, corpo.byteOffset + corpo.byteLength) };
}

/** Ficha do lugar (enriquecimento com reviews, horários, galeria) e capa, com a base e o Google falsos nas portas. */
describe('CatalogoUseCase — ficha enriquecida, pendentes e capa', () => {
  const catalogo = { lugar: vi.fn(), chaveDeMidia: vi.fn(), urlExternaDeMidia: vi.fn(), upsertDeOsm: vi.fn() };
  const arquivos = { ler: vi.fn() };
  const google = { detalhes: vi.fn(), foto: vi.fn() };
  const cache = { lerPendente: vi.fn(), gravarPendente: vi.fn(), apagarPendente: vi.fn() };
  const dados = { query: vi.fn() };
  let uc: CatalogoUseCase;

  /** Reviews locais: primeira consulta devolve as linhas, a segunda, a contagem. */
  function reviewsLocais(linhas: unknown[], total: string | undefined = String(linhas.length)) {
    dados.query.mockImplementation(async (sql: string) => (sql.includes('count(*)') ? (total === undefined ? [] : [{ n: total }]) : linhas));
  }
  const ficha = async (lugar: Record<string, unknown>) => {
    catalogo.lugar.mockResolvedValue({ id: ID, mediaCount: 0, ...lugar });
    return uc.lugar(ID, 'pt-BR');
  };

  beforeEach(() => {
    for (const grupo of [catalogo, arquivos, google, cache, dados]) for (const m of Object.values(grupo)) m.mockReset();
    dados.query.mockResolvedValue([]);
    uc = new CatalogoUseCase(catalogo as never, arquivos as never, google as never, {} as never, cache as never, { topicPlaceUpsert: 't' } as never, dados as never);
  });
  afterEach(() => vi.unstubAllGlobals());

  describe('horários de funcionamento', () => {
    it('prefere os dos metadados da referência Google', async () => {
      const f = await ficha({ externalReferences: [gref({ openingHoursWeekdayText: ['seg: 9h'], detalhe: { openingHoursWeekdayText: ['ter: 9h'] } })], openingHoursWeekdayText: ['qua: 9h'] });
      expect(f.openingHoursWeekdayText).toEqual(['seg: 9h']);
    });

    it('depois os do detalhe, e por fim os já gravados no lugar', async () => {
      expect((await ficha({ externalReferences: [gref({ detalhe: { openingHoursWeekdayText: ['ter: 9h'] } })] })).openingHoursWeekdayText).toEqual(['ter: 9h']);
      expect((await ficha({ externalReferences: [gref({ openingHoursWeekdayText: [] })], openingHoursWeekdayText: ['qua: 9h'] })).openingHoursWeekdayText).toEqual(['qua: 9h']);
      expect((await ficha({ externalReferences: [gref(null)], openingHoursWeekdayText: undefined })).openingHoursWeekdayText).toBeUndefined();
    });
  });

  describe('dicas da comunidade', () => {
    it('reviews publicadas no app substituem as do Google e somam à contagem local', async () => {
      reviewsLocais(
        [
          { id: 'r1', user_id: 'u1', rating: '4', review_text: 'Ótimo', username: 'ana', display_name: 'Ana' },
          { id: 'r2', user_id: 'u2', rating: 'x', review_text: null, username: null, display_name: null },
        ],
        '7',
      );
      const f = await ficha({ localReviewsCount: 3, communityTips: [{ id: 'g', source: 'google_places' }], externalReferences: [gref({ reviews: [{ text: 'do google' }] })] });
      expect(dados.query.mock.calls[0][1]).toEqual([ID]);
      expect(f.localReviewsCount).toBe(7);
      expect(f.communityTips).toEqual([
        { id: 'r1', userId: 'u1', username: 'ana', displayName: 'Ana', content: 'Ótimo', rating: 4, relativeTime: null, source: 'mayahtrip', helpfulCount: 0, markedHelpfulByMe: false },
        { id: 'r2', userId: 'u2', username: null, displayName: null, content: '', rating: null, relativeTime: null, source: 'mayahtrip', helpfulCount: 0, markedHelpfulByMe: false },
      ]);
    });

    it('contagem menor ou ausente não reduz a contagem já gravada no lugar', async () => {
      reviewsLocais([], undefined);
      expect((await ficha({ localReviewsCount: 4 })).localReviewsCount).toBe(4);
      reviewsLocais([], 'abc');
      expect((await ficha({})).localReviewsCount).toBe(0);
    });

    it('sem reviews locais mantém as dicas do app que já vieram na ficha', async () => {
      reviewsLocais([]);
      const f = await ficha({ communityTips: [{ id: 'm', source: 'mayahtrip' }, { id: 'g', source: 'google_places' }] });
      expect(f.communityTips).toEqual([{ id: 'm', source: 'mayahtrip', helpfulCount: 0, markedHelpfulByMe: false }]);
    });

    it('sem nada local, usa até 5 reviews do Google com texto, com ids estáveis', async () => {
      const reviews = [
        { authorName: 'A', rating: 5, text: '  ótimo  ', relativeTime: 'há 1 mês' },
        { text: '   ' },
        { rating: 3, text: 'ok' },
        ...Array.from({ length: 6 }, (_, i) => ({ authorName: `X${i}`, text: `t${i}` })),
      ];
      const f = await ficha({ externalReferences: [gref({ reviews }, 'gpx')] });
      expect(f.communityTips).toHaveLength(5);
      expect(f.communityTips![0]).toEqual({
        id: idEstavelGoogle('review:gpx:0'), userId: idEstavelGoogle('reviewer:gpx:0'), username: null, displayName: 'A', content: 'ótimo', rating: 5, relativeTime: 'há 1 mês', source: 'google_places',
      });
      expect(f.communityTips![1]).toMatchObject({ displayName: null, content: 'ok', rating: 3, relativeTime: null });
      // O índice do id é o da lista já filtrada: reviews sem texto não deixam buraco.
      expect(f.communityTips![1].id).toBe(idEstavelGoogle('review:gpx:1'));
    });

    it('sem referência Google os ids dos reviews usam o id do lugar', async () => {
      const f = await ficha({ externalReferences: [{ provider: 'osm', externalId: 'n/1' }, gref({ reviews: [{ text: 'a' }] }, undefined as never)] });
      expect(f.communityTips).toHaveLength(1);
      const sem = await ficha({ externalReferences: undefined });
      expect(sem.communityTips).toEqual([]);
    });

    it('falha ao ler as reviews locais não derruba a ficha (erro ou valor não-Error)', async () => {
      dados.query.mockRejectedValueOnce(new Error('db'));
      expect((await ficha({ localReviewsCount: 2 })).localReviewsCount).toBe(2);
      dados.query.mockRejectedValueOnce('texto');
      expect((await ficha({})).communityTips).toEqual([]);
    });
  });

  describe('galeria', () => {
    const google12 = Array.from({ length: 14 }, (_, i) => midia(`g${i}`, 'Google Places'));
    const proprias = [midia('p1', null), midia('p2', 'Autor')];

    it('com reviews locais a galeria é só das mídias da comunidade', async () => {
      reviewsLocais([], '2');
      const f = await ficha({ media: [...proprias, ...google12] });
      expect(f.galleryMedia!.map((m) => m.id)).toEqual(['p1', 'p2']);
      expect(f.mediaCount).toBe(2);
    });

    it('sem reviews locais, as da comunidade vêm antes das do Google, limitadas a 12', async () => {
      const f = await ficha({ media: [...google12, ...proprias], mediaCount: 3 });
      expect(f.galleryMedia).toHaveLength(12);
      expect(f.galleryMedia!.slice(0, 2).map((m) => m.id)).toEqual(['p1', 'p2']);
      expect(f.mediaCount).toBe(12);
    });

    it('só com mídias do Google, mostra até 12; a contagem nunca diminui', async () => {
      const f = await ficha({ media: google12, mediaCount: 40 });
      expect(f.galleryMedia).toHaveLength(12);
      expect(f.mediaCount).toBe(40);
    });
  });

  describe('referência Google na ficha', () => {
    it('marca a origem como Google e usa o photoReference dos metadados', async () => {
      const f = await ficha({ source: 'osm', googlePlaceId: 'antigo', googlePhotoReference: 'antiga', externalReferences: [gref({ googlePhotoReference: 'nova' }, 'gp9')] });
      expect(f).toMatchObject({ source: 'google_places', googlePlaceId: 'gp9', googlePhotoReference: 'nova' });
    });

    it('sem referência preserva os dados do lugar', async () => {
      const f = await ficha({ source: 'osm', googlePlaceId: 'antigo', googlePhotoReference: 'antiga' });
      expect(f).toMatchObject({ source: 'osm', googlePlaceId: 'antigo', googlePhotoReference: 'antiga' });
      const vazio = await ficha({ source: 'osm' });
      expect(vazio).toMatchObject({ googlePlaceId: null, googlePhotoReference: null });
    });
  });

  describe('garantirNoBanco', () => {
    const osm = { placeId: ID, provider: 'osm', externalId: 'node/1', osmType: 'node', osmId: '1', name: 'Bar', lat: 1, lng: 2 };

    it('id inválido → false, sem tocar na base', async () => {
      expect(await uc.garantirNoBanco('x')).toBe(false);
      expect(catalogo.lugar).not.toHaveBeenCalled();
    });

    it('lugar já gravado → true sem upsert', async () => {
      catalogo.lugar.mockResolvedValue({ id: ID });
      expect(await uc.garantirNoBanco(ID, 'en')).toBe(true);
      expect(catalogo.lugar).toHaveBeenCalledWith(ID, 'en');
      expect(catalogo.upsertDeOsm).not.toHaveBeenCalled();
    });

    it('sem pendente no cache → false', async () => {
      catalogo.lugar.mockResolvedValue(null);
      cache.lerPendente.mockResolvedValue(null);
      expect(await uc.garantirNoBanco(ID)).toBe(false);
    });

    it('promove o pendente OSM, limpa o cache e confirma que o lugar existe', async () => {
      catalogo.lugar.mockResolvedValueOnce(null).mockResolvedValueOnce({ id: ID });
      cache.lerPendente.mockResolvedValue(osm);
      expect(await uc.garantirNoBanco(ID)).toBe(true);
      expect(catalogo.upsertDeOsm).toHaveBeenCalledWith(osm);
      expect(cache.apagarPendente).toHaveBeenCalledWith(ID);
    });

    it('promove o pendente do Google enriquecendo com os detalhes', async () => {
      catalogo.lugar.mockResolvedValueOnce(null).mockResolvedValueOnce({ id: ID });
      cache.lerPendente.mockResolvedValue({ ...osm, provider: 'google_places', externalId: 'gp1', idioma: 'es' });
      google.detalhes.mockResolvedValue({ placeId: 'gp1', name: 'Museu Detalhado', lat: 1, lng: 2, types: ['museum'], photos: [] });
      expect(await uc.garantirNoBanco(ID)).toBe(true);
      expect(google.detalhes).toHaveBeenCalledWith('gp1', 'es');
      expect(catalogo.upsertDeOsm).toHaveBeenCalledOnce();
    });

    it('upsert que falha (Error ou valor qualquer) → false e o pendente continua no cache', async () => {
      catalogo.lugar.mockResolvedValue(null);
      cache.lerPendente.mockResolvedValue(osm);
      catalogo.upsertDeOsm.mockRejectedValueOnce(new Error('db'));
      expect(await uc.garantirNoBanco(ID)).toBe(false);
      catalogo.upsertDeOsm.mockRejectedValueOnce('texto');
      expect(await uc.garantirNoBanco(ID)).toBe(false);
      expect(cache.apagarPendente).not.toHaveBeenCalled();
    });

    it('upsert sem erro mas lugar ainda ausente → false', async () => {
      catalogo.lugar.mockResolvedValue(null);
      cache.lerPendente.mockResolvedValue(osm);
      expect(await uc.garantirNoBanco(ID)).toBe(false);
    });
  });

  describe('ficha do Google montada dos detalhes (lugar só no cache)', () => {
    it('limita a 5 dicas com texto e copia endereço, telefone, site e foto', async () => {
      catalogo.lugar.mockResolvedValue(null);
      cache.lerPendente.mockResolvedValue({ placeId: ID, provider: 'google_places', externalId: 'gp1', name: 'P', lat: 1, lng: 2, categorySlug: 'x' });
      catalogo.upsertDeOsm.mockRejectedValue(new Error('db'));
      google.detalhes.mockResolvedValue({
        placeId: 'gp1', name: 'Museu', lat: 1, lng: 2, types: ['museum'], photos: [{ reference: 'p1' }, { reference: 'p2' }], address: 'Rua A, 1',
        reviews: [{ authorName: 'A', text: 'a', rating: 4, relativeTime: 'ontem' }, { authorName: 'B', text: null }, ...Array.from({ length: 6 }, (_, i) => ({ authorName: `N${i}`, text: `t${i}` }))],
      });
      const f = await uc.lugar(ID, 'pt-BR');
      expect(f.communityTips).toHaveLength(5);
      expect(f.communityTips![0]).toMatchObject({ displayName: 'A', rating: 4, relativeTime: 'ontem', source: 'google_places' });
      expect(f).toMatchObject({ mediaCount: 2, googlePhotoReference: 'p1', skeleton: false });
      expect(f.addresses).toHaveLength(1);
    });
  });

  describe('capa por download externo', () => {
    it('baixa a imagem externa da mídia e usa o content-type sem o charset', async () => {
      catalogo.lugar.mockResolvedValue({ id: ID, name: 'L', media: [{ id: MIDIA, externalUrl: 'https://img/x.png' }] });
      catalogo.chaveDeMidia.mockResolvedValue(null);
      catalogo.urlExternaDeMidia.mockResolvedValue('https://img/x.png');
      const fetchFalso = vi.fn().mockResolvedValue(resposta(pngGrande));
      vi.stubGlobal('fetch', fetchFalso);
      const capa = await uc.capa(ID, 'pt-BR');
      expect(capa).toEqual({ bytes: pngGrande, mime: 'image/png' });
      expect(fetchFalso).toHaveBeenCalledWith('https://img/x.png', expect.objectContaining({ redirect: 'follow' }));
    });

    it('sem content-type assume JPEG', async () => {
      catalogo.chaveDeMidia.mockResolvedValue(null);
      catalogo.urlExternaDeMidia.mockResolvedValue('https://img/x');
      vi.stubGlobal('fetch', vi.fn().mockResolvedValue(resposta(pngGrande, { tipo: null })));
      expect(await uc.midia(ID, MIDIA)).toMatchObject({ mime: 'image/jpeg' });
    });

    it.each([
      ['status de erro', () => resposta(pngGrande, { ok: false })],
      ['corpo pequeno demais para ser imagem', () => resposta(Buffer.alloc(10))],
    ])('%s → mídia ausente', async (_nome, fabricar) => {
      catalogo.chaveDeMidia.mockResolvedValue(null);
      catalogo.urlExternaDeMidia.mockResolvedValue('https://img/x');
      vi.stubGlobal('fetch', vi.fn().mockResolvedValue(fabricar()));
      await expect(uc.midia(ID, MIDIA)).rejects.toBeInstanceOf(MidiaAusenteError);
    });

    it('falha de rede → mídia ausente, e a capa segue para o Google', async () => {
      vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('timeout')));
      catalogo.chaveDeMidia.mockResolvedValue(null);
      catalogo.urlExternaDeMidia.mockResolvedValue('https://img/x');
      await expect(uc.midia(ID, MIDIA)).rejects.toBeInstanceOf(MidiaAusenteError);

      catalogo.lugar.mockResolvedValue({ id: ID, name: 'L', media: [{ id: MIDIA, externalUrl: 'https://img/x' }], googlePhotoReference: 'ref' });
      google.foto.mockResolvedValue({ bytes: pngGrande, mime: 'image/jpeg' });
      expect(await uc.capa(ID, 'pt-BR')).toMatchObject({ mime: 'image/jpeg' });
      expect(google.foto).toHaveBeenCalledWith('ref', 800);
    });
  });

  describe('KAN-276 enriquecimento sob demanda', () => {
    const vazio = {
      id: ID,
      name: 'Cafe',
      latitude: 1,
      longitude: 2,
      categorySlug: 'cafe',
      googlePlaceId: 'gp1',
      addresses: [],
      openingHours: [],
      openingHoursWeekdayText: [],
      externalReferences: [gref({})],
    };

    it('grava horário e endereço do Places e devolve a ficha nova', async () => {
      catalogo.lugar
        .mockResolvedValueOnce(vazio)
        .mockResolvedValueOnce({
          ...vazio,
          addresses: [{ line1: 'Rua 1', neighborhood: null }],
          openingHoursWeekdayText: ['seg: 9–18'],
          externalReferences: [gref({ openingHoursWeekdayText: ['seg: 9–18'] })],
        });
      google.detalhes.mockResolvedValue({
        placeId: 'gp1',
        name: 'Cafe',
        lat: 1,
        lng: 2,
        types: ['cafe'],
        photos: [],
        address: 'Rua 1',
        openingHoursWeekdayText: ['seg: 9–18'],
        openingHoursPeriods: [],
      });
      catalogo.upsertDeOsm.mockResolvedValue(ID);

      const ficha = await uc.lugar(ID, 'pt-BR', { refresh: true });

      expect(catalogo.upsertDeOsm).toHaveBeenCalledWith(
        expect.objectContaining({ line1: 'Rua 1', openingHoursWeekdayText: ['seg: 9–18'] }),
      );
      expect(ficha.openingHoursWeekdayText).toEqual(['seg: 9–18']);
      expect(ficha.addresses?.[0]?.line1).toBe('Rua 1');
    });

    it('falha do Places não estoura e fica em cache por 24 h', async () => {
      catalogo.lugar.mockResolvedValue(vazio);
      google.detalhes.mockRejectedValue(new Error('places'));

      const ficha = await uc.lugar(ID, 'pt-BR', { refresh: true });

      expect(ficha.name).toBe('Cafe');
      expect(cache.gravarPendente).toHaveBeenCalledWith(`ficha-vazia:${ID}`, { vazio: true }, 24 * 60 * 60);
      expect(catalogo.upsertDeOsm).not.toHaveBeenCalled();
    });

    it('não chama o Places de novo dentro do cache negativo', async () => {
      catalogo.lugar.mockResolvedValue(vazio);
      cache.lerPendente.mockResolvedValue({ vazio: true });

      await uc.lugar(ID, 'pt-BR', { refresh: true });

      expect(google.detalhes).not.toHaveBeenCalled();
    });
  });
});
