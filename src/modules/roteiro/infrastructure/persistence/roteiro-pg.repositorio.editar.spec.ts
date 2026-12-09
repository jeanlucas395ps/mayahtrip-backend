import 'reflect-metadata';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { describe, expect, it, vi } from 'vitest';
import { PlanejamentoParadaDto } from '../../interface/http/dto/roteiro.dto';
import { RoteiroPgRepositorio } from './roteiro-pg.repositorio';

function repoCom(opcoes: { diaExiste?: boolean } = {}) {
  const chamadas: string[] = [];
  const query = vi.fn(async (sql: string) => {
    chamadas.push(sql);
    if (sql.includes('FROM travel.trips')) return [{ role: 'owner' }];
    if (sql.includes('WHERE s.id = $1 AND i.trip_id')) return [{ id: 's1', itinerary_day_id: 'dia-a' }];
    if (sql.includes('WHERE d.id = $1 AND i.trip_id')) return opcoes.diaExiste === false ? [] : [{ id: 'dia-b' }];
    if (sql.includes('city_name')) {
      return [{ id: 'dia-a', day_number: 1, date: null, title: null, trip_destination_id: null, city_name: 'Viena' }];
    }
    if (sql.includes('start_time::text')) {
      return [
        {
          id: 's1',
          itinerary_day_id: 'dia-a',
          place_id: null,
          title: 'Café',
          sort_order: 1,
          start_time: '11:30:00',
          end_time: null,
          duration_minutes: 90,
          completed_at: null,
          kind: null,
          estimated_cost: null,
          ticket_url: null,
          planning_status: null,
          notes: 'janela',
        },
      ];
    }
    if (sql.includes('itinerary_transfers')) return [];
    if (sql.includes('trip_itineraries')) return [{ id: 'rot' }];
    return [];
  });
  return { repo: new RoteiroPgRepositorio({ query } as never), chamadas };
}

describe('KAN-278 editar parada', () => {
  it('grava horário e duração e reordena o dia', async () => {
    const { repo, chamadas } = repoCom();
    const lido = await repo.atualizarPlanejamento('u', 'v', 's1', {
      startTime: '11:30',
      durationMinutes: 90,
      notes: 'janela',
    });
    expect(chamadas.some((sql) => sql.includes('start_time = $'))).toBe(true);
    expect(chamadas.some((sql) => sql.includes('duration_minutes'))).toBe(true);
    expect(chamadas.some((sql) => sql.includes('ORDER BY (start_time IS NULL)'))).toBe(true);
    expect(lido).toMatchObject({
      days: [{ stops: [{ startTime: '11:30', durationMinutes: 90, notes: 'janela' }] }],
    });
  });

  it('recusa um dia que não é da viagem', async () => {
    const { repo } = repoCom({ diaExiste: false });
    const lido = await repo.atualizarPlanejamento('u', 'v', 's1', { dayId: '11111111-1111-4111-8111-111111111111' });
    expect(lido).toBe('dia');
  });

  it('recusa horário e duração fora do intervalo', async () => {
    const hora = plainToInstance(PlanejamentoParadaDto, { startTime: '25:00' });
    const duracao = plainToInstance(PlanejamentoParadaDto, { durationMinutes: 3 });
    expect(await validate(hora)).not.toHaveLength(0);
    expect(await validate(duracao)).not.toHaveLength(0);
    const ok = plainToInstance(PlanejamentoParadaDto, { startTime: '11:30', durationMinutes: 90 });
    expect(await validate(ok)).toHaveLength(0);
  });
});
