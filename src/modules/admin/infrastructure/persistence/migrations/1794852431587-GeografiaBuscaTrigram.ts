import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * KAN-136: índices GIN trigram em translations/aliases para a busca de cidades.
 * `pg_trgm` já entra via CatalogoBuscaIndices; CREATE EXTENSION IF NOT EXISTS é idempotente.
 */
export class GeografiaBuscaTrigram1794852431587 implements MigrationInterface {
  name = 'GeografiaBuscaTrigram1794852431587';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS pg_trgm`);
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS geographic_translations_translated_name_trgm_idx
       ON geography.geographic_translations USING gin (translated_name gin_trgm_ops)`,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS geographic_aliases_alias_trgm_idx
       ON geography.geographic_aliases USING gin (alias gin_trgm_ops)`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX IF EXISTS geography.geographic_aliases_alias_trgm_idx`);
    await queryRunner.query(
      `DROP INDEX IF EXISTS geography.geographic_translations_translated_name_trgm_idx`,
    );
  }
}
