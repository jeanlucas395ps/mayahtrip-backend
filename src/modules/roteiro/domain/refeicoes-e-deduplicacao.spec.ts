import { describe, expect, it } from 'vitest';
import {
  chaveCanonicaLugar,
  classificarTipoAlimentacao,
  garantirRefeicoesDoDia,
  idsDeParadasDuplicadas,
} from './refeicoes-e-deduplicacao';
import type { AtividadeValida } from './geracao-dia';

function stop(overrides: Partial<AtividadeValida>): AtividadeValida {
  return {
    time: '09:00',
    title: 'Parada',
    description: null,
    city: 'Porto',
    style: 'atividades',
    durationMinutes: 75,
    estimatedCost: null,
    tips: [],
    locationName: null,
    locationAddress: null,
    locationLat: null,
    locationLng: null,
    transition: false,
    fromCity: null,
    toCity: null,
    transportMode: null,
    ...overrides,
  };
}

describe('KAN-334: refeicoes-e-deduplicacao', () => {
  it('AC-O3: cafés e docerias são sempre lanche e nunca substituem almoço ou jantar', () => {
    expect(classificarTipoAlimentacao('Almoço no Café de Flore', 'alimentacao', '12:30')).toBe('lanche');
    expect(classificarTipoAlimentacao('Almoço no Café Majestic', 'alimentacao', '13:00')).toBe('lanche');

    const res = garantirRefeicoesDoDia(
      [
        stop({ time: '09:30', title: 'Torre dos Clérigos' }),
        stop({ time: '12:30', title: 'Almoço no Café Majestic', style: 'alimentacao' }),
        stop({ time: '15:00', title: 'Ribeira' }),
      ],
      { cidadeDoDia: 'Porto', restaurantesDisponiveis: ['Taberna dos Mercadores', 'Cantinho do Avillez'] },
    );

    const cafe = res.find((a) => a.title.includes('Café Majestic'));
    expect(cafe?.title).toBe('Lanche no Café Majestic');
    expect(cafe?.time).toBe('16:00');
    const almocos = res.filter((a) => classificarTipoAlimentacao(a.title, a.style, a.time) === 'almoco');
    const jantares = res.filter((a) => classificarTipoAlimentacao(a.title, a.style, a.time) === 'jantar');
    expect(almocos).toHaveLength(1);
    expect(jantares).toHaveLength(1);
  });

  it('AC-O1: garante exatamente 1 almoço e 1 jantar por dia normal (remove jantares extras)', () => {
    const res = garantirRefeicoesDoDia(
      [
        stop({ time: '09:00', title: 'Duomo di Milano' }),
        stop({ time: '19:00', title: 'Jantar na Trattoria A', style: 'alimentacao' }),
        stop({ time: '20:30', title: 'Jantar na Trattoria B', style: 'alimentacao' }),
      ],
      { cidadeDoDia: 'Milão' },
    );

    const almocos = res.filter((a) => classificarTipoAlimentacao(a.title, a.style, a.time) === 'almoco');
    const jantares = res.filter((a) => classificarTipoAlimentacao(a.title, a.style, a.time) === 'jantar');
    expect(almocos).toHaveLength(1);
    expect(jantares).toHaveLength(1);
    expect(jantares[0].title).toBe('Jantar na Trattoria A');
  });

  it('AC-O2: chaveCanonicaLugar normaliza prefixos e idsDeParadasDuplicadas detecta placeId/googlePlaceId repetidos', () => {
    expect(chaveCanonicaLugar('Almoço no Time Out Market')).toBe(chaveCanonicaLugar('Jantar no Time Out Market'));
    expect(chaveCanonicaLugar('Visita ao Castello Sforzesco')).toBe(chaveCanonicaLugar('Castello Sforzesco'));

    const dup = idsDeParadasDuplicadas([
      { id: 's1', place_id: 'p-1', google_place_id: 'g-1', title: 'Time Out Market' },
      { id: 's2', place_id: 'p-2', google_place_id: 'g-2', title: 'Castello Sforzesco' },
      { id: 's3', place_id: 'p-1', google_place_id: 'g-1', title: 'Almoço no Time Out Market' },
      { id: 's4', place_id: 'p-3', google_place_id: 'g-2', title: 'Castelo Sforzesco' },
    ]);
    expect(dup).toEqual(['s3', 's4']);
  });
});

