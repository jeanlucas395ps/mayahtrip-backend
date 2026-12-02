import { describe, expect, it } from 'vitest';
import {
  alvoParadasPorDia,
  atribuirDestinosAosDias,
  CandidatoParada,
  DestinoViagem,
  horariosDoDia,
  normalizarRitmo,
  ordenarPorBairro,
  planejarParadasDoCatalogo,
  redistribuirParadasSugeridas,
  tetoParadasPorDia,
} from './distribuicao-roteiro';

const lisboa: DestinoViagem = { id: 'dest-lisboa', cityId: 'city-lisboa', cityName: 'Lisboa' };
const cascais: DestinoViagem = { id: 'dest-cascais', cityId: 'city-cascais', cityName: 'Cascais' };

function lugares(prefixo: string, n: number, cityId: string, bairro?: string): CandidatoParada[] {
  return Array.from({ length: n }, (_, i) => ({
    placeId: `${prefixo}-${i + 1}`,
    title: `${prefixo} ${i + 1}`,
    cityId,
    neighborhood: bairro ?? (i < n / 2 ? 'Centro' : 'Belém'),
  }));
}

describe('KAN-153 distribuição do roteiro sugerido', () => {
  describe('normalizarRitmo / tetos', () => {
    it('default e aliases PT/EN', () => {
      expect(normalizarRitmo(null)).toBe('equilibrado');
      expect(normalizarRitmo('Tranquilo')).toBe('tranquilo');
      expect(normalizarRitmo('calmo')).toBe('tranquilo');
      expect(normalizarRitmo('leve')).toBe('tranquilo');
      expect(normalizarRitmo('balanced')).toBe('equilibrado');
      expect(normalizarRitmo('Intenso')).toBe('intenso');
      expect(normalizarRitmo('desconhecido')).toBe('equilibrado');
    });

    it('Tranquilo ≤ 3; Equilibrado ≤ 6; Intenso ~6 (orientação)', () => {
      expect(tetoParadasPorDia('tranquilo')).toBe(3);
      expect(tetoParadasPorDia('equilibrado')).toBe(6);
      expect(tetoParadasPorDia('intenso')).toBe(6);
      expect(alvoParadasPorDia('tranquilo')).toBe(3);
      expect(alvoParadasPorDia('equilibrado')).toBe(5);
      expect(alvoParadasPorDia('intenso')).toBe(6);
    });
  });

  describe('atribuirDestinosAosDias (AC-D1)', () => {
    it('Lisboa+Cascais em 4 dias → dias próprios, sem misturar', () => {
      const dias = atribuirDestinosAosDias(4, [lisboa, cascais]);
      expect(dias.map((d) => d?.cityName)).toEqual(['Lisboa', 'Lisboa', 'Cascais', 'Cascais']);
      for (const d of dias) expect(d).not.toBeNull();
    });

    it('mais destinos que dias usa só os primeiros', () => {
      const extra = { id: 'x', cityId: 'cx', cityName: 'Sintra' };
      expect(atribuirDestinosAosDias(2, [lisboa, cascais, extra]).map((d) => d?.cityName)).toEqual(['Lisboa', 'Cascais']);
    });
  });

  describe('AC-O1 Equilibrado 4 dias', () => {
    it('cada dia 1–4 tem ≥1 e ≤6 paradas; total ≤24; placeId/sortOrder/horário', () => {
      const candidatos = new Map<string, CandidatoParada[]>([
        ['city-lisboa', lugares('Lx', 20, 'city-lisboa')],
      ]);
      const plano = planejarParadasDoCatalogo({
        dias: 4,
        ritmo: 'equilibrado',
        destinos: [lisboa],
        candidatosPorCidade: candidatos,
      });

      const porDia = [1, 2, 3, 4].map((n) => plano.filter((p) => p.dayNumber === n));
      for (const dia of porDia) {
        expect(dia.length).toBeGreaterThanOrEqual(1);
        expect(dia.length).toBeLessThanOrEqual(6);
      }
      expect(plano.length).toBeLessThanOrEqual(24);
      expect(plano.length).toBe(20); // 5 alvo × 4 dias

      for (const p of plano) {
        expect(p.placeId).toMatch(/^Lx-/);
        expect(p.sortOrder).toBeGreaterThanOrEqual(0);
        expect(p.startTime).toMatch(/^\d{2}:\d{2}$/);
        expect(p.durationMinutes).toBe(90);
      }
    });
  });

  describe('AC-O3 Tranquilo', () => {
    it('nenhum dia passa de 3 paradas', () => {
      const plano = planejarParadasDoCatalogo({
        dias: 4,
        ritmo: 'tranquilo',
        destinos: [lisboa],
        candidatosPorCidade: new Map([['city-lisboa', lugares('T', 30, 'city-lisboa')]]),
      });
      for (const n of [1, 2, 3, 4]) {
        expect(plano.filter((p) => p.dayNumber === n).length).toBeLessThanOrEqual(3);
      }
    });
  });

  describe('AC-O2 / borda catálogo sem match', () => {
    it('parada sem match no catálogo fica com placeId nulo e demais campos preenchidos', () => {
      const plano = redistribuirParadasSugeridas({
        dias: 1,
        ritmo: 'equilibrado',
        destinos: [lisboa],
        stops: [{ dayNumber: 1, title: 'Miradouro inventado' }],
      });
      expect(plano).toHaveLength(1);
      expect(plano[0]).toMatchObject({
        placeId: null,
        sortOrder: 0,
        startTime: '09:00',
        durationMinutes: 90,
        title: 'Miradouro inventado',
      });
    });
  });

  describe('AC-D1 Cascais', () => {
    it('paradas de Cascais ficam em dia próprio quando Cascais é destino', () => {
      const plano = planejarParadasDoCatalogo({
        dias: 4,
        ritmo: 'equilibrado',
        destinos: [lisboa, cascais],
        candidatosPorCidade: new Map([
          ['city-lisboa', lugares('Lx', 12, 'city-lisboa')],
          ['city-cascais', lugares('Cas', 12, 'city-cascais')],
        ]),
      });

      const diasCascais = [3, 4];
      const diasLisboa = [1, 2];
      for (const n of diasLisboa) {
        const dia = plano.filter((p) => p.dayNumber === n);
        expect(dia.length).toBeGreaterThanOrEqual(1);
        expect(dia.every((p) => p.destinationId === 'dest-lisboa')).toBe(true);
        expect(dia.every((p) => String(p.placeId).startsWith('Lx-'))).toBe(true);
      }
      for (const n of diasCascais) {
        const dia = plano.filter((p) => p.dayNumber === n);
        expect(dia.length).toBeGreaterThanOrEqual(1);
        expect(dia.every((p) => p.destinationId === 'dest-cascais')).toBe(true);
        expect(dia.every((p) => String(p.placeId).startsWith('Cas-'))).toBe(true);
      }
    });

    it('Cascais sugerido a partir de Lisboa vira passeio de dia inteiro (sem misturar)', () => {
      const plano = redistribuirParadasSugeridas({
        dias: 3,
        ritmo: 'equilibrado',
        destinos: [lisboa],
        stops: [
          { title: 'Praça do Comércio', cityName: 'Lisboa' },
          { title: 'Belém', cityName: 'Lisboa' },
          { title: 'Boca do Inferno', cityName: 'Cascais' },
          { title: 'Centro Cascais', cityName: 'Cascais' },
          { title: 'Alfama', cityName: 'Lisboa' },
        ],
      });

      const porDia = new Map<number, typeof plano>();
      for (const p of plano) {
        const lista = porDia.get(p.dayNumber) ?? [];
        lista.push(p);
        porDia.set(p.dayNumber, lista);
      }

      for (const [, paradas] of porDia) {
        const temCascais = paradas.some((p) => /Cascais|Inferno/i.test(p.title));
        const temLisboa = paradas.some((p) => /Comércio|Belém|Alfama/i.test(p.title));
        expect(temCascais && temLisboa).toBe(false);
      }
      expect(plano.some((p) => /Inferno|Centro Cascais/i.test(p.title))).toBe(true);
    });
  });

  describe('borda 1 dia e Intenso (não regressão)', () => {
    it('1 dia Equilibrado preenche com alvo ≤ teto', () => {
      const plano = planejarParadasDoCatalogo({
        dias: 1,
        ritmo: 'equilibrado',
        destinos: [lisboa],
        candidatosPorCidade: new Map([['city-lisboa', lugares('U', 10, 'city-lisboa')]]),
      });
      expect(plano.length).toBe(5);
      expect(plano.every((p) => p.dayNumber === 1)).toBe(true);
    });

    it('Intenso ramifica para ~6/dia sem inventar teto extra', () => {
      const plano = planejarParadasDoCatalogo({
        dias: 2,
        ritmo: 'intenso',
        destinos: [lisboa],
        candidatosPorCidade: new Map([['city-lisboa', lugares('I', 20, 'city-lisboa')]]),
      });
      expect(plano.filter((p) => p.dayNumber === 1)).toHaveLength(6);
      expect(alvoParadasPorDia('intenso')).toBe(6);
    });
  });

  describe('helpers', () => {
    it('agrupa por bairro e gera horários estáveis', () => {
      const ordenados = ordenarPorBairro([
        { placeId: '2', title: 'B', neighborhood: 'Belém' },
        { placeId: '1', title: 'A', neighborhood: 'Alfama' },
        { placeId: '3', title: 'C', neighborhood: 'Alfama' },
      ]);
      expect(ordenados.map((c) => c.title)).toEqual(['A', 'C', 'B']);
      expect(horariosDoDia(3)).toEqual(['09:00', '10:30', '12:00']);
      expect(horariosDoDia(0)).toEqual([]);
    });
  });
});
