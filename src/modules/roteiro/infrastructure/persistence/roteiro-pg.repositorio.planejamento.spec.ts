import { describe, expect, it, vi } from 'vitest';
import { RoteiroPgRepositorio } from './roteiro-pg.repositorio';

describe('KAN-232 planejamento', () => {
  it('grava preço, link, status e notas e devolve na leitura', async () => {
    const chamadas: unknown[][] = [];
    const query = vi.fn(async (sql: string) => {
      chamadas.push([sql]);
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
            title: 'Coliseu',
            sort_order: 0,
            start_time: '10:00:00',
            end_time: null,
            duration_minutes: null,
            completed_at: null,
            kind: null,
            estimated_cost: '45',
            ticket_url: 'https://ingressos.example/coliseu',
            planning_status: 'reservar',
            notes: 'levar documento',
          },
        ];
      }
      if (sql.includes('itinerary_transfers')) return [];
      if (sql.includes('trip_itineraries')) return [{ id: 'rot' }];
      return [];
    });
    const repo = new RoteiroPgRepositorio({ query } as never);
    const lido = await repo.atualizarPlanejamento('u', 'v', 's1', {
      estimatedCost: 45,
      ticketUrl: 'https://ingressos.example/coliseu',
      planningStatus: 'reservar',
      notes: 'levar documento',
    });
    const update = chamadas.find((c) => String(c[0]).includes('UPDATE itinerary.itinerary_stops'));
    expect(String(update?.[0])).toContain('estimated_cost');
    expect(String(update?.[0])).toContain('ticket_url');
    expect(String(update?.[0])).toContain('planning_status');
    expect(String(update?.[0])).toContain('notes');
    expect(lido).toMatchObject({
      days: [
        {
          stops: [
            {
              estimatedCost: 45,
              ticketUrl: 'https://ingressos.example/coliseu',
              planningStatus: 'reservar',
              notes: 'levar documento',
            },
          ],
        },
      ],
    });
  });
});
