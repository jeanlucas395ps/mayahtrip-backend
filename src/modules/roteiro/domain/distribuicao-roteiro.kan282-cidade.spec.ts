import { describe, expect, it } from 'vitest';
import { instrucaoTitulosSugeridos, redistribuirParadasSugeridas, tetoParadasPorDia, type CandidatoParada } from './distribuicao-roteiro';

// KAN-282 (QA 11123): moderado com Lisboa, Porto e Paris em 7 dias.
const destinos = [
  { id: 'd-lis', cityId: 'c-lis', cityName: 'Lisboa' },
  { id: 'd-por', cityId: 'c-por', cityName: 'Porto' },
  { id: 'd-par', cityId: 'c-par', cityName: 'Paris' },
];

describe('KAN-282: teto do prompt e cidade de cada dia', () => {
  it('o prompt de títulos usa tetoParadasPorDia, sem número fixo, e diz a cidade de cada dia', () => {
    const texto = instrucaoTitulosSugeridos({
      dias: 7,
      ritmo: 'equilibrado',
      cidadesPorDia: ['Lisboa', 'Lisboa', 'Lisboa', 'Porto', 'Porto', 'Paris', 'Paris'],
    });
    expect(tetoParadasPorDia('equilibrado')).toBe(10);
    expect(texto).toContain('no máximo 10 paradas por dia');
    expect(texto).not.toMatch(/no máximo [36] paradas/);
    expect(texto).toContain('Dia 6: Paris');
    expect(texto).toContain('Dia 7: Paris');
    expect(texto).toContain('transição entre cidades não conta');
    expect(instrucaoTitulosSugeridos({ dias: 2, ritmo: 'tranquilo', cidadesPorDia: [] })).toContain('no máximo 6 paradas');
    expect(instrucaoTitulosSugeridos({ dias: 2, ritmo: 'intenso', cidadesPorDia: [] })).toContain('no máximo 14 paradas');
  });

  it('paradas que sobram de Lisboa e Porto não vão para os dias de Paris', () => {
    const stops = [
      ...Array.from({ length: 40 }, (_, i) => ({ dayNumber: 6, title: 'Lisboa ' + i, cityName: 'Lisboa' })),
      ...Array.from({ length: 30 }, (_, i) => ({ dayNumber: 7, title: 'Porto ' + i, cityName: 'Porto' })),
    ];
    const plano = redistribuirParadasSugeridas({ dias: 7, ritmo: 'equilibrado', destinos, stops });
    const diasParis = plano.filter((p) => p.dayNumber >= 6);
    expect(diasParis.every((p) => p.cityName === 'Paris')).toBe(true);
    for (let d = 1; d <= 5; d += 1) {
      expect(plano.filter((p) => p.dayNumber === d).length).toBeLessThanOrEqual(10);
    }
  });

  it('dia de Paris sem sugestão da IA completa com lugares de Paris do catálogo, até o alvo', () => {
    const catalogo: CandidatoParada[] = [
      ...Array.from({ length: 30 }, (_, i) => ({ placeId: 'par-' + i, title: 'Paris lugar ' + i, cityId: 'c-par', cityName: 'Paris' })),
      ...Array.from({ length: 5 }, (_, i) => ({ placeId: 'lis-' + i, title: 'Lisboa cat ' + i, cityId: 'c-lis', cityName: 'Lisboa' })),
    ];
    const plano = redistribuirParadasSugeridas({
      dias: 7,
      ritmo: 'equilibrado',
      destinos,
      stops: [{ dayNumber: 1, title: 'Torre de Belém', cityName: 'Lisboa' }],
      candidatosCatalogo: catalogo,
    });
    for (const dia of [6, 7]) {
      const doDia = plano.filter((p) => p.dayNumber === dia);
      expect(doDia.length).toBe(10);
      expect(doDia.every((p) => p.cityName === 'Paris' && p.placeId?.startsWith('par-'))).toBe(true);
    }
    const placeIds = plano.map((p) => p.placeId).filter(Boolean);
    expect(new Set(placeIds).size).toBe(placeIds.length);
    expect(plano.filter((p) => p.dayNumber <= 3).every((p) => p.cityName === 'Lisboa')).toBe(true);
  });
});
