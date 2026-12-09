import { describe, expect, it, vi } from 'vitest';
import { RoteiroPgRepositorio } from './roteiro-pg.repositorio';

function repositorio() {
  const chamadas: unknown[][] = [];
  const query = vi.fn(async (sql: string, params?: unknown[]) => {
    chamadas.push([sql, params]);
    if (sql.includes('FROM travel.trips')) return [{ role: 'owner' }];
    if (sql.includes('trip_itineraries')) return [{ id: 'rot' }];
    if (sql.includes('city_name')) return [{ id: 'dia', day_number: 2, date: null, title: null, trip_destination_id: null, city_name: null }];
    return [];
  });
  return { repo: new RoteiroPgRepositorio({ query } as never), chamadas };
}

describe('KAN-301 leitura de um dia', () => {
  it('filtra paradas, cidades e hospedagem pelo número do dia', async () => {
    const { repo, chamadas } = repositorio();
    await repo.ler('u', 'v', 2);
    const stops = chamadas.find((c) => String(c[0]).includes('SELECT s.id, s.itinerary_day_id'));
    expect(String(stops?.[0])).toContain('d.day_number = $2');
    expect(stops?.[1]).toEqual(['rot', 2]);
    const cidades = chamadas.find((c) => String(c[0]).includes('FROM itinerary.itinerary_day_cities c'));
    expect(String(cidades?.[0])).toContain('dia.day_number = $2');
    expect(cidades?.[1]).toEqual(['rot', 2]);
    const dias = chamadas.find((c) => String(c[0]).includes('AS city_name'));
    expect(String(dias?.[0])).toContain('AS stop_count');
    expect(String(dias?.[0])).not.toContain('d.day_number = $2');
    expect(dias?.[1]).toEqual(['rot']);
  });

  it('sem dia, a consulta de paradas continua sendo o roteiro inteiro', async () => {
    const { repo, chamadas } = repositorio();
    await repo.ler('u', 'v');
    const stops = chamadas.find((c) => String(c[0]).includes('SELECT s.id, s.itinerary_day_id'));
    expect(String(stops?.[0])).not.toContain('day_number = $2');
    expect(stops?.[1]).toEqual(['rot']);
  });
});
