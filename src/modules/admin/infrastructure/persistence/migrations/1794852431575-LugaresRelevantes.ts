import { MigrationInterface, QueryRunner } from 'typeorm';

/** Lista curada de lugares relevantes (busca perto) + índice geo aproximado. */
export class LugaresRelevantes1794852431575 implements MigrationInterface {
  name = 'LugaresRelevantes1794852431575';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS catalog.relevant_places (
        place_id uuid PRIMARY KEY REFERENCES catalog.places (id) ON DELETE CASCADE,
        sort_order integer NOT NULL DEFAULT 0,
        created_at timestamptz NOT NULL DEFAULT now()
      )
    `);
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS places_active_lat_lng_idx
        ON catalog.places (status, latitude, longitude)
        WHERE latitude IS NOT NULL AND longitude IS NOT NULL
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX IF EXISTS catalog.places_active_lat_lng_idx`);
    await queryRunner.query(`DROP TABLE IF EXISTS catalog.relevant_places`);
  }
}
