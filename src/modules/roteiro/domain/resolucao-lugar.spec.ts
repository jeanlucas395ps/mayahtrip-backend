import { describe, expect, it } from 'vitest';
import {
  PREFIXO_CACHE_LUGAR,
  chaveCacheRoteiroLugar,
  distanciaMetros,
  lugarERelevante,
  parseCacheLugar,
  resultadoSoLocalidade,
  similarText,
  similaridadePercentual,
} from './resolucao-lugar';

describe('resolucao-lugar', () => {
  it('monta chave roteiro:place:v1: com sha1 estável e coords a 3 casas', () => {
    const a = chaveCacheRoteiroLugar({
      nome: 'Torre de Belém',
      cityId: 'city-1',
      lat: 38.6916,
      lng: -9.216,
      idioma: 'pt-BR',
    });
    const b = chaveCacheRoteiroLugar({
      nome: '  TORRE de Belem ',
      cityId: 'city-1',
      lat: 38.69161,
      lng: -9.2164,
      idioma: 'PT-BR',
    });
    expect(a).toBe(b);
    expect(a.startsWith(PREFIXO_CACHE_LUGAR)).toBe(true);
    expect(a.slice(PREFIXO_CACHE_LUGAR.length)).toMatch(/^[a-f0-9]{40}$/);
  });

  it('AC-O4: recusa lugar não relacionado (similaridade < 40%) e aceita nome contido ou parecido', () => {
    expect(lugarERelevante('Torre de Belém', 'McDonald\'s Chicago')).toBe(false);
    expect(similaridadePercentual('torre de belem', 'mcdonalds chicago')).toBeLessThan(40);
    expect(lugarERelevante('Torre de Belém', 'Torre de Belém')).toBe(true);
    expect(lugarERelevante('Belém', 'Torre de Belém')).toBe(true);
    expect(similarText('torre de belem', 'torre de belem')).toBeGreaterThan(0);
  });

  it('descarta resultado que é só locality/political', () => {
    expect(resultadoSoLocalidade(['locality', 'political'])).toBe(true);
    expect(resultadoSoLocalidade(['locality', 'political', 'tourist_attraction'])).toBe(false);
    expect(resultadoSoLocalidade(['restaurant'])).toBe(false);
  });

  it('mede distância em metros e interpreta cache positivo/negativo', () => {
    expect(distanciaMetros(38.6916, -9.216, 38.6916, -9.216)).toBeLessThan(1);
    expect(distanciaMetros(38.6916, -9.216, 38.7223, -9.1393)).toBeGreaterThan(300);
    expect(parseCacheLugar(JSON.stringify({ notFound: true }))).toEqual({ notFound: true });
    expect(parseCacheLugar(JSON.stringify({ placeId: 'p1', googlePlaceId: 'g1' }))).toEqual({
      placeId: 'p1',
      googlePlaceId: 'g1',
    });
    expect(parseCacheLugar('lixo')).toBeNull();
  });
});
