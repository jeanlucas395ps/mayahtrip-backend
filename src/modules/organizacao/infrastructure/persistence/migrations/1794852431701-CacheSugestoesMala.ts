import { MigrationInterface, QueryRunner } from 'typeorm';

/** KAN-346: sugestões da mala ficam guardadas até o destino, as datas ou o roteiro mudarem. */
export class CacheSugestoesMala1794852431701 implements MigrationInterface {
  name = 'CacheSugestoesMala1794852431701';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS organization.packing_suggestion_cache (
        trip_id uuid PRIMARY KEY REFERENCES travel.trips (id),
        fingerprint text NOT NULL,
        items jsonb NOT NULL,
        updated_at timestamptz NOT NULL DEFAULT now()
      )
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS organization.packing_suggestion_cache`);
  }
}
