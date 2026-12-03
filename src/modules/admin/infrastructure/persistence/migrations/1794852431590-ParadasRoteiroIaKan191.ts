import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * KAN-191: colunas anuláveis para persistir cidade, estilo, dicas, localização
 * da IA e erro por dia. Retrocompatível (ADD IF NOT EXISTS, sem NOT NULL novo).
 */
export class ParadasRoteiroIaKan1911794852431590 implements MigrationInterface {
  name = 'ParadasRoteiroIaKan1911794852431590';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE itinerary.itinerary_stops
        ADD COLUMN IF NOT EXISTS city varchar(120),
        ADD COLUMN IF NOT EXISTS style varchar(40),
        ADD COLUMN IF NOT EXISTS tips jsonb,
        ADD COLUMN IF NOT EXISTS location_name varchar(255),
        ADD COLUMN IF NOT EXISTS location_address text,
        ADD COLUMN IF NOT EXISTS location_lat numeric,
        ADD COLUMN IF NOT EXISTS location_lng numeric,
        ADD COLUMN IF NOT EXISTS from_city varchar(120),
        ADD COLUMN IF NOT EXISTS to_city varchar(120),
        ADD COLUMN IF NOT EXISTS transport_mode varchar(40)
    `);
    await queryRunner.query(`
      ALTER TABLE itinerary.itinerary_days
        ADD COLUMN IF NOT EXISTS generation_error text
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE itinerary.itinerary_days DROP COLUMN IF EXISTS generation_error
    `);
    await queryRunner.query(`
      ALTER TABLE itinerary.itinerary_stops
        DROP COLUMN IF EXISTS city,
        DROP COLUMN IF EXISTS style,
        DROP COLUMN IF EXISTS tips,
        DROP COLUMN IF EXISTS location_name,
        DROP COLUMN IF EXISTS location_address,
        DROP COLUMN IF EXISTS location_lat,
        DROP COLUMN IF EXISTS location_lng,
        DROP COLUMN IF EXISTS from_city,
        DROP COLUMN IF EXISTS to_city,
        DROP COLUMN IF EXISTS transport_mode
    `);
  }
}
