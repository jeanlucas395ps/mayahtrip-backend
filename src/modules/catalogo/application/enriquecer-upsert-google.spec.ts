import { beforeEach, describe, expect, it, vi } from 'vitest';
import { enriquecerUpsertGoogle } from './enriquecer-upsert-google';

describe('enriquecerUpsertGoogle', () => {
  const detalhes = vi.fn();
  const urlFotoSeOk = vi.fn();
  const google = { detalhes, urlFotoSeOk } as never;

  const base = {
    placeId: 'p1',
    provider: 'google_places' as const,
    externalId: 'gp1',
    osmType: 'google',
    osmId: 'gp1',
    name: 'X',
    lat: 0,
    lng: 0,
    categorySlug: 'outros',
    cityName: null,
    countryCode: null,
    neighborhood: null,
    line1: null,
    displayName: null,
    idioma: 'pt-BR' as const,
  };

  beforeEach(() => {
    detalhes.mockReset();
    urlFotoSeOk.mockReset();
  });

  it('não altera payload OSM', async () => {
    const osm = { ...base, provider: 'osm' as const, externalId: 'node/1' };
    expect(await enriquecerUpsertGoogle(google, osm)).toEqual(osm);
    expect(detalhes).not.toHaveBeenCalled();
  });

  it('mantém payload se Details falhar', async () => {
    detalhes.mockResolvedValueOnce(null);
    expect(await enriquecerUpsertGoogle(google, base)).toEqual(base);
  });

  it('descarta fotos que não respondem 200', async () => {
    detalhes.mockResolvedValueOnce({
      placeId: 'gp1',
      name: 'Museu',
      lat: 1,
      lng: 2,
      types: ['museum'],
      address: 'Rua',
      phone: '1',
      website: 'https://x',
      description: 'd',
      rating: 5,
      userRatingsTotal: 2,
      priceLevel: 1,
      businessStatus: 'OPERATIONAL',
      photoReference: 'pr',
      photos: [{ reference: 'a' }, { reference: 'b' }],
      openingHoursWeekdayText: [],
      openingHoursPeriods: [],
      reviews: [],
    });
    urlFotoSeOk.mockResolvedValueOnce(null).mockResolvedValueOnce('https://cdn/b.jpg');
    const out = await enriquecerUpsertGoogle(google, base);
    expect(out.fotosValidadas).toEqual([{ url: 'https://cdn/b.jpg', reference: 'b', width: null, height: null }]);
    expect(out.googlePhotoReference).toBe('b');
    expect(out.description).toBe('d');
  });

  describe('quando o Google não traz um campo, mantém o que já estava no payload', () => {
    const minimo = { placeId: 'gp1', name: '', lat: 1, lng: 2, types: [], photos: [] };

    it('payload sem externalId nem provider Google não consulta o Google', async () => {
      const semId = { ...base, externalId: '' };
      expect(await enriquecerUpsertGoogle(google, semId)).toBe(semId);
      expect(detalhes).not.toHaveBeenCalled();
    });

    it('nome, endereço, nota, descrição, contato e horários caem nos valores do payload', async () => {
      detalhes.mockResolvedValueOnce(minimo);
      const payload = {
        ...base, name: 'Nome do payload', line1: 'Rua P', displayName: 'Exibição P', rating: 4, userRatingsTotal: 8, description: 'D', phone: '1', website: 'w',
        priceLevel: 2, businessStatus: 'OPERATIONAL', types: ['museum'], openingHoursWeekdayText: ['seg'], openingHoursPeriods: [], reviews: [],
      } as never;
      const r = await enriquecerUpsertGoogle(google, payload);
      expect(r).toMatchObject({
        name: 'Nome do payload', line1: 'Rua P', rating: 4, userRatingsTotal: 8, description: 'D', phone: '1', website: 'w', priceLevel: 2,
        businessStatus: 'OPERATIONAL', types: ['museum'], openingHoursWeekdayText: ['seg'], googlePhotoReference: null,
      });
      expect(r.displayName).toBe('Exibição P'); // nome vazio nos detalhes não apaga o texto de exibição
      expect(r.googleDetalheBruto).toMatchObject({ businessStatus: null, priceLevel: null, rating: null, openingHoursWeekdayText: [], reviewsCount: 0, photosCount: 0, fotosOk: 0 });
    });

    it('sem fotos nos detalhes usa a referência do payload; com photoReference nos detalhes, ela tem prioridade', async () => {
      urlFotoSeOk.mockResolvedValue('https://foto');
      detalhes.mockResolvedValueOnce(minimo);
      const doPayload = await enriquecerUpsertGoogle(google, { ...base, googlePhotoReference: 'ref-payload' });
      expect(urlFotoSeOk).toHaveBeenLastCalledWith('ref-payload', 800);
      expect(doPayload.googlePhotoReference).toBe('ref-payload');
      expect(doPayload.fotosValidadas).toEqual([{ url: 'https://foto', reference: 'ref-payload', width: null, height: null }]);

      detalhes.mockResolvedValueOnce({ ...minimo, photoReference: 'ref-detalhe' });
      const doDetalhe = await enriquecerUpsertGoogle(google, { ...base, googlePhotoReference: 'ref-payload' });
      expect(urlFotoSeOk).toHaveBeenLastCalledWith('ref-detalhe', 800);
      expect(doDetalhe.googlePhotoReference).toBe('ref-detalhe');
    });

    it('foto com dimensões conhecidas preserva largura e altura', async () => {
      urlFotoSeOk.mockResolvedValue('https://foto');
      detalhes.mockResolvedValueOnce({ ...minimo, photos: [{ reference: 'a', width: 640, height: 480 }, { reference: 'b' }] });
      const r = await enriquecerUpsertGoogle(google, base);
      expect(r.fotosValidadas).toEqual([
        { url: 'https://foto', reference: 'a', width: 640, height: 480 },
        { url: 'https://foto', reference: 'b', width: null, height: null },
      ]);
    });
  });
});
