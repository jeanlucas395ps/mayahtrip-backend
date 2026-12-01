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
});
