import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * KAN-243: um dia pode ter 0, 1 ou várias cidades da viagem, em ordem.
 * A coluna itinerary_days.trip_destination_id fica como a primeira da lista (app antigo).
 * Idempotente: rodar de novo não duplica a cidade que o dia já tinha.
 */
export class CidadesDoDiaKan2431794852431593 implements MigrationInterface {
  name = 'CidadesDoDiaKan2431794852431593';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS itinerary.itinerary_day_cities (
        day_id uuid NOT NULL REFERENCES itinerary.itinerary_days(id) ON DELETE CASCADE,
        trip_destination_id uuid NOT NULL REFERENCES travel.trip_destinations(id) ON DELETE CASCADE,
        "position" smallint NOT NULL,
        created_at timestamptz NOT NULL DEFAULT now(),
        PRIMARY KEY (day_id, trip_destination_id)
      )
    `);
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS itinerary_day_cities_day_position_idx
        ON itinerary.itinerary_day_cities (day_id, "position")
    `);
    await queryRunner.query(`
      COMMENT ON COLUMN itinerary.itinerary_days.trip_destination_id IS
        'DEPRECATED (KAN-243): primeira cidade de itinerary.itinerary_day_cities. Mantido para o app antigo.'
    `);
    await queryRunner.query(`
      INSERT INTO itinerary.itinerary_day_cities (day_id, trip_destination_id, "position")
      SELECT d.id, d.trip_destination_id, 0
      FROM itinerary.itinerary_days d
      WHERE d.trip_destination_id IS NOT NULL
      ON CONFLICT (day_id, trip_destination_id) DO NOTHING
    `);
    await queryRunner.query(`
      CREATE OR REPLACE FUNCTION itinerary.antes_de_apagar_destino()
      RETURNS trigger
      LANGUAGE plpgsql
      AS $$
      DECLARE
        dias uuid[];
      BEGIN
        SELECT array_agg(DISTINCT day_id) INTO dias
        FROM itinerary.itinerary_day_cities
        WHERE trip_destination_id = OLD.id;

        DELETE FROM itinerary.itinerary_day_cities WHERE trip_destination_id = OLD.id;

        IF dias IS NOT NULL THEN
          WITH ranked AS (
            SELECT day_id, trip_destination_id,
                   (row_number() OVER (PARTITION BY day_id ORDER BY "position", created_at) - 1)::smallint AS nova
            FROM itinerary.itinerary_day_cities
            WHERE day_id = ANY(dias)
          )
          UPDATE itinerary.itinerary_day_cities c
          SET "position" = ranked.nova
          FROM ranked
          WHERE c.day_id = ranked.day_id
            AND c.trip_destination_id = ranked.trip_destination_id
            AND c."position" IS DISTINCT FROM ranked.nova;
        END IF;

        UPDATE itinerary.itinerary_days d
        SET trip_destination_id = (
          SELECT c.trip_destination_id
          FROM itinerary.itinerary_day_cities c
          WHERE c.day_id = d.id
          ORDER BY c."position", c.created_at
          LIMIT 1
        )
        WHERE d.trip_destination_id = OLD.id;

        RETURN OLD;
      END;
      $$
    `);
    await queryRunner.query(`
      DROP TRIGGER IF EXISTS trip_destinations_limpar_cidades_do_dia ON travel.trip_destinations
    `);
    await queryRunner.query(`
      CREATE TRIGGER trip_destinations_limpar_cidades_do_dia
      BEFORE DELETE ON travel.trip_destinations
      FOR EACH ROW
      EXECUTE FUNCTION itinerary.antes_de_apagar_destino()
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TRIGGER IF EXISTS trip_destinations_limpar_cidades_do_dia ON travel.trip_destinations`);
    await queryRunner.query(`DROP FUNCTION IF EXISTS itinerary.antes_de_apagar_destino()`);
    await queryRunner.query(`COMMENT ON COLUMN itinerary.itinerary_days.trip_destination_id IS NULL`);
    await queryRunner.query(`DROP TABLE IF EXISTS itinerary.itinerary_day_cities`);
  }
}
