import { MigrationInterface, QueryRunner } from 'typeorm';

/** KAN-357: flag is_listed para qualidade do catálogo + deduplicação de mídias. */
export class IsListedDedupeMedia1795200000000 implements MigrationInterface {
  name = 'IsListedDedupeMedia1795200000000';
  transaction = false;

  public async up(queryRunner: QueryRunner): Promise<void> {
    // 1. Flag de qualidade: places sem categoria e sem fotos ficam is_listed = false.
    await queryRunner.query(`
      ALTER TABLE catalog.places
        ADD COLUMN IF NOT EXISTS is_listed boolean NOT NULL DEFAULT true
    `);

    // 2. Referência da foto do Google em place_media para deduplicação.
    await queryRunner.query(`
      ALTER TABLE catalog.place_media
        ADD COLUMN IF NOT EXISTS google_photo_reference text
    `);

    // 3. Unique parcial: um lugar não pode ter duas mídias com a mesma referência Google.
    await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS uq_place_media_google_ref
        ON catalog.place_media (place_id, google_photo_reference)
        WHERE google_photo_reference IS NOT NULL
    `);

    // 4. Marcar como não listados os lugares que não têm fotos nem categoria atribuída.
    await queryRunner.query(`
      UPDATE catalog.places p
         SET is_listed = false
       WHERE NOT EXISTS (
           SELECT 1 FROM catalog.place_media m WHERE m.place_id = p.id
         )
         AND NOT EXISTS (
           SELECT 1 FROM catalog.place_category_relations r WHERE r.place_id = p.id
         )
    `);

    // 5. Remover fotos duplicadas (mesmo google_photo_reference), mantendo a de menor sort_order.
    await queryRunner.query(`
      DELETE FROM catalog.place_media
       WHERE id IN (
         SELECT id FROM (
           SELECT id,
                  ROW_NUMBER() OVER (
                    PARTITION BY place_id, google_photo_reference
                    ORDER BY sort_order ASC, id ASC
                  ) AS rn
             FROM catalog.place_media
            WHERE google_photo_reference IS NOT NULL
         ) ranked
          WHERE rn > 1
       )
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX IF EXISTS catalog.uq_place_media_google_ref`);
    await queryRunner.query(`ALTER TABLE catalog.place_media DROP COLUMN IF EXISTS google_photo_reference`);
    await queryRunner.query(`ALTER TABLE catalog.places DROP COLUMN IF EXISTS is_listed`);
  }
}
