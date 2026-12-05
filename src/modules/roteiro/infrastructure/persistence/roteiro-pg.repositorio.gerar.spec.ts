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

  it('se já existe job pending/processing, devolve-o e não cria outro', async () => {
    query.mockResolvedValue([{ role: 'owner' }]);
    sqlTx(
      ['FROM travel.trips WHERE id', [{ dias: 3, start_date: null }]],
      ['FROM itinerary.trip_itineraries WHERE trip_id', [{ id: 'it-1' }]],
      ['FROM itinerary.itinerary_days WHERE itinerary_id', [{ total: '3' }]],
      ["status IN ('pending', 'processing')", [{ id: 'job-activo', status: 'processing' }]],
    );

    const r = await repo().gerar('u1', 'v1', { pace: 'equilibrado' });
    expect(r).toEqual({ jobId: 'job-activo', status: 'running', itineraryId: 'it-1', reaproveitado: true });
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


  it('KAN-191: PRO com chave OpenAI abre job running sem preencher o catálogo e alinha datas corridas', async () => {
    process.env.OPENAI_API_KEY = 'k';
    query.mockResolvedValue([{ role: 'owner' }]);
    sqlTx(
      ['subscription.user_subscriptions', [{}]],
      ['maya.maya_model_configs', [{}]],
      ['FROM travel.trips WHERE id', [{ dias: 3, start_date: '2026-06-01' }]],
      ['FROM itinerary.trip_itineraries WHERE trip_id', [{ id: 'it-1' }]],
      ['count(*)::text AS total FROM itinerary.itinerary_days', [{ total: '3' }]],
      ["status IN ('pending', 'processing')", []],
      ['FROM itinerary.itinerary_days WHERE itinerary_id', [
        { id: 'd1', day_number: 1 },
        { id: 'd2', day_number: 2 },
        { id: 'd3', day_number: 3 },
      ]],
      ['DELETE FROM itinerary.itinerary_transfers', []],
      ['DELETE FROM itinerary.itinerary_stops', []],
      ['SET generation_error = NULL', []],
      ['SET date =', []],
      ['INSERT INTO itinerary.itinerary_generation_jobs', [{ id: 'job-ia' }]],
      ['INSERT INTO itinerary.itinerary_generation_results', []],
      ['INSERT INTO platform.outbox_events', []],
    );

    const r = await repo().gerar('u1', 'v1', { pace: 'equilibrado' });
    expect(r).toEqual({ jobId: 'job-ia', status: 'running', itineraryId: 'it-1' });
    const textos = txQuery.mock.calls.map((c) => String(c[0]));
    expect(textos.some((t) => t.includes('FROM catalog.places'))).toBe(false);
    expect(textos.some((t) => t.includes('INSERT INTO itinerary.itinerary_stops'))).toBe(false);
    const datas = txQuery.mock.calls
      .filter((c) => String(c[0]).includes('SET date ='))
      .map((c) => (c[1] as unknown[])[1]);
    expect(datas).toEqual(['2026-06-01', '2026-06-02', '2026-06-03']);
  });

  it('KAN-193 AC-O4: PRO com chave mas sem agente itinerary_day não cria job e devolve agenteAusente', async () => {
    process.env.OPENAI_API_KEY = 'k';
    query.mockResolvedValue([{ role: 'owner' }]);
    sqlTx(
      ['subscription.user_subscriptions', [{}]],
      ['maya.maya_model_configs', []],
      ['FROM travel.trips WHERE id', [{ dias: 3, start_date: '2026-06-01' }]],
      ['FROM itinerary.trip_itineraries WHERE trip_id', [{ id: 'it-1' }]],
      ['count(*)::text AS total FROM itinerary.itinerary_days', [{ total: '3' }]],
      ["status IN ('pending', 'processing')", []],
      ['FROM itinerary.itinerary_days WHERE itinerary_id', [
        { id: 'd1', day_number: 1 },
        { id: 'd2', day_number: 2 },
        { id: 'd3', day_number: 3 },
      ]],
      ['SET date =', []],
    );
    const r = await repo().gerar('u1', 'v1', { pace: 'equilibrado' });
    expect(r).toBe('agenteAusente');
    expect(txQuery.mock.calls.some((c) => String(c[0]).includes('INSERT INTO itinerary.itinerary_generation_jobs'))).toBe(false);
  });

  it('KAN-191: o GET expõe city, transição e generationError (AC-O2)', async () => {
    query.mockImplementation(async (texto: string) => {
      if (texto.includes('FROM travel.trips WHERE id') && texto.includes('deleted_at')) return [{ id: 'v1' }];
      if (texto.includes('FROM itinerary.trip_itineraries')) return [{ id: 'it-1' }];
      if (texto.includes('generation_error')) {
        return [
          { id: 'd1', day_number: 1, date: '2026-06-01', title: 'Dia 1', trip_destination_id: null, generation_error: null },
          { id: 'd2', day_number: 2, date: '2026-06-02', title: 'Dia 2', trip_destination_id: null, generation_error: 'JSON inválido.' },
        ];
      }
      if (texto.includes('FROM itinerary.itinerary_stops s')) {
        return [
          {
            id: 's1',
            itinerary_day_id: 'd1',
            place_id: null,
            title: 'Comboio',
            sort_order: 0,
            start_time: '10:00:00',
            duration_minutes: 180,
            completed_at: null,
            enrichment_status: 'skeleton',
            description: 'Lisboa → Porto',
            city: 'Lisboa',
            style: 'transporte',
            from_city: 'Lisboa',
            to_city: 'Porto',
          },
          {
            id: 's2',
            itinerary_day_id: 'd2',
            place_id: null,
            title: 'Dia livre',
            sort_order: 0,
            start_time: '09:00:00',
            duration_minutes: 180,
            completed_at: null,
            enrichment_status: 'not_found',
            description: 'Dia livre',
            city: 'Porto',
            style: 'outros',
            from_city: null,
            to_city: null,
          },
        ];
      }
      return [];
    });
    const r = await repo().lerComoAdmin('v1');
    expect(r).not.toBe('ausente');
    if (r === 'ausente') return;
    expect(r.days).toHaveLength(2);
    expect(r.days[0].stops[0]).toMatchObject({
      title: 'Comboio',
      startTime: '10:00',
      city: 'Lisboa',
      style: 'transporte',
      transition: true,
      fromCity: 'Lisboa',
      toCity: 'Porto',
    });
    expect(r.days[1]).toMatchObject({ generationError: 'JSON inválido.' });
    expect(r.days[1].stops[0]).toMatchObject({ city: 'Porto', enrichmentStatus: 'not_found', placeId: null });
  });
});
