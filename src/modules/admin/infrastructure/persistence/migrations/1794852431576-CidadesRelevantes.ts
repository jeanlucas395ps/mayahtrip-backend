import { MigrationInterface, QueryRunner } from 'typeorm';

/** Flag de relevância para priorizar cidades na busca (≠ is_popular / Em alta). */
export class CidadesRelevantes1794852431576 implements MigrationInterface {
  name = 'CidadesRelevantes1794852431576';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE geography.cities
        ADD COLUMN IF NOT EXISTS is_relevant boolean NOT NULL DEFAULT false,
        ADD COLUMN IF NOT EXISTS relevant_sort integer NOT NULL DEFAULT 0
    `);
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS cities_relevant_idx
        ON geography.cities (is_relevant DESC, relevant_sort ASC, name)
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX IF EXISTS geography.cities_relevant_idx`);
    await queryRunner.query(`ALTER TABLE geography.cities DROP COLUMN IF EXISTS relevant_sort`);
    await queryRunner.query(`ALTER TABLE geography.cities DROP COLUMN IF EXISTS is_relevant`);
  }
}
