import { describe, expect, it, vi } from 'vitest';
import { ComunidadePgRepositorio } from './comunidade-pg.repositorio';

/**
 * KAN-315 AC-O4: só o autor edita o comentário.
 * O TypeORM devolve UPDATE ... RETURNING como [linhas, total]; o repositório
 * não pode confundir esse par com «uma linha atualizada».
 */
function repoCom(autorId: string, atualizou: boolean) {
  const query = vi.fn(async (sql: string) => {
    if (sql.includes('UPDATE community.comments')) {
      return atualizou ? [[{ post_id: 'p1', user_id: autorId }], 1] : [[], 0];
    }
    if (sql.includes('SELECT') && sql.includes('FROM community.comments') && sql.includes('WHERE id = $1')) {
      return [{ user_id: autorId, post_id: 'p1' }];
    }
    return [];
  });
  return { repo: new ComunidadePgRepositorio({ query } as never), query };
}

describe('ComunidadePgRepositorio — editar comentário (KAN-315)', () => {
  it('terceiro (nem autor) recebe proibido e nada é atualizado', async () => {
    const { repo, query } = repoCom('autora-b', false);
    expect(await repo.editarComentario('terceiro-c', 'c1', 'texto')).toBe('proibido');
    const update = query.mock.calls.find((c) => String(c[0]).includes('UPDATE community.comments'));
    expect(update).toBeUndefined();
  });

  it('dono do post que não é o autor também recebe proibido na edição', async () => {
    const { repo } = repoCom('autora-b', false);
    expect(await repo.editarComentario('dona-a', 'c1', 'texto')).toBe('proibido');
  });

  it('autor edita e recebe a lista de comentários do post certo', async () => {
    const { repo, query } = repoCom('autora-b', true);
    const resultado = await repo.editarComentario('autora-b', 'c1', 'novo');
    expect(Array.isArray(resultado)).toBe(true);
    const update = query.mock.calls.find((c) => String(c[0]).includes('UPDATE community.comments'));
    expect(update?.[1]).toEqual(['c1', 'autora-b', 'novo']);
    const leitura = query.mock.calls.filter((c) => (c[1] as unknown[] | undefined)?.includes('p1'));
    expect(leitura.length).toBeGreaterThan(0);
  });

  it('comentário inexistente devolve ausente', async () => {
    const query = vi.fn(async () => []);
    const repo = new ComunidadePgRepositorio({ query } as never);
    expect(await repo.editarComentario('autora-b', 'c404', 'texto')).toBe('ausente');
  });
});
