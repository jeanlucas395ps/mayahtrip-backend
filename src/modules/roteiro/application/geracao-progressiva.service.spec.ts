import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ErroOpenAiError } from '../../maya/domain/openai.erros';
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
    expect(eventos.map((e) => e.type)).toEqual([
      'day_started', 'stop_created', 'day_started', 'stop_created', 'stop_ready', 'stop_ready', 'done',
    ]);
    expect(eventos.filter((e) => e.type === 'stop_created')).toMatchObject([
      { title: 'Parada', dayNumber: 1 },
      { title: 'Museu', dayNumber: 2 },
    ]);
    expect(eventos.at(-1)).toMatchObject({
      type: 'done',
      status: 'completed',
      stats: expect.objectContaining({ days: 2, stops: 2, placesResolved: 1, placesNotFound: 1, tokens: 0 }),
    });
  });

  it('reenvia o histórico a quem conecta depois e permite desinscrever', async () => {
    sql([PARADAS, []]);
    const s = servico();
    await s.emitirCatalogoPronto('j', 'it');
    const tardio: EventoGeracao[] = [];
    const parar = s.on('j', (e) => tardio.push(e));
    expect(tardio.map((e) => e.type)).toEqual(['error']);
    expect(tardio[0]).toMatchObject({ code: 'invalid_ai_response' });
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
      expect(eventos.map((e) => e.type)).toEqual([
        'day_started', 'stop_created', 'stop_created', 'stop_ready', 'stop_ready', 'done',
      ]);
      expect(eventos.filter((e) => e.type === 'stop_ready')[0]).toMatchObject({ placeId: 'lugar-1', status: 'ready' });
      expect(eventos.at(-1)).toMatchObject({ type: 'done', status: 'completed', stats: expect.objectContaining({ stops: 2 }) });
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

    it('sem paradas e sem OpenAI falha o job (KAN-193: nunca completed com 0 paradas)', async () => {
      sql([PARADAS, []]);
      const s = servico();
      const eventos = coletar(s);
      await s.rodar('j', 'v', 'it');
      expect(eventos.map((e) => e.type)).toEqual(['error']);
      expect(eventos[0]).toMatchObject({ type: 'error', code: 'invalid_ai_response' });
      expect(avisos.publicar).not.toHaveBeenCalled();
      expect(query.mock.calls.some((c) => String(c[0]).includes('status = $2::itinerary.generation_status') && (c[1] as unknown[])[1] === 'failed')).toBe(true);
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
        expect(eventos.map((e) => e.type)).toEqual(['error']);
        expect(eventos[0]).toMatchObject({ code: 'invalid_ai_response' });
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
      expect(eventos[0]).toMatchObject({ type: 'error', jobId: 'j', code: 'invalid_ai_response' });
      expect(eventos[0].type === 'error' && eventos[0].message).toBeTruthy();
      sql([PARADAS, () => {
        throw 'texto';
      }]);
      const s2 = servico();
      const eventos2 = coletar(s2);
      await s2.rodar('j', 'v', 'it');
      expect(eventos2[0]).toMatchObject({ type: 'error', code: 'invalid_ai_response' });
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

  describe('gerar dias corridos (KAN-191)', () => {
    type Pedido = { tipoAgente: string; mensagens: { role: string; content: string }[]; responseFormat?: string };

    class FakeOpenAi {
      pedidos: Pedido[] = [];
      constructor(private readonly respostas: (string | Error)[]) {}
      async completar(pedido: Pedido) {
        this.pedidos.push(pedido);
        const proximo = this.respostas.length > 1 ? this.respostas.shift()! : this.respostas[0];
        if (proximo instanceof Error) throw proximo;
        return { conteudo: proximo, modelo: 'gpt-4o-mini', tokensEntrada: 8, tokensSaida: 16, latenciaMs: 4 };
      }
    }

    function atividade(title: string, city: string, extra: Record<string, unknown> = {}) {
      const hora = (extra.time as string) ?? '09:00';
      return {
        time: hora,
        title,
        city,
        style: extra.style ?? 'atividades',
        duration: extra.duration ?? '90m',
        estimated_cost: extra.estimated_cost ?? 0,
        ...extra,
      };
    }

    function payloadDia(city: string, titulos: string[], extra: Record<string, unknown>[] = [], cerca = true) {
      const activities = titulos.map((title, i) =>
        atividade(title, city, { time: `${String(9 + i).padStart(2, '0')}:00`, ...(extra[i] ?? {}) }),
      );
      const corpo = JSON.stringify({ city, activities });
      return cerca ? '```json\n' + corpo + '\n```' : corpo;
    }

    function diasDe(n: number, inicio = '2026-06-01') {
      return Array.from({ length: n }, (_, i) => {
        const d = new Date(`${inicio}T00:00:00Z`);
        d.setUTCDate(d.getUTCDate() + i);
        return { id: `d${i + 1}`, day_number: i + 1, date: d.toISOString().slice(0, 10), title: `Dia ${i + 1}` };
      });
    }

    function contextoPadrao(nDias = 3, notes = 'viajar com calma', destinos = [{ nome: 'Lisboa' }, { nome: 'Porto' }]) {
      let seq = 0;
      return {
        rotas: [
          [
            'FROM travel.trips WHERE',
            [
              {
                title: 'Portugal',
                description: notes,
                adult_count: 2,
                child_count: 0,
                budget: '2000',
                budget_currency: 'EUR',
              },
            ],
          ],
          ['FROM travel.trips t', [{ owner_user_id: 'dono', title: 'Portugal', dias: String(nDias) }]],
          ['FROM travel.trip_destinations', destinos],
          ['FROM itinerary.itinerary_generation_jobs WHERE id', [{ pace: 'equilibrado', notes }]],
          ['FROM itinerary.itinerary_days', diasDe(nDias)],
          ['INSERT INTO itinerary.itinerary_stops', () => [{ id: `s-${++seq}` }]],
        ] as Rota[],
      };
    }

    const servicoIa = (openai: FakeOpenAi) =>
      new GeracaoProgressivaService({ query } as never, avisos as never, openai as never);

    it('KAN-153 (retrabalho 10400): dois rodar do mesmo job em paralelo gravam cada parada uma vez só', async () => {
      // Referência: uma execução única do mesmo job.
      const sozinho = new FakeOpenAi([payloadDia('Lisboa', ['Castelo', 'Miradouro', 'Pastéis de Belém'])]);
      sql(...contextoPadrao(3).rotas);
      await servicoIa(sozinho).rodar('j0', 'v', 'it');
      const insertsSozinho = query.mock.calls.filter((c) => String(c[0]).includes('INSERT INTO itinerary.itinerary_stops')).length;
      query.mockReset();

      const openai = new FakeOpenAi([payloadDia('Lisboa', ['Castelo', 'Miradouro', 'Pastéis de Belém'])]);
      sql(...contextoPadrao(3).rotas);
      const s = servicoIa(openai);
      const primeiro = s.rodar('j', 'v', 'it');
      expect(s.estaEmCurso('j')).toBe(true);
      const segundo = s.rodar('j', 'v', 'it');
      await Promise.all([primeiro, segundo]);
      expect(s.estaEmCurso('j')).toBe(false);

      expect(openai.pedidos).toHaveLength(sozinho.pedidos.length);
      const inserts = query.mock.calls.filter((c) => String(c[0]).includes('INSERT INTO itinerary.itinerary_stops'));
      const porDia = new Map<string, string[]>();
      for (const c of inserts) {
        const args = c[1] as unknown[];
        const chave = String(args[0]);
        porDia.set(chave, [...(porDia.get(chave) ?? []), JSON.stringify(args.slice(1, 4))]);
      }
      expect(inserts).toHaveLength(insertsSozinho);
      expect(porDia.size).toBe(3);
      for (const linhas of porDia.values()) expect(new Set(linhas).size).toBe(linhas.length);
    });

    it('KAN-189 (retrabalho 10457): Lisboa+Porto em 5 dias — uma cidade por dia, transição só na troca e sem horários repetidos', async () => {
      const dia = (city: string, paradas: [string, string, string][], extra: Record<string, unknown>[] = []) =>
        JSON.stringify({
          city,
          activities: [
            ...paradas.map(([title, c, time]) => atividade(title, c, { time })),
            ...extra,
          ],
        });
      const transicaoLP = {
        time: '14:00',
        title: 'Transição para Porto',
        city: 'Lisboa',
        style: 'transporte',
        duration: '3h',
        from_city: 'Lisboa',
        to_city: 'Porto',
        mode: 'trem',
      };
      const openai = new FakeOpenAi([
        dia('Lisboa', [['Torre de Belém', 'Lisboa', '09:00'], ['Alfama', 'Lisboa', '11:00'], ['Ribeira', 'Porto', '18:00']], [transicaoLP]),
        // dias 2-4: o modelo alterna as cidades no mesmo dia e repete horários
        dia('Porto', [['Café Majestic', 'Porto', '09:00'], ['Livraria Lello', 'Porto', '09:00'], ['Estação de São Bento', 'Porto', '15:30'], ['Castelo de São Jorge', 'Lisboa', '17:00'], ['Praça do Comércio', 'Lisboa', '17:00']]),
        dia('Porto', [['Jardim do Morro', 'Porto', '09:00'], ['Cais da Ribeira', 'Porto', '11:00'], ['Palácio da Bolsa', 'Porto', '15:00'], ['Museu Gulbenkian', 'Lisboa', '17:00']]),
        dia('Lisboa', [['Mosteiro dos Jerónimos', 'Lisboa', '09:00'], ['LX Factory', 'Lisboa', '11:00'], ['Cervejaria Ramiro', 'Porto', '13:00'], ['Time Out Market', 'Lisboa', '19:00']]),
        dia('Porto', [['Casa da Música', 'Porto', '10:00'], ['Serralves', 'Porto', '12:00'], ['Foz do Douro', 'Porto', '16:00']]),
      ]);
      sql(...contextoPadrao(5).rotas);
      await servicoIa(openai).rodar('j', 'v', 'it');

      type Gravada = { dia: string; title: string; time: string; city: string; transition: boolean; para: string | null };
      const gravadas: Gravada[] = query.mock.calls
        .filter((c) => String(c[0]).includes('INSERT INTO itinerary.itinerary_stops'))
        .map((c) => {
          const a = c[1] as string[];
          return { dia: a[0], title: a[1], time: a[3], city: a[7], transition: a[14] != null && a[15] != null, para: a[15] };
        });
      const porDia = new Map<string, Gravada[]>();
      for (const g of gravadas) porDia.set(g.dia, [...(porDia.get(g.dia) ?? []), g]);
      expect(porDia.size).toBe(5);
      let atual: string | null = null;
      for (const [, paradas] of porDia) {
        const horas = paradas.map((p) => p.time);
        expect(new Set(horas).size).toBe(horas.length); // sem horários repetidos
        for (const p of paradas) {
          if (p.transition) {
            atual = p.para;
            continue;
          }
          // a cidade só muda por uma transição
          if (atual && p.city !== atual) throw new Error(`cidade mudou sem transição em ${p.title}`);
          atual = p.city;
        }
      }
      const cidadesPorDia = [...porDia.values()].map((ps) => new Set(ps.filter((p) => !p.transition).map((p) => p.city)));
      // dias 2..5 têm uma cidade só; o dia 4 volta para Lisboa e o 5 para o Porto, com transição inserida
      for (const c of cidadesPorDia.slice(1)) expect(c.size).toBe(1);
      const transicoes = gravadas.filter((g) => g.transition);
      expect(transicoes.map((g) => g.title)).toEqual(['Transição para Porto', 'Transição para Lisboa', 'Transição para Porto']);
      expect(gravadas.map((g) => g.title)).not.toContain('Castelo de São Jorge');
      expect(gravadas.map((g) => g.title)).not.toContain('Cervejaria Ramiro');
    });

    it('KAN-282: teto por ritmo — Tranquilo ≤ 6 e moderado ≤ 10 por dia, sem «Transição» dentro da mesma cidade', async () => {
      const diaCheio = () => {
        const visitas = Array.from({ length: 8 }, (_, i) =>
          atividade(`Lugar ${i + 1}`, 'Lisboa', { time: `${String(8 + i).padStart(2, '0')}:00` }),
        );
        const internas = ['Bairro Alto', 'Parque das Nações', 'Aeroporto', 'Belém'].map((l, i) => ({
          time: `${String(8 + i * 2).padStart(2, '0')}:30`,
          title: `Transição para ${l}`,
          city: 'Lisbon',
          style: 'transporte',
          duration: '30m',
          from_city: 'Lisbon',
          to_city: 'Lisbon',
        }));
        return JSON.stringify({ city: 'Lisboa', activities: [...visitas, ...internas] });
      };
      const contar = () => {
        const porDia = new Map<string, { title: string; transicao: boolean }[]>();
        for (const c of query.mock.calls.filter((c) => String(c[0]).includes('INSERT INTO itinerary.itinerary_stops'))) {
          const a = c[1] as string[];
          porDia.set(a[0], [...(porDia.get(a[0]) ?? []), { title: a[1], transicao: a[14] != null && a[15] != null }]);
        }
        return porDia;
      };
      for (const [ritmo, teto] of [['tranquilo', 6], ['equilibrado', 10]] as const) {
        query.mockReset();
        const openai = new FakeOpenAi([diaCheio()]);
        const ctx = contextoPadrao(4, '', [{ nome: 'Lisboa' }]);
        sql(['FROM itinerary.itinerary_generation_jobs WHERE id', [{ pace: ritmo, notes: '' }]], ...ctx.rotas);
        await servicoIa(openai).rodar(`j-${ritmo}`, 'v', 'it');
        const porDia = contar();
        expect(porDia.size).toBe(4);
        for (const paradas of porDia.values()) {
          expect(paradas.length).toBeLessThanOrEqual(teto);
          expect(paradas.length).toBeGreaterThanOrEqual(1);
          expect(paradas.filter((p) => p.transicao)).toHaveLength(0);
        }
        // o prompt informa o teto do ritmo
        expect(openai.pedidos[0].mensagens[0].content).toContain(`no máximo ${teto} atividades por dia`);
      }
    });

    it('KAN-189/KAN-202: o prompt de cada dia informa a cidade onde o viajante começa e permite misturar cidades com transição', async () => {
      const openai = new FakeOpenAi([
        payloadDia('Lisboa', ['Castelo', 'Miradouro', 'Pastéis de Belém']),
        payloadDia('Lisboa', ['Alfama', 'Chiado', 'Bairro Alto']),
      ]);
      sql(...contextoPadrao(2).rotas);
      await servicoIa(openai).rodar('j', 'v', 'it');
      const dia1 = openai.pedidos[0].mensagens.map((m) => m.content).join('\n');
      const dia2 = openai.pedidos[1].mensagens.map((m) => m.content).join('\n');
      // KAN-202 (QA 11056): não impõe mais uma cidade por dia
      expect(dia1).not.toMatch(/UMA cidade/);
      expect(dia1).toMatch(/mais de uma cidade/);
      expect(dia1).toMatch(/UMA atividade de transição/);
      expect(dia1).not.toMatch(/starting_city/);
      expect(dia2).toMatch(/começa este dia em Lisboa/);
      expect(dia2).toMatch(/"starting_city":"Lisboa"/);
    });

    it('KAN-153: depois de o job terminar, o guard liberta o jobId', async () => {
      const openai = new FakeOpenAi([payloadDia('Lisboa', ['Castelo'])]);
      sql(...contextoPadrao(1).rotas);
      const s = servicoIa(openai);
      await s.rodar('j2', 'v', 'it');
      const depoisDoPrimeiro = openai.pedidos.length;
      expect(s.estaEmCurso('j2')).toBe(false);
      await s.rodar('j2', 'v', 'it');
      expect(openai.pedidos).toHaveLength(depoisDoPrimeiro * 2);
    });

    it('AC-O3: aceita JSON em cerca e marca só o dia inválido, sem derrubar os outros', async () => {
      const openai = new FakeOpenAi([
        payloadDia('Lisboa', ['Castelo', 'Miradouro', 'Pastéis de Belém']),
        'isto não é json',
      ]);
      sql(...contextoPadrao(2).rotas);
      const s = servicoIa(openai);
      const eventos = coletar(s);
      await s.rodar('j', 'v', 'it');

      expect(openai.pedidos).toHaveLength(2);
      expect(openai.pedidos[0].tipoAgente).toBe('itinerary_day');
      expect(openai.pedidos[0].responseFormat).toBe('json_object');

      const erros = query.mock.calls
        .filter((c) => String(c[0]).includes('SET generation_error'))
        .map((c) => c[1] as unknown[]);
      expect(erros[0][1]).toBeNull();
      expect(String(erros[1][1])).toMatch(/inválid|JSON/i);

      const inserts = query.mock.calls
        .filter((c) => String(c[0]).includes('INSERT INTO itinerary.itinerary_stops'))
        .map((c) => (c[1] as unknown[])[1]);
      expect(inserts).toEqual(['Castelo', 'Miradouro', 'Pastéis de Belém', 'Dia livre']);
      expect(eventos.at(-1)).toMatchObject({ type: 'done', status: 'done_partial' });
      expect(eventos.some((e) => e.type === 'day_failed')).toBe(true);
      expect(query.mock.calls.some((c) => String(c[0]).includes("status = $2::itinerary.generation_status") && (c[1] as unknown[])[1] === 'failed')).toBe(false);
    });

    it('AC-O4: o payload do dia 3 traz previous_days_summary e não repete títulos', async () => {
      const openai = new FakeOpenAi([
        payloadDia('Lisboa', ['Castelo', 'Miradouro', 'Belém']),
        payloadDia('Lisboa', ['Sintra', 'Cabo da Roca', 'Cascais']),
        payloadDia('Porto', ['Castelo', 'Ribeira', 'Livraria Lello', 'Francesinha']),
      ]);
      sql(...contextoPadrao(3).rotas);
      const s = servicoIa(openai);
      await s.rodar('j', 'v', 'it');

      expect(openai.pedidos).toHaveLength(3);
      const corpoDia3 = openai.pedidos[2].mensagens[0].content;
      expect(corpoDia3).toContain('previous_days_summary');
      expect(corpoDia3).toContain('Castelo');
      expect(corpoDia3).toContain('Sintra');
      expect(corpoDia3).not.toMatch(/day_distribution_hint|suggested_primary_destination/i);

      const titulos = query.mock.calls
        .filter((c) => String(c[0]).includes('INSERT INTO itinerary.itinerary_stops'))
        .map((c) => (c[1] as unknown[])[1]);
      const doDia3 = titulos.slice(6);
      // KAN-189: o dia 3 muda de Lisboa para o Porto sem transição da IA → o pós-processamento a insere.
      expect(doDia3).toEqual(['Transição para Porto', 'Ribeira', 'Livraria Lello', 'Francesinha']);
      expect(doDia3).not.toContain('Castelo');
    });

    it('AC-O5 / AC-O2: nenhum dia fica vazio; paradas têm city e o modelo escolhe a transição, sem distribuição fixa', async () => {
      const transicao = {
        style: 'transporte',
        from_city: 'Lisboa',
        to_city: 'Porto',
        mode: 'train',
        duration: '3h',
      };
      const openai = new FakeOpenAi([
        payloadDia('Lisboa', ['Castelo', 'Miradouro', 'Belém']),
        'texto inválido do modelo',
        payloadDia('Porto', ['Comboio para o Porto', 'Ribeira', 'Lello'], [transicao, {}, {}]),
      ]);
      sql(...contextoPadrao(3).rotas);
      const s = servicoIa(openai);
      const eventos = coletar(s);
      await s.rodar('j', 'v', 'it');

      for (const pedido of openai.pedidos) {
        expect(pedido.mensagens[0].content).not.toMatch(/day_distribution_hint|suggested_primary_destination/i);
      }

      const inserts = query.mock.calls
        .filter((c) => String(c[0]).includes('INSERT INTO itinerary.itinerary_stops'))
        .map((c) => c[1] as unknown[]);
      const porDia = new Map<string, unknown[][]>();
      for (const row of inserts) {
        const diaId = String(row[0]);
        const lista = porDia.get(diaId) ?? [];
        lista.push(row);
        porDia.set(diaId, lista);
      }
      expect([...porDia.values()].every((lista) => lista.length >= 1)).toBe(true);
      expect(porDia.get('d2')?.[0][1]).toBe('Dia livre');
      expect(inserts.every((row) => typeof row[7] === 'string' && String(row[7]).length > 0)).toBe(true);
      const transicoes = inserts.filter((row) => row[8] === 'transporte' && row[14] === 'Lisboa' && row[15] === 'Porto');
      expect(transicoes.length).toBeGreaterThanOrEqual(1);
      expect(eventos.at(-1)).toMatchObject({ type: 'done', status: 'done_partial' });
      expect(eventos.some((e) => e.type === 'day_failed' && 'dayNumber' in e && e.dayNumber === 2)).toBe(true);
    });

    it('AC-D1: notes com Disneyland entram como dica no dia dedicado (4 dias → dia 2)', async () => {
      const openai = new FakeOpenAi([payloadDia('Paris', ['Passeio', 'Museu', 'Jantar'])]);
      sql(...contextoPadrao(4, 'queremos um dia inteiro na Disneyland', [{ nome: 'Paris' }]).rotas);
      await servicoIa(openai).rodar('j', 'v', 'it');
      // Só os pedidos principais (sem o complemento de mínimo por dia).
      const principais = openai.pedidos.filter((p) => p.mensagens.length === 1);
      expect(principais).toHaveLength(4);
      expect(principais[1].mensagens[0].content).toMatch(/FOCO OBRIGATÓRIO DESTE DIA:.*Disneyland/s);
      expect(principais[0].mensagens[0].content).not.toMatch(/FOCO OBRIGATÓRIO DESTE DIA/);
      expect(principais[2].mensagens[0].content).not.toMatch(/FOCO OBRIGATÓRIO DESTE DIA/);
    });

    it('KAN-191 AC-O1 (retrabalho): dia abaixo de 3 pede complemento e fica com ≥ 3 paradas', async () => {
      const openai = new FakeOpenAi([
        payloadDia('Lisboa', ['Castelo', 'Miradouro', 'Belém']),
        // Dia 2: 3 títulos, 2 repetidos → sobra 1 após o filtro.
        payloadDia('Lisboa', ['Castelo', 'Belém', 'Alfama']),
        // Complemento: 1 repetido + 2 novos.
        payloadDia('Lisboa', ['Alfama', 'LX Factory', 'Oceanário'], [], false),
      ]);
      sql(...contextoPadrao(2).rotas);
      await servicoIa(openai).rodar('j', 'v', 'it');
      expect(openai.pedidos).toHaveLength(3);
      const complemento = openai.pedidos[2];
      expect(complemento.mensagens.map((m) => m.role)).toEqual(['user', 'assistant', 'user']);
      expect(complemento.mensagens[2].content).toMatch(/pelo menos 2 atividade/);
      expect(complemento.mensagens[2].content).toContain('Castelo');
      const porDia = new Map<string, string[]>();
      for (const c of query.mock.calls.filter((c) => String(c[0]).includes('INSERT INTO itinerary.itinerary_stops'))) {
        const row = c[1] as unknown[];
        porDia.set(String(row[0]), [...(porDia.get(String(row[0])) ?? []), String(row[1])]);
      }
      expect(porDia.get('d1')).toHaveLength(3);
      expect(porDia.get('d2')).toEqual(expect.arrayContaining(['Alfama', 'LX Factory', 'Oceanário']));
      expect(porDia.get('d2')).toHaveLength(3);
      expect(porDia.get('d2')).not.toContain('Castelo');
    });

    it('KAN-191 AC-O1 (retrabalho): complemento inútil → completa até 3 com tempo livre, sem marcar erro', async () => {
      const openai = new FakeOpenAi([
        payloadDia('Porto', ['Ribeira', 'Lello', 'Clérigos']),
        payloadDia('Porto', ['Ribeira', 'Serralves']),
        'não é json',
      ]);
      sql(...contextoPadrao(2, 'calmo', [{ nome: 'Porto' }]).rotas);
      const s = servicoIa(openai);
      const eventos = coletar(s);
      await s.rodar('j', 'v', 'it');
      const titulosD2 = query.mock.calls
        .filter((c) => String(c[0]).includes('INSERT INTO itinerary.itinerary_stops') && (c[1] as unknown[])[0] === 'd2')
        .map((c) => String((c[1] as unknown[])[1]));
      expect(titulosD2).toHaveLength(3);
      expect(titulosD2).toContain('Serralves');
      expect(titulosD2.filter((t) => t.startsWith('Tempo livre em Porto'))).toHaveLength(2);
      const erros = query.mock.calls.filter((c) => String(c[0]).includes('SET generation_error')).map((c) => (c[1] as unknown[])[1]);
      expect(erros).toEqual([null, null]);
      expect(eventos.at(-1)).toMatchObject({ type: 'done', status: 'completed' });
    });

    it('KAN-193 AC-O1: OpenAI a falhar sempre emite error com código e não done completed', async () => {
      const falha = Object.assign(new Error('timeout'), { name: 'Timeout', code: 'openai_timeout' });
      const openai = new FakeOpenAi([falha]);
      sql(...contextoPadrao(2).rotas);
      const s = servicoIa(openai);
      const eventos = coletar(s);
      await s.rodar('j', 'v', 'it');
      expect(eventos.some((e) => e.type === 'done' && e.status === 'completed')).toBe(false);
      expect(eventos.at(-1)).toMatchObject({ type: 'error', code: 'openai_timeout' });
      expect(query.mock.calls.some((c) => String(c[0]).includes('status = $2::itinerary.generation_status') && (c[1] as unknown[])[1] === 'failed')).toBe(true);
      // KAN-194 (QA 10538): falha total não deixa o «Dia livre» de fallback no roteiro.
      expect(paradasApagadasNoFim()).toBe(true);
    });

    /** Depois do último INSERT de parada há um DELETE de paradas do roteiro inteiro (por itinerary_id). */
    const paradasApagadasNoFim = () => {
      const textos = query.mock.calls.map((c) => String(c[0]));
      const ultimoInsert = textos.map((t) => t.includes('INSERT INTO itinerary.itinerary_stops')).lastIndexOf(true);
      const apagou = textos.findIndex(
        (t, i) => i > ultimoInsert && t.includes('DELETE FROM itinerary.itinerary_stops') && t.includes('itinerary_id = $1'),
      );
      const apagouTransf = textos.findIndex(
        (t, i) => i > ultimoInsert && t.includes('DELETE FROM itinerary.itinerary_transfers') && t.includes('itinerary_id = $1'),
      );
      return ultimoInsert >= 0 && apagou > ultimoInsert && apagouTransf > ultimoInsert;
    };

    it('KAN-194 (QA 10538): OpenAI fora do ar (HTTP 503) em todos os dias → job failed com código claro, sem dia livre e sem done', async () => {
      const openai = new FakeOpenAi([new ErroOpenAiError(503)]);
      sql(...contextoPadrao(3).rotas);
      const s = servicoIa(openai);
      const eventos = coletar(s);
      await s.rodar('j', 'v', 'it');
      expect(eventos.some((e) => e.type === 'done')).toBe(false);
      expect(eventos.at(-1)).toMatchObject({
        type: 'error',
        code: 'openai_unavailable',
        message: 'A OpenAI está indisponível no momento.',
      });
      const falhou = query.mock.calls.find(
        (c) => String(c[0]).includes('status = $2::itinerary.generation_status') && (c[1] as unknown[])[1] === 'failed',
      );
      expect(falhou?.[1]).toEqual(expect.arrayContaining(['failed', 'openai_unavailable']));
      expect(paradasApagadasNoFim()).toBe(true);
      // Não chega a resolver lugares de um roteiro sem paradas.
      expect(eventos.some((e) => e.type === 'stop_ready')).toBe(false);
    });

    it('KAN-194: só alguns dias falham → continua parcial, com «Dia livre» nos dias que falharam e sem apagar nada', async () => {
      const openai = new FakeOpenAi([payloadDia('Lisboa', ['Castelo', 'Miradouro', 'Belém']), new ErroOpenAiError(503)]);
      sql(...contextoPadrao(2).rotas);
      const s = servicoIa(openai);
      const eventos = coletar(s);
      await s.rodar('j', 'v', 'it');
      expect(eventos.at(-1)).toMatchObject({ type: 'done', status: 'done_partial' });
      expect(
        query.mock.calls.some(
          (c) => String(c[0]).includes('DELETE FROM itinerary.itinerary_stops') && String(c[0]).includes('itinerary_id = $1'),
        ),
      ).toBe(false);
    });

    it('KAN-192 (QA 10545, b): viagem só do Porto — a IA manda «Transição para Lisboa» e paradas de Lisboa (~274 km): saem do dia; Sintra continua possível', async () => {
      const dia = JSON.stringify({
        city: 'Porto',
        activities: [
          atividade('Livraria Lello', 'Porto', { time: '09:00' }),
          atividade('Ribeira', 'Porto', { time: '11:00' }),
          atividade('Café Majestic', 'Porto', { time: '12:30' }),
          atividade('Transição para Lisboa', 'Porto', {
            time: '14:00', style: 'transporte', transition: true, fromCity: 'Porto', toCity: 'Lisboa', duration: '180m',
          }),
          atividade('Castelo de São Jorge', 'Lisboa', { time: '18:00' }),
        ],
      });
      const openai = new FakeOpenAi([dia]);
      sql(
        ['JOIN geography.cities c ON c.id = td.city_id', [{ latitude: '41.15', longitude: '-8.61' }]],
        // geography.cities usa o nome GeoNames («Lisbon»); «Lisboa» casa pela tradução (KAN-153, QA 10564).
        ['geographic_translations', [{ name: 'Lisbon', latitude: '38.72', longitude: '-9.14' }]],
        ...contextoPadrao(1, 'calmo', [{ nome: 'Porto' }]).rotas,
      );
      const s = servicoIa(openai);
      const eventos = coletar(s);
      await s.rodar('j', 'v', 'it');
      const inseridas = query.mock.calls
        .filter((c) => String(c[0]).includes('INSERT INTO itinerary.itinerary_stops'))
        .map((c) => String((c[1] as unknown[])[1]));
      expect(inseridas).toEqual(expect.arrayContaining(['Livraria Lello', 'Ribeira', 'Café Majestic']));
      expect(inseridas).not.toContain('Transição para Lisboa');
      expect(inseridas).not.toContain('Castelo de São Jorge');
      expect(eventos.at(-1)).toMatchObject({ type: 'done' });
    });

    it('KAN-153 (QA 10564): cidade fora dos destinos que não se resolve (sem cidade no catálogo nem coordenadas) não entra no roteiro', async () => {
      const dia = JSON.stringify({
        city: 'Porto',
        activities: [
          atividade('Livraria Lello', 'Porto', { time: '09:00' }),
          atividade('Ribeira', 'Porto', { time: '11:00' }),
          atividade('Café Majestic', 'Porto', { time: '12:30' }),
          atividade('Transição para Lisboa', 'Porto', {
            time: '13:00', style: 'transporte', transition: true, fromCity: 'Porto', toCity: 'Lisboa', duration: '180m',
          }),
          atividade('Castelo de São Jorge', 'Lisboa', { time: '18:00' }),
        ],
      });
      const openai = new FakeOpenAi([dia]);
      sql(
        ['JOIN geography.cities c ON c.id = td.city_id', [{ latitude: '41.15', longitude: '-8.61' }]],
        ...contextoPadrao(1, 'calmo', [{ nome: 'Porto' }]).rotas,
      );
      await servicoIa(openai).rodar('j', 'v', 'it');
      const inseridas = query.mock.calls
        .filter((c) => String(c[0]).includes('INSERT INTO itinerary.itinerary_stops'))
        .map((c) => String((c[1] as unknown[])[1]));
      expect(inseridas).toEqual(expect.arrayContaining(['Livraria Lello', 'Ribeira', 'Café Majestic']));
      expect(inseridas).not.toContain('Castelo de São Jorge');
      expect(inseridas).not.toContain('Transição para Lisboa');
    });

    it('KAN-192 (QA 10545, b): sem coordenadas dos destinos não há como medir — a regra de distância não age', async () => {
      const dia = JSON.stringify({
        city: 'Porto',
        activities: [
          atividade('Livraria Lello', 'Porto', { time: '09:00' }),
          atividade('Ribeira', 'Porto', { time: '11:00' }),
          atividade('Transição para Lisboa', 'Porto', {
            time: '13:00', style: 'transporte', transition: true, fromCity: 'Porto', toCity: 'Lisboa', duration: '180m',
          }),
          atividade('Castelo de São Jorge', 'Lisboa', { time: '18:00' }),
        ],
      });
      const openai = new FakeOpenAi([dia]);
      sql(...contextoPadrao(1, 'calmo', [{ nome: 'Porto' }]).rotas);
      await servicoIa(openai).rodar('j', 'v', 'it');
      const inseridas = query.mock.calls
        .filter((c) => String(c[0]).includes('INSERT INTO itinerary.itinerary_stops'))
        .map((c) => String((c[1] as unknown[])[1]));
      expect(inseridas).toContain('Castelo de São Jorge');
    });

    it('KAN-193 AC-O2: rehidratar do BD reenvia eventos sem duplicar paradas', async () => {
      const stats = { days: 1, stops: 1, placesResolved: 1, placesNotFound: 0, tokens: 24 };
      sql(
        [
          'FROM itinerary.itinerary_generation_jobs',
          [{
            status: 'completed',
            error_code: null,
            error_message: null,
            stats,
            itinerary_id: 'it',
          }],
        ],
        [
          'FROM itinerary.itinerary_days WHERE itinerary_id',
          [{ id: 'd1', day_number: 1, date: '2026-06-01', generation_error: null }],
        ],
        [
          PARADAS,
          [{
            id: 's1',
            title: 'Castelo',
            place_id: 'p1',
            day_number: 1,
            start_time: '09:00',
            city: 'Lisboa',
            style: 'atividades',
            enrichment_status: 'ready',
          }],
        ],
      );
      const s = servico();
      await s.rehidratar('j');
      const primeira = coletar(s);
      expect(primeira.map((e) => e.type)).toEqual(['day_started', 'stop_created', 'stop_ready', 'done']);
      expect(primeira.at(-1)).toMatchObject({ type: 'done', status: 'completed', stats });
      await s.emitirCatalogoPronto('j', 'it');
      const segunda: EventoGeracao[] = [];
      s.on('j', (e) => segunda.push(e));
      const idsCriados = segunda.filter((e) => e.type === 'stop_created').map((e) => e.stopId);
      const idsProntos = segunda.filter((e) => e.type === 'stop_ready').map((e) => e.stopId);
      expect(idsCriados).toEqual(['s1']);
      expect(idsProntos).toEqual(['s1']);
      expect(segunda.filter((e) => e.type === 'done')).toHaveLength(1);
    });

    it('KAN-193 AC-O3 e AC-D1: done de 5 dias traz stats persistidas e avisa itinerary.ready', async () => {
      const titulosPorDia = Array.from({ length: 5 }, (_, d) =>
        ['Castelo', 'Miradouro', 'Belém'].map((t) => `${t} D${d + 1}`),
      );
      const openai = new FakeOpenAi(titulosPorDia.map((titulos) => payloadDia('Lisboa', titulos)));
      const paradasFinais = titulosPorDia.flatMap((titulos, d) =>
        titulos.map((title, i) => ({
          id: `s-${d * 3 + i + 1}`,
          title,
          place_id: i === 2 ? null : `p-${d}-${i}`,
          day_number: d + 1,
          start_time: `${String(9 + i).padStart(2, '0')}:00`,
          city: 'Lisboa',
          style: 'atividades',
          enrichment_status: i === 2 ? 'not_found' : 'ready',
        })),
      ).flat();
      sql(
        ['FROM travel.trips t WHERE t.id', [{ owner_user_id: 'dono', title: 'Portugal', dias: '5' }]],
        ...contextoPadrao(5).rotas,
        [PARADAS, paradasFinais],
      );
      const resolucao = { resolverDoRoteiro: vi.fn(async () => undefined) };
      const s = new GeracaoProgressivaService({ query } as never, avisos as never, openai as never, resolucao as never);
      const eventos = coletar(s);
      await s.rodar('j', 'v', 'it');
      const done = eventos.at(-1);
      expect(done).toMatchObject({
        type: 'done',
        status: 'completed',
        stats: { days: 5, stops: 15, placesResolved: 10, placesNotFound: 5, tokens: 120 },
      });
      const gravar = query.mock.calls.find(
        (c) => String(c[0]).includes('stats = COALESCE($3::jsonb, stats)') && (c[1] as unknown[])[1] === 'completed',
      );
      expect(gravar).toBeTruthy();
      const persistidos = JSON.parse(String((gravar![1] as unknown[])[2]));
      expect(persistidos).toMatchObject({ days: 5, stops: 15, placesResolved: 10, placesNotFound: 5, tokens: 120 });
      expect(resolucao.resolverDoRoteiro).toHaveBeenCalledWith('it');
      expect(avisos.publicar).toHaveBeenCalledWith(
        'dono',
        'itinerary.ready',
        { viagem: 'Portugal', dias: '5' },
        { tripId: 'v', jobId: 'j' },
      );
    });
  });
});
