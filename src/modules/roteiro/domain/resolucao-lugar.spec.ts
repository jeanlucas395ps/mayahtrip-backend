import { describe, expect, it } from 'vitest';
import {
  PREFIXO_CACHE_LUGAR,
  MAX_BUSCAS_TEXTO,
  DISTANCIA_BATE_VOLTA_MAX_KM,
  cidadeLongeDosDestinos,
  consultasDoLugar,
  nucleoDoLugar,
  tokensDistintivos,
  chaveCacheRoteiroLugar,
  distanciaMetros,
  lugarERelevante,
  lugarPertoDaCidade,
  tituloDeTransicao,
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

describe('KAN-192 (retrabalho 10456): relevância do nome e proximidade', () => {
  it('usa a v3 do cache (descarta os casamentos errados da v2)', () => {
    expect(PREFIXO_CACHE_LUGAR).toBe('roteiro:place:v3:');
  });

  it.each([
    ['Café Progresso', 'Casa Guedes Oliveiras', 'Porto'],
    ['Igreja de São Francisco', 'Igreja do Carmo', 'Porto'],
    ['Palácio da Bolsa', 'Restaurante O Comercial - Palácio da Bolsa', 'Porto'],
    ['Palácio de Cristal', 'Clínica Palácio de Cristal', 'Porto'],
    ['Ribeira', 'Monumento a Almeida Garrett', 'Porto'],
    ['Chiado', 'Kossies Cafe - Mouraria', 'Lisboa'],
    ['Bairro Alto', 'Ker alho bitoque abras', 'Lisboa'],
    ['Transição para Belém', 'Aeroporto Internacional de Belém', 'Lisboa'],
  ])('QA: «%s» não casa com «%s»', (parada, lugar, cidade) => {
    expect(lugarERelevante(parada, lugar, cidade)).toBe(false);
  });

  it.each([
    ['Cervejaria Ramiro', 'Cervejaria Ramiro', 'Lisboa'],
    ['Jantar na Cervejaria Ramiro', 'Cervejaria Ramiro', 'Lisboa'],
    ['Ramiro', 'Cervejaria Ramiro', 'Lisboa'],
    ['Torre de Belém', 'Torre de Belém', 'Lisboa'],
    ['Mosteiro dos Jerónimos', 'Mosteiro dos Jerónimos', 'Lisboa'],
    ['Palácio da Bolsa', 'Palácio da Bolsa', 'Porto'],
    ['Ribeira', 'Cais da Ribeira', 'Porto'],
    ['Café Majestic', 'Majestic Café', 'Porto'],
    ['Livraria Lello', 'Livraria Lello & Irmão', 'Porto'],
  ])('«%s» continua casando com «%s»', (parada, lugar, cidade) => {
    expect(lugarERelevante(parada, lugar, cidade)).toBe(true);
  });

  it('proximidade: Belém do Pará fica fora de Lisboa; sem coordenada do lugar, na dúvida não vincula', () => {
    const lisboa = { lat: 38.72, lng: -9.14 };
    expect(lugarPertoDaCidade(lisboa, { lat: 38.6916, lng: -9.216 })).toBe(true);
    expect(lugarPertoDaCidade(lisboa, { lat: -1.385, lng: -48.481 })).toBe(false);
    expect(lugarPertoDaCidade(lisboa, { lat: 38.8, lng: -9.38 })).toBe(true); // Sintra
    expect(lugarPertoDaCidade(lisboa, { lat: null, lng: null })).toBe(false);
    expect(lugarPertoDaCidade(null, { lat: -1.385, lng: -48.481 })).toBe(true); // sem referência não mede
  });

  it('tituloDeTransicao', () => {
    expect(tituloDeTransicao('Transição para Belém')).toBe(true);
    expect(tituloDeTransicao('  transicao de Lisboa para Porto')).toBe(true);
    expect(tituloDeTransicao('Torre de Belém')).toBe(false);
    expect(tituloDeTransicao(null)).toBe(false);
  });

  it('KAN-192 (QA 10545): o tipo de lugar da parada tem de estar no lugar («Castelo de São Jorge» ≠ padaria «São Jorge»)', () => {
    expect(lugarERelevante('Castelo de São Jorge', 'São Jorge Padaria e Pastelaria', 'Porto')).toBe(false);
    expect(lugarERelevante('Castelo de São Jorge', 'Castelo de São Jorge', 'Lisboa')).toBe(true);
    expect(lugarERelevante('Palácio de Cristal', 'Jardins do Palácio de Cristal', 'Porto')).toBe(true);
    expect(lugarERelevante('Café Majestic', 'Majestic Café', 'Porto')).toBe(true);
    expect(lugarERelevante('Miradouro de Santa Catarina', 'Miradouro Santa Catarina', 'Porto')).toBe(true);
    expect(lugarERelevante('Fundação de Serralves', 'Fundação Serralves', 'Porto')).toBe(true);
  });

  it('KAN-192 (QA 10545): cidadeLongeDosDestinos — Lisboa está longe do Porto (~274 km); Sintra não; sem coordenadas não mede', () => {
    const porto = [{ lat: 41.15, lng: -8.61 }];
    const lisboa = [{ lat: 38.72, lng: -9.14 }];
    const sintra = [{ lat: 38.8, lng: -9.38 }];
    expect(cidadeLongeDosDestinos(lisboa, porto)).toBe(true);
    expect(cidadeLongeDosDestinos(sintra, lisboa)).toBe(false);
    expect(cidadeLongeDosDestinos(lisboa, [...porto, ...lisboa])).toBe(false); // viagem Porto+Lisboa
    expect(cidadeLongeDosDestinos([], porto)).toBe(false);
    expect(cidadeLongeDosDestinos(lisboa, [])).toBe(false);
    expect(cidadeLongeDosDestinos([{ lat: null, lng: null }], porto)).toBe(false);
    expect(DISTANCIA_BATE_VOLTA_MAX_KM).toBe(150);
  });
});
