import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * KAN-192: enrichment_status passa a admitir not_found (parada sem lugar,
 * com os dados da IA preservados). Retrocompatível: só alarga o CHECK.
 */
export class EnrichmentStatusNotFoundKan1921794852431591 implements MigrationInterface {
  name = 'EnrichmentStatusNotFoundKan1921794852431591';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE itinerary.itinerary_stops
        DROP CONSTRAINT IF EXISTS itinerary_stops_enrichment_status_check
    `);
    await queryRunner.query(`
      ALTER TABLE itinerary.itinerary_stops
        ADD CONSTRAINT itinerary_stops_enrichment_status_check
        CHECK (enrichment_status IN ('skeleton', 'ready', 'not_found'))
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      UPDATE itinerary.itinerary_stops
         SET enrichment_status = 'skeleton'
       WHERE enrichment_status = 'not_found'
    `);
    await queryRunner.query(`
      ALTER TABLE itinerary.itinerary_stops
        DROP CONSTRAINT IF EXISTS itinerary_stops_enrichment_status_check
    `);
    await queryRunner.query(`
      ALTER TABLE itinerary.itinerary_stops
        ADD CONSTRAINT itinerary_stops_enrichment_status_check
        CHECK (enrichment_status IN ('skeleton', 'ready'))
    `);
  }
}
