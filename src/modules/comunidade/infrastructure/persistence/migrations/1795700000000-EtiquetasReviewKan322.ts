import { MigrationInterface, QueryRunner } from 'typeorm';

/** KAN-322 (QA 11053): a review passa a gravar as etiquetas escolhidas (expostas como tags[] no feed). */
export class EtiquetasReviewKan3221795700000000 implements MigrationInterface {
  name = 'EtiquetasReviewKan3221795700000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE community.place_reviews
      ADD COLUMN IF NOT EXISTS tags text[] NOT NULL DEFAULT '{}'::text[]
    `);
    await queryRunner.query(`
      DO $$ BEGIN
        IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'place_reviews_tags_max_10') THEN
          ALTER TABLE community.place_reviews
          ADD CONSTRAINT place_reviews_tags_max_10 CHECK (cardinality(tags) <= 10);
        END IF;
      END $$
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE community.place_reviews DROP CONSTRAINT IF EXISTS place_reviews_tags_max_10`);
    await queryRunner.query(`ALTER TABLE community.place_reviews DROP COLUMN IF EXISTS tags`);
  }
}
