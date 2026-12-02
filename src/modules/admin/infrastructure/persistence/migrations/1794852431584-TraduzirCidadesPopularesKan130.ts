import { MigrationInterface, QueryRunner } from 'typeorm';
import { TRADUCOES_CIDADES_POPULARES } from '../../../../geografia/application/traducoes-cidades-populares';

/**
 * KAN-130: preenche geographic_translations das cidades is_popular
 * (Nova York / Nueva York / New York + auditoria pt-BR/es).
 * Idempotente: INSERT … ON CONFLICT DO UPDATE; não apaga linhas.
 */
export class TraduzirCidadesPopularesKan1301794852431584 implements MigrationInterface {
  name = 'TraduzirCidadesPopularesKan1301794852431584';

  public async up(queryRunner: QueryRunner): Promise<void> {
    for (const t of TRADUCOES_CIDADES_POPULARES) {
      for (const locale of ['pt-BR', 'en', 'es'] as const) {
        await queryRunner.query(
          `
          INSERT INTO geography.geographic_translations (entity_type, entity_id, locale, translated_name)
          SELECT 'city', c.id, $1, $2
          FROM geography.cities c
          JOIN geography.countries p ON p.id = c.country_id
          WHERE UPPER(p.iso2) = $3
            AND lower(c.name) = $4
          ON CONFLICT (entity_type, entity_id, locale)
          DO UPDATE SET translated_name = EXCLUDED.translated_name
          `,
          [locale, t[locale], t.iso2.toUpperCase(), t.nome],
        );
      }
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Não remove traduções: outras fontes (import GeoNames) podem partilhar as mesmas linhas.
    void queryRunner;
  }
}
