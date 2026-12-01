import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Remove pt-PT do produto: migra preferências/templates para pt-BR,
 * apaga traduções pt-PT e aperta os CHECKs para pt-BR | en | es.
 */
export class RemoverLocalePtPt1794852431577 implements MigrationInterface {
  name = 'RemoverLocalePtPt1794852431577';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      UPDATE identity.user_preferences
      SET locale = 'pt-BR'
      WHERE locale = 'pt-PT'
    `);

    await queryRunner.query(`
      DELETE FROM geography.geographic_translations WHERE locale = 'pt-PT'
    `);
    await queryRunner.query(`
      DELETE FROM geography.geographic_aliases WHERE locale = 'pt-PT'
    `);
    await queryRunner.query(`
      DELETE FROM catalog.place_category_translations WHERE locale = 'pt-PT'
    `);
    await queryRunner.query(`
      DELETE FROM catalog.place_translations WHERE locale = 'pt-PT'
    `);
    await queryRunner.query(`
      DELETE FROM notification.notification_templates WHERE locale = 'pt-PT'
    `);
    await queryRunner.query(`
      DELETE FROM subscription.plan_translations WHERE locale = 'pt-PT'
    `);

    const checks: { schema: string; table: string; name: string; expr: string }[] = [
      {
        schema: 'identity',
        table: 'user_preferences',
        name: 'user_preferences_locale_check',
        expr: `locale IN ('pt-BR', 'en', 'es')`,
      },
      {
        schema: 'geography',
        table: 'geographic_aliases',
        name: 'geographic_aliases_locale_check',
        expr: `locale IS NULL OR locale IN ('pt-BR', 'en', 'es')`,
      },
      {
        schema: 'geography',
        table: 'geographic_translations',
        name: 'geographic_translations_locale_check',
        expr: `locale IN ('pt-BR', 'en', 'es')`,
      },
      {
        schema: 'catalog',
        table: 'place_category_translations',
        name: 'place_category_translations_locale_check',
        expr: `locale IN ('pt-BR', 'en', 'es')`,
      },
      {
        schema: 'catalog',
        table: 'place_translations',
        name: 'place_translations_locale_check',
        expr: `locale IN ('pt-BR', 'en', 'es')`,
      },
      {
        schema: 'notification',
        table: 'notification_templates',
        name: 'notification_templates_locale_check',
        expr: `locale IN ('pt-BR', 'en', 'es')`,
      },
      {
        schema: 'subscription',
        table: 'plan_translations',
        name: 'plan_translations_locale_check',
        expr: `locale IN ('pt-BR', 'en', 'es')`,
      },
    ];

    for (const c of checks) {
      await queryRunner.query(`ALTER TABLE ${c.schema}.${c.table} DROP CONSTRAINT IF EXISTS ${c.name}`);
      await queryRunner.query(
        `ALTER TABLE ${c.schema}.${c.table} ADD CONSTRAINT ${c.name} CHECK (${c.expr})`,
      );
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const checks: { schema: string; table: string; name: string; expr: string }[] = [
      {
        schema: 'identity',
        table: 'user_preferences',
        name: 'user_preferences_locale_check',
        expr: `locale IN ('pt-BR', 'pt-PT', 'en', 'es')`,
      },
      {
        schema: 'geography',
        table: 'geographic_aliases',
        name: 'geographic_aliases_locale_check',
        expr: `locale IS NULL OR locale IN ('pt-BR', 'pt-PT', 'en', 'es')`,
      },
      {
        schema: 'geography',
        table: 'geographic_translations',
        name: 'geographic_translations_locale_check',
        expr: `locale IN ('pt-BR', 'pt-PT', 'en', 'es')`,
      },
      {
        schema: 'catalog',
        table: 'place_category_translations',
        name: 'place_category_translations_locale_check',
        expr: `locale IN ('pt-BR', 'pt-PT', 'en', 'es')`,
      },
      {
        schema: 'catalog',
        table: 'place_translations',
        name: 'place_translations_locale_check',
        expr: `locale IN ('pt-BR', 'pt-PT', 'en', 'es')`,
      },
      {
        schema: 'notification',
        table: 'notification_templates',
        name: 'notification_templates_locale_check',
        expr: `locale IN ('pt-BR', 'pt-PT', 'en', 'es')`,
      },
      {
        schema: 'subscription',
        table: 'plan_translations',
        name: 'plan_translations_locale_check',
        expr: `locale IN ('pt-BR', 'pt-PT', 'en', 'es')`,
      },
    ];

    for (const c of checks) {
      await queryRunner.query(`ALTER TABLE ${c.schema}.${c.table} DROP CONSTRAINT IF EXISTS ${c.name}`);
      await queryRunner.query(
        `ALTER TABLE ${c.schema}.${c.table} ADD CONSTRAINT ${c.name} CHECK (${c.expr})`,
      );
    }
  }
}
