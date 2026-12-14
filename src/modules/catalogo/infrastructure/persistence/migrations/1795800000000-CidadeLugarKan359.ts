import { MigrationInterface, QueryRunner } from 'typeorm';
import { NOMES_CIDADE, PESO_CIDADE_RELEVANTE } from '../../../domain/cidade-do-lugar';

/**
 * KAN-359 (QA 11058) — com backup, nada é apagado:
 * 1) Recalcula o city_id dos lugares com a regra nova (centro mais próximo com
 *    peso para cidades relevantes). Só troca quando a nova cidade é relevante e a
 *    antiga não é (ex.: Torre de Belém: Amadora → Lisboa). Backup em
 *    catalog.places_city_backup_kan359; o down devolve o city_id antigo.
 * 2) Preenche geographic_translations pt-BR/es em falta (Lisboa, Roma…), sem
 *    sobrescrever as existentes. As linhas inseridas ficam registadas em
 *    catalog.city_translations_kan359 e o down apaga só essas.
 */
export class CidadeLugarKan3591795800000000 implements MigrationInterface {
  name = 'CidadeLugarKan3591795800000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS catalog.places_city_backup_kan359 (
        place_id uuid PRIMARY KEY,
        old_city_id uuid,
        new_city_id uuid NOT NULL,
        backed_up_at timestamptz NOT NULL DEFAULT now()
      )
    `);
    await queryRunner.query(
      `
      WITH escolha AS (
        SELECT p.id AS place_id, p.city_id AS old_city_id,
               (SELECT c.id
                  FROM geography.cities c
                 WHERE c.latitude BETWEEN p.latitude::float8 - 0.5 AND p.latitude::float8 + 0.5
                   AND c.longitude BETWEEN p.longitude::float8 - 0.5 AND p.longitude::float8 + 0.5
                 ORDER BY (power(c.latitude - p.latitude::float8, 2)
                           + power((c.longitude - p.longitude::float8) * cos(radians(p.latitude::float8)), 2))
                          * CASE WHEN c.is_relevant THEN $1::float8 ELSE 1 END
                 LIMIT 1) AS new_city_id
          FROM catalog.places p
         WHERE p.latitude IS NOT NULL AND p.longitude IS NOT NULL AND p.city_id IS NOT NULL
      )
      INSERT INTO catalog.places_city_backup_kan359 (place_id, old_city_id, new_city_id)
      SELECT e.place_id, e.old_city_id, e.new_city_id
        FROM escolha e
        JOIN geography.cities nova ON nova.id = e.new_city_id AND nova.is_relevant
        JOIN geography.cities antiga ON antiga.id = e.old_city_id AND NOT COALESCE(antiga.is_relevant, false)
       WHERE e.new_city_id <> e.old_city_id
      ON CONFLICT (place_id) DO NOTHING
      `,
      [PESO_CIDADE_RELEVANTE],
    );
    await queryRunner.query(`
      UPDATE catalog.places p
         SET city_id = b.new_city_id
        FROM catalog.places_city_backup_kan359 b
       WHERE b.place_id = p.id AND p.city_id IS NOT DISTINCT FROM b.old_city_id
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS catalog.city_translations_kan359 (
        city_id uuid NOT NULL,
        locale varchar(10) NOT NULL,
        PRIMARY KEY (city_id, locale)
      )
    `);
    for (const [nome, t] of Object.entries(NOMES_CIDADE)) {
      for (const locale of ['pt-BR', 'es'] as const) {
        await queryRunner.query(
          `
          WITH novas AS (
            INSERT INTO geography.geographic_translations (entity_type, entity_id, locale, translated_name)
            SELECT 'city', c.id, $1, $2
              FROM geography.cities c
              JOIN geography.countries pais ON pais.id = c.country_id
             WHERE lower(c.name) = $3 AND UPPER(pais.iso2) = $4
            ON CONFLICT (entity_type, entity_id, locale) DO NOTHING
            RETURNING entity_id
          )
          INSERT INTO catalog.city_translations_kan359 (city_id, locale)
          SELECT entity_id, $1 FROM novas
          ON CONFLICT DO NOTHING
          `,
          [locale, t[locale], nome, t.iso2],
        );
      }
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DELETE FROM geography.geographic_translations g
       USING catalog.city_translations_kan359 k
       WHERE g.entity_type = 'city' AND g.entity_id = k.city_id AND g.locale = k.locale
    `);
    await queryRunner.query(`DROP TABLE IF EXISTS catalog.city_translations_kan359`);
    await queryRunner.query(`
      UPDATE catalog.places p
         SET city_id = b.old_city_id
        FROM catalog.places_city_backup_kan359 b
       WHERE b.place_id = p.id AND p.city_id = b.new_city_id
    `);
    await queryRunner.query(`DROP TABLE IF EXISTS catalog.places_city_backup_kan359`);
  }
}
