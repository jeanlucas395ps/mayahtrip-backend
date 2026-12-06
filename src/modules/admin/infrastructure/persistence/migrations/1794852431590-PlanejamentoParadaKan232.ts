import { MigrationInterface, QueryRunner } from 'typeorm';

/** KAN-232: link de ingresso e status de planeamento. Preço e notas já existem na tabela. */
export class PlanejamentoParadaKan2321794852431590 implements MigrationInterface {
  name = 'PlanejamentoParadaKan2321794852431590';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE itinerary.itinerary_stops
        ADD COLUMN IF NOT EXISTS ticket_url text,
        ADD COLUMN IF NOT EXISTS planning_status varchar(20)
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE itinerary.itinerary_stops
        DROP COLUMN IF EXISTS planning_status,
        DROP COLUMN IF EXISTS ticket_url
    `);
  }
}
