import { MigrationInterface, QueryRunner } from 'typeorm';

/** KAN-281: exclusão lógica para o Desfazer devolver a mesma parada. */
export class ParadaExclusaoLogica1795000000000 implements MigrationInterface {
  name = 'ParadaExclusaoLogica1795000000000';
  transaction = false;

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE itinerary.itinerary_stops
      ADD COLUMN IF NOT EXISTS deleted_at timestamptz,
      ADD COLUMN IF NOT EXISTS deleted_by_user_id uuid
    `);
    await queryRunner.query(`
      ALTER TABLE itinerary.trip_lodgings
      ADD COLUMN IF NOT EXISTS deleted_at timestamptz,
      ADD COLUMN IF NOT EXISTS deleted_by_user_id uuid
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE itinerary.itinerary_stops DROP COLUMN IF EXISTS deleted_by_user_id, DROP COLUMN IF EXISTS deleted_at`);
    await queryRunner.query(`ALTER TABLE itinerary.trip_lodgings DROP COLUMN IF EXISTS deleted_by_user_id, DROP COLUMN IF EXISTS deleted_at`);
  }
}
