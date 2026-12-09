import { beforeEach, describe, expect, it, vi } from 'vitest';
import { RoteiroPgRepositorio } from './roteiro-pg.repositorio';

/**
 * KAN-153 retrabalho: um job activo por viagem; regenerar apaga stops antes de repor.
 */
describe('RoteiroPgRepositorio.gerar (idempotência / regeneração)', () => {
  const query = vi.fn();
  const txQuery = vi.fn();
  const dados = {
    query,
    transaction: async <T>(fn: (tx: { query: typeof txQuery }) => Promise<T>) => fn({ query: txQuery }),
  };

  const repo = () => new RoteiroPgRepositorio(dados as never);

  beforeEach(() => {
    query.mockReset();
    txQuery.mockReset();
    delete process.env.OPENAI_API_KEY;
  });

  function sqlTx(...rotas: [string, unknown][]) {
    txQuery.mockImplementation(async (texto: string) => {
      for (const [trecho, valor] of rotas) {
        if (texto.includes(trecho)) return typeof valor === 'function' ? (valor as () => unknown)() : valor;
      }
      return [];
    });
  }

  it('viagem já encerrada não abre geração', async () => {
    query.mockResolvedValue([{ role: 'owner' }]);
    sqlTx(['FROM travel.trips WHERE id', [{ dias: 3, start_date: '2020-01-01', encerrada: true }]]);
    expect(await repo().gerar('u1', 'v1', { pace: 'equilibrado' })).toBe('passado');
    expect(txQuery.mock.calls.some((c) => String(c[0]).includes('INSERT INTO itinerary.itinerary_generation_jobs'))).toBe(false);
  });

  it('se já existe job pending/processing, devolve-o e não cria outro', async () => {
    query.mockResolvedValue([{ role: 'owner' }]);
    sqlTx(
      ['FROM travel.trips WHERE id', [{ dias: 3, start_date: null }]],
      ['FROM itinerary.trip_itineraries WHERE trip_id', [{ id: 'it-1' }]],
      ['FROM itinerary.itinerary_days WHERE itinerary_id', [{ total: '3' }]],
      ["status IN ('pending', 'processing')", [{ id: 'job-activo', status: 'processing' }]],
    );

    const r = await repo().gerar('u1', 'v1', { pace: 'equilibrado' });
    expect(r).toEqual({ jobId: 'job-activo', status: 'running', itineraryId: 'it-1' });
    expect(txQuery.mock.calls.some((c) => String(c[0]).includes('INSERT INTO itinerary.itinerary_generation_jobs'))).toBe(
      false,
    );
    expect(txQuery.mock.calls.some((c) => String(c[0]).includes('DELETE FROM itinerary.itinerary_stops'))).toBe(false);
  });

  it('nova geração apaga stops existentes antes de repor (não acumula)', async () => {
    query.mockResolvedValue([{ role: 'owner' }]);
    const insertsJobs: unknown[] = [];
    sqlTx(
      ['FROM travel.trips WHERE id', [{ dias: 2, start_date: null }]],
      ['FROM itinerary.trip_itineraries WHERE trip_id', [{ id: 'it-1' }]],
      ['count(*)::text AS total FROM itinerary.itinerary_days', [{ total: '2' }]],
      ["status IN ('pending', 'processing')", []],
      ['FROM itinerary.itinerary_days WHERE itinerary_id', [{ id: 'd1', day_number: 1 }, { id: 'd2', day_number: 2 }]],
      ['FROM travel.trip_destinations', [{ id: 'dest-1', city_id: 'c1', city_name: 'Lisboa' }]],
      ['FROM catalog.places', [{ id: 'p1', name: 'Museu', neighborhood: 'Centro' }]],
      ['DELETE FROM itinerary.itinerary_transfers', []],
      ['DELETE FROM itinerary.itinerary_stops', []],
      ['INSERT INTO itinerary.itinerary_stops', []],
      ['INSERT INTO itinerary.itinerary_generation_jobs', () => {
        insertsJobs.push(true);
        return [{ id: 'job-novo' }];
      }],
      ['INSERT INTO itinerary.itinerary_generation_results', []],
      ['INSERT INTO platform.outbox_events', []],
      ['UPDATE itinerary.itinerary_days SET trip_destination_id', []],
      ['UPDATE itinerary.itinerary_stops s', []],
    );

    const r = await repo().gerar('u1', 'v1', { pace: 'equilibrado' });
    expect(r).toMatchObject({ jobId: 'job-novo', status: 'completed', itineraryId: 'it-1' });
    expect(insertsJobs).toHaveLength(1);

    const textos = txQuery.mock.calls.map((c) => String(c[0]));
    const idxDeleteStops = textos.findIndex((t) => t.includes('DELETE FROM itinerary.itinerary_stops'));
    const idxInsertStops = textos.findIndex((t) => t.includes('INSERT INTO itinerary.itinerary_stops'));
    expect(idxDeleteStops).toBeGreaterThanOrEqual(0);
    expect(idxInsertStops).toBeGreaterThan(idxDeleteStops);
  });
});
