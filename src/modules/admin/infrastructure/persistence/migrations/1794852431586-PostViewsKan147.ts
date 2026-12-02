import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * KAN-147: views idempotentes por (post, visualizador) a cada 24 h.
 * viewer_key = "u:<userId>" | "d:<uuid-v4>" — sem IP nem PII.
 */
export class PostViewsKan1471794852431586 implements MigrationInterface {
  name = 'PostViewsKan1471794852431586';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS community.post_views (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        post_id uuid NOT NULL REFERENCES community.posts (id) ON DELETE CASCADE,
        viewer_key varchar(64) NOT NULL,
        created_at timestamptz NOT NULL DEFAULT now()
      )
    `);
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS post_views_post_viewer_created_idx
        ON community.post_views (post_id, viewer_key, created_at DESC)
    `);
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS post_views_post_created_idx
        ON community.post_views (post_id, created_at DESC)
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX IF EXISTS community.post_views_post_created_idx`);
    await queryRunner.query(`DROP INDEX IF EXISTS community.post_views_post_viewer_created_idx`);
    await queryRunner.query(`DROP TABLE IF EXISTS community.post_views`);
  }
}
