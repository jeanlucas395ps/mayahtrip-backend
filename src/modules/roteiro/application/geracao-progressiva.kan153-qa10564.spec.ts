import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GeracaoProgressivaService } from './geracao-progressiva.service';
import { mesmaCidade, variantesDeCidade } from '../domain/normalizacao-dia';
import { distanciaMetros } from '../domain/resolucao-lugar';

/**
 * KAN-153 (QA 10564): pipeline real de geração (rodar → normalização → complemento/mínimo → invariantes → INSERT)
 * com a OpenAI simulada pelas saídas que produziram o que o QA viu, mais saídas aleatórias (propriedade).
 *
 * Geografia: os mocks devolvem o que o banco real devolve — nomes GeoNames do seeder
 * (scripts/seeders/seederCountriesRegionsCities: «Lisbon» 38.72509,-9.1498 com tradução pt «Lisboa»;
 * Porto, Sintra e Cascais pelas coordenadas GeoNames). A consulta SQL nova foi conferida, só leitura,
 * no Postgres de dev («Lisboa» → Lisbon pela tradução). Limite: sem OpenAI real e sem o catálogo de stage.
 */

type Rota = [string, unknown | ((params: unknown[]) => unknown)];
type Pedido = { mensagens: { role: string; content: string }[] };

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
  query.mockImplementation(async (texto: string, params: unknown[] = []) => {
    for (const [trecho, valor] of rotas) {
      if (texto.includes(trecho)) return typeof valor === 'function' ? (valor as (p: unknown[]) => unknown)(params) : valor;
    }
    return [];
  });
}

/** geography.cities como no seeder: nome GeoNames + traduções/aliases. */
const CIDADES = [
  { name: 'Lisbon', latitude: '38.72509', longitude: '-9.1498', outros: ['lisboa', 'lisbonne', 'lissabon'] },
  { name: 'Porto', latitude: '41.14961', longitude: '-8.61099', outros: ['oporto'] },
  { name: 'Sintra', latitude: '38.80097', longitude: '-9.37826', outros: [] },
  { name: 'Cascais', latitude: '38.69750', longitude: '-9.42146', outros: [] },
];
const geografia = (params: unknown[]) => {
  const chaves = (params[0] as string[]) ?? [];
  return CIDADES.filter((c) => chaves.includes(c.name.toLowerCase()) || c.outros.some((o) => chaves.includes(o))).map(
    ({ name, latitude, longitude }) => ({ name, latitude, longitude }),
  );
};
const cidadeGeo = (destino: string) => CIDADES.find((c) => variantesDeCidade(destino).some((v) => v === c.name.toLowerCase() || c.outros.includes(v)))!;

/** catalog.places: só o que importa para o caso «Cervejaria Ramiro». */
const CATALOGO = [{ name: 'Cervejaria Ramiro', lat: '38.72063', lng: '-9.13564' }];
const catalogo = (params: unknown[]) => {
  const chaves = (params[0] as string[]) ?? [];
  return CATALOGO.filter((p) => chaves.includes(p.name.toLowerCase()));
};

function contexto(nDias: number, pace: string, destinos: string[], comCatalogo = true): Rota[] {
  let seq = 0;
  return [
    ['FROM travel.trips WHERE', [{ title: 'Viagem', description: '', adult_count: 2, child_count: 0, budget: '2000', budget_currency: 'EUR' }]],
    ['FROM travel.trips t', [{ owner_user_id: 'dono', title: 'Viagem', dias: String(nDias) }]],
    ['JOIN geography.cities c ON c.id = td.city_id', destinos.map((d) => {
      const c = cidadeGeo(d);
      return { name: c.name, latitude: c.latitude, longitude: c.longitude };
    })],
    ['FROM travel.trip_destinations', destinos.map((nome) => ({ nome }))],
    ['FROM itinerary.itinerary_generation_jobs WHERE id', [{ pace, notes: '' }]],
    ['FROM itinerary.itinerary_days', Array.from({ length: nDias }, (_, i) => ({ id: `d${i + 1}`, day_number: i + 1, date: `2027-07-${String(12 + i).padStart(2, '0')}`, title: `Dia ${i + 1}` }))],
    ['geographic_translations', geografia],
    ['COALESCE(p.latitude', comCatalogo ? catalogo : []],
    ['INSERT INTO itinerary.itinerary_stops', () => [{ id: `s-${++seq}` }]],
  ];
}

