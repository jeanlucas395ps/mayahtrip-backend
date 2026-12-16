import { describe, expect, it, vi } from 'vitest';
import { RoteiroPgRepositorio } from './roteiro-pg.repositorio';

describe('KAN-229 transporte', () => {
  it('grava voo sem lugar de catálogo e devolve origem e destino no dia', async () => {
    const chamadas: unknown[][] = [];
    const query = vi.fn(async (sql: string, params?: unknown[]) => {
      chamadas.push([sql, params]);
      if (sql.includes('FROM travel.trips')) return [{ role: 'owner' }];
      if (sql.includes('SELECT d.id FROM')) return [{ id: 'dia' }];
      if (sql.includes('city_name')) {
        return [{ id: 'dia', day_number: 1, date: '2027-04-01', title: null, trip_destination_id: null, city_name: 'Roma' }];
      }
      if (sql.includes('FROM itinerary.itinerary_stops')) {
        return [
          {
            id: 's1',
            itinerary_day_id: 'dia',
            place_id: null,
            title: 'ITA AZ123',
            sort_order: 0,
            start_time: '08:00:00',
            end_time: '10:10:00',
            duration_minutes: null,
            completed_at: null,
            enrichment_status: 'ready',
            kind: 'flight',
            carrier: 'ITA',
            service_number: 'AZ123',
            origin_label: 'FCO',
            destination_label: 'CDG',
          },
        ];
      }
      if (sql.includes('itinerary_transfers')) return [];
      if (sql.includes('trip_itineraries')) return [{ id: 'rot' }];
      return [];
    });
    const repo = new RoteiroPgRepositorio({ query } as never);
    const lido = await repo.criarParada('u', 'v', 'dia', {
      title: 'ITA AZ123',
      sortOrder: 0,
      startTime: '08:00',
      endTime: '10:10',
      kind: 'flight',
      carrier: 'ITA',
      serviceNumber: 'AZ123',
      originLabel: 'FCO',
      destinationLabel: 'CDG',
    });
    const insert = chamadas.find((c) => String(c[0]).includes('INSERT INTO itinerary.itinerary_stops'));
    expect(insert?.[1]).toEqual(['dia', null, 'ITA AZ123', 0, '08:00', '10:10', null, 'flight', 'ITA', 'AZ123', 'FCO', 'CDG', null, null, null, null, null, null, null, null, false]);
    expect(lido).toMatchObject({
      days: [
        {
          cityName: 'Roma',
          stops: [
            {
              placeId: null,
              kind: 'flight',
              originLabel: 'FCO',
              destinationLabel: 'CDG',
              startTime: '08:00',
              endTime: '10:10',
            },
          ],
        },
      ],
    });
  });

  it('KAN-231: grava nome e endereço sem placeId e devolve os dois', async () => {
    const chamadas: unknown[][] = [];
    const query = vi.fn(async (sql: string) => {
      chamadas.push([sql]);
      if (sql.includes('FROM travel.trips')) return [{ role: 'owner' }];
      if (sql.includes('SELECT d.id FROM')) return [{ id: 'dia' }];
      if (sql.includes('city_name')) {
        return [{ id: 'dia', day_number: 1, date: null, title: null, trip_destination_id: null, city_name: 'Roma' }];
      }
      if (sql.includes('FROM itinerary.itinerary_stops')) {
        return [
          {
            id: 's2',
            itinerary_day_id: 'dia',
            place_id: null,
            title: 'Encontro na praça',
            description: 'Piazza Navona, 1',
            sort_order: 0,
            start_time: '16:00:00',
            end_time: null,
            duration_minutes: null,
            completed_at: null,
            enrichment_status: 'ready',
            kind: 'custom',
          },
        ];
      }
      if (sql.includes('itinerary_transfers')) return [];
      if (sql.includes('trip_itineraries')) return [{ id: 'rot' }];
      return [];
    });
    const repo = new RoteiroPgRepositorio({ query } as never);
    const lido = await repo.criarParada('u', 'v', 'dia', {
      title: 'Encontro na praça',
      sortOrder: 0,
      startTime: '16:00',
      kind: 'custom',
      description: 'Piazza Navona, 1',
    });
    const insert = chamadas.find((c) => String(c[0]).includes('INSERT INTO itinerary.itinerary_stops'));
    expect(String(insert?.[0])).toContain('description');
    expect(lido).toMatchObject({
      days: [{ stops: [{ placeId: null, title: 'Encontro na praça', description: 'Piazza Navona, 1', kind: 'custom' }] }],
    });
  });
});
