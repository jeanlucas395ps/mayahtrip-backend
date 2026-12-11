import { MigrationInterface, QueryRunner } from 'typeorm';

/** KAN-315: comentário editado e comentário removido que ainda tem respostas. */
export class ComentarioEditado1794852431703 implements MigrationInterface {
  name = 'ComentarioEditado1794852431703';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE community.comments
      ADD COLUMN IF NOT EXISTS edited_at timestamptz,
      ADD COLUMN IF NOT EXISTS removed_at timestamptz
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE community.comments
      DROP COLUMN IF EXISTS edited_at,
      DROP COLUMN IF EXISTS removed_at
    `);
  }
}
