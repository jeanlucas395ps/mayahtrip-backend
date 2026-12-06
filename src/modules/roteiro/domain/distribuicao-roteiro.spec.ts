import { describe, expect, it } from 'vitest';
import {
  alvoParadasPorDia,
  atribuirDestinosAosDias,
  CandidatoParada,
  casarPlaceIdDoCatalogo,
  DestinoViagem,
  horariosDoDia,
  idDestinoDoDia,
  normalizarChaveLugar,
  normalizarRitmo,
  ordenarPorBairro,
  planejarParadasDoCatalogo,
  redistribuirParadasSugeridas,
  Ritmo,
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

function contagemPorDia(plano: { dayNumber: number }[], dias: number): number[] {
  return Array.from({ length: dias }, (_, i) => plano.filter((p) => p.dayNumber === i + 1).length);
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

  describe('normalizarChaveLugar / casarPlaceIdDoCatalogo', () => {
    it('remove acentos e casa nome+cidade do catálogo', () => {
      expect(normalizarChaveLugar('  São João  ')).toBe('sao joao');
      const candidatos: CandidatoParada[] = [
        { placeId: 'p1', title: 'Torre de Belém', cityName: 'Lisboa' },
        { placeId: 'p2', title: 'Boca do Inferno', cityName: 'Cascais' },
      ];
      expect(casarPlaceIdDoCatalogo('torre de belem', 'Lisboa', candidatos)).toBe('p1');
      expect(casarPlaceIdDoCatalogo('Torre de Belém', 'Porto', candidatos)).toBeNull();
      expect(casarPlaceIdDoCatalogo('Inventado', 'Lisboa', candidatos)).toBeNull();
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

  describe('idDestinoDoDia (KAN-207 blocos contíguos)', () => {
    const bud = { id: 'bud', arrivalDate: '2026-06-01', departureDate: '2026-06-06' };
    const vie = { id: 'vie', arrivalDate: '2026-06-07', departureDate: '2026-06-10' };

    it('respeita chegada e saída em vez de intercalar cidades', () => {
      const dias = ['2026-06-01', '2026-06-06', '2026-06-07', '2026-06-10'];
      expect(dias.map((data, i) => idDestinoDoDia(i, data, dias.length, [bud, vie]))).toEqual(['bud', 'bud', 'vie', 'vie']);
    });

    it('sem datas reparte em fatias seguidas', () => {
      const destinos = [
        { id: 'bud', arrivalDate: null, departureDate: null },
        { id: 'vie', arrivalDate: null, departureDate: null },
      ];
      const ids = Array.from({ length: 10 }, (_, i) => idDestinoDoDia(i, null, 10, destinos));
      expect(ids).toEqual(['bud', 'bud', 'bud', 'bud', 'bud', 'vie', 'vie', 'vie', 'vie', 'vie']);
    });
  });

  describe('3 ritmos × 4 dias (catálogo amplo)', () => {
    const ritmos: Ritmo[] = ['tranquilo', 'equilibrado', 'intenso'];

    it.each(ritmos)('%s em 4 dias: cada dia ≥1 e ≤teto; total ≤ days×teto; placeId do catálogo', (ritmo) => {
      const teto = tetoParadasPorDia(ritmo);
      const alvo = alvoParadasPorDia(ritmo);
      const plano = planejarParadasDoCatalogo({
        dias: 4,
        ritmo,
        destinos: [lisboa],
        candidatosPorCidade: new Map([['city-lisboa', lugares('Lx', 40, 'city-lisboa')]]),
      });

      const porDia = contagemPorDia(plano, 4);
      for (const n of porDia) {
        expect(n).toBeGreaterThanOrEqual(1);
        expect(n).toBeLessThanOrEqual(teto);
        expect(n).toBe(alvo);
      }
      expect(plano.length).toBeLessThanOrEqual(4 * teto);
      expect(plano.length).toBe(4 * alvo);
      expect(plano.every((p) => p.placeId?.startsWith('Lx-'))).toBe(true);
      expect(plano.every((p) => p.startTime && p.durationMinutes === 90 && p.sortOrder >= 0)).toBe(true);
    });
  });

  describe('catálogo pequeno (5 lugares, 4 dias equilibrado) → sem dias vazios', () => {
    it('espalha os 5 lugares; nenhum dia fica a 0; reuso só se necessário', () => {
      const plano = planejarParadasDoCatalogo({
        dias: 4,
        ritmo: 'equilibrado',
        destinos: [lisboa],
        candidatosPorCidade: new Map([['city-lisboa', lugares('S', 5, 'city-lisboa')]]),
      });

      const porDia = contagemPorDia(plano, 4);
      expect(porDia.every((n) => n >= 1)).toBe(true);
      expect(porDia.every((n) => n <= 6)).toBe(true);
      expect(plano.length).toBe(5);
      expect(new Set(plano.map((p) => p.placeId)).size).toBe(5);
      // Não enche o dia 1 até o alvo deixando os outros vazios.
      expect(porDia[0]).toBeLessThanOrEqual(2);
    });

    it('com 2 lugares e 4 dias reutiliza só para evitar dia vazio', () => {
      const plano = planejarParadasDoCatalogo({
        dias: 4,
        ritmo: 'tranquilo',
        destinos: [lisboa],
        candidatosPorCidade: new Map([['city-lisboa', lugares('R', 2, 'city-lisboa')]]),
      });
      expect(contagemPorDia(plano, 4).every((n) => n >= 1)).toBe(true);
      expect(plano.length).toBe(4);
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

    it('com candidatosCatalogo anexa placeId por nome normalizado', () => {
      const plano = redistribuirParadasSugeridas({
        dias: 1,
        ritmo: 'equilibrado',
        destinos: [lisboa],
        stops: [{ dayNumber: 1, title: 'Torre de Belem', cityName: 'Lisboa' }],
        candidatosCatalogo: [{ placeId: 'uuid-belem', title: 'Torre de Belém', cityName: 'Lisboa' }],
      });
      expect(plano[0].placeId).toBe('uuid-belem');
    });
  });

  describe('redistribuirParadasSugeridas espalha pelo alvo (não despeja no dia 1)', () => {
    it('várias sugestões de Lisboa em 4 dias equilibrado → dias vazios primeiro', () => {
      const stops = Array.from({ length: 8 }, (_, i) => ({
        title: `Lx stop ${i + 1}`,
        cityName: 'Lisboa',
      }));
      const plano = redistribuirParadasSugeridas({
        dias: 4,
        ritmo: 'equilibrado',
        destinos: [lisboa],
        stops,
      });
      const porDia = contagemPorDia(plano, 4);
      expect(porDia.every((n) => n >= 1)).toBe(true);
      expect(porDia.every((n) => n <= 5)).toBe(true); // alvo, não teto no primeiro enchimento
      expect(Math.max(...porDia) - Math.min(...porDia)).toBeLessThanOrEqual(1);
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

  // Só fecha de ponta a ponta com OpenAI on: títulos IA alinhados ao catálogo
  // (match name+city via enriquecerTitulo/unaccent) e SSE do job processing.
  // Fallback sem OpenAI: distribuição + placeId do catálogo + regeneração sem acumular.
});
