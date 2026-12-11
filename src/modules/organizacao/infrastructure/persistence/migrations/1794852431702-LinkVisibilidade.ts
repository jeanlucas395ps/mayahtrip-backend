import { MigrationInterface, QueryRunner } from 'typeorm';

/** KAN-348: link da viagem pode ser só de quem criou ou de todos os participantes. */
export class LinkVisibilidade1794852431702 implements MigrationInterface {
  name = 'LinkVisibilidade1794852431702';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE organization.trip_links
      ADD COLUMN IF NOT EXISTS is_shared boolean NOT NULL DEFAULT true
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE organization.trip_links DROP COLUMN IF EXISTS is_shared`);
  }
}
