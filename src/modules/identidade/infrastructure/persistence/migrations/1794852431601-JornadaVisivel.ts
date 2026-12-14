import { MigrationInterface, QueryRunner } from 'typeorm';

export class JornadaVisivel1794852431601 implements MigrationInterface {
  async up(runner: QueryRunner): Promise<void> {
    await runner.query(
      `ALTER TABLE identity.user_profiles
       ADD COLUMN IF NOT EXISTS journey_visible boolean NOT NULL DEFAULT true`,
    );
  }

  async down(runner: QueryRunner): Promise<void> {
    await runner.query(
      `ALTER TABLE identity.user_profiles DROP COLUMN IF EXISTS journey_visible`,
    );
  }
}
