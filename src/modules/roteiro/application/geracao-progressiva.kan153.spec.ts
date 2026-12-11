import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GeracaoProgressivaService, paradasForaDaCidadeDeclarada } from './geracao-progressiva.service';
import { mesmaCidade } from '../domain/normalizacao-dia';
import type { AtividadeValida } from '../domain/geracao-dia';

/**
 * KAN-153 (QA 10551): o pipeline real de geração (rodar → normalização → complemento/mínimo → INSERT)
 * com a OpenAI simulada. Verifica nas paradas efetivamente gravadas que nenhuma geração viola as regras.
 */

type Rota = [string, unknown | (() => unknown)];
type Pedido = { mensagens: { role: string; content: string }[] };

/** Responde cada dia com a próxima saída da fila; o pedido de complemento (KAN-191) usa a fila `complementos`. */
class FakeOpenAi {
  pedidos: Pedido[] = [];
  constructor(
    private readonly respostas: string[],
    private readonly complementos: string[] = [JSON.stringify({ city: '', activities: [] })],
  ) {}
  async completar(pedido: Pedido) {
    this.pedidos.push(pedido);
    const complemento = pedido.mensagens.at(-1)?.content.includes('O dia ficou com menos de');
    const fila = complemento ? this.complementos : this.respostas;
    const proximo = fila.length > 1 ? fila.shift()! : fila[0];
    return { conteudo: proximo, modelo: 'gpt-4o-mini', tokensEntrada: 8, tokensSaida: 16, latenciaMs: 4 };
  }
}

const query = vi.fn();
function sql(...rotas: Rota[]) {
  query.mockImplementation(async (texto: string) => {
    for (const [trecho, valor] of rotas) {
      if (texto.includes(trecho)) return typeof valor === 'function' ? (valor as () => unknown)() : valor;
    }
    return [];
  });
}

const COORDS: Record<string, { lat: number; lng: number }> = {
  Porto: { lat: 41.15, lng: -8.61 },
  Sintra: { lat: 38.8, lng: -9.39 },
  Lisboa: { lat: 38.72, lng: -9.14 },
};

function contexto(nDias: number, pace: string, destinos: string[]): Rota[] {
  let seq = 0;
  return [
    ['FROM travel.trips WHERE', [{ title: 'Viagem', description: '', adult_count: 2, child_count: 0, budget: '2000', budget_currency: 'EUR' }]],
    ['FROM travel.trips t', [{ owner_user_id: 'dono', title: 'Viagem', dias: String(nDias) }]],
    ['JOIN geography.cities c ON c.id = td.city_id', destinos.map((d) => ({ name: d, latitude: String(COORDS[d].lat), longitude: String(COORDS[d].lng) }))],
    ['FROM travel.trip_destinations', destinos.map((nome) => ({ nome }))],
    ['FROM itinerary.itinerary_generation_jobs WHERE id', [{ pace, notes: '' }]],
    [
      'FROM itinerary.itinerary_days',
      Array.from({ length: nDias }, (_, i) => ({ id: `d${i + 1}`, day_number: i + 1, date: `2027-07-${String(12 + i).padStart(2, '0')}`, title: `Dia ${i + 1}` })),
    ],
    ['INSERT INTO itinerary.itinerary_stops', () => [{ id: `s-${++seq}` }]],
  ];
}

type Bruta = { time: string; title: string; city: string; transition?: boolean; fromCity?: string; toCity?: string; duration?: string; location?: Record<string, unknown> };
const v = (time: string, title: string, city: string, nome = true, extra: Partial<Bruta> = {}): Bruta => ({
  time, title, city, duration: '60m', ...(nome ? { location: { name: title } } : {}), ...extra,
});
const tr = (time: string, de: string, para: string, duracao = '180m'): Bruta => ({
  time, title: `Transição para ${para}`, city: de, transition: true, fromCity: de, toCity: para, duration: duracao,
});
const dia = (city: string, activities: Bruta[]) => JSON.stringify({ city, activities: activities.map((a) => ({ style: a.transition ? 'transporte' : 'atividades', estimated_cost: 0, ...a })) });

