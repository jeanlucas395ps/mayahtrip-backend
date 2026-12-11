import { MigrationInterface, QueryRunner } from 'typeorm';

/** KAN-329: ritmo, orçamento, interesses e opt-out de aviso ficam na conta. */
export class PreferenciasViagemNotificacao1794852431599 implements MigrationInterface {
  name = 'PreferenciasViagemNotificacao1794852431599';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE identity.user_preferences
      ADD COLUMN IF NOT EXISTS travel_profile jsonb,
      ADD COLUMN IF NOT EXISTS notification_channels jsonb
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE identity.user_preferences
      DROP COLUMN IF EXISTS travel_profile,
      DROP COLUMN IF EXISTS notification_channels
    `);
  }
}
