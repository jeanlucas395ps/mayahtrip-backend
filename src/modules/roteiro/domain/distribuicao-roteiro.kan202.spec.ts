import { describe, expect, it } from 'vitest';
import { planejarParadasDoCatalogo, redistribuirParadasSugeridas, type CandidatoParada } from './distribuicao-roteiro';

// KAN-202 (QA 11056, critério 3): a distribuição não fixa mais um destino exclusivo por dia.
const destinos = [
  { id: 'd-bud', cityId: 'c-bud', cityName: 'Budapeste' },
  { id: 'd-vie', cityId: 'c-vie', cityName: 'Viena' },
];

describe('KAN-202: dia multi-cidade na distribuição', () => {
  it('redistribuir respeita o dia pedido pela IA mesmo quando a cidade da parada não é o overnight do dia', () => {
    // 4 dias → overnight sugerido [Bud, Bud, Vie, Vie]; a IA põe Viena já na tarde do dia 2.
    const plano = redistribuirParadasSugeridas({
      dias: 4,
      ritmo: 'moderado',
      destinos,
      stops: [
        { dayNumber: 1, title: 'Parlamento', cityName: 'Budapeste' },
        { dayNumber: 2, title: 'Ponte das Correntes', cityName: 'Budapeste' },
        { dayNumber: 2, title: 'Palácio de Schönbrunn', cityName: 'Viena' },
      ],
    });
    const dia2 = plano.filter((p) => p.dayNumber === 2);
    expect(dia2.map((p) => p.cityName)).toEqual(['Budapeste', 'Viena']);
    expect(plano.find((p) => p.title === 'Palácio de Schönbrunn')?.dayNumber).toBe(2);
  });

  it('redistribuir ainda usa o overnight como preferência quando a IA não indica dia', () => {
    const plano = redistribuirParadasSugeridas({
      dias: 4,
      ritmo: 'moderado',
      destinos,
      stops: [{ title: 'Ópera de Viena', cityName: 'Viena' }],
    });
    expect([3, 4]).toContain(plano[0].dayNumber);
  });

  it('catálogo: no dia de troca de cidade, a manhã fica na cidade de partida e o resto na de chegada', () => {
    const cand = (cidade: string, cityId: string, n: number): CandidatoParada[] =>
      Array.from({ length: n }, (_, i) => ({ placeId: `${cityId}-${i}`, title: `${cidade} ${i}`, cityId, cityName: cidade }));
    const plano = planejarParadasDoCatalogo({
      dias: 4,
      ritmo: 'tranquilo',
      destinos,
      candidatosPorCidade: new Map([
        ['c-bud', cand('Budapeste', 'c-bud', 20)],
        ['c-vie', cand('Viena', 'c-vie', 20)],
      ]),
    });
    const dia3 = plano.filter((p) => p.dayNumber === 3).sort((a, b) => a.sortOrder - b.sortOrder);
    const cidades = dia3.map((p) => (p.placeId!.startsWith('c-bud') ? 'Budapeste' : 'Viena'));
    expect(cidades[0]).toBe('Budapeste');
    expect(cidades.slice(1).every((c) => c === 'Viena')).toBe(true);
    expect(cidades.length).toBeGreaterThan(1);
    // dias que não são de troca continuam numa cidade só
    const dia2 = plano.filter((p) => p.dayNumber === 2);
    expect(dia2.every((p) => p.placeId!.startsWith('c-bud'))).toBe(true);
    // nenhum lugar repetido
    const ids = plano.map((p) => p.placeId);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
