import { MigrationInterface, QueryRunner } from 'typeorm';

/** KAN-300: uma marca «Útil» por pessoa e por dica local. */
export class DicaUtil1795100000000 implements MigrationInterface {
  name = 'DicaUtil1795100000000';
  transaction = false;

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS catalog.place_tip_helpful (
        user_id uuid NOT NULL,
        tip_id uuid NOT NULL,
        created_at timestamptz NOT NULL DEFAULT now(),
        PRIMARY KEY (user_id, tip_id)
      )
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS catalog.place_tip_helpful`);
  }
}
