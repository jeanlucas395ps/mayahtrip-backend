import { describe, expect, it } from 'vitest';
import { resumoLugarNoFeed } from './lugar-no-feed';

describe('resumoLugarNoFeed (KAN-164)', () => {
  it('AC-O1: nota e categoria do catálogo (4,5 · Restaurante) no idioma do pedido', () => {
    const linha = { average_rating: '4.50', total_reviews: '86', category_slugs: ['comida', 'restaurante'] };
    expect(resumoLugarNoFeed(linha, 'pt-BR')).toEqual({
      averageRating: 4.5,
      totalReviews: 86,
      categorySlug: 'restaurante',
      categoryName: 'Restaurante',
    });
    expect(resumoLugarNoFeed(linha, 'en').categoryName).toBe('Restaurant');
  });

  it('sem avaliações e sem categoria devolve null (o app omite, nunca «★ 0 · Outros»)', () => {
    expect(resumoLugarNoFeed({ average_rating: null, total_reviews: null, category_slugs: [] }, 'pt-BR')).toEqual({
      averageRating: null,
      totalReviews: 0,
      categorySlug: null,
      categoryName: null,
    });
    expect(resumoLugarNoFeed({ average_rating: '0', total_reviews: '0', category_slugs: null }, 'es').averageRating).toBeNull();
  });

  it('alias do catálogo e categoria não oficial seguem a mesma regra do GET /catalog/places/{id}', () => {
    expect(resumoLugarNoFeed({ average_rating: '4.26', total_reviews: 3, category_slugs: ['tourism'] }, 'pt-BR')).toMatchObject({
      averageRating: 4.3,
      categorySlug: 'monumento-e-historia',
    });
    expect(resumoLugarNoFeed({ average_rating: null, total_reviews: 0, category_slugs: ['xpto'] }, 'pt-BR').categorySlug).toBe('outros');
  });
});
