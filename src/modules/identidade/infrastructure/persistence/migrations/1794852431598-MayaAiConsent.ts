import { MigrationInterface, QueryRunner } from 'typeorm';

/** KAN-264: aceite da Maya por pessoa. Sem a coluna o envio não pode provar o consentimento. */
export class MayaAiConsent1794852431598 implements MigrationInterface {
  name = 'MayaAiConsent1794852431598';
  transaction = false;

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE identity.user_preferences
      ADD COLUMN IF NOT EXISTS maya_ai_consent jsonb
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE identity.user_preferences DROP COLUMN IF EXISTS maya_ai_consent`);
  }
}
