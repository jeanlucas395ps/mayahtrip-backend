import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NominatimCliente } from './nominatim.cliente';

const opcoes = { lat: 0, lng: 0, idioma: '', limite: 5 };

const item = (extra: Record<string, unknown>) => ({
  osm_type: 'node',
  osm_id: 1,
  name: 'Lugar',
  lat: '0.1',
  lon: '0.1',
  category: 'tourism',
  type: 'museum',
  ...extra,
});

describe('NominatimCliente', () => {
  const fetchMock = vi.fn();
  const cliente = new NominatimCliente();

  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
  });
  afterEach(() => vi.unstubAllGlobals());

  const responde = (json: unknown, ok = true, status = 200) =>
    fetchMock.mockResolvedValueOnce({ ok, status, json: async () => json });

  it('texto vazio não chama a rede', async () => {
    expect(await cliente.buscar('   ', opcoes)).toEqual([]);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('monta a URL com limite ajustado e idioma padrão', async () => {
    responde([]);
    await cliente.buscar(' museu ', { ...opcoes, limite: 100 });
    const url = fetchMock.mock.calls[0][0] as URL;
    expect(url.searchParams.get('q')).toBe('museu');
    expect(url.searchParams.get('limit')).toBe('30');
    expect(url.searchParams.get('accept-language')).toBe('pt-BR');
    responde([]);
    await cliente.buscar('x', { ...opcoes, limite: 0, idioma: 'en' });
    expect((fetchMock.mock.calls[1][0] as URL).searchParams.get('limit')).toBe('3');
  });

  it('filtra o que não é POI e mapeia endereço', async () => {
    responde([
      item({ osm_id: 1, name: 'Museu', address: { road: 'Rua A', house_number: '10', town: 'Vila', country_code: 'br', suburb: 'Centro' }, display_name: 'Museu, Vila' }),
      item({ osm_id: 2, category: 'amenity', type: 'parking' }),
      item({ osm_id: 3, category: 'amenity', type: 'restaurant', name: undefined, display_name: 'Cantina, Rua' }),
      item({ osm_id: 4, category: 'building', type: 'house' }),
      item({ osm_id: 5, category: 'building', type: 'church', lat: '0.2' }),
      item({ osm_id: 6, category: 'natural', type: 'tree' }),
      item({ osm_id: 7, category: 'natural', type: 'beach', lat: '0.3' }),
      item({ osm_id: 8, category: 'craft', type: 'x', lat: '0.4' }),
      item({ osm_id: 9, category: 'highway', type: 'road', addresstype: 'road' }),
      item({ osm_id: 10, category: 'boundary', type: 'administrative', addresstype: 'city' }),
      item({ osm_id: 11, category: 'place', type: 'x' }),
      item({ osm_id: 12, category: undefined, class: 'leisure', type: 'park', lat: '0.5', address: { city: 'Cidade', village: 'v', neighbourhood: 'Bairro' } }),
      item({ osm_id: undefined }),
      item({ osm_type: undefined }),
      item({ name: '', display_name: undefined }),
      item({ lat: 'abc' }),
      item({ osm_id: 13, category: 'shop', type: 'x', lat: '0.6' }),
      item({ osm_id: 14, category: 'historic', type: 'x', lat: '0.7' }),
      item({ osm_id: 15, category: 'club', type: 'x', lat: '0.8' }),
    ]);
    const r = await cliente.buscar('algo', { ...opcoes, limite: 25 });
    expect(r.map((i) => i.osmId)).toEqual(['1', '3', '5', '7', '8', '12', '13', '14', '15']);
    expect(r[0]).toMatchObject({ cityName: 'Vila', countryCode: 'BR', neighborhood: 'Centro', line1: 'Rua A, 10', displayName: 'Museu, Vila' });
    expect(r[1].name).toBe('Cantina');
    expect(r[5]).toMatchObject({ cityName: 'Cidade', neighborhood: 'Bairro', line1: null, countryCode: null });
  });

  it('desempata por categoria quando a distância é igual e limita o total', async () => {
    responde([
      item({ osm_id: 1, category: 'building', type: 'church' }),
      item({ osm_id: 2, category: 'amenity', type: 'cafe' }),
      item({ osm_id: 3, category: 'tourism', type: 'x' }),
      item({ osm_id: 4, category: 'craft', type: 'x' }),
    ]);
    const r = await cliente.buscar('x', { ...opcoes, limite: 3 });
    expect(r.map((i) => i.osmId)).toEqual(['3', '2', '1']);
  });

  it('trata HTTP de erro, corpo não-lista e exceções', async () => {
    responde([], false, 429);
    expect(await cliente.buscar('x', opcoes)).toEqual([]);
    responde({ erro: true });
    expect(await cliente.buscar('x', opcoes)).toEqual([]);
    fetchMock.mockRejectedValueOnce(new Error('rede'));
    expect(await cliente.buscar('x', opcoes)).toEqual([]);
    fetchMock.mockRejectedValueOnce('texto');
    expect(await cliente.buscar('x', opcoes)).toEqual([]);
  });
});
