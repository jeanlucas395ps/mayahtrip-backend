import { MigrationInterface, QueryRunner } from 'typeorm';
import { CATEGORIAS_LUGAR, idEstavelCategoria } from '../../../../catalogo/domain/categoria-lugar';

/** Garante as 11 categorias de lugar (Imagery) usadas na busca OSM e placeholders. */
export class CategoriasLugarOsm1794852431578 implements MigrationInterface {
  name = 'CategoriasLugarOsm1794852431578';

  public async up(queryRunner: QueryRunner): Promise<void> {
    for (const cat of CATEGORIAS_LUGAR) {
      const id = idEstavelCategoria(cat.slug);
      await queryRunner.query(
        `INSERT INTO catalog.place_categories (id, slug)
         VALUES ($1, $2)
         ON CONFLICT (slug) DO NOTHING`,
        [id, cat.slug],
      );
      for (const [locale, name] of Object.entries(cat.nomes)) {
        await queryRunner.query(
          `INSERT INTO catalog.place_category_translations (category_id, locale, name)
           SELECT c.id, $2::varchar(10), $3::varchar(120)
           FROM catalog.place_categories c
           WHERE c.slug = $1
             AND NOT EXISTS (
               SELECT 1 FROM catalog.place_category_translations t
               WHERE t.category_id = c.id AND t.locale = $2::varchar(10)
             )`,
          [cat.slug, locale, name],
        );
      }
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    for (const cat of CATEGORIAS_LUGAR) {
      await queryRunner.query(
        `DELETE FROM catalog.place_category_translations
         WHERE category_id IN (SELECT id FROM catalog.place_categories WHERE slug = $1)`,
        [cat.slug],
      );
      await queryRunner.query(`DELETE FROM catalog.place_categories WHERE slug = $1`, [cat.slug]);
    }
  }
}
