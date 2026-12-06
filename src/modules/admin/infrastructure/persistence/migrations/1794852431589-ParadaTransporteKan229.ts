import { MigrationInterface, QueryRunner } from 'typeorm';

/** KAN-229: voo ou trem como parada, sem lugar de catálogo. */
export class ParadaTransporteKan2291794852431589 implements MigrationInterface {
  name = 'ParadaTransporteKan2291794852431589';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE itinerary.itinerary_stops
        ADD COLUMN IF NOT EXISTS kind varchar(20) NOT NULL DEFAULT 'place',
        ADD COLUMN IF NOT EXISTS carrier varchar(120),
        ADD COLUMN IF NOT EXISTS service_number varchar(40),
        ADD COLUMN IF NOT EXISTS origin_label varchar(180),
        ADD COLUMN IF NOT EXISTS destination_label varchar(180)
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE itinerary.itinerary_stops
        DROP COLUMN IF EXISTS destination_label,
        DROP COLUMN IF EXISTS origin_label,
        DROP COLUMN IF EXISTS service_number,
        DROP COLUMN IF EXISTS carrier,
        DROP COLUMN IF EXISTS kind
    `);
  }
}
