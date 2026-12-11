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

  // KAN-194 (QA 10538): a falha da geração chega ao app pelo GET, sem depender do SSE.
  describe('último job falhou (KAN-194)', () => {
    const base = (ultimo: unknown[], paradas: unknown[] = []): [string, unknown][] => [
      ['FROM travel.trips WHERE id', [{ id: 'v' }]],
      ['FROM itinerary.trip_itineraries', [{ id: 'it' }]],
      ['FROM itinerary.itinerary_days WHERE itinerary_id', [{ id: 'd1', day_number: 1, date: '2027-01-15', title: 'Dia 1' }]],
      ['FROM itinerary.itinerary_stops', paradas],
      ["status IN ('pending', 'processing')", []],
      ['ORDER BY created_at DESC', ultimo],
    ];

    it('sem paradas e com o último job failed devolve generation failed com código e mensagem', async () => {
      sql(
        ...base([{ id: 'job-9', status: 'failed', error_code: 'openai_unavailable', error_message: 'A OpenAI está indisponível no momento.' }]),
      );
      const r = await repo().lerComoAdmin('v');
      expect(r).toMatchObject({
        id: 'it',
        generation: {
          jobId: 'job-9',
          status: 'failed',
          code: 'openai_unavailable',
          message: 'A OpenAI está indisponível no momento.',
        },
      });
    });

    it('job failed sem error_code cai em invalid_ai_response', async () => {
      sql(...base([{ id: 'job-9', status: 'failed', error_code: null, error_message: null }]));
      const r = await repo().lerComoAdmin('v');
      expect(r).toMatchObject({ generation: { status: 'failed', code: 'invalid_ai_response' } });
    });

    it('último job completed (nova geração já resolveu) → generation null', async () => {
      sql(...base([{ id: 'job-10', status: 'completed', error_code: null, error_message: null }]));
      const r = await repo().lerComoAdmin('v');
      expect(r).toMatchObject({ generation: null });
    });

    it('com paradas no roteiro não mostra falha (o roteiro existe)', async () => {
      sql(
        ...base(
          [{ id: 'job-9', status: 'failed', error_code: 'openai_unavailable', error_message: 'x' }],
          [{ id: 's1', itinerary_day_id: 'd1', title: 'Castelo', sort_order: 1 }],
        ),
      );
      const r = await repo().lerComoAdmin('v');
      expect(r).toMatchObject({ generation: null });
    });
  });
});
