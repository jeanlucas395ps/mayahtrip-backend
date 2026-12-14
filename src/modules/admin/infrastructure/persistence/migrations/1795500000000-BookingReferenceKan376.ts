import { MigrationInterface, QueryRunner } from 'typeorm';

export class BookingReferenceKan3761795500000000 implements MigrationInterface {
  name = 'BookingReferenceKan3761795500000000';
  transaction = false;

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE itinerary.itinerary_stops ADD COLUMN IF NOT EXISTS booking_reference VARCHAR(32) NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE itinerary.itinerary_stops DROP COLUMN IF EXISTS booking_reference`,
    );
  }
}
