import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * KAN-251: ônibus, carro e barco usam as mesmas colunas de voo e trem,
 * com partida e chegada próprias. Itens antigos ganham os instantes a partir
 * da data do dia e de start_time/end_time. O fuso da cidade entra na conta
 * quando a cidade já está no dia; sem ela, UTC.
 */
export class TransporteDatasKan2511794852431594 implements MigrationInterface {
  name = 'TransporteDatasKan2511794852431594';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE itinerary.itinerary_stops
        ADD COLUMN IF NOT EXISTS departure_at timestamptz,
        ADD COLUMN IF NOT EXISTS arrival_at timestamptz,
        ADD COLUMN IF NOT EXISTS seat varchar(40),
        ADD COLUMN IF NOT EXISTS attachment_doc_id uuid
    `);
    await queryRunner.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_constraint WHERE conname = 'itinerary_stops_attachment_doc_fk'
        ) THEN
          ALTER TABLE itinerary.itinerary_stops
            ADD CONSTRAINT itinerary_stops_attachment_doc_fk
            FOREIGN KEY (attachment_doc_id) REFERENCES organization.trip_documents(id) ON DELETE SET NULL;
        END IF;
      END $$
    `);
    await queryRunner.query(`
      COMMENT ON COLUMN itinerary.itinerary_stops.departure_at IS
        'KAN-251: partida em UTC. A API devolve no fuso da cidade do dia.'
    `);
    await queryRunner.query(`
      UPDATE itinerary.itinerary_stops s
      SET departure_at = ((d.date + s.start_time::time) AT TIME ZONE COALESCE(fuso.timezone, 'UTC')),
          arrival_at = (
            (d.date + s.end_time::time
              + CASE WHEN s.end_time::time <= s.start_time::time THEN INTERVAL '1 day' ELSE INTERVAL '0' END)
            AT TIME ZONE COALESCE(fuso.timezone, 'UTC')
          )
      FROM itinerary.itinerary_days d
      LEFT JOIN LATERAL (
        SELECT c.timezone
        FROM itinerary.itinerary_day_cities dc
        JOIN travel.trip_destinations td ON td.id = dc.trip_destination_id
        JOIN geography.cities c ON c.id = td.city_id
        WHERE dc.day_id = d.id AND c.timezone IS NOT NULL
        ORDER BY dc."position"
        LIMIT 1
      ) fuso ON true
      WHERE s.itinerary_day_id = d.id
        AND s.kind IN ('flight', 'train')
        AND s.departure_at IS NULL
        AND d.date IS NOT NULL
        AND s.start_time IS NOT NULL
        AND s.end_time IS NOT NULL
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE itinerary.itinerary_stops DROP CONSTRAINT IF EXISTS itinerary_stops_attachment_doc_fk`);
    await queryRunner.query(`
      ALTER TABLE itinerary.itinerary_stops
        DROP COLUMN IF EXISTS attachment_doc_id,
        DROP COLUMN IF EXISTS seat,
        DROP COLUMN IF EXISTS arrival_at,
        DROP COLUMN IF EXISTS departure_at
    `);
  }
}
