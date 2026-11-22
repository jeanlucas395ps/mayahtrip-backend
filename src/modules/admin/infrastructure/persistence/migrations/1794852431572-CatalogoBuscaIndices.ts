import { MigrationInterface, QueryRunner } from 'typeorm';

/** Índices para listagem/busca rápida de lugares (ILIKE + ordenação por reviews). */
export class CatalogoBuscaIndices1794852431572 implements MigrationInterface {
  name = 'CatalogoBuscaIndices1794852431572';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS pg_trgm`);
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS places_name_trgm_idx ON catalog.places USING gin (name gin_trgm_ops)`,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS place_translations_name_trgm_idx ON catalog.place_translations USING gin (name gin_trgm_ops)`,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS cities_name_trgm_idx ON geography.cities USING gin (name gin_trgm_ops)`,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS place_addresses_line1_trgm_idx ON catalog.place_addresses USING gin (line1 gin_trgm_ops)`,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS place_ratings_total_reviews_idx ON catalog.place_ratings_summary (total_reviews DESC)`,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS place_media_place_sort_idx ON catalog.place_media (place_id, sort_order NULLS LAST, id)`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX IF EXISTS catalog.place_media_place_sort_idx`);
    await queryRunner.query(`DROP INDEX IF EXISTS catalog.place_ratings_total_reviews_idx`);
    await queryRunner.query(`DROP INDEX IF EXISTS catalog.place_addresses_line1_trgm_idx`);
    await queryRunner.query(`DROP INDEX IF EXISTS geography.cities_name_trgm_idx`);
    await queryRunner.query(`DROP INDEX IF EXISTS catalog.place_translations_name_trgm_idx`);
    await queryRunner.query(`DROP INDEX IF EXISTS catalog.places_name_trgm_idx`);
  }
}
