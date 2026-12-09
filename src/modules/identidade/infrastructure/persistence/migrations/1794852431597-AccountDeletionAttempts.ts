import { MigrationInterface, QueryRunner } from 'typeorm';

/** KAN-262: contagem de tentativas de exclusão (5 por hora). */
export class AccountDeletionAttempts1794852431597 implements MigrationInterface {
  name = 'AccountDeletionAttempts1794852431597';
  transaction = false;

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS identity.account_deletion_attempts (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id uuid NOT NULL,
        created_at timestamptz NOT NULL DEFAULT now()
      )
    `);
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS account_deletion_attempts_user_idx
        ON identity.account_deletion_attempts (user_id, created_at DESC)
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS identity.account_deletion_attempts`);
  }
}
