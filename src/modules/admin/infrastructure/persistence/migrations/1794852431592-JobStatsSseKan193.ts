import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * KAN-193: grava stats e error_code no job de geração (tokens, paradas,
 * lugares, etc.) para o SSE e o replay a partir do BD. Retrocompatível
 * (colunas anuláveis, ADD IF NOT EXISTS).
 */
export class JobStatsSseKan1931794852431592 implements MigrationInterface {
  name = 'JobStatsSseKan1931794852431592';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE itinerary.itinerary_generation_jobs
        ADD COLUMN IF NOT EXISTS stats jsonb,
        ADD COLUMN IF NOT EXISTS error_code varchar(60)
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE itinerary.itinerary_generation_jobs
        DROP COLUMN IF EXISTS stats,
        DROP COLUMN IF EXISTS error_code
    `);
  }
}
