import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GeracaoProgressivaService, EventoGeracao } from './geracao-progressiva.service';

type Rota = [string, unknown | (() => unknown)];

describe('GeracaoProgressivaService', () => {
  const query = vi.fn();
  const avisos = { publicar: vi.fn() };
  const fetchMock = vi.fn();
  const envOriginal = { ...process.env };

  function sql(...rotas: Rota[]) {
    query.mockImplementation(async (texto: string) => {
      for (const [trecho, valor] of rotas) {
        if (texto.includes(trecho)) return typeof valor === 'function' ? (valor as () => unknown)() : valor;
      }
      return [];
    });
  }

  const servico = () => new GeracaoProgressivaService({ query } as never, avisos as never);
  const coletar = (s: GeracaoProgressivaService, jobId = 'j') => {
    const eventos: EventoGeracao[] = [];
    s.on(jobId, (e) => eventos.push(e));
    return eventos;
  };

  beforeEach(() => {
    query.mockReset().mockResolvedValue([]);
    avisos.publicar.mockReset().mockResolvedValue(undefined);
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
    delete process.env.OPENAI_API_KEY;
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
    process.env = { ...envOriginal };
  });

  const PARADAS = 'FROM itinerary.itinerary_stops s';

  it('emite o catálogo pronto sem OpenAI', async () => {
    sql([PARADAS, [{ id: 's1', title: null, place_id: 'p', day_number: '1' }, { id: 's2', title: 'Museu', place_id: null, day_number: 2 }]]);
    const s = servico();
    const eventos = coletar(s);
    await s.emitirCatalogoPronto('j', 'it');
    expect(eventos.map((e) => e.type)).toEqual(['titles', 'stop_ready', 'stop_ready', 'done']);
    expect(eventos[0]).toMatchObject({ stops: [{ title: 'Parada', dayNumber: 1 }, { title: 'Museu', dayNumber: 2 }] });
  });

  it('reenvia o histórico a quem conecta depois e permite desinscrever', async () => {
    sql([PARADAS, []]);
    const s = servico();
    await s.emitirCatalogoPronto('j', 'it');
    const tardio: EventoGeracao[] = [];
    const parar = s.on('j', (e) => tardio.push(e));
    expect(tardio.map((e) => e.type)).toEqual(['titles', 'done']);
    parar();
  });

  it('limpa o buffer de replay 2 minutos depois do fim', async () => {
    vi.useFakeTimers();
    sql([PARADAS, []]);
    const s = servico();
    await s.emitirCatalogoPronto('j', 'it');
    await vi.advanceTimersByTimeAsync(121_000);
    const tardio: EventoGeracao[] = [];
    s.on('j', (e) => tardio.push(e));
    expect(tardio).toEqual([]);
  });

  describe('rodar', () => {
    const base = (status = 'skeleton', placeId: string | null = null) => ({ id: 's1', title: 'Museu', place_id: placeId, day_number: 1, enrichment_status: status });

    it('enriquece cada parada com lugar do catálogo da cidade e avisa o dono', async () => {
      sql(
        [PARADAS, [base('skeleton'), { ...base('ready', 'p2'), id: 's2' }]],
        ['FROM travel.trip_destinations', [{ city_id: 'c1', city_name: 'Lisboa' }]],
        ['FROM catalog.places', [{ id: 'lugar-1', name: 'Museu', city_name: 'Lisboa' }]],
        ['FROM travel.trips t WHERE', [{ owner_user_id: 'dono', title: 'Lisboa', dias: '3' }]],
      );
      const s = servico();
      const eventos = coletar(s);
      await s.rodar('j', 'v', 'it');
      expect(eventos.map((e) => e.type)).toEqual(['titles', 'stop_ready', 'stop_ready', 'done']);
      expect(eventos[1]).toMatchObject({ placeId: 'lugar-1' });
      expect(eventos[3]).toMatchObject({ status: 'completed' });
      expect(avisos.publicar).toHaveBeenCalledWith('dono', 'itinerary.ready', { viagem: 'Lisboa', dias: '3' }, { tripId: 'v', jobId: 'j' });
    });

    it('sem destinos com cidade busca o lugar só pelo nome; título vazio não busca', async () => {
      sql(
        [PARADAS, [base(), { ...base(), id: 's2', title: null }]],
        ['FROM travel.trip_destinations', []],
        ['FROM catalog.places', [{ id: 'lugar-2', name: 'Museu', city_name: null }]],
      );
      const s = servico();
      const eventos = coletar(s);
      await s.rodar('j', 'v', 'it');
      expect(eventos.filter((e) => e.type === 'stop_ready')).toMatchObject([{ placeId: 'lugar-2' }, { placeId: null }]);
    });

    it('sem paradas e sem OpenAI conclui o job direto', async () => {
      sql([PARADAS, []]);
      const s = servico();
      const eventos = coletar(s);
      await s.rodar('j', 'v', 'it');
      expect(eventos.map((e) => e.type)).toEqual(['done']);
      expect(avisos.publicar).not.toHaveBeenCalled();
    });

    it('sem paradas gera títulos com a OpenAI e cria os esqueletos nos dias certos', async () => {
      process.env.OPENAI_API_KEY = 'k';
      let paradasLidas = 0;
      sql(
        [PARADAS, () => (paradasLidas++ === 0 ? [] : [base()])],
        ['FROM travel.trips t', [{ title: 'Lisboa', destinos: 'Lisboa', dias: '2', pace: 'equilibrado' }]],
        ['FROM itinerary.itinerary_days WHERE', [{ id: 'd1', day_number: 1 }, { id: 'd2', day_number: '2' }]],
        ['FROM itinerary.trip_itineraries', [{ trip_id: 'v', pace: 'equilibrado' }]],
        ['FROM travel.trip_destinations', [{ id: 'dest-1', city_id: 'c1', city_name: 'Lisboa' }]],
        ['FROM catalog.places', [{ id: 'uuid-torre', name: 'Torre', city_id: 'c1', city_name: 'Lisboa' }]],
      );
      fetchMock.mockResolvedValue({
        ok: true,
        json: async () => ({
          choices: [{ message: { content: 'Claro! {"stops":[{"dayNumber":2,"title":"Torre"},{"dayNumber":9,"title":"Sem dia"},{"dayNumber":0,"title":"Inválido"},{"dayNumber":1}]}' } }],
        }),
      });
      const s = servico();
      await s.rodar('j', 'v', 'it');
      const inserts = query.mock.calls
        .filter((c) => String(c[0]).includes('INSERT INTO itinerary.itinerary_stops'))
        .map((c) => c[1] as unknown[]);
      // KAN-332: 3 paradas normais + 1 "Volta para casa" no último dia (1 cidade → sem transfer de transição)
      expect(inserts).toHaveLength(4);
      expect(inserts).toContainEqual(['d2', 'uuid-torre', 'Torre', 0, '09:00', 90]);
      const noDia1 = inserts.filter((p) => p[0] === 'd1');
      expect(noDia1).toHaveLength(2);
      expect(noDia1.map((p) => p[2]).sort()).toEqual(['Inválido', 'Sem dia']);
      expect(noDia1.every((p) => p[1] == null && typeof p[3] === 'number' && /^\d{2}:\d{2}$/.test(String(p[4])) && p[5] === 90)).toBe(true);
      // KAN-332: "Volta para casa" no último dia (day 2)
      expect(inserts).toContainEqual(['d2', 'Volta para casa', 1]);
    });

    it('KAN-332: 2 cidades geram cartão de transfer no dia de troca + "Volta" no último dia', async () => {
      process.env.OPENAI_API_KEY = 'k';
      let paradasLidas = 0;
      sql(
        [PARADAS, () => (paradasLidas++ === 0 ? [] : [base()])],
        ['FROM travel.trips t', [{ title: 'Milão + Zürich', destinos: 'Milão, Zürich', dias: '4', pace: 'equilibrado' }]],
        ['FROM itinerary.itinerary_days WHERE', [
          { id: 'd1', day_number: 1 }, { id: 'd2', day_number: 2 },
          { id: 'd3', day_number: 3 }, { id: 'd4', day_number: 4 },
        ]],
        ['FROM itinerary.trip_itineraries', [{ trip_id: 'v', pace: 'equilibrado' }]],
        ['FROM travel.trip_destinations', [
          { id: 'dest-milao', city_id: 'c1', city_name: 'Milão', country_code: 'IT' },
          { id: 'dest-zurique', city_id: 'c2', city_name: 'Zürich', country_code: 'CH' },
        ]],
        ['FROM catalog.places', []],
      );
      fetchMock.mockResolvedValue({
        ok: true,
        json: async () => ({
          choices: [{ message: { content: '{"stops":[{"dayNumber":1,"title":"Duomo","cityName":"Milão"},{"dayNumber":2,"title":"Brera","cityName":"Milão"},{"dayNumber":3,"title":"Bahnhofstrasse","cityName":"Zürich"},{"dayNumber":4,"title":"Lake Zurich","cityName":"Zürich"}]}' } }],
        }),
      });
      const s = servico();
      await s.rodar('j', 'v', 'it');
      const inserts = query.mock.calls
        .filter((c) => String(c[0]).includes('INSERT INTO itinerary.itinerary_stops'))
        .map((c) => c[1] as unknown[]);
      // 4 paradas regulares + 1 transfer de transição (dia 3) + 1 "Volta" (dia 4)
      expect(inserts).toHaveLength(6);
      // Paradas do dia de transição (dia 3) têm horário da tarde (KAN-332 AC-O1)
      const noDia3 = inserts.filter((p) => p[0] === 'd3' && Array.isArray(p) && p.length === 6);
      expect(noDia3.every((p) => String(p[4]) >= '13:00')).toBe(true);
      // Cartão de transfer no dia 3: sort_order -1, kind train (mesma zona → same-day heuristic pelo country CH≠IT → flight)
      const transferCard = inserts.find((p) => p[0] === 'd3' && Array.isArray(p) && p.length === 8);
      expect(transferCard).toBeDefined();
      expect(transferCard![2]).toBe(-1);
      // "Volta para casa" no último dia
      const volta = inserts.find((p) => p[0] === 'd4' && Array.isArray(p) && p[1] === 'Volta para casa');
      expect(volta).toBeDefined();
    });

    it('KAN-332: 1 cidade não gera transfer de transição (AC-O4)', async () => {
      process.env.OPENAI_API_KEY = 'k';
      let paradasLidas = 0;
      sql(
        [PARADAS, () => (paradasLidas++ === 0 ? [] : [base()])],
        ['FROM travel.trips t', [{ title: 'Porto', destinos: 'Porto', dias: '3', pace: 'equilibrado' }]],
        ['FROM itinerary.itinerary_days WHERE', [
          { id: 'd1', day_number: 1 }, { id: 'd2', day_number: 2 }, { id: 'd3', day_number: 3 },
        ]],
        ['FROM itinerary.trip_itineraries', [{ trip_id: 'v', pace: 'equilibrado' }]],
        ['FROM travel.trip_destinations', [{ id: 'dest-porto', city_id: 'c1', city_name: 'Porto', country_code: 'PT' }]],
        ['FROM catalog.places', []],
      );
      fetchMock.mockResolvedValue({
        ok: true,
        json: async () => ({
          choices: [{ message: { content: '{"stops":[{"dayNumber":1,"title":"Livraria Lello"},{"dayNumber":2,"title":"Ribeira"},{"dayNumber":3,"title":"Clérigos"}]}' } }],
        }),
      });
      const s = servico();
      await s.rodar('j', 'v', 'it');
      const inserts = query.mock.calls
        .filter((c) => String(c[0]).includes('INSERT INTO itinerary.itinerary_stops'))
        .map((c) => c[1] as unknown[]);
      // 3 paradas regulares + 1 "Volta" (nenhum transfer de transição)
      expect(inserts).toHaveLength(4);
      const transferCards = inserts.filter((p) => Array.isArray(p) && p.length === 8);
      expect(transferCards).toHaveLength(0);
      expect(inserts).toContainEqual(['d3', 'Volta para casa', 1]);
    });

    it('ignora respostas ruins da OpenAI', async () => {
      process.env.OPENAI_API_KEY = 'k';
      sql([PARADAS, []], ['FROM travel.trips t\n       LEFT JOIN', [{ title: 'L', destinos: 'X' }]]);
      const corpos: unknown[] = [
        { ok: false },
        { ok: true, json: async () => ({ choices: [{ message: { content: 'sem json' } }] }) },
        { ok: true, json: async () => ({}) },
        { ok: true, json: async () => ({ choices: [{ message: { content: '{}' } }] }) },
      ];
      for (const resposta of corpos) {
        fetchMock.mockResolvedValueOnce(resposta);
        const s = servico();
        const eventos = coletar(s);
        await s.rodar('j', 'v', 'it');
        expect(eventos.map((e) => e.type)).toEqual(['done']);
      }
      fetchMock.mockRejectedValueOnce(new Error('rede'));
      await servico().rodar('j', 'v', 'it');
      sql([PARADAS, []], ['FROM travel.trips t\n       LEFT JOIN', []]);
      await servico().rodar('j', 'v', 'it');
    });

    it('sem dias não cria esqueleto', async () => {
      process.env.OPENAI_API_KEY = 'k';
      sql([PARADAS, []], ['FROM travel.trips t\n       LEFT JOIN', [{ title: 'L', destinos: 'X' }]]);
      fetchMock.mockResolvedValue({ ok: true, json: async () => ({ choices: [{ message: { content: '{"stops":[{"dayNumber":1,"title":"A"}]}' } }] }) });
      await servico().rodar('j', 'v', 'it');
      expect(query.mock.calls.some((c) => String(c[0]).includes('INSERT INTO itinerary.itinerary_stops'))).toBe(false);
    });

    it('marca done_partial quando estoura o tempo global', async () => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date('2026-01-01T00:00:00Z'));
      sql([PARADAS, () => {
        vi.setSystemTime(new Date('2026-01-01T00:04:00Z'));
        return [base()];
      }]);
      const s = servico();
      const eventos = coletar(s);
      await s.rodar('j', 'v', 'it');
      expect(eventos.at(-1)).toMatchObject({ type: 'done', status: 'done_partial' });
    });

    it('registra erro e marca o job como falho', async () => {
      sql([PARADAS, () => {
        throw new Error('db caiu');
      }]);
      const s = servico();
      const eventos = coletar(s);
      await s.rodar('j', 'v', 'it');
      expect(eventos).toEqual([{ type: 'error', jobId: 'j', message: 'db caiu' }]);
      sql([PARADAS, () => {
        throw 'texto';
      }]);
      const s2 = servico();
      const eventos2 = coletar(s2);
      await s2.rodar('j', 'v', 'it');
      expect(eventos2[0]).toMatchObject({ message: 'texto' });
    });

    it('não quebra se o aviso falhar, se a viagem sumiu ou sem serviço de avisos', async () => {
      sql([PARADAS, [base('ready', 'p')]], ['FROM travel.trips t WHERE', () => {
        throw new Error('x');
      }]);
      await servico().rodar('j', 'v', 'it');
      sql([PARADAS, [base('ready', 'p')]], ['FROM travel.trips t WHERE', () => {
        throw 'y';
      }]);
      await servico().rodar('j', 'v', 'it');
      sql([PARADAS, [base('ready', 'p')]], ['FROM travel.trips t WHERE', []]);
      await servico().rodar('j', 'v', 'it');
      expect(avisos.publicar).not.toHaveBeenCalled();
      const sem = new GeracaoProgressivaService({ query } as never);
      await sem.rodar('j', 'v', 'it');
    });
  });
});
