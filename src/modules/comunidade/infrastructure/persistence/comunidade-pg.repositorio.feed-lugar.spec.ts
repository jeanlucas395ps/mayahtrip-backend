import { describe, expect, it, vi } from 'vitest';
import { ComunidadePgRepositorio } from './comunidade-pg.repositorio';

/** KAN-164: places do feed trazem nota e categoria do catálogo. */
describe('ComunidadePgRepositorio — lugar no cartão do feed (KAN-164)', () => {
  it('monta places com averageRating, totalReviews, categorySlug e categoryName', async () => {
    const query = vi.fn(async (sql: string) => {
      if (sql.includes('FROM community.post_places marca')) {
        return [
          {
            post_id: 'p1',
            id: 'l1',
            name: 'Cervejaria do Valente',
            city_id: 'c1',
            city_name: 'Lisboa',
            average_rating: '4.5',
            total_reviews: '86',
            category_slugs: ['restaurante'],
          },
        ];
      }
      return [];
    });
    const repo = new ComunidadePgRepositorio({ query } as never);
    const linha = {
      id: 'p1', user_id: 'u1', username: 'ana', display_name: 'Ana', content: null, visibility: 'public',
      origin: 'user', liked: false, saved: false, likes: '0', comments: '0', views: '0',
    };
    const [post] = await (repo as unknown as { montarPublicacoes: (l: unknown[]) => Promise<{ places: unknown[] }[]> }).montarPublicacoes([linha]);
    expect(post.places).toEqual([
      {
        id: 'l1', name: 'Cervejaria do Valente', cityId: 'c1', cityName: 'Lisboa',
        averageRating: 4.5, totalReviews: 86, categorySlug: 'restaurante', categoryName: 'Restaurante',
      },
    ]);
    const sql = String(query.mock.calls.find((c) => String(c[0]).includes('post_places marca'))?.[0]);
    expect(sql).toContain('catalog.place_ratings_summary');
    expect(sql).toContain('catalog.place_category_relations');
  });
});