type Bruta = { time: string; title: string; city: string; transition?: boolean; fromCity?: string; toCity?: string; duration?: string; location?: Record<string, unknown> };
const v = (time: string, title: string, city: string, extra: Partial<Bruta> = {}): Bruta => ({ time, title, city, duration: '60m', location: { name: title }, ...extra });
const tr = (time: string, de: string, para: string, duracao = '180m'): Bruta => ({
  time, title: `Transição para ${para}`, city: de, transition: true, fromCity: de, toCity: para, duration: duracao,
});
const dia = (city: string, activities: Bruta[]) =>
  JSON.stringify({ city, activities: activities.map((a) => ({ style: a.transition ? 'transporte' : 'atividades', estimated_cost: 0, ...a })) });

type Gravada = { dia: string; title: string; time: string; city: string; fromCity: string | null; toCity: string | null; transition: boolean };
function gravadas(): Gravada[] {
  return query.mock.calls
    .filter((c) => String(c[0]).includes('INSERT INTO itinerary.itinerary_stops ('))
    .map((c) => {
      const p = c[1] as unknown[];
      return { dia: String(p[0]), title: String(p[1]), time: String(p[3]), city: String(p[7]), fromCity: (p[14] as string) ?? null, toCity: (p[15] as string) ?? null, transition: !!p[15] };
    });
}

const KM = (a: string, b: string) => {
  const x = cidadeGeo(a);
  const y = cidadeGeo(b);
  return distanciaMetros(Number(x.latitude), Number(x.longitude), Number(y.latitude), Number(y.longitude)) / 1000;
};

/**
 * Regras do QA 10564 no que foi gravado:
 * - nenhuma parada/transição em cidade fora dos destinos a mais de 150 km de onde o viajante está;
 * - parada num bate-volta exige uma transição para ele antes, no mesmo dia, sem voltar ao destino no meio;
 * - transição sempre seguida de paradas na cidade de chegada; dia não termina em transição; teto por ritmo.
 */
