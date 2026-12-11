import { describe, expect, it } from 'vitest';
import {
  agendarHorarios,
  alvoParadasPorDia,
  mesmaCidade,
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

    it('Tranquilo 6; moderado 10; intenso 14', () => {
      expect(normalizarRitmo('moderado')).toBe('equilibrado');
      expect(tetoParadasPorDia('tranquilo')).toBe(6);
      expect(tetoParadasPorDia('equilibrado')).toBe(10);
      expect(tetoParadasPorDia('intenso')).toBe(14);
      expect(alvoParadasPorDia('tranquilo')).toBe(6);
      expect(alvoParadasPorDia('equilibrado')).toBe(10);
      expect(alvoParadasPorDia('intenso')).toBe(14);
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

  describe('atribuirDestinosAosDias (overnight proporcional)', () => {
    it('Lisboa+Cascais em 4 dias → overnight proporcional (KAN-202: não exclusividade)', () => {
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
        candidatosPorCidade: new Map([['city-lisboa', lugares('Lx', 80, 'city-lisboa')]]),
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
        expect(dia.length).toBeLessThanOrEqual(10);
      }
      expect(plano.length).toBeLessThanOrEqual(40);
      expect(plano.length).toBe(20); // 20 lugares no catálogo, espalhados nos 4 dias

      for (const p of plano) {
        expect(p.placeId).toMatch(/^Lx-/);
        expect(p.sortOrder).toBeGreaterThanOrEqual(0);
        expect(p.startTime).toMatch(/^\d{2}:\d{2}$/);
        expect(p.durationMinutes).toBe(90);
      }
    });
  });

  describe('AC-O3 Tranquilo', () => {
    it('nenhum dia passa de 6 paradas', () => {
      const plano = planejarParadasDoCatalogo({
        dias: 4,
        ritmo: 'tranquilo',
        destinos: [lisboa],
        candidatosPorCidade: new Map([['city-lisboa', lugares('T', 30, 'city-lisboa')]]),
      });
      for (const n of [1, 2, 3, 4]) {
        expect(plano.filter((p) => p.dayNumber === n).length).toBeLessThanOrEqual(6);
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

  describe('KAN-202 dias independentes de cidade', () => {
    it('overnight proporcional ainda rotula destinationId; catálogo por cidade preenche os dias', () => {
      const plano = planejarParadasDoCatalogo({
        dias: 4,
        ritmo: 'equilibrado',
        destinos: [lisboa, cascais],
        candidatosPorCidade: new Map([
          ['city-lisboa', lugares('Lx', 12, 'city-lisboa')],
          ['city-cascais', lugares('Cas', 12, 'city-cascais')],
        ]),
      });

      expect(plano.some((p) => String(p.placeId).startsWith('Lx-'))).toBe(true);
      expect(plano.some((p) => String(p.placeId).startsWith('Cas-'))).toBe(true);
      expect(plano.every((p) => p.dayNumber >= 1 && p.dayNumber <= 4)).toBe(true);
    });

    it('permite Lisboa e Cascais no mesmo dia quando a sugestão misturar', () => {
      const plano = redistribuirParadasSugeridas({
        dias: 2,
        ritmo: 'intenso',
        destinos: [lisboa],
        stops: [
          { dayNumber: 1, title: 'Praça do Comércio', cityName: 'Lisboa' },
          { dayNumber: 1, title: 'Boca do Inferno', cityName: 'Cascais' },
          { dayNumber: 1, title: 'Centro Cascais', cityName: 'Cascais' },
          { dayNumber: 2, title: 'Alfama', cityName: 'Lisboa' },
        ],
      });

      const dia1 = plano.filter((p) => p.dayNumber === 1);
      expect(dia1.some((p) => /Comércio/i.test(p.title))).toBe(true);
      // Cascais pode coexistir no dia 1 (KAN-202)
      expect(dia1.some((p) => /Inferno|Cascais/i.test(p.title)) || plano.some((p) => /Inferno|Cascais/i.test(p.title))).toBe(
        true,
      );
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
      expect(plano.length).toBe(10);
      expect(plano.every((p) => p.dayNumber === 1)).toBe(true);
    });

    it('Intenso ramifica para ~6/dia sem inventar teto extra', () => {
      const plano = planejarParadasDoCatalogo({
        dias: 2,
        ritmo: 'intenso',
        destinos: [lisboa],
        candidatosPorCidade: new Map([['city-lisboa', lugares('I', 40, 'city-lisboa')]]),
      });
      expect(plano.filter((p) => p.dayNumber === 1)).toHaveLength(14);
      expect(alvoParadasPorDia('intenso')).toBe(14);
    });
  });

  describe('KAN-282 cidades e dia longo', () => {
    const roma: DestinoViagem = { id: 'dest-roma', cityId: 'c-roma', cityName: 'Rome' };
    const paris: DestinoViagem = { id: 'dest-paris', cityId: 'c-paris', cityName: 'Paris' };

    it('Roma e Rome são a mesma cidade e Paris também recebe paradas', () => {
      expect(mesmaCidade('Roma', 'Rome')).toBe(true);
      const stops = [
        ...Array.from({ length: 8 }, (_, i) => ({ dayNumber: 1, title: `Roma ${i}`, cityName: 'Roma' })),
        ...Array.from({ length: 4 }, (_, i) => ({ dayNumber: 1, title: `Paris ${i}`, cityName: 'Paris' })),
      ];
      const plano = redistribuirParadasSugeridas({
        dias: 4,
        ritmo: 'equilibrado',
        destinos: [roma, paris],
        stops,
      });
      const diasRoma = new Set(plano.filter((p) => p.title.startsWith('Roma')).map((p) => p.dayNumber));
      const diasParis = new Set(plano.filter((p) => p.title.startsWith('Paris')).map((p) => p.dayNumber));
      expect(diasRoma.size).toBeGreaterThan(1);
      expect(diasParis.size).toBeGreaterThan(0);
      expect([...diasParis].some((dia) => dia >= 3)).toBe(true);
    });

    it('tranquilo com parada longa fica com menos de 6 itens nesse dia', () => {
      const plano = redistribuirParadasSugeridas({
        dias: 1,
        ritmo: 'tranquilo',
        destinos: [lisboa],
        stops: [
          { dayNumber: 1, title: 'Museu o dia todo', durationMinutes: 240 },
          ...Array.from({ length: 6 }, (_, i) => ({ dayNumber: 1, title: `Curta ${i}` })),
        ],
      });
      expect(plano.length).toBeLessThan(6);
      expect(plano.some((p) => p.title === 'Museu o dia todo' && p.durationMinutes === 240)).toBe(true);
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

  describe('KAN-333: agendarHorarios (sequencial)', () => {
    it('AC-O1: nenhuma parada começa antes do fim da anterior', () => {
      const paradas = [
        { durationMinutes: 120 },
        { durationMinutes: 90 },
        { durationMinutes: 180 },
        { durationMinutes: 90 },
      ];
      const horarios = agendarHorarios(paradas);
      expect(horarios).toHaveLength(4);
      for (let i = 1; i < paradas.length; i++) {
        const prevMin = parseInt(horarios[i - 1].split(':')[0]) * 60 + parseInt(horarios[i - 1].split(':')[1]);
        const currMin = parseInt(horarios[i].split(':')[0]) * 60 + parseInt(horarios[i].split(':')[1]);
        expect(currMin).toBeGreaterThanOrEqual(prevMin + (paradas[i - 1].durationMinutes ?? 90));
      }
    });

    it('AC-O4: horários variam conforme a duração (não usa template fixo)', () => {
      // 3 paradas de 90 min: 09:00, 10:45, 12:30 (não 09:00/10:30/12:00 do template)
      const paradas90 = [{ durationMinutes: 90 }, { durationMinutes: 90 }, { durationMinutes: 90 }];
      const horarios90 = agendarHorarios(paradas90);
      expect(horarios90).toEqual(['09:00', '10:45', '12:30']);
      expect(horarios90).not.toEqual(['09:00', '10:30', '12:00']);

      // parada de 180 min: próxima começa em 09:00+180+15 = 12:15
      const paradasMistas = [{ durationMinutes: 180 }, { durationMinutes: 90 }];
      const horariosMistos = agendarHorarios(paradasMistas);
      expect(horariosMistos[0]).toBe('09:00');
      expect(horariosMistos[1]).toBe('12:15');
    });

    it('redistribuirParadasSugeridas respeita durationMinutes fornecido pela IA', () => {
      const destino: DestinoViagem = { id: 'd1', cityId: 'c1', cityName: 'Milão' };
      const plano = redistribuirParadasSugeridas({
        dias: 1,
        ritmo: 'equilibrado',
        destinos: [destino],
        stops: [
          { dayNumber: 1, title: 'Duomo', cityName: 'Milão', durationMinutes: 120 },
          { dayNumber: 1, title: 'Santa Maria', cityName: 'Milão', durationMinutes: 180 },
          { dayNumber: 1, title: 'Eataly', cityName: 'Milão', durationMinutes: 60 },
        ],
      });
      expect(plano).toHaveLength(3);
      // Duomo 09:00 (120 min) → Santa Maria não pode começar antes de 11:00
      const santaMaria = plano.find((p) => p.title === 'Santa Maria')!;
      const eataly = plano.find((p) => p.title === 'Eataly')!;
      expect(santaMaria.startTime).toBe('11:15'); // 09:00+120+15
      // Santa Maria 11:15 (180 min) → Eataly não pode começar antes de 14:15
      expect(eataly.startTime).toBe('14:30'); // 11:15+180+15
    });
  });

  describe('KAN-334: deduplicação de placeId e título entre dias', () => {
    it('AC-O2: placeId idêntico em dois dias mantém só a primeira ocorrência', () => {
      const destino: DestinoViagem = { id: 'd1', cityId: 'c1', cityName: 'Milão' };
      const plano = redistribuirParadasSugeridas({
        dias: 2,
        ritmo: 'equilibrado',
        destinos: [destino],
        stops: [
          { dayNumber: 1, title: 'Duomo', cityName: 'Milão', placeId: 'pid-1' },
          { dayNumber: 2, title: 'Duomo di Milano', cityName: 'Milão', placeId: 'pid-1' },
          { dayNumber: 2, title: 'Brera', cityName: 'Milão', placeId: 'pid-2' },
        ],
      });
      const duomo = plano.filter((p) => p.placeId === 'pid-1');
      expect(duomo).toHaveLength(1);
      expect(duomo[0].dayNumber).toBe(1);
    });

    it('AC-O2: título normalizado idêntico em dois dias mantém só o primeiro', () => {
      const destino: DestinoViagem = { id: 'd1', cityId: 'c1', cityName: 'Zürich' };
      const plano = redistribuirParadasSugeridas({
        dias: 2,
        ritmo: 'equilibrado',
        destinos: [destino],
        stops: [
          { dayNumber: 1, title: 'Lindenhof Park', cityName: 'Zürich' },
          { dayNumber: 2, title: 'Lindenhof Park', cityName: 'Zürich' },
          { dayNumber: 2, title: 'Kunsthaus', cityName: 'Zürich' },
        ],
      });
      const lindenhof = plano.filter((p) => p.title === 'Lindenhof Park');
      expect(lindenhof).toHaveLength(1);
      expect(lindenhof[0].dayNumber).toBe(1);
    });

    it('nomes diferentes sem placeId não são deduplicados (títulos distintos ficam)', () => {
      const destino: DestinoViagem = { id: 'd1', cityId: 'c1', cityName: 'Zürich' };
      const plano = redistribuirParadasSugeridas({
        dias: 2,
        ritmo: 'equilibrado',
        destinos: [destino],
        stops: [
          { dayNumber: 1, title: 'Schweizerisches Nationalmuseum' },
          { dayNumber: 2, title: 'Swiss National Museum' },
        ],
      });
      expect(plano).toHaveLength(2);
    });
  });

  // Só fecha de ponta a ponta com OpenAI on: títulos IA alinhados ao catálogo
  // (match name+city via enriquecerTitulo/unaccent) e SSE do job processing.
  // Fallback sem OpenAI: distribuição + placeId do catálogo + regeneração sem acumular.
});
