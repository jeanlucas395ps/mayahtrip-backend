import { describe, expect, it, vi } from 'vitest';
import { ComunidadePgRepositorio } from './comunidade-pg.repositorio';

/** KAN-427: feed logado não lista posts do próprio autor; perfil e leitura por id continuam. */
describe('ComunidadePgRepositorio — posts próprios fora do feed (KAN-427)', () => {
  function repo() {
    const query = vi.fn(async () => []);
    return { repo: new ComunidadePgRepositorio({ query } as never), query };
  }

  function sqls(query: ReturnType<typeof vi.fn>): string[] {
    return query.mock.calls.map((c) => String(c[0]));
  }

  it.each(['para-voce', 'seguindo', 'salvos', 'proximas-viagens', 'em-alta'] as const)(
    'aba %s exclui o autor logado',
    async (aba) => {
      const { repo: r, query } = repo();
      await r.feed('eu', aba, { page: 1, pageSize: 30 });
      const consultas = sqls(query).filter((q) => q.includes('FROM community.posts p'));
      expect(consultas.length).toBeGreaterThan(0);
      expect(consultas.every((q) => q.includes('p.user_id <> $1'))).toBe(true);
    },
  );

  it('seguindo não inclui mais o próprio autor na cláusula de follows', async () => {
    const { repo: r, query } = repo();
    await r.feed('eu', 'seguindo', { page: 1, pageSize: 30 });
    const sql = sqls(query).find((q) => q.includes('community.user_follows segue') && q.includes('FROM community.posts p'));
    expect(sql).toBeDefined();
    expect(sql).not.toContain('p.user_id = $1 OR EXISTS');
  });

  it('convidado não aplica o recorte de post próprio', async () => {
    const { repo: r, query } = repo();
    await r.feed(null, 'para-voce', { page: 1, pageSize: 30 });
    expect(sqls(query).some((q) => q.includes('p.user_id <> $1'))).toBe(false);
  });

  it('meusPosts e leitura por id continuam aceitando o autor', async () => {
    const { repo: r, query } = repo();
    await r.meusPosts('eu', { page: 1, pageSize: 30 });
    const meus = sqls(query).find((q) => q.includes('p.user_id = $1 AND') && q.includes('FROM community.posts p'));
    expect(meus).toBeDefined();
    expect(meus).not.toContain('p.user_id <> $1');

    query.mockClear();
    query.mockImplementation(async (sql: string) => (String(sql).includes('SELECT 1 FROM community.posts') ? [{ ok: 1 }] : []));
    await r.salvar('eu', 'post-1', true);
    const um = sqls(query).find((q) => q.includes('p.id = $2') && q.includes('FROM community.posts p'));
    expect(um).toBeDefined();
    expect(um).not.toContain('p.user_id <> $1');
  });
});
