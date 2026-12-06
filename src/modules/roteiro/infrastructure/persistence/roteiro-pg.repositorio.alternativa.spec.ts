import { describe, expect, it, vi } from 'vitest';
import { RoteiroPgRepositorio } from './roteiro-pg.repositorio';

describe('KAN-233 alternativa', () => {
  it('marca a parada como plano B e devolve a marca na leitura', async () => {
    const chamadas: string[] = [];
    const query = vi.fn(async (sql: string) => {
      chamadas.push(sql);
      if (sql.includes('FROM travel.trips')) return [{ role: 'owner' }];
      if (sql.includes('WHERE s.id = $1 AND i.trip_id')) return [{ id: 's1' }];
      if (sql.includes('city_name')) {
        return [{ id: 'dia', day_number: 1, date: null, title: null, trip_destination_id: null, city_name: 'Roma' }];
      }
      if (sql.includes('FROM itinerary.itinerary_stops')) {
        return [
          {
            id: 's1',
            itinerary_day_id: 'dia',
            place_id: null,
            title: 'Panteão',
            sort_order: 1,
            start_time: '14:00:00',
            completed_at: null,
            is_alternative: true,
          },
        ];
      }
      if (sql.includes('itinerary_transfers')) return [];
      if (sql.includes('trip_itineraries')) return [{ id: 'rot' }];
      return [];
    });
    const repo = new RoteiroPgRepositorio({ query } as never);
    const lido = await repo.definirAlternativa('u', 'v', 's1', true);
    expect(chamadas.some((sql) => sql.includes('SET is_alternative'))).toBe(true);
    expect(lido).toMatchObject({ days: [{ stops: [{ title: 'Panteão', isAlternative: true }] }] });
  });
});
