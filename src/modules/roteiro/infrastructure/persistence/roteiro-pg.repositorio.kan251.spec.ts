import { describe, expect, it, vi } from 'vitest';
import { RoteiroPgRepositorio } from './roteiro-pg.repositorio';

const DOC = '33333333-3333-4333-8333-333333333333';

function repositorio(extra?: (sql: string) => unknown[] | undefined) {
  const chamadas: unknown[][] = [];
  const query = vi.fn(async (sql: string, params?: unknown[]) => {
    chamadas.push([sql, params]);
    const especial = extra?.(sql);
    if (especial) return especial;
    if (sql.includes('FROM travel.trips')) return [{ role: 'owner' }];
    if (sql.includes('SELECT d.id FROM')) return [{ id: 'dia' }];
    if (sql.includes('AS fuso')) return [{ date: '2026-12-28', fuso: 'Europe/Vienna' }];
    if (sql.includes('organization.trip_documents')) return [{ id: DOC }];
    if (sql.includes('city_name')) {
      return [{ id: 'dia', day_number: 7, date: '2026-12-28', title: null, trip_destination_id: null, city_name: 'Viena' }];
    }
    if (sql.includes('FROM itinerary.itinerary_stops')) return [];
    if (sql.includes('itinerary_transfers') || sql.includes('itinerary_day_cities')) return [];
    if (sql.includes('trip_itineraries')) return [{ id: 'rot' }];
    return [];
  });
  return { repo: new RoteiroPgRepositorio({ query } as never), chamadas };
}

describe('KAN-251 transporte com datas próprias', () => {
  it('grava barco com partida, chegada e assento e devolve o fuso da cidade', async () => {
    const { repo, chamadas } = repositorio((sql) => {
      if (!sql.includes('SELECT s.id, s.itinerary_day_id')) return undefined;
      return [
        {
          id: 's1',
          itinerary_day_id: 'dia',
          place_id: null,
          title: 'Viena · Danúbio',
          sort_order: 0,
          start_time: '09:00:00',
          end_time: '10:30:00',
          duration_minutes: 90,
          completed_at: null,
          kind: 'boat',
          origin_label: 'Viena · Danúbio',
          destination_label: 'Bratislava · Danúbio',
          departure_at: '2026-12-28T08:00:00.000Z',
          arrival_at: '2026-12-28T09:30:00.000Z',
          seat: '12A',
          attachment_doc_id: DOC,
          attachment_name: 'bilhete.pdf',
          fuso: 'Europe/Vienna',
        },
      ];
    });
    const lido = await repo.criarParada('u', 'v', 'dia', {
      title: 'Viena · Danúbio',
      sortOrder: 0,
      kind: 'boat',
      originLabel: 'Viena · Danúbio',
      destinationLabel: 'Bratislava · Danúbio',
      departureAt: '2026-12-28T09:00:00+01:00',
      arrivalAt: '2026-12-28T10:30:00+01:00',
      seat: '12A',
      attachmentDocId: DOC,
    });
    const insert = chamadas.find((c) => String(c[0]).includes('INSERT INTO itinerary.itinerary_stops'));
    expect(insert?.[1]).toEqual([
      'dia',
      null,
      'Viena · Danúbio',
      0,
      '09:00',
      '10:30',
      90,
      'boat',
      null,
      null,
      'Viena · Danúbio',
      'Bratislava · Danúbio',
      null,
      '2026-12-28T08:00:00.000Z',
      '2026-12-28T09:30:00.000Z',
      '12A',
      null,
      DOC,
      null,
      null,
      false,
    ]);
    expect(lido).toMatchObject({
      days: [
        {
          stops: [
            {
              kind: 'boat',
              departureAt: '2026-12-28T09:00:00+01:00',
              arrivalAt: '2026-12-28T10:30:00+01:00',
              seat: '12A',
              arrivesNextDay: false,
              attachment: { id: DOC, name: 'bilhete.pdf' },
              startTime: '09:00',
              endTime: '10:30',
            },
          ],
        },
      ],
    });
  });

  it('não grava quando a chegada não é depois da partida', async () => {
    const { repo, chamadas } = repositorio();
    const lido = await repo.criarParada('u', 'v', 'dia', {
      title: 'Trem',
      sortOrder: 0,
      kind: 'train',
      departureAt: '2026-12-28T10:15:00+01:00',
      arrivalAt: '2026-12-28T09:10:00+01:00',
    });
    expect(lido).toEqual({ falha: 'transporteChegada' });
    expect(chamadas.some((c) => String(c[0]).includes('INSERT INTO itinerary.itinerary_stops'))).toBe(false);
  });

  it('não grava anexo de outra viagem', async () => {
    const { repo, chamadas } = repositorio((sql) => (sql.includes('organization.trip_documents') ? [] : undefined));
    const lido = await repo.criarParada('u', 'v', 'dia', {
      title: 'Ônibus',
      sortOrder: 0,
      kind: 'bus',
      departureAt: '2026-12-28T09:00:00+01:00',
      arrivalAt: '2026-12-28T12:00:00+01:00',
      attachmentDocId: DOC,
    });
    expect(lido).toEqual({ falha: 'anexo' });
    expect(chamadas.some((c) => String(c[0]).includes('INSERT INTO itinerary.itinerary_stops'))).toBe(false);
  });
});
