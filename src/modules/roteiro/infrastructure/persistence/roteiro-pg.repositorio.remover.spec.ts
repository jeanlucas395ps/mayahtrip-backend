import 'reflect-metadata';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { describe, expect, it, vi } from 'vitest';
import { RestaurarParadaDto } from '../../interface/http/dto/roteiro.dto';
import { HospedagemPgRepositorio } from './hospedagem-pg.repositorio';
import { RoteiroPgRepositorio } from './roteiro-pg.repositorio';

function roteiro(opcoes: { role?: string; lodgingId?: string | null; deletedAt?: Date | null; encontrada?: boolean }) {
  const chamadas: string[] = [];
  const query = vi.fn(async (sql: string) => {
    chamadas.push(sql);
    if (sql.includes('FROM travel.trips')) return [{ role: opcoes.role ?? 'owner' }];
    if (sql.includes('s.lodging_id, s.deleted_at')) {
      if (opcoes.encontrada === false) return [];
      return [
        {
          id: 's1',
          itinerary_day_id: 'dia-a',
          lodging_id: opcoes.lodgingId ?? null,
          deleted_at: opcoes.deletedAt ?? null,
        },
      ];
    }
    if (sql.includes('SELECT DISTINCT itinerary_day_id')) return [{ itinerary_day_id: 'dia-a' }, { itinerary_day_id: 'dia-b' }];
    if (sql.includes('trip_itineraries')) return [];
    return [];
  });
  const dados = {
    query,
    transaction: async (fn: (tx: { query: typeof query }) => unknown) => fn({ query }),
  };
  return { repo: new RoteiroPgRepositorio(dados as never), chamadas };
}

describe('KAN-281 remover parada', () => {
  it('marca a parada como apagada e tira ela da leitura', async () => {
    const { repo, chamadas } = roteiro({});
    const lido = await repo.removerParada('u', 'v', 's1');
    expect(lido).toEqual({ id: null, days: [] });
    expect(chamadas.some((sql) => sql.includes('SET deleted_at = clock_timestamp()') && sql.includes('WHERE id = $1'))).toBe(true);
    expect(chamadas.some((sql) => sql.includes('DELETE FROM itinerary.itinerary_stops WHERE id'))).toBe(false);
    expect(chamadas.some((sql) => sql.includes('deleted_at IS NULL') && sql.includes('row_number()'))).toBe(true);
  });

  it('a segunda chamada da mesma parada não apaga de novo', async () => {
    const { repo, chamadas } = roteiro({ deletedAt: new Date('2026-12-09T00:00:00Z') });
    const lido = await repo.removerParada('u', 'v', 's1');
    expect(lido).toEqual({ id: null, days: [] });
    expect(chamadas.some((sql) => sql.includes('SET deleted_at = clock_timestamp()'))).toBe(false);
  });

  it('parada de outra viagem responde ausente', async () => {
    const { repo } = roteiro({ encontrada: false });
    expect(await repo.removerParada('u', 'v', 's1')).toBe('parada');
  });

  it('júnior não remove', async () => {
    const { repo, chamadas } = roteiro({ role: 'junior_assistant' });
    expect(await repo.removerParada('u', 'v', 's1')).toBe('semEdicao');
    expect(chamadas.some((sql) => sql.includes('SET deleted_at'))).toBe(false);
  });

  it('scope stay apaga todos os momentos da estadia', async () => {
    const { repo, chamadas } = roteiro({ lodgingId: 'lod-1' });
    await repo.removerParada('u', 'v', 's1', 'stay');
    expect(chamadas.some((sql) => sql.includes('WHERE lodging_id = $1 AND deleted_at IS NULL'))).toBe(true);
    expect(chamadas.some((sql) => sql.includes('UPDATE itinerary.trip_lodgings') && sql.includes('SET deleted_at'))).toBe(true);
    expect(chamadas.filter((sql) => sql.includes('row_number()'))).toHaveLength(2);
  });

  it('desfazer devolve a mesma parada na posição pedida', async () => {
    const { repo, chamadas } = roteiro({ deletedAt: new Date('2026-12-09T00:00:00Z'), lodgingId: 'lod-1' });
    await repo.restaurarParada('u', 'v', 's1', 2);
    expect(chamadas.some((sql) => sql.includes('SET deleted_at = NULL') && sql.includes('sort_order = $2'))).toBe(true);
    expect(chamadas.some((sql) => sql.includes('UPDATE itinerary.trip_lodgings') && sql.includes('SET deleted_at = NULL'))).toBe(true);
  });

  it('júnior não restaura', async () => {
    const { repo } = roteiro({ role: 'junior_assistant', deletedAt: new Date() });
    expect(await repo.restaurarParada('u', 'v', 's1', 0)).toBe('semEdicao');
  });

  it('recusa sortOrder negativo', async () => {
    const dto = plainToInstance(RestaurarParadaDto, { sortOrder: -1 });
    expect(await validate(dto)).not.toHaveLength(0);
    const ok = plainToInstance(RestaurarParadaDto, { sortOrder: 3 });
    expect(await validate(ok)).toHaveLength(0);
  });
});

describe('KAN-281 remover hospedagem', () => {
  it('apaga a estadia e os itens ligados', async () => {
    const chamadas: string[] = [];
    const query = vi.fn(async (sql: string) => {
      chamadas.push(sql);
      if (sql.includes('FROM travel.trips')) return [{ role: 'owner' }];
      if (sql.includes('SELECT id, deleted_at FROM itinerary.trip_lodgings')) return [{ id: 'lod-1', deleted_at: null }];
      if (sql.includes('SELECT DISTINCT itinerary_day_id')) return [{ id: 'dia-a' }];
      return [];
    });
    const repo = new HospedagemPgRepositorio({ query } as never);
    expect(await repo.remover('u', 'v', 'lod-1')).toBe('ok');
    expect(chamadas.some((sql) => sql.includes('UPDATE itinerary.itinerary_stops') && sql.includes('lodging_id = $1'))).toBe(true);
    expect(chamadas.some((sql) => sql.includes('UPDATE itinerary.trip_lodgings') && sql.includes('SET deleted_at'))).toBe(true);
    expect(chamadas.some((sql) => sql.startsWith('DELETE FROM itinerary.trip_lodgings'))).toBe(false);
  });

  it('júnior não apaga a estadia', async () => {
    const query = vi.fn(async (sql: string) => (sql.includes('FROM travel.trips') ? [{ role: 'junior_assistant' }] : []));
    const repo = new HospedagemPgRepositorio({ query } as never);
    expect(await repo.remover('u', 'v', 'lod-1')).toBe('semEdicao');
  });
});
