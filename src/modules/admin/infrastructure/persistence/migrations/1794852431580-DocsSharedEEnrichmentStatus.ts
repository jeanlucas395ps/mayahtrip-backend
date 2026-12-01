import { MigrationInterface, QueryRunner } from 'typeorm';

/** Docs: is_shared + índice por uploader. Paradas: enrichment_status para SSE progressivo. */
export class DocsSharedEEnrichmentStatus1794852431580 implements MigrationInterface {
  name = 'DocsSharedEEnrichmentStatus1794852431580';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE organization.trip_documents
        ADD COLUMN IF NOT EXISTS is_shared boolean NOT NULL DEFAULT false
    `);
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS trip_documents_uploader_trip_idx
        ON organization.trip_documents (trip_id, uploaded_by_user_id)
        WHERE deleted_at IS NULL
    `);
    await queryRunner.query(`
      ALTER TABLE itinerary.itinerary_stops
        ADD COLUMN IF NOT EXISTS enrichment_status varchar(20) NOT NULL DEFAULT 'ready'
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

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE itinerary.itinerary_stops
        DROP CONSTRAINT IF EXISTS itinerary_stops_enrichment_status_check
    `);
    await queryRunner.query(`
      ALTER TABLE itinerary.itinerary_stops DROP COLUMN IF EXISTS enrichment_status
    `);
    await queryRunner.query(`DROP INDEX IF EXISTS organization.trip_documents_uploader_trip_idx`);
    await queryRunner.query(`
      ALTER TABLE organization.trip_documents DROP COLUMN IF EXISTS is_shared
    `);
  }
}