function violacoes(linhas: Gravada[], nDias: number, destinos: string[], teto: number): string[] {
  const erros: string[] = [];
  const conhecida = (c: string) => CIDADES.some((x) => variantesDeCidade(c).some((k) => k === x.name.toLowerCase() || x.outros.includes(k)));
  let dorme: string | null = null;
  for (let d = 1; d <= nDias; d += 1) {
    const doDia = linhas.filter((l) => l.dia === `d${d}`);
    if (doDia.length === 0) continue;
    // Dia 1: o viajante começa no primeiro destino que aparece no dia.
    if (dorme == null) {
      const primeira = doDia.find((l) => (l.transition ? destinos.some((x) => mesmaCidade(x, l.fromCity)) : destinos.some((x) => mesmaCidade(x, l.city))));
      dorme = destinos.find((x) => mesmaCidade(x, primeira ? (primeira.transition ? primeira.fromCity : primeira.city) : destinos[0])) ?? destinos[0];
    }
    if (doDia.at(-1)!.transition) erros.push(`dia ${d}: termina com «${doDia.at(-1)!.title}»`);
    if (doDia.filter((l) => !l.transition).length > teto) erros.push(`dia ${d}: acima do teto`);
    let destino: string = dorme;
    let posicao: string = dorme;
    doDia.forEach((l, i) => {
      if (l.transition) {
        const ok = doDia.slice(i + 1).some((p) => (!p.transition && mesmaCidade(p.city, l.toCity)) || (p.transition && mesmaCidade(p.fromCity, l.toCity)));
        if (!ok) erros.push(`dia ${d}: «${l.title}» ${l.time} sem paradas em ${l.toCity} depois`);
        const chegada = destinos.find((x) => mesmaCidade(x, l.toCity));
        if (chegada) destino = chegada;
        else if (!conhecida(l.toCity!) || KM(destino, l.toCity!) > 150) erros.push(`dia ${d}: «${l.title}» para fora da região de ${destino}`);
        posicao = l.toCity!;
        return;
      }
      const ehDestino = destinos.find((x) => mesmaCidade(x, l.city));
      if (ehDestino) {
        if (!mesmaCidade(ehDestino, destino)) erros.push(`dia ${d}: «${l.title}» em ${ehDestino} sem transição (está em ${destino})`);
        posicao = destino = ehDestino;
        return;
      }
      if (!conhecida(l.city) || KM(destino, l.city) > 150) erros.push(`dia ${d}: «${l.time} ${l.title}» (${l.city}) fora da região de ${destino}`);
      else if (!mesmaCidade(posicao, l.city)) erros.push(`dia ${d}: «${l.time} ${l.title}» em ${l.city} sem transição (está em ${posicao})`);
    });
    dorme = destino;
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

/** Saída do modelo «desobediente»: mistura a cidade base com outras (perto, longe, desconhecidas), com e sem transição. */
function diaAleatorio(rand: () => number, base: string, outras: string[], rotulo: string): string {
  const lista: Bruta[] = [];
  let t = 8 * 60 + Math.floor(rand() * 4) * 30;
  let aqui = base;
  for (let i = 0, n = 2 + Math.floor(rand() * 6); i < n; i += 1) {
    const r = rand();
    if (r < 0.35) {
      const outra = outras[Math.floor(rand() * outras.length)];
      if (rand() < 0.5) {
        lista.push(tr(hh(t), aqui, outra, `${60 + Math.floor(rand() * 4) * 30}m`));
        t += 90;
      }
      aqui = outra;
    } else if (r < 0.5) {
      aqui = base;
    }
    // Às vezes a IA marca a parada como do destino (ex.: Ramiro «Porto»): sem coordenadas.
    lista.push(v(hh(t), `${rotulo} ${aqui} ${i}`, rand() < 0.1 ? base : aqui));
    t += 60 + Math.floor(rand() * 4) * 30;
  }
  return dia(rand() < 0.7 ? base : aqui, lista);
}

const servico = (openai: FakeOpenAi) =>
  new GeracaoProgressivaService({ query } as never, { publicar: vi.fn().mockResolvedValue(undefined) } as never, openai as never);
const titulosDoDia = (n: number) => gravadas().filter((l) => l.dia === `d${n}`).map((l) => l.title);

describe('KAN-153 (QA 10564) — cidade fora do destino, bate-volta e transição dentro do dia', () => {
  beforeEach(() => {
    query.mockReset().mockResolvedValue([]);
    vi.stubGlobal('fetch', vi.fn());
  });
  afterEach(() => vi.unstubAllGlobals());

  describe('ponto 1 — «Cervejaria Ramiro» (Lisboa) sem lugar resolvido, marcada como Porto', () => {
    it('Porto + Sintra Equilibrado, dia 2: «19:00 Cervejaria Ramiro» não é gravada (o catálogo só a conhece em Lisboa)', async () => {
      const respostas = [
        dia('Porto', [v('10:00', 'Café Majestic', 'Porto'), v('11:30', 'Livraria Lello', 'Porto'), tr('13:00', 'Porto', 'Sintra'),
          v('16:00', 'Palácio Nacional de Sintra', 'Sintra'), v('17:30', 'Quinta da Regaleira', 'Sintra'), v('19:00', 'Castelo dos Mouros', 'Sintra')]),
        dia('Porto', [v('09:00', 'Palácio da Pena', 'Sintra'), v('11:30', 'Cabo da Roca', 'Sintra'), tr('12:30', 'Sintra', 'Porto'),
          v('15:30', 'Ribeira', 'Porto'), v('17:00', 'Torre dos Clérigos', 'Porto'), v('19:00', 'Cervejaria Ramiro', 'Porto')]),
        dia('Porto', [v('09:00', 'Estação de São Bento', 'Porto'), v('09:30', 'Museu Serralves', 'Porto'), v('12:00', 'Jardins do Palácio de Cristal', 'Porto')]),
      ];
      sql(...contexto(3, 'equilibrado', ['Porto', 'Sintra']));
      await servico(new FakeOpenAi(respostas)).rodar('j', 'v', 'it');
      expect(gravadas().map((l) => l.title)).not.toContain('Cervejaria Ramiro');
      expect(titulosDoDia(2)).toEqual(['Palácio da Pena', 'Cabo da Roca', 'Transição para Porto', 'Ribeira', 'Torre dos Clérigos']);
      expect(violacoes(gravadas(), 3, ['Porto', 'Sintra'], 6)).toEqual([]);
    });

    it('Só Porto Equilibrado, dia 1: «18:00 Cervejaria Ramiro» não é gravada', async () => {
      const respostas = [
        dia('Porto', [v('10:00', 'Livraria Lello', 'Porto'), v('11:30', 'Torre dos Clérigos', 'Porto'), v('13:00', 'Café Majestic', 'Porto'),
          v('15:00', 'Palácio da Bolsa', 'Porto'), v('16:30', 'Ribeira', 'Porto'), v('18:00', 'Cervejaria Ramiro', 'Porto')]),
      ];
      sql(...contexto(1, 'equilibrado', ['Porto']));
      await servico(new FakeOpenAi(respostas)).rodar('j', 'v', 'it');
      expect(titulosDoDia(1)).toEqual(['Livraria Lello', 'Torre dos Clérigos', 'Café Majestic', 'Palácio da Bolsa', 'Ribeira']);
    });

    it('na dúvida (nome fora do catálogo) a geração mantém — a resolução decide (ver resolucao-lugar.service.spec)', async () => {
      const respostas = [dia('Porto', [v('10:00', 'Livraria Lello', 'Porto'), v('11:30', 'Ribeira', 'Porto'), v('18:00', 'Cervejaria Ramiro', 'Porto')])];
      sql(...contexto(1, 'equilibrado', ['Porto'], false));
      await servico(new FakeOpenAi(respostas)).rodar('j', 'v', 'it');
      expect(titulosDoDia(1)).toContain('Cervejaria Ramiro');
    });
  });

  describe('ponto 2 — viagem só ao Porto não sai do Porto e região', () => {
    // As duas gerações do QA (s17-itin-153cPOR-eq0/eq1), como o modelo as devolveu.
    const POR_EQ0 = [
      dia('Porto', [v('09:00', 'Chegada ao Porto', 'Porto'), v('10:30', 'Visita à Livraria Lello', 'Porto'), v('12:00', 'Passeio pela Ribeira', 'Porto'),
        v('13:30', 'Visita ao Palácio da Bolsa', 'Porto'), v('15:00', 'Visita à Torre dos Clérigos', 'Porto'), v('17:00', 'Caminhada no Jardim do Morro', 'Porto')]),
      dia('Lisboa', [v('09:00', 'Visita ao Mercado do Bolhão', 'Porto'), v('10:30', 'Passeio pela Foz', 'Porto'), tr('13:00', 'Porto', 'Lisboa'),
        v('16:00', 'Visita ao Mosteiro dos Jerónimos', 'Lisboa'), v('17:30', 'Passeio pela Praça do Comércio', 'Lisboa'), v('19:00', 'Visita ao Elevador de Santa Justa', 'Lisboa')]),
      dia('Porto', [v('09:00', 'Visita ao Mercado do Bolhão', 'Porto'), v('10:30', 'Passeio pelo Parque da Cidade', 'Porto'), v('12:30', 'Almoço no Café Majestic', 'Porto'),
        v('14:00', 'Visita ao Museu Serralves', 'Porto'), v('20:00', 'Visita ao Castelo de São Jorge', 'Lisboa')]),
    ];
    const POR_EQ1 = [
      dia('Porto', [v('10:00', 'Livraria Lello', 'Porto'), v('11:30', 'Torre dos Clérigos', 'Porto'), v('13:00', 'Café Majestic', 'Porto'),
        v('15:00', 'Palácio da Bolsa', 'Porto'), v('16:30', 'Ribeira', 'Porto'), v('18:00', 'Cervejaria Ramiro', 'Porto')]),
      dia('Porto', [v('09:00', 'Estação de São Bento', 'Porto'), v('10:30', 'Museu Serralves', 'Porto'), v('13:00', 'Café Progresso', 'Porto'),
        tr('14:30', 'Porto', 'Lisboa', '240m'), v('18:30', 'Praça do Comércio', 'Lisboa'), v('20:00', 'Castelo de São Jorge', 'Lisbon')]),
      dia('Porto', [v('09:00', 'Jardins do Palácio de Cristal', 'Porto'), v('10:30', 'Museu do Futebol Clube do Porto', 'Porto'), v('20:00', 'Miradouro de Santa Catarina', 'Lisboa')]),
    ];
    for (const [nome, respostas] of [['#0 (eq0)', POR_EQ0], ['#1 (eq1)', POR_EQ1]] as const) {
      it(`geração ${nome} do QA: nada de Lisboa (transição ou parada) em nenhum dia`, async () => {
        sql(...contexto(3, 'equilibrado', ['Porto']));
        await servico(new FakeOpenAi([...respostas])).rodar('j', 'v', 'it');
        const linhas = gravadas();
        expect(linhas.filter((l) => !mesmaCidade(l.city, 'Porto') || l.transition)).toEqual([]);
        expect(violacoes(linhas, 3, ['Porto'], 6)).toEqual([]);
        for (const d of [1, 2, 3]) expect(linhas.filter((l) => l.dia === `d${d}` && !l.transition).length).toBeGreaterThanOrEqual(3);
      });
    }

    it('o prompt restringe as cidades permitidas aos destinos e bate-voltas a até 150 km', async () => {
      sql(...contexto(1, 'equilibrado', ['Porto']));
      const openai = new FakeOpenAi([dia('Porto', [v('10:00', 'Livraria Lello', 'Porto'), v('11:30', 'Ribeira', 'Porto'), v('13:00', 'Café Majestic', 'Porto')])]);
      await servico(openai).rodar('j', 'v', 'it');
      const prompt = openai.pedidos[0].mensagens.map((m) => m.content).join('\n');
      expect(prompt).toContain('Cidades permitidas: Porto e, no máximo, passeios de um dia a cidades a menos de 150 km');
      expect(prompt).not.toContain('Cervejaria Ramiro');
    });
  });

  describe('ponto 3 — bate-volta sem transição dentro do dia', () => {
    it('Lisboa Equilibrado, dia 3: «11:30 MNAA» → «15:00 Palácio da Pena» ganha «Transição para Sintra» entre as duas', async () => {
      const respostas = [
        dia('Lisbon', [v('09:00', 'Jardim Botânico da Ajuda', 'Lisbon'), v('11:30', 'Museu Nacional de Arte Antiga', 'Lisbon'),
          v('15:00', 'Palácio da Pena', 'Sintra'), v('19:30', 'Centro Histórico de Sintra', 'Sintra')]),
      ];
      sql(...contexto(1, 'equilibrado', ['Lisboa']));
      await servico(new FakeOpenAi(respostas)).rodar('j', 'v', 'it');
      const linhas = gravadas();
      expect(linhas.map((l) => `${l.time.slice(0, 5)} ${l.title}`)).toEqual([
        '09:00 Jardim Botânico da Ajuda',
        '11:30 Museu Nacional de Arte Antiga',
        '14:00 Transição para Sintra',
        '15:00 Palácio da Pena',
        '19:30 Centro Histórico de Sintra',
      ]);
      expect(linhas[2]).toMatchObject({ transition: true, toCity: 'Sintra' });
      expect(violacoes(linhas, 1, ['Lisboa'], 6)).toEqual([]);
    });

    it('a transição inserida não conta no teto: Equilibrado com 6 paradas + transição continua com 6 paradas', async () => {
      const respostas = [
        dia('Lisboa', [v('08:00', 'A', 'Lisboa'), v('09:30', 'B', 'Lisboa'), v('11:00', 'C', 'Lisboa'), v('12:30', 'D', 'Lisboa'),
          v('16:00', 'Palácio da Pena', 'Sintra'), v('18:00', 'Quinta da Regaleira', 'Sintra')]),
      ];
      sql(...contexto(1, 'equilibrado', ['Lisboa']));
      await servico(new FakeOpenAi(respostas)).rodar('j', 'v', 'it');
      const linhas = gravadas();
      expect(linhas.filter((l) => !l.transition)).toHaveLength(6);
      expect(linhas.filter((l) => l.transition).map((l) => l.title)).toEqual(['Transição para Sintra']);
      expect(violacoes(linhas, 1, ['Lisboa'], 6)).toEqual([]);
    });

    it('a geração Lisboa Equilibrado do QA (4 dias, Sintra e Cascais) fica sem violação', async () => {
      const respostas = [
        dia('Lisbon', [v('09:00', 'Chegada a Lisboa', 'Lisbon'), v('10:30', 'Praça do Comércio', 'Lisbon'), v('12:00', 'Castelo de São Jorge', 'Lisbon'),
          v('14:00', 'Miradouro da Senhora do Monte', 'Lisbon'), v('15:30', 'Museu Nacional do Azulejo', 'Lisbon'), v('17:30', 'Bairro Alto', 'Lisbon')]),
        dia('Lisbon', [v('09:00', 'Torre de Belém', 'Lisbon'), v('10:30', 'Mosteiro dos Jerónimos', 'Lisbon'), v('12:30', 'Museu Coleção Berardo', 'Lisbon'),
          tr('14:00', 'Lisbon', 'Sintra', '60m'), v('15:30', 'Palácio Nacional de Sintra', 'Sintra'), v('17:00', 'Quinta da Regaleira', 'Sintra'), v('19:00', 'Castelo dos Mouros', 'Sintra')]),
        dia('Lisbon', [v('09:00', 'Jardim Botânico da Ajuda', 'Lisbon'), v('11:30', 'Museu Nacional de Arte Antiga', 'Lisbon'),
          v('15:00', 'Palácio da Pena', 'Sintra'), v('19:30', 'Centro Histórico de Sintra', 'Sintra')]),
        dia('Lisbon', [v('09:00', 'Praça do Rossio', 'Lisbon'), v('10:30', 'Elevador de Santa Justa', 'Lisbon'), v('12:00', 'Museu Calouste Gulbenkian', 'Lisbon'),
          tr('14:30', 'Lisbon', 'Cascais', '60m'), v('16:00', 'Praia da Rainha', 'Cascais'), v('17:00', 'Boca do Inferno', 'Cascais'), v('19:00', 'Cascais Marina', 'Cascais')]),
      ];
      sql(...contexto(4, 'equilibrado', ['Lisboa']));
      await servico(new FakeOpenAi(respostas)).rodar('j', 'v', 'it');
      expect(violacoes(gravadas(), 4, ['Lisboa'], 6)).toEqual([]);
      expect(titulosDoDia(3)).toContain('Transição para Sintra');
    });

    it('Porto + Sintra: Lisboa (22 km de Sintra) não é bate-volta a partir do Porto (274 km)', async () => {
      const respostas = [
        dia('Porto', [v('09:00', 'Ribeira', 'Porto'), v('11:00', 'Livraria Lello', 'Porto'), v('13:00', 'Café Majestic', 'Porto'),
          tr('15:00', 'Porto', 'Lisboa'), v('19:00', 'Praça do Comércio', 'Lisboa'), v('21:00', 'Bairro Alto', 'Lisboa')]),
      ];
      sql(...contexto(1, 'equilibrado', ['Porto', 'Sintra']));
      await servico(new FakeOpenAi(respostas)).rodar('j', 'v', 'it');
      expect(titulosDoDia(1)).toEqual(['Ribeira', 'Livraria Lello', 'Café Majestic']);
    });
  });

  const CENARIOS = [
    { nome: 'só Porto, 3 dias, Equilibrado', dias: 3, pace: 'equilibrado', destinos: ['Porto'], base: 'Porto', outras: ['Lisboa', 'Lisbon', 'Sintra', 'Atlantis'], teto: 10 },
    { nome: 'só Porto, 3 dias, Tranquilo', dias: 3, pace: 'tranquilo', destinos: ['Porto'], base: 'Porto', outras: ['Lisboa', 'Sintra'], teto: 6 },
    { nome: 'Porto + Sintra, 3 dias, Equilibrado', dias: 3, pace: 'equilibrado', destinos: ['Porto', 'Sintra'], base: 'Porto', outras: ['Sintra', 'Lisboa', 'Cascais'], teto: 10 },
    { nome: 'Lisboa, 4 dias, Equilibrado', dias: 4, pace: 'equilibrado', destinos: ['Lisboa'], base: 'Lisbon', outras: ['Sintra', 'Cascais', 'Porto', 'Atlantis'], teto: 10 },
    { nome: 'Lisboa, 4 dias, Tranquilo', dias: 4, pace: 'tranquilo', destinos: ['Lisboa'], base: 'Lisboa', outras: ['Sintra', 'Cascais'], teto: 6 },
  ];
  const GERACOES = 150;
  for (const c of CENARIOS) {
    it(`propriedade — ${c.nome}: ${GERACOES} gerações com saídas aleatórias do modelo`, async () => {
      const rand = prng(10564 + c.dias * 31 + c.teto + c.destinos.length);
      for (let g = 0; g < GERACOES; g += 1) {
        query.mockReset();
        const respostas = Array.from({ length: c.dias }, (_, i) => diaAleatorio(rand, c.base, c.outras, `g${g}r${i}`));
        const complementos = Array.from({ length: c.dias }, (_, i) => diaAleatorio(rand, c.base, c.outras, `g${g}c${i}`));
        sql(...contexto(c.dias, c.pace, c.destinos));
        await servico(new FakeOpenAi([...respostas], complementos)).rodar('j', 'v', 'it');
        const linhas = gravadas();
        expect(linhas.length, `geração ${g}`).toBeGreaterThan(0);
        const erros = violacoes(linhas, c.dias, c.destinos, c.teto);
        if (erros.length > 0 && process.env.DEBUG_KAN153) {
          console.log(JSON.stringify({ g, respostas, complementos, gravadas: linhas.map((l) => `${l.dia} ${l.time} ${l.title} [${l.city}${l.transition ? ` ${l.fromCity}→${l.toCity}` : ''}]`) }, null, 1));
        }
        expect(erros, `geração ${g}: ${[...respostas, ...complementos].join('\n')}`).toEqual([]);
      }
    });
  }
});