type Gravada = { dia: string; title: string; time: string; city: string; fromCity: string | null; toCity: string | null; transition: boolean };
function gravadas(): Gravada[] {
  return query.mock.calls
    .filter((c) => String(c[0]).includes('INSERT INTO itinerary.itinerary_stops ('))
    .map((c) => {
      const p = c[1] as unknown[];
      return { dia: String(p[0]), title: String(p[1]), time: String(p[3]), city: String(p[7]), fromCity: (p[14] as string) ?? null, toCity: (p[15] as string) ?? null, transition: !!p[15] };
    });
}

/** Regras do QA verificadas no que foi gravado, dia a dia, com a cidade carregada de um dia para o outro. */
function violacoesDaViagem(linhas: Gravada[], nDias: number, destinos: string[], teto: number): string[] {
  const erros: string[] = [];
  let ondeDorme: string | null = null;
  for (let d = 1; d <= nDias; d += 1) {
    const doDia = linhas.filter((l) => l.dia === `d${d}`);
    if (doDia.length === 0) continue;
    if (doDia[doDia.length - 1].transition) erros.push(`dia ${d}: termina com «${doDia[doDia.length - 1].title}»`);
    doDia.forEach((t, i) => {
      if (!t.transition) return;
      const ok = doDia.slice(i + 1).some((p) => (!p.transition && mesmaCidade(p.city, t.toCity)) || (p.transition && mesmaCidade(p.fromCity, t.toCity)));
      if (!ok) erros.push(`dia ${d}: «${t.title}» ${t.time} sem paradas em ${t.toCity} depois`);
      if (mesmaCidade(t.fromCity, t.toCity)) erros.push(`dia ${d}: «${t.title}» não muda de cidade`);
    });
    if (doDia.filter((l) => !l.transition).length > teto) erros.push(`dia ${d}: acima do teto`);
    // Regra 2: paradas num destino diferente de onde se dormiu exigem uma transição para ele antes delas.
    // (Bate-volta para fora dos destinos não muda onde se dorme: a volta ao destino é implícita.)
    let aqui = ondeDorme;
    for (const l of doDia) {
      if (l.transition) {
        const chegada = destinos.find((x) => mesmaCidade(x, l.toCity));
        if (chegada) aqui = chegada;
        continue;
      }
      const destino = destinos.find((x) => mesmaCidade(x, l.city));
      if (destino && aqui && !mesmaCidade(destino, aqui)) erros.push(`dia ${d}: «${l.title}» em ${destino} sem transição (dormiu em ${aqui})`);
      if (destino) aqui = destino;
    }
    ondeDorme = aqui;
  }
  return erros;
}

function prng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const hh = (m: number) => `${String(Math.floor(Math.min(m, 1439) / 60)).padStart(2, '0')}:${String(Math.min(m, 1439) % 60).padStart(2, '0')}`;

function diaAleatorio(rand: () => number, base: string, outra: string, rotulo: string): string {
  const lista: Bruta[] = [];
  let t = 8 * 60 + Math.floor(rand() * 4) * 30;
  const comeca = rand() < 0.25 ? outra : base; // às vezes a IA já começa noutra cidade
  const fim = comeca === base ? outra : base;
  for (let i = 0, n = Math.floor(rand() * 5); i < n; i += 1) {
    lista.push(v(hh(t), `${rotulo} ${comeca} ${i}`, comeca, rand() < 0.7));
    t += 90 + Math.floor(rand() * 3) * 30;
  }
  if (rand() < 0.8) {
    lista.push(tr(hh(t), comeca, fim, `${60 + Math.floor(rand() * 5) * 30}m`));
    t += 120 + Math.floor(rand() * 4) * 30;
    if (rand() < 0.15) t = 23 * 60 + 20;
    for (let i = 0, n = Math.floor(rand() * 4); i < n; i += 1) {
      lista.push(v(hh(t), `${rotulo} ${fim} ${i}`, fim, rand() < 0.4));
      t += 90;
    }
  }
  return dia(rand() < 0.5 ? comeca : base, rand() < 0.3 ? [...lista].reverse() : lista);
}

const servico = (openai: FakeOpenAi) => new GeracaoProgressivaService({ query } as never, { publicar: vi.fn().mockResolvedValue(undefined) } as never, openai as never);

