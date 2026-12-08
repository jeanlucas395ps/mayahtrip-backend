import { describe, expect, it, vi } from 'vitest';
import { RoteiroPgRepositorio } from './roteiro-pg.repositorio';

const VIENA = '11111111-1111-4111-8111-111111111111';
const BRATISLAVA = '22222222-2222-4222-8222-222222222222';

describe('KAN-243 cidades do dia', () => {
  function repo(opcoes?: { role?: string; cidades?: unknown[] }) {
    const chamadas: unknown[][] = [];
    const tx: unknown[][] = [];
    const query = vi.fn(async (sql: string) => {
      chamadas.push([sql]);
      return responder(sql, opcoes?.role ?? 'owner', opcoes?.cidades);
    });
    const txQuery = vi.fn(async (sql: string, params?: unknown[]) => {
      tx.push([sql, params]);
      return [];
    });
    const dados = {
      query,
      transaction: async <T>(fn: (cliente: { query: typeof txQuery }) => Promise<T>) => fn({ query: txQuery }),
    };
    return { repo: new RoteiroPgRepositorio(dados as never), tx };
  }

  it('grava Viena e Bratislava nessa ordem e devolve cities com país', async () => {
    const { repo: repositorio, tx } = repo();
    const lido = await repositorio.definirCidadesDoDia('u', 'v', 'dia', [VIENA, BRATISLAVA]);
    const sqls = tx.map((c) => String(c[0]).replace(/\s+/g, ' ').trim());
    expect(sqls[0].startsWith('DELETE FROM itinerary.itinerary_day_cities')).toBe(true);
    expect(sqls[1].startsWith('INSERT INTO itinerary.itinerary_day_cities')).toBe(true);
    expect(sqls[2].startsWith('INSERT INTO itinerary.itinerary_day_cities')).toBe(true);
    expect(sqls[3].startsWith('UPDATE itinerary.itinerary_days SET trip_destination_id')).toBe(true);
    expect(tx[1][1]).toEqual(['dia', VIENA, 0]);
    expect(tx[2][1]).toEqual(['dia', BRATISLAVA, 1]);
    expect(tx[3][1]).toEqual(['dia', VIENA]);
    expect(lido).toMatchObject({
      days: [
        {
          cityName: 'Viena',
          destinationId: VIENA,
          cities: [
            { destinationId: VIENA, name: 'Viena', countryCode: 'AT', position: 0 },
            { destinationId: BRATISLAVA, name: 'Bratislava', countryCode: 'SK', position: 1 },
          ],
          stops: [{ title: 'Café' }],
        },
      ],
    });
  });

  it('lista vazia apaga as cidades e o dia segue com as paradas', async () => {
    const { repo: repositorio, tx } = repo({ cidades: [] });
    const lido = await repositorio.definirCidadesDoDia('u', 'v', 'dia', []);
    expect(tx).toHaveLength(2);
    expect(tx[1][1]).toEqual(['dia', null]);
    expect(lido).toMatchObject({ days: [{ cities: [], stops: [{ title: 'Café' }] }] });
  });

  it('não grava destino de outra viagem nem id repetido', async () => {
    const fora = repo();
    expect(await fora.repo.definirCidadesDoDia('u', 'v', 'dia', ['33333333-3333-4333-8333-333333333333'])).toEqual({
      falha: 'cidadeFora',
      id: '33333333-3333-4333-8333-333333333333',
    });
    expect(fora.tx).toHaveLength(0);
    const repetido = repo();
    expect(await repetido.repo.definirCidadesDoDia('u', 'v', 'dia', [VIENA, VIENA])).toEqual({
      falha: 'cidadeRepetida',
      id: VIENA,
    });
    expect(repetido.tx).toHaveLength(0);
  });

  it('PATCH por nome deixa a lista com uma cidade; null limpa', async () => {
    const uma = repo();
    await uma.repo.definirCidadeDoDia('u', 'v', 'dia', 'Bratislava');
    expect(uma.tx.filter((c) => String(c[0]).startsWith('INSERT')).map((c) => c[1])).toEqual([['dia', BRATISLAVA, 0]]);
    const vazia = repo({ cidades: [] });
    await vazia.repo.definirCidadeDoDia('u', 'v', 'dia', null);
    expect(vazia.tx.some((c) => String(c[0]).startsWith('INSERT'))).toBe(false);
    expect(vazia.tx.at(-1)?.[1]).toEqual(['dia', null]);
  });

  it('assistente júnior não edita', async () => {
    const { repo: repositorio, tx } = repo({ role: 'junior_assistant' });
    expect(await repositorio.definirCidadesDoDia('u', 'v', 'dia', [VIENA])).toBe('semEdicao');
    expect(tx).toHaveLength(0);
  });
});

function responder(sql: string, role: string, cidades?: unknown[]) {
  if (sql.includes('p.role')) return [{ role }];
  if (sql.includes('itinerary_day_cities') && sql.includes('AS nome')) {
    return (
      cidades ?? [
        { day_id: 'dia', trip_destination_id: VIENA, posicao: 0, nome: 'Viena', country_code: 'AT' },
        { day_id: 'dia', trip_destination_id: BRATISLAVA, posicao: 1, nome: 'Bratislava', country_code: 'SK' },
      ]
    );
  }
  if (sql.includes('SELECT d.id') && sql.includes('itinerary.itinerary_days') && sql.includes('trip_id')) return [{ id: 'dia' }];
  if (sql.includes('AS nome') && sql.includes('trip_destinations') && !sql.includes('iso2')) {
    return [
      { id: VIENA, nome: 'Viena' },
      { id: BRATISLAVA, nome: 'Bratislava' },
    ];
  }
  if (sql.includes('iso2 AS country_code') && sql.includes('trip_destinations')) {
    return [
      { id: VIENA, nome: 'Viena', country_code: 'AT' },
      { id: BRATISLAVA, nome: 'Bratislava', country_code: 'SK' },
    ];
  }
  if (sql.includes('trip_itineraries') && sql.includes('SELECT id')) return [{ id: 'rot' }];
  if (sql.includes('city_name')) {
    return [{ id: 'dia', day_number: 7, date: '2026-12-28', title: null, trip_destination_id: VIENA, city_name: 'Viena' }];
  }
  if (sql.includes('itinerary_stops')) {
    return [
      {
        id: 's1',
        itinerary_day_id: 'dia',
        place_id: null,
        title: 'Café',
        sort_order: 0,
        start_time: '09:00:00',
        end_time: null,
        duration_minutes: null,
        completed_at: null,
        enrichment_status: 'ready',
        kind: 'place',
      },
    ];
  }
  if (sql.includes('itinerary_transfers')) return [];
  return [];
}
