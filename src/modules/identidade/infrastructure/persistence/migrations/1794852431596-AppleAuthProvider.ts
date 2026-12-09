import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * KAN-261: provedor Apple e refresh token cifrado para revogação
 * na exclusão da conta (diretriz 5.1.1(v)).
 */
export class AppleAuthProvider1794852431596 implements MigrationInterface {
  name = 'AppleAuthProvider1794852431596';

  /** ADD VALUE não pode compartilhar a transação que passa a usar o valor. */
  transaction = false;

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TYPE identity.auth_provider ADD VALUE IF NOT EXISTS 'apple'`);
    await queryRunner.query(
      `ALTER TABLE identity.user_auth_providers ADD COLUMN IF NOT EXISTS refresh_token_enc text`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE identity.user_auth_providers DROP COLUMN IF EXISTS refresh_token_enc`);
  }
}
