import { MigrationInterface, QueryRunner } from 'typeorm';

/** KAN-239 / KAN-240: histórico geral da Maya e blocos da resposta. Idempotente. */
export class MayaHistoricoKan2391794852431592 implements MigrationInterface {
  name = 'MayaHistoricoKan2391794852431592';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE maya.maya_conversations
        ADD COLUMN IF NOT EXISTS title_source varchar(8) NOT NULL DEFAULT 'auto',
        ADD COLUMN IF NOT EXISTS last_message_at timestamptz,
        ADD COLUMN IF NOT EXISTS deleted_at timestamptz,
        ADD COLUMN IF NOT EXISTS context_screen varchar(40)
    `);
    await queryRunner.query(`
      ALTER TABLE maya.maya_messages
        ADD COLUMN IF NOT EXISTS blocks jsonb
    `);
    await queryRunner.query(`
      UPDATE maya.maya_conversations c
      SET last_message_at = COALESCE(
        (SELECT max(m.created_at) FROM maya.maya_messages m WHERE m.conversation_id = c.id),
        c.updated_at
      )
      WHERE c.last_message_at IS NULL
    `);
    await queryRunner.query(`
      UPDATE maya.maya_conversations
      SET title = left(regexp_replace(title, '\\s+', ' ', 'g'), 60)
      WHERE title IS NOT NULL AND length(title) > 60 AND title_source = 'auto'
    `);
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS maya_conversations_user_recent_idx
        ON maya.maya_conversations (user_id, last_message_at DESC, id DESC)
        WHERE deleted_at IS NULL
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX IF EXISTS maya.maya_conversations_user_recent_idx`);
    await queryRunner.query(`ALTER TABLE maya.maya_messages DROP COLUMN IF EXISTS blocks`);
    await queryRunner.query(`
      ALTER TABLE maya.maya_conversations
        DROP COLUMN IF EXISTS context_screen,
        DROP COLUMN IF EXISTS deleted_at,
        DROP COLUMN IF EXISTS last_message_at,
        DROP COLUMN IF EXISTS title_source
    `);
  }
}
