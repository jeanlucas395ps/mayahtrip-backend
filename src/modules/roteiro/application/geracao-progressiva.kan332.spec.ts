import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GeracaoProgressivaService } from './geracao-progressiva.service';

class FakeOpenAi {
  constructor(private readonly respostas: string[]) {}
  async completar(pedido: { mensagens: { role: string; content: string }[] }) {
    const complemento = pedido.mensagens.at(-1)?.content.includes('O dia ficou com menos de');
    const conteudo = complemento
      ? JSON.stringify({ city: '', activities: [] })
      : this.respostas.length > 1
        ? this.respostas.shift()!
        : this.respostas[0];
    return { conteudo, modelo: 'gpt-4o-mini', tokensEntrada: 10, tokensSaida: 10, latenciaMs: 1 };
  }
}

const v = (time: string, title: string, city: string, duration = '90m') => ({
  time,
  title,
  city,
  style: 'atividades',
  duration,
  location: { name: title },
});

const diaJson = (city: string, activities: unknown[]) => JSON.stringify({ city, activities });

describe('KAN-332: transfers entre cidades, 1 cidade sem transfer e último dia até 15:00 + Volta para casa', () => {
  const query = vi.fn();
  let seq = 0;

  beforeEach(() => {
    seq = 0;
    query.mockReset();
    vi.stubGlobal('fetch', vi.fn());
  });
  afterEach(() => vi.unstubAllGlobals());

  function configurarSql(plano: string[], coords: Record<string, [number, number]>) {
    const cidadesUnicas = [...new Set(plano)];
    query.mockImplementation(async (texto: string) => {
      if (texto.includes('FROM catalog.places p') && texto.includes('p.city_id = $1')) return [];
      if (texto.includes('FROM travel.trips WHERE'))
        return [{ title: 'Viagem', description: '', adult_count: 2, child_count: 0, budget: null, budget_currency: null }];
      if (texto.includes('FROM travel.trips t')) return [{ owner_user_id: 'dono', title: 'Viagem', dias: String(plano.length) }];
      if (texto.includes('JOIN geography.cities c ON c.id = td.city_id'))
        return cidadesUnicas.map((n) => ({ name: n, latitude: String(coords[n][0]), longitude: String(coords[n][1]) }));
      if (texto.includes('FROM travel.trip_destinations')) return cidadesUnicas.map((nome) => ({ nome }));
      if (texto.includes('FROM itinerary.itinerary_generation_jobs WHERE id')) return [{ pace: 'equilibrado', notes: '' }];
      if (texto.includes('FROM itinerary.itinerary_days'))
        return plano.map((c, i) => ({
          id: `d${i + 1}`,
          day_number: i + 1,
          date: `2027-02-0${i + 4}`,
          title: null,
          cidade_planejada: c,
          cidade_planejada_id: `c-${c}`,
        }));
      if (texto.includes('INSERT INTO itinerary.itinerary_stops')) return [{ id: `s-${++seq}` }];
      return [];
    });
  }

  it('AC-O1 + AC-O3: Milão + Zürich (4 dias) gera exatamente 1 transfer Milão→Zürich (trem) sem sobreposição e último dia até 15:00 + Volta para casa', async () => {
    const plano = ['Milão', 'Milão', 'Zürich', 'Zürich'];
    configurarSql(plano, { Milão: [45.4642, 9.19], Zürich: [47.3769, 8.5417] });

    const respostas = [
      diaJson('Milão', [v('09:00', 'Duomo', 'Milão'), v('11:00', 'Galleria', 'Milão'), v('14:00', 'Brera', 'Milão')]),
      diaJson('Milão', [v('09:00', 'Castello Sforzesco', 'Milão'), v('11:30', 'Navigli', 'Milão'), v('15:00', 'Sempione', 'Milão')]),
      diaJson('Zürich', [v('09:00', 'Bahnhofstrasse', 'Zürich'), v('11:00', 'Grossmünster', 'Zürich'), v('14:00', 'Lago', 'Zürich')]),
      diaJson('Zürich', [
        v('09:00', 'Kunsthaus', 'Zürich', '90m'),
        v('11:00', 'Lindenhof', 'Zürich', '60m'),
        v('12:30', 'Almoço', 'Zürich', '90m'),
        v('19:30', 'Jantar tardio', 'Zürich', '90m'),
      ]),
    ];

    const svc = new GeracaoProgressivaService({ query } as never, undefined, new FakeOpenAi(respostas) as never);
    await svc.rodar('j-mz', 'v-mz', 'it-mz');

    const transfers = query.mock.calls.filter((c) => String(c[0]).includes('INSERT INTO itinerary.itinerary_transfers'));
    expect(transfers).toHaveLength(1);
    expect(transfers[0][1][0]).toBe('d3');
    expect(transfers[0][1][3]).toBe('train');
    expect(Number(transfers[0][1][4])).toBeGreaterThanOrEqual(165 * 60);

    // Dia 3: primeira parada é o transfer Milão → Zürich e nenhuma parada sobrepõe
    const stopsD3 = query.mock.calls
      .filter((c) => String(c[0]).includes('INSERT INTO itinerary.itinerary_stops') && c[1][0] === 'd3')
      .map((c) => ({ title: c[1][1], start: c[1][3], dur: c[1][4], end: c[1][17], kind: c[1][18] }));
    expect(stopsD3[0].title).toBe('Milão → Zürich');
    expect(stopsD3[0].kind).toBe('train');
    expect(String(stopsD3[1].start) > String(stopsD3[0].end)).toBe(true);

    // Dia 4 (último dia): sem jantar às 19:30, termina até 15:00 e tem "Volta para casa"
    const stopsD4 = query.mock.calls
      .filter((c) => String(c[0]).includes('INSERT INTO itinerary.itinerary_stops') && c[1][0] === 'd4')
      .map((c) => ({ title: c[1][1], start: c[1][3], kind: c[1][18] }));
    expect(stopsD4.some((s) => s.title === 'Jantar tardio')).toBe(false);
    expect(stopsD4[stopsD4.length - 1].title).toBe('Volta para casa');
    expect(stopsD4[stopsD4.length - 1].start).toBe('15:00');
    expect(stopsD4[stopsD4.length - 1].kind).toBe('train');
  });

  it('AC-O2: 3 cidades (Lisboa + Porto + Paris) gera exatamente 2 transfers (trem Lisboa→Porto e voo Porto→Paris)', async () => {
    const plano = ['Lisboa', 'Porto', 'Paris'];
    configurarSql(plano, { Lisboa: [38.7223, -9.1393], Porto: [41.1579, -8.6291], Paris: [48.8566, 2.3522] });

    const respostas = [
      diaJson('Lisboa', [v('09:00', 'Alfama', 'Lisboa'), v('11:00', 'Belém', 'Lisboa'), v('14:00', 'Baixa', 'Lisboa')]),
      diaJson('Porto', [v('09:00', 'Ribeira', 'Porto'), v('11:00', 'Clérigos', 'Porto'), v('14:00', 'Bolhão', 'Porto')]),
      diaJson('Paris', [v('09:00', 'Louvre', 'Paris'), v('11:00', 'Torre Eiffel', 'Paris'), v('14:00', 'Montmartre', 'Paris')]),
    ];

    const svc = new GeracaoProgressivaService({ query } as never, undefined, new FakeOpenAi(respostas) as never);
    await svc.rodar('j-3c', 'v-3c', 'it-3c');

    const transfers = query.mock.calls.filter((c) => String(c[0]).includes('INSERT INTO itinerary.itinerary_transfers'));
    expect(transfers).toHaveLength(2);
    expect(transfers[0][1][0]).toBe('d2');
    expect(transfers[0][1][3]).toBe('train');
    expect(transfers[1][1][0]).toBe('d3');
    expect(transfers[1][1][3]).toBe('flight');
  });

  it('AC-O4: viagem de 1 cidade (Porto) não gera nenhum transfer', async () => {
    const plano = ['Porto', 'Porto', 'Porto'];
    configurarSql(plano, { Porto: [41.1579, -8.6291] });

    const respostas = [
      diaJson('Porto', [
        v('09:00', 'Ribeira', 'Porto'),
        { time: '11:00', title: 'Transição para Vila Nova de Gaia', city: 'Porto', style: 'transporte', transition: true, fromCity: 'Porto', toCity: 'Vila Nova de Gaia', duration: '30m' },
        v('12:00', 'Caves do Vinho do Porto', 'Porto'),
        v('15:00', 'Clérigos', 'Porto'),
      ]),
      diaJson('Porto', [v('09:00', 'Serralves', 'Porto'), v('11:30', 'Foz', 'Porto'), v('14:30', 'Bolhão', 'Porto')]),
      diaJson('Porto', [v('09:00', 'Sé', 'Porto'), v('11:00', 'Lello', 'Porto'), v('13:00', 'Majestic', 'Porto')]),
    ];

    const svc = new GeracaoProgressivaService({ query } as never, undefined, new FakeOpenAi(respostas) as never);
    await svc.rodar('j-1c', 'v-1c', 'it-1c');

    const transfers = query.mock.calls.filter((c) => String(c[0]).includes('INSERT INTO itinerary.itinerary_transfers'));
    expect(transfers).toHaveLength(0);
    const stops = query.mock.calls
      .filter((c) => String(c[0]).includes('INSERT INTO itinerary.itinerary_stops'))
      .map((c) => String(c[1][1]));
    expect(stops.some((t) => t.startsWith('Transição para'))).toBe(false);
  });
});

