import { describe, expect, it, vi } from 'vitest';
import { HospedagemPgRepositorio } from './hospedagem-pg.repositorio';

const ID = '44444444-4444-4444-8444-444444444444';

describe('KAN-254 hospedagem', () => {
  it('grava a estadia e os itens automáticos só nos dias da viagem', async () => {
    const chamadas: string[] = [];
    const query = vi.fn(async (sql: string) => {
      chamadas.push(sql.replace(/\s+/g, ' ').trim());
      if (sql.includes('FROM travel.trips')) return [{ role: 'owner' }];
      if (sql.includes('timezone AS fuso')) return [{ fuso: 'Europe/Vienna' }];
      if (sql.includes('INSERT INTO itinerary.trip_lodgings')) return [{ id: ID }];
      if (sql.includes('AS ultimo')) {
        return [
          { id: 'd25', date: '2026-12-25', ultimo: '18:00:00' },
          { id: 'd28', date: '2026-12-28', ultimo: null },
          { id: 'd29', date: '2026-12-29', ultimo: null },
        ];
      }
      if (sql.includes('SELECT id, name, address')) {
        return [
          {
            id: ID,
            name: 'Apartamento da Eva',
            address: null,
            lodging_type: 'apartment',
            source: 'manual',
            google_place_id: null,
            lat: null,
            lng: null,
            photo_url: null,
            check_in_at: '2026-12-25T14:00:00.000Z',
            check_out_at: '2026-12-29T10:00:00.000Z',
            notes: null,
          },
        ];
      }
      if (sql.includes('start_time >')) return [];
      if (sql.includes('AS proxima')) return [{ proxima: 0 }];
      return [];
    });
    const repo = new HospedagemPgRepositorio({ query } as never);
    const lida = await repo.criar('u', 'v', {
      name: 'Apartamento da Eva',
      lodgingType: 'apartment',
      source: 'manual',
      checkInAt: '2026-12-25T15:00:00+01:00',
      checkOutAt: '2026-12-29T11:00:00+01:00',
      autoItems: true,
    });
    expect(lida).toMatchObject({ id: ID, name: 'Apartamento da Eva', nightsTotal: 4 });
    const momentos = chamadas.filter((sql) => sql.includes("kind, lodging_id, lodging_moment, lodging_auto"));
    expect(momentos).toHaveLength(4);
    expect(chamadas.some((sql) => sql.startsWith('DELETE FROM itinerary.itinerary_stops'))).toBe(true);
  });

  it('não grava quando a conta não participa da viagem', async () => {
    const query = vi.fn(async () => []);
    const repo = new HospedagemPgRepositorio({ query } as never);
    const lida = await repo.criar('u', 'v', {
      name: 'Hotel',
      lodgingType: 'hotel',
      source: 'google',
      checkInAt: '2026-12-25T15:00:00+01:00',
      checkOutAt: '2026-12-26T11:00:00+01:00',
    });
    expect(lida).toBe('ausente');
    expect(query).toHaveBeenCalledTimes(1);
  });

  it('ao mudar a data, não apaga momento manual e avisa se ele ficar fora', async () => {
    const chamadas: string[] = [];
    const query = vi.fn(async (sql: string) => {
      chamadas.push(sql);
      if (sql.includes('FROM travel.trips')) return [{ role: 'owner' }];
      if (sql.includes('WHERE id = $1 AND trip_id = $2') && sql.includes('SELECT id, name')) {
        return [
          {
            id: ID,
            name: 'Eva',
            address: null,
            lodging_type: 'apartment',
            source: 'manual',
            google_place_id: null,
            lat: null,
            lng: null,
            photo_url: null,
            check_in_at: '2026-12-25T14:00:00.000Z',
            check_out_at: '2026-12-29T10:00:00.000Z',
            notes: null,
          },
        ];
      }
      if (sql.includes('timezone AS fuso')) return [{ fuso: 'Europe/Vienna' }];
      if (sql.includes('AS ultimo')) return [{ id: 'd25', date: '2026-12-25', ultimo: null }];
      if (sql.includes('lodging_auto IS NOT TRUE')) return [{ date: '2026-12-29' }];
      if (sql.includes('SELECT id, name, address')) {
        return [
          {
            id: ID,
            name: 'Eva',
            address: null,
            lodging_type: 'apartment',
            source: 'manual',
            google_place_id: null,
            lat: null,
            lng: null,
            photo_url: null,
            check_in_at: '2026-12-25T14:00:00.000Z',
            check_out_at: '2026-12-26T10:00:00.000Z',
            notes: null,
          },
        ];
      }
      if (sql.includes('start_time >')) return [];
      if (sql.includes('AS proxima')) return [{ proxima: 1 }];
      return [];
    });
    const repo = new HospedagemPgRepositorio({ query } as never);
    const lida = await repo.atualizar('u', 'v', ID, { checkOutAt: '2026-12-26T11:00:00+01:00' });
    expect(lida).toMatchObject({ warnings: ['manuaisFora'] });
    expect(chamadas.some((sql) => sql.includes('DELETE FROM itinerary.itinerary_stops WHERE lodging_id = $1 AND lodging_auto'))).toBe(true);
    expect(chamadas.some((sql) => sql.includes('DELETE FROM itinerary.trip_lodgings'))).toBe(false);
  });
});
