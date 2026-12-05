import { describe, expect, it } from 'vitest';
import {
  PREFIXO_CACHE_LUGAR,
  MAX_BUSCAS_TEXTO,
  consultasDoLugar,
  nucleoDoLugar,
  tokensDistintivos,
  chaveCacheRoteiroLugar,
  distanciaMetros,
  lugarERelevante,
  parseCacheLugar,
  resultadoSoLocalidade,
  similarText,
  similaridadePercentual,
} from './resolucao-lugar';

describe('resolucao-lugar', () => {
  it('monta chave roteiro:place:v2: (KAN-192 retrabalho) com sha1 estável e coords a 3 casas', () => {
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
    // KAN-192 retrabalho: bairro tem foto e coordenadas, é parada válida.
    expect(resultadoSoLocalidade(['neighborhood', 'political'])).toBe(false);
    expect(resultadoSoLocalidade(['sublocality_level_1', 'political'])).toBe(false);
  });

  describe('KAN-192 retrabalho (QA 10422): frases da IA → lugar real', () => {
    it('nucleoDoLugar tira refeição/verbo e conectores (pt, en, es)', () => {
      expect(nucleoDoLugar('Café da Manhã na Fábrica Coffee Roasters')).toBe('Fábrica Coffee Roasters');
      expect(nucleoDoLugar('Jantar no Restaurante Ramiro')).toBe('Restaurante Ramiro');
      expect(nucleoDoLugar('Passeio pela Ribeira do Porto')).toBe('Ribeira do Porto');
      expect(nucleoDoLugar('Almoço na Ribeira')).toBe('Ribeira');
      expect(nucleoDoLugar('Visita à Torre de Belém')).toBe('Torre de Belém');
      expect(nucleoDoLugar('Dinner at Time Out Market')).toBe('Time Out Market');
      expect(nucleoDoLugar('Cena en Casa Lucio')).toBe('Casa Lucio');
      expect(nucleoDoLugar('Torre de Belém')).toBe('Torre de Belém');
      expect(nucleoDoLugar('Tasca do Chico')).toBe('Tasca do Chico');
    });

    it('lugarERelevante aceita o lugar real pelos tokens distintivos e recusa o que não tem relação', () => {
      expect(lugarERelevante('Jantar no Restaurante Ramiro', 'Cervejaria Ramiro', 'Lisboa')).toBe(true);
      expect(lugarERelevante('Café da Manhã na Fábrica Coffee Roasters', 'Fábrica Coffee Roasters', 'Lisboa')).toBe(true);
      expect(lugarERelevante('Passeio pela Ribeira do Porto', 'Ribeira', 'Porto')).toBe(true);
      expect(lugarERelevante('Jantar no Restaurante Ramiro', 'Pingo Doce', 'Lisboa')).toBe(false);
      expect(lugarERelevante('Torre de Belém', "McDonald's Chicago", 'Lisboa')).toBe(false);
      expect(tokensDistintivos('Restaurante Típico do Porto', 'Porto')).toEqual([]);
    });

    it('consultasDoLugar: nome do lugar, núcleo + cidade, título — sem repetidas e no máximo 3', () => {
      expect(consultasDoLugar({ locationName: 'Torre de Belém', title: 'Visita à Torre de Belém', cidade: 'Lisboa' })).toEqual([
        'Torre de Belém',
        'Torre de Belém Lisboa',
        'Visita à Torre de Belém',
      ]);
      expect(consultasDoLugar({ locationName: null, title: 'Jantar no Restaurante Ramiro', cidade: 'Lisboa' })).toEqual([
        'Restaurante Ramiro Lisboa',
        'Restaurante Ramiro',
        'Jantar no Restaurante Ramiro',
      ]);
      expect(consultasDoLugar({ locationName: 'Ribeira do Porto', title: 'x', cidade: 'Porto' })[0]).toBe('Ribeira do Porto');
      expect(consultasDoLugar({ locationName: 'a b c d', title: 'e f g h', cidade: 'Z' }).length).toBeLessThanOrEqual(MAX_BUSCAS_TEXTO);
    });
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
