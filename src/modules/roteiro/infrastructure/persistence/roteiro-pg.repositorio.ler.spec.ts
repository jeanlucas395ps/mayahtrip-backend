import { beforeEach, describe, expect, it, vi } from 'vitest';
import { RoteiroPgRepositorio } from './roteiro-pg.repositorio';

/** KAN-170 (retrabalho 10401): GET itinerário expõe o job de geração em curso. */
describe('RoteiroPgRepositorio.lerComoAdmin (generation)', () => {
  const query = vi.fn();
  const repo = () => new RoteiroPgRepositorio({ query } as never);

  function sql(...rotas: [string, unknown][]) {
    query.mockImplementation(async (texto: string) => {
      for (const [trecho, valor] of rotas) if (texto.includes(trecho)) return valor;
      return [];
    });
  }

  beforeEach(() => {
    query.mockReset();
  });

  it('com job pending/processing recente devolve generation running com o jobId', async () => {
    sql(
      ['FROM travel.trips WHERE id', [{ id: 'v' }]],
      ['FROM itinerary.trip_itineraries', [{ id: 'it' }]],
      ['FROM itinerary.itinerary_days WHERE itinerary_id', [{ id: 'd1', day_number: 1, date: '2027-01-15', title: 'Dia 1' }]],
      ['FROM itinerary.itinerary_generation_jobs', [{ id: 'job-1' }]],
    );
    const r = await repo().lerComoAdmin('v');
    expect(r).toMatchObject({ id: 'it', generation: { jobId: 'job-1', status: 'running' } });
    const sqlJob = query.mock.calls.find((c) => String(c[0]).includes('itinerary_generation_jobs'));
    expect(String(sqlJob?.[0])).toMatch(/status IN \('pending', 'processing'\)/);
    expect(String(sqlJob?.[0])).toMatch(/20 minutes/);
    expect(sqlJob?.[1]).toEqual(['v']);
  });

  it('sem job activo devolve generation null', async () => {
    sql(['FROM travel.trips WHERE id', [{ id: 'v' }]], ['FROM itinerary.trip_itineraries', [{ id: 'it' }]]);
    const r = await repo().lerComoAdmin('v');
    expect(r).toMatchObject({ id: 'it', days: [], generation: null });
  });
});
