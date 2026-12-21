import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GeracaoProgressivaService } from './geracao-progressiva.service';
import { mesmaCidade } from '../domain/normalizacao-dia';

/**
 * KAN-282 r2 (QA 11139): moderado, Lisboa + Porto + Paris, 7 dias (Lisboa ×3, Porto ×2, Paris ×2).
 * A IA devolveu poucos lugares e misturou cidades; o catálogo tem Lisboa 289, Porto 105 e Paris 6.
 */
class FakeOpenAi {
  constructor(private readonly respostas: string[]) {}
  async completar(pedido: { mensagens: { role: string; content: string }[] }) {
    const complemento = pedido.mensagens.at(-1)?.content.includes('O dia ficou com menos de');
    const conteudo = complemento ? JSON.stringify({ city: '', activities: [] }) : this.respostas.length > 1 ? this.respostas.shift()! : this.respostas[0];
    return { conteudo, modelo: 'gpt-4o-mini', tokensEntrada: 1, tokensSaida: 1, latenciaMs: 1 };
  }
}

const CIDADES = { Lisboa: 'c-lis', Porto: 'c-por', Paris: 'c-par' } as const;
const COORDS: Record<string, [number, number]> = { Lisboa: [38.72, -9.14], Porto: [41.15, -8.61], Paris: [48.86, 2.35] };
const CATALOGO: Record<string, number> = { 'c-lis': 289, 'c-por': 105, 'c-par': 6 };
const PLANO = ['Lisboa', 'Lisboa', 'Lisboa', 'Porto', 'Porto', 'Paris', 'Paris'] as const;

const query = vi.fn();
let seq = 0;
function montarSql() {
  query.mockImplementation(async (texto: string, params?: unknown[]) => {
    if (texto.includes('FROM catalog.places p') && texto.includes('p.city_id = $1')) {
      const id = String(params?.[0]);
      const nome = Object.entries(CIDADES).find(([, v]) => v === id)?.[0];
      return Array.from({ length: Math.min(CATALOGO[id] ?? 0, 120) }, (_, i) => ({ name: `${nome} lugar ${String(i + 1).padStart(3, '0')}` }));
    }
    if (texto.includes('FROM travel.trips WHERE')) return [{ title: 'Viagem', description: '', adult_count: 2, child_count: 0, budget: null, budget_currency: null }];
    if (texto.includes('FROM travel.trips t')) return [{ owner_user_id: 'dono', title: 'Viagem', dias: '7' }];
    if (texto.includes('JOIN geography.cities c ON c.id = td.city_id'))
      return Object.keys(CIDADES).map((n) => ({ name: n, latitude: String(COORDS[n][0]), longitude: String(COORDS[n][1]) }));
    if (texto.includes('FROM travel.trip_destinations')) return Object.keys(CIDADES).map((nome) => ({ nome }));
    if (texto.includes('FROM itinerary.itinerary_generation_jobs WHERE id')) return [{ pace: 'moderado', notes: '' }];
    if (texto.includes('FROM itinerary.itinerary_days'))
      return PLANO.map((c, i) => ({ id: `d${i + 1}`, day_number: i + 1, date: `2027-07-${10 + i}`, title: null, cidade_planejada: c, cidade_planejada_id: CIDADES[c] }));
    if (texto.includes('INSERT INTO itinerary.itinerary_stops')) return [{ id: `s-${++seq}` }];
    return [];
  });
}

const v = (time: string, title: string, city: string) => ({ time, title, city, style: 'atividades', duration: '60m', location: { name: title } });
const tr = (time: string, de: string, para: string) => ({ time, title: `Transição para ${para}`, city: de, style: 'transporte', transition: true, fromCity: de, toCity: para, duration: '180m' });
const dia = (city: string, a: unknown[]) => JSON.stringify({ city, activities: a });

/** O que a IA devolveu no cenário do QA: poucos lugares e cidades trocadas. */
const RESPOSTAS = [
  dia('Lisboa', [v('09:00', 'Torre de Belém', 'Lisboa'), v('11:00', 'Jerónimos', 'Lisboa'), tr('13:00', 'Lisboa', 'Porto'), v('17:00', 'Ribeira', 'Porto')]),
  dia('Porto', [v('09:00', 'Livraria Lello', 'Porto'), tr('11:00', 'Porto', 'Lisboa'), v('15:00', 'Alfama', 'Lisboa')]),
  dia('Lisboa', [v('09:00', 'Oceanário', 'Lisboa'), v('11:00', 'LX Factory', 'Lisboa'), v('14:00', 'Miradouro da Graça', 'Lisboa')]),
  dia('Lisboa', [v('09:00', 'Castelo de São Jorge', 'Lisboa'), v('11:00', 'Chiado', 'Lisboa'), v('14:00', 'Bairro Alto', 'Lisboa')]),
  dia('Porto', [v('09:00', 'Torre dos Clérigos', 'Porto'), v('11:00', 'Sé do Porto', 'Porto'), v('14:00', 'Cais de Gaia', 'Porto'), v('17:00', 'Mercado do Bolhão', 'Porto')]),
  dia('Lisboa', [tr('08:00', 'Porto', 'Lisboa'), v('11:00', 'Praça do Comércio', 'Lisboa'), v('13:00', 'Rossio', 'Lisboa'), v('15:00', 'Belém', 'Lisboa')]),
  dia('Lisboa', [v('09:00', 'Cais do Sodré', 'Lisboa'), v('11:00', 'Príncipe Real', 'Lisboa'), v('13:00', 'Estrela', 'Lisboa')]),
];