describe('KAN-153 (QA 10551) — pipeline de geração com a OpenAI simulada', () => {
  beforeEach(() => {
    query.mockReset().mockResolvedValue([]);
    vi.stubGlobal('fetch', vi.fn());
  });
  afterEach(() => vi.unstubAllGlobals());

  it('Porto + Sintra, 3 dias 12–14/07, Tranquilo — a saída do modelo que produziu o que o QA viu', async () => {
    const respostas = [
      dia('Porto', [
        v('10:00', 'Livraria Lello', 'Porto'), v('12:00', 'Torre dos Clérigos', 'Porto'), v('14:00', 'Café Majestic', 'Porto'),
        tr('16:00', 'Porto', 'Sintra'), v('19:30', 'Palácio da Pena', 'Sintra', false), v('21:00', 'Quinta da Regaleira', 'Sintra', false),
      ]),
      dia('Sintra', [
        v('09:00', 'Palácio Nacional de Sintra', 'Sintra'), tr('11:30', 'Sintra', 'Porto'),
        v('15:30', 'Estação de São Bento', 'Porto'), v('16:45', 'Ribeira', 'Porto'),
      ]),
      dia('Sintra', [
        tr('07:00', 'Porto', 'Sintra', '120m'), v('14:00', 'Palácio da Pena', 'Sintra'), v('17:00', 'Quinta da Regaleira', 'Sintra'), v('19:30', 'Café Saudade', 'Sintra'),
      ]),
    ];
    sql(...contexto(3, 'tranquilo', ['Porto', 'Sintra']));
    await servico(new FakeOpenAi(respostas)).rodar('j', 'v', 'it');
    const linhas = gravadas();
    expect(violacoesDaViagem(linhas, 3, ['Porto', 'Sintra'], 6)).toEqual([]);
    const d1 = linhas.filter((l) => l.dia === 'd1');
    expect(d1.map((l) => l.title)).toEqual([
      'Livraria Lello',
      'Torre dos Clérigos',
      'Café Majestic',
      'Transição para Sintra',
      'Palácio da Pena',
      'Quinta da Regaleira',
    ]);
    // Com o teto 6 a ida a Sintra cabe no dia 1, então a transição não espera o dia 3.
    expect(linhas.some((l) => l.transition === true && l.toCity === 'Sintra')).toBe(true);
  });

  it('Lisboa 4 dias, Tranquilo — dia 3 com «17:30 Transição para Sintra» cortada pelo teto', async () => {
    const lisboa = (titulos: string[]) => dia('Lisbon', titulos.map((t, i) => v(`${String(9 + i * 2).padStart(2, '0')}:00`, t, 'Lisbon')));
    const respostas = [
      lisboa(['Praça do Comércio', 'Castelo de São Jorge', 'Miradouro de Santa Catarina']),
      lisboa(['Torre de Belém', 'Mosteiro dos Jerónimos', 'Museu Nacional do Azulejo']),
      dia('Lisbon', [
        v('09:00', 'Jardim Botânico da Ajuda', 'Lisbon'), v('12:30', 'Museu Calouste Gulbenkian', 'Lisbon'), v('15:30', 'Praça do Rossio', 'Lisbon'),
        tr('17:30', 'Lisbon', 'Sintra', '90m'), v('19:00', 'Palácio Nacional de Sintra', 'Sintra'),
      ]),
      lisboa(['Mercado da Ribeira', 'Panteão Nacional', 'Elevador de Santa Justa']),
    ];
    sql(...contexto(4, 'tranquilo', ['Lisboa']));
    await servico(new FakeOpenAi(respostas)).rodar('j', 'v', 'it');
    const linhas = gravadas();
    expect(violacoesDaViagem(linhas, 4, ['Lisboa'], 6)).toEqual([]);
    expect(linhas.filter((l) => l.dia === 'd3').map((l) => l.title)).toEqual(['Jardim Botânico da Ajuda', 'Museu Calouste Gulbenkian', 'Praça do Rossio']);
  });

  it('caminho do complemento (dia abaixo do mínimo): a transição solta não volta depois do «Tempo livre»', async () => {
    const respostas = [
      dia('Lisboa', [v('09:00', 'Castelo', 'Lisboa'), tr('11:00', 'Lisboa', 'Sintra', '60m')]),
    ];
    const complementos = [dia('Lisboa', [v('14:00', 'Alfama', 'Lisboa')])]; // complemento só com uma parada nova
    sql(...contexto(1, 'tranquilo', ['Lisboa']));
    const openai = new FakeOpenAi(respostas, complementos);
    await servico(openai).rodar('j', 'v', 'it');
    expect(openai.pedidos).toHaveLength(2);
    expect(violacoesDaViagem(gravadas(), 1, ['Lisboa'], 6)).toEqual([]);
  });

  const CENARIOS = [
    { nome: 'Porto + Sintra, 3 dias, Tranquilo', dias: 3, pace: 'tranquilo', destinos: ['Porto', 'Sintra'], base: 'Porto', outra: 'Sintra', teto: 6 },
    { nome: 'Porto + Sintra, 3 dias, Equilibrado', dias: 3, pace: 'equilibrado', destinos: ['Porto', 'Sintra'], base: 'Porto', outra: 'Sintra', teto: 10 },
    { nome: 'Lisboa, 4 dias, Tranquilo (bate-volta Sintra)', dias: 4, pace: 'tranquilo', destinos: ['Lisboa'], base: 'Lisbon', outra: 'Sintra', teto: 6 },
    { nome: 'Lisboa, 4 dias, Equilibrado (bate-volta Sintra)', dias: 4, pace: 'equilibrado', destinos: ['Lisboa'], base: 'Lisboa', outra: 'Sintra', teto: 10 },
  ];
  const GERACOES = 200;
  for (const c of CENARIOS) {
    it(`propriedade — ${c.nome}: ${GERACOES} gerações com saídas aleatórias do modelo`, async () => {
      const rand = prng(10551 + c.dias * 13 + c.teto);
      for (let g = 0; g < GERACOES; g += 1) {
        query.mockReset();
        const respostas = Array.from({ length: c.dias }, (_, i) => diaAleatorio(rand, c.base, c.outra, `g${g}r${i}`));
        sql(...contexto(c.dias, c.pace, c.destinos));
        const complementos = Array.from({ length: c.dias }, (_, i) => diaAleatorio(rand, c.base, c.outra, `g${g}c${i}`));
        await servico(new FakeOpenAi([...respostas], complementos)).rodar('j', 'v', 'it');
        const linhas = gravadas();
        expect(linhas.length, `geração ${g}`).toBeGreaterThan(0);
        expect(violacoesDaViagem(linhas, c.dias, c.destinos, c.teto), `geração ${g}: ${[...respostas, ...complementos].join('\n')}`).toEqual([]);
      }
    });
  }

  it('«Cervejaria Ramiro» (Lisboa) com city «Porto»: as coordenadas do modelo ficam longe do Porto → sai do dia', async () => {
    const respostas = [
      dia('Porto', [
        v('09:00', 'Ribeira', 'Porto'), v('11:00', 'Livraria Lello', 'Porto'), v('13:00', 'Café Majestic', 'Porto'),
        v('19:30', 'Cervejaria Ramiro', 'Porto', true, { location: { name: 'Cervejaria Ramiro', lat: 38.7206, lng: -9.1356 } }),
      ]),
    ];
    sql(...contexto(1, 'equilibrado', ['Porto', 'Sintra']));
    await servico(new FakeOpenAi(respostas)).rodar('j', 'v', 'it');
    const titulos = gravadas().map((l) => l.title);
    expect(titulos).toEqual(['Ribeira', 'Livraria Lello', 'Café Majestic']);
  });

  describe('paradasForaDaCidadeDeclarada', () => {
    const base = (city: string, lat: number | null, lng: number | null): AtividadeValida => ({
      time: '10:00', title: 'X', description: null, city, style: 'atividades', durationMinutes: 60, estimatedCost: 0, tips: [],
      locationName: 'X', locationAddress: null, locationLat: lat, locationLng: lng, transition: false, fromCity: null, toCity: null, transportMode: null,
    });
    const destinos = [{ name: 'Porto', ...COORDS.Porto }, { name: 'Sintra', ...COORDS.Sintra }];
    it('longe da cidade declarada (Lisboa marcada como Porto) → fora', () => {
      expect(paradasForaDaCidadeDeclarada([base('Porto', 38.72, -9.14)], destinos)).toHaveLength(1);
    });
    it('perto da cidade declarada, sem coordenadas, ou cidade que não é destino → fica', () => {
      expect(paradasForaDaCidadeDeclarada([base('Porto', 41.14, -8.61), base('Porto', null, null), base('Braga', 38.72, -9.14)], destinos)).toEqual([]);
    });
    it('sem nome nos destinos (dados antigos) a regra não age', () => {
      expect(paradasForaDaCidadeDeclarada([base('Porto', 38.72, -9.14)], [{ lat: 41.15, lng: -8.61 }])).toEqual([]);
    });
  });
});
