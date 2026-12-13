import { MigrationInterface, QueryRunner } from 'typeorm';

/** KAN-361: soft-delete de notificações (DELETE /v1/notifications/:id e DELETE /v1/notifications). */
export class NotificacaoDeletedAtKan3611795300000000 implements MigrationInterface {
  name = 'NotificacaoDeletedAtKan3611795300000000';
  transaction = false;

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE notification.notifications
      ADD COLUMN IF NOT EXISTS deleted_at timestamptz
    `);
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS idx_notifications_user_active
      ON notification.notifications (user_id, created_at DESC)
      WHERE deleted_at IS NULL
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX IF EXISTS notification.idx_notifications_user_active`);
    await queryRunner.query(`ALTER TABLE notification.notifications DROP COLUMN IF EXISTS deleted_at`);
  }
}
