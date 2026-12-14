import { describe, expect, it, vi } from 'vitest';
import { ComunidadePgRepositorio } from './comunidade-pg.repositorio';

/** KAN-328 AC-O4: silenciar esconde do feed, mas o perfil (grade de posts) continua acessível. */
describe('ComunidadePgRepositorio — silêncio só no feed (KAN-328)', () => {
  function repo() {
    const query = vi.fn(async (sql: string) => (sql.includes('identity.users') ? [{ id: 'a' }] : []));
    return { repo: new ComunidadePgRepositorio({ query } as never), query };
  }

  it('postsDe (perfil) não filtra autor silenciado, mas mantém bloqueio e privacidade', async () => {
    const { repo: r, query } = repo();
    await r.postsDe('c', 'a', { page: 1, pageSize: 30 });
    const sql = query.mock.calls.map((c) => String(c[0])).find((q) => q.includes('p.user_id = $4'));
    expect(sql).toBeDefined();
    expect(sql).not.toContain('community.user_mutes');
    expect(sql).toContain('community.user_blocks');
    expect(sql).toContain("perfil.visibility = 'public'");
  });

  it('feed continua escondendo autor silenciado', async () => {
    const { repo: r, query } = repo();
    await r.feed('c', 'para-voce', { page: 1, pageSize: 30 });
    expect(query.mock.calls.some((c) => String(c[0]).includes('community.user_mutes'))).toBe(true);
  });
});
