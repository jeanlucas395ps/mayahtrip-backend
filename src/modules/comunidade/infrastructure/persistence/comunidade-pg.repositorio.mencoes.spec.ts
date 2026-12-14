import { describe, expect, it, vi } from 'vitest';
import { ComunidadePgRepositorio } from './comunidade-pg.repositorio';

/**
 * KAN-324 AC-O4: GET /v1/me/mentions dava 500 («object is not iterable»).
 * Havia dois métodos «mencoes» na classe; o privado (validar ids do post)
 * sobrescrevia o público (listar menções).
 */
describe('ComunidadePgRepositorio — menções (KAN-324)', () => {
  it('mencoes(userId, paginacao) lista os posts em que fui marcado', async () => {
    const query = vi.fn(async () => []);
    const repo = new ComunidadePgRepositorio({ query } as never);
    await expect(repo.mencoes('u-b', { page: 1, pageSize: 30 })).resolves.toEqual([]);
    const sql = String((query.mock.calls[0] as unknown[])[0]);
    expect(sql).toContain('community.post_mentions');
  });

  it('a classe não tem dois métodos com o mesmo nome «mencoes»', () => {
    const proto = ComunidadePgRepositorio.prototype as unknown as Record<string, unknown>;
    expect(typeof proto.validarMencoes).toBe('function');
  });
});
