import { MigrationInterface, QueryRunner } from 'typeorm';

/** KAN-358: tabela para lugares salvos pelo usuário. */
export class PlaceSaved1795200001000 implements MigrationInterface {
  name = 'PlaceSaved1795200001000';
  transaction = false;

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS catalog.place_saved (
        user_id  uuid NOT NULL,
        place_id uuid NOT NULL,
        saved_at timestamptz NOT NULL DEFAULT now(),
        PRIMARY KEY (user_id, place_id)
      )
    `);
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS idx_place_saved_user
        ON catalog.place_saved (user_id, saved_at DESC)
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS catalog.place_saved`);
  }
}