type Gravada = { dia: string; title: string; city: string; transition: boolean; fromCity: string | null; toCity: string | null };
function gravadas(): Gravada[] {
  return query.mock.calls
    .filter((c) => String(c[0]).includes('INSERT INTO itinerary.itinerary_stops ('))
    .map((c) => {
      const p = c[1] as unknown[];
      return { dia: String(p[0]), title: String(p[1]), city: String(p[7]), fromCity: (p[14] as string) ?? null, toCity: (p[15] as string) ?? null, transition: !!p[15] };
    });
}

describe('KAN-282 r2 (QA 11139) — cada dia só com lugares da sua cidade', () => {
  beforeEach(() => {
    seq = 0;
    query.mockReset();
    montarSql();
    vi.stubGlobal('fetch', vi.fn());
  });
  afterEach(() => vi.unstubAllGlobals());

  it('Lisboa ×3, Porto ×2, Paris ×2 (moderado): sem mistura, transição antes das paradas e dias perto do teto', async () => {
    const svc = new GeracaoProgressivaService({ query } as never, { publicar: vi.fn().mockResolvedValue(undefined) } as never, new FakeOpenAi([...RESPOSTAS]) as never);
    await svc.rodar('j', 'v', 'it');
    const linhas = gravadas();
    const titulosParis: string[] = [];
    PLANO.forEach((cidade, i) => {
      const doDia = linhas.filter((l) => l.dia === `d${i + 1}`);
      const reais = doDia.filter((l) => !l.transition && l.title !== 'Volta para casa');
      for (const p of reais) expect(mesmaCidade(p.city, cidade), `dia ${i + 1}: «${p.title}» em ${p.city}`).toBe(true);
      const transicoes = doDia.filter((l) => l.transition);
      const muda = i > 0 && PLANO[i - 1] !== cidade;
      expect(transicoes.length, `dia ${i + 1}: transições`).toBe(muda ? 1 : 0);
      if (muda) {
        expect(doDia[0].transition, `dia ${i + 1}: transição primeiro`).toBe(true);
        expect(mesmaCidade(doDia[0].fromCity, PLANO[i - 1])).toBe(true);
        expect(mesmaCidade(doDia[0].toCity, cidade)).toBe(true);
      }
      if (cidade === 'Paris') {
        // Catálogo curto repartido entre os 2 dias de Paris; no último dia (KAN-332 AC-O3) paradas terminam até 15:00 + cartão Volta para casa.
        if (i === PLANO.length - 1) {
          expect(doDia.some((l) => l.title === 'Volta para casa')).toBe(true);
          expect(reais.length, `dia ${i + 1} (Paris último dia)`).toBeGreaterThanOrEqual(2);
          expect(reais.length, `dia ${i + 1} (Paris último dia)`).toBeLessThanOrEqual(5);
        } else {
          expect(reais.length, `dia ${i + 1} (Paris)`).toBeGreaterThanOrEqual(3); expect(reais.length, `dia ${i + 1} (Paris)`).toBeLessThanOrEqual(5);
        }
        titulosParis.push(...reais.map((r) => r.title));
      }
      else { expect(reais.length, `dia ${i + 1} (${cidade})`).toBeGreaterThanOrEqual(6); expect(reais.length, `dia ${i + 1} (${cidade})`).toBeLessThanOrEqual(10); }
    });
    // Paris só tem 6 lugares no catálogo: nenhum lugar de outra cidade completa os dias, e nenhum lugar do catálogo se repete.
    const lugaresParis = titulosParis.filter((t) => !/^(Almoço|Jantar) em /.test(t));
    expect(titulosParis.every((t) => t.startsWith('Paris') || t.includes('Paris'))).toBe(true);
    expect(new Set(lugaresParis).size).toBe(lugaresParis.length);
    expect(titulosParis.length).toBeGreaterThanOrEqual(5);
  });
});
