import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * KAN-254: a hospedagem é uma estadia da viagem. Os momentos no dia
 * (check-in, pernoite, check-out e os manuais) apontam para ela.
 * Itens kind=lodging antigos ficam sem lodging_id e continuam válidos.
 */
export class HospedagemEstadiaKan2541794852431595 implements MigrationInterface {
  name = 'HospedagemEstadiaKan2541794852431595';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS itinerary.trip_lodgings (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        trip_id uuid NOT NULL REFERENCES travel.trips(id) ON DELETE CASCADE,
        name varchar(120) NOT NULL,
        address varchar(200),
        lodging_type varchar(20) NOT NULL,
        source varchar(20) NOT NULL,
        google_place_id varchar(255),
        lat double precision,
        lng double precision,
        photo_url text,
        check_in_at timestamptz NOT NULL,
        check_out_at timestamptz NOT NULL,
        notes text,
        created_by uuid REFERENCES identity.users(id),
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT trip_lodgings_tipo_check CHECK (lodging_type IN ('hotel', 'apartment', 'hostel', 'house', 'other')),
        CONSTRAINT trip_lodgings_origem_check CHECK (source IN ('google', 'manual')),
        CONSTRAINT trip_lodgings_datas_check CHECK (check_out_at > check_in_at)
      )
    `);
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS trip_lodgings_trip_idx ON itinerary.trip_lodgings (trip_id)
    `);
    await queryRunner.query(`
      ALTER TABLE itinerary.itinerary_stops
        ADD COLUMN IF NOT EXISTS lodging_id uuid,
        ADD COLUMN IF NOT EXISTS lodging_moment varchar(20),
        ADD COLUMN IF NOT EXISTS lodging_auto boolean NOT NULL DEFAULT false
    `);
    await queryRunner.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'itinerary_stops_lodging_fk') THEN
          ALTER TABLE itinerary.itinerary_stops
            ADD CONSTRAINT itinerary_stops_lodging_fk
            FOREIGN KEY (lodging_id) REFERENCES itinerary.trip_lodgings(id) ON DELETE CASCADE;
        END IF;
        IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'itinerary_stops_lodging_moment_check') THEN
          ALTER TABLE itinerary.itinerary_stops
            ADD CONSTRAINT itinerary_stops_lodging_moment_check
            CHECK (lodging_moment IS NULL OR lodging_moment IN ('breakfast', 'break', 'check_in', 'check_out', 'overnight', 'other'));
        END IF;
      END $$
    `);
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS itinerary_stops_lodging_idx ON itinerary.itinerary_stops (lodging_id)
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE itinerary.itinerary_stops DROP CONSTRAINT IF EXISTS itinerary_stops_lodging_moment_check`);
    await queryRunner.query(`ALTER TABLE itinerary.itinerary_stops DROP CONSTRAINT IF EXISTS itinerary_stops_lodging_fk`);
    await queryRunner.query(`DROP INDEX IF EXISTS itinerary.itinerary_stops_lodging_idx`);
    await queryRunner.query(`
      ALTER TABLE itinerary.itinerary_stops
        DROP COLUMN IF EXISTS lodging_auto,
        DROP COLUMN IF EXISTS lodging_moment,
        DROP COLUMN IF EXISTS lodging_id
    `);
    await queryRunner.query(`DROP TABLE IF EXISTS itinerary.trip_lodgings`);
  }
}
