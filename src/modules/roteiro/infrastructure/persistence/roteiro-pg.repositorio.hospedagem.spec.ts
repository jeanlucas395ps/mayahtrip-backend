import { describe, expect, it, vi } from 'vitest';
import { RoteiroPgRepositorio } from './roteiro-pg.repositorio';

describe('KAN-256 momento da hospedagem no GET', () => {
  it('devolve lodgingMoment e o relógio local da estadia', async () => {
    const query = vi.fn(async (sql: string) => {
      if (sql.includes('FROM travel.trips')) return [{ role: 'owner' }];
      if (sql.includes('SELECT id FROM itinerary.trip_lodgings')) return [{ id: 'h1' }];
      if (sql.includes('SELECT d.id FROM')) return [{ id: 'dia' }];
      if (sql.includes('trip_lodgings l')) {
        return [
          {
            stop_id: 's1',
            day_date: '2026-12-28',
            lodging_id: 'h1',
            name: 'Apartamento em Neubau',
            address: null,
            photo_url: null,
            check_in_at: '2026-12-25T14:00:00Z',
            check_out_at: '2026-12-29T10:00:00Z',
            fuso: 'Europe/Vienna',
          },
        ];
      }
      if (sql.includes('city_name')) {
        return [{ id: 'dia', day_number: 1, date: '2026-12-28', title: null, trip_destination_id: null, city_name: 'Viena' }];
      }
      if (sql.includes('FROM itinerary.itinerary_stops')) {
        return [
          {
            id: 's1',
            itinerary_day_id: 'dia',
            place_id: null,
            title: 'Apartamento em Neubau',
            sort_order: 0,
            start_time: '20:00:00',
            end_time: null,
            duration_minutes: null,
            completed_at: null,
            kind: 'lodging',
            lodging_moment: 'overnight',
          },
        ];
      }
      if (sql.includes('trip_itineraries')) return [{ id: 'rot' }];
      return [];
    });
    const repo = new RoteiroPgRepositorio({ query } as never);
    const lido = await repo.criarParada('u', 'v', 'dia', {
      title: 'Apartamento em Neubau',
      sortOrder: 0,
      startTime: '20:00',
      kind: 'lodging',
      lodgingId: 'h1',
      lodgingMoment: 'overnight',
    });
    expect(lido).toMatchObject({
      days: [
        {
          stops: [
            {
              kind: 'lodging',
              lodgingMoment: 'overnight',
              lodging: {
                name: 'Apartamento em Neubau',
                nightIndex: 4,
                nightsTotal: 4,
                checkInTime: '15:00',
                checkOutTime: '11:00',
              },
            },
          ],
        },
      ],
    });
  });
});
