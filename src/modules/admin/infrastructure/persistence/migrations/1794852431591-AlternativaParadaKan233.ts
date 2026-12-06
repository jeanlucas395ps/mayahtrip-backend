import { MigrationInterface, QueryRunner } from 'typeorm';

/** KAN-233: parada marcada como plano B do dia. */
export class AlternativaParadaKan2331794852431591 implements MigrationInterface {
  name = 'AlternativaParadaKan2331794852431591';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE itinerary.itinerary_stops
        ADD COLUMN IF NOT EXISTS is_alternative boolean NOT NULL DEFAULT false
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE itinerary.itinerary_stops
        DROP COLUMN IF EXISTS is_alternative
    `);
  }
}
