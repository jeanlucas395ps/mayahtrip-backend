import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Free + PRO only (legado PlansSeeder): preços R$ 27,90 mensal / R$ 247,90 anual
 * e matriz de features. Remove códigos extras se existirem.
 */
export class SeedPlanosFreePro1794852431582 implements MigrationInterface {
  name = 'SeedPlanosFreePro1794852431582';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DELETE FROM subscription.plan_features
      WHERE plan_id IN (SELECT id FROM subscription.plans WHERE code NOT IN ('free', 'pro'))
    `);
    await queryRunner.query(`
      DELETE FROM subscription.plan_prices
      WHERE plan_id IN (SELECT id FROM subscription.plans WHERE code NOT IN ('free', 'pro'))
    `);
    await queryRunner.query(`
      DELETE FROM subscription.plan_translations
      WHERE plan_id IN (SELECT id FROM subscription.plans WHERE code NOT IN ('free', 'pro'))
    `);
    await queryRunner.query(`
      DELETE FROM subscription.plans WHERE code NOT IN ('free', 'pro')
    `);

    await queryRunner.query(`
      INSERT INTO subscription.plans (code, name, description, is_free, is_active)
      VALUES
        ('free', 'Free', 'Plano inicial. Não se desativa e não se exclui.', true, true),
        ('pro', 'PRO', 'Plano pago com limites ampliados (mensal ou anual).', false, true)
      ON CONFLICT (code) DO UPDATE SET
        name = EXCLUDED.name,
        description = EXCLUDED.description,
        is_free = EXCLUDED.is_free,
        is_active = EXCLUDED.is_active,
        updated_at = now()
    `);

    // Features Free (legado FREE)
    await queryRunner.query(`
      INSERT INTO subscription.plan_features (plan_id, feature_key, feature_value)
      SELECT p.id, f.key, f.val::jsonb
      FROM subscription.plans p
      CROSS JOIN (VALUES
        ('trips_ai_created', '"1"'),
        ('active_trips', '"1"'),
        ('travel_history_full', 'false'),
        ('expenses_created', '"3"'),
        ('expense_export', 'false'),
        ('roteiro_manual', 'true'),
        ('roteiro_ai', 'false'),
        ('roteiro_maps', 'false'),
        ('roteiro_location_details', 'false'),
        ('links_enabled', 'false'),
        ('documents_enabled', 'false'),
        ('mala_enabled', 'false'),
        ('compras_enabled', 'false'),
        ('trip_duplicate', 'false'),
        ('trip_multi_destino', 'false'),
        ('refazer_roteiro', 'false'),
        ('support_email', 'true')
      ) AS f(key, val)
      WHERE p.code = 'free'
      ON CONFLICT (plan_id, feature_key) DO UPDATE SET feature_value = EXCLUDED.feature_value
    `);

    // Features PRO (legado PRO_MONTHLY / PRO_ANUAL)
    await queryRunner.query(`
      INSERT INTO subscription.plan_features (plan_id, feature_key, feature_value)
      SELECT p.id, f.key, f.val::jsonb
      FROM subscription.plans p
      CROSS JOIN (VALUES
        ('trips_ai_created', '"unlimited"'),
        ('active_trips', '"unlimited"'),
        ('travel_history_full', 'true'),
        ('expenses_created', '"unlimited"'),
        ('expense_export', 'true'),
        ('roteiro_manual', 'true'),
        ('roteiro_ai', 'true'),
        ('roteiro_maps', 'true'),
        ('roteiro_location_details', 'true'),
        ('links_enabled', 'true'),
        ('documents_enabled', 'true'),
        ('mala_enabled', 'true'),
        ('compras_enabled', 'true'),
        ('trip_duplicate', 'true'),
        ('trip_multi_destino', 'true'),
        ('refazer_roteiro', 'true'),
        ('support_email', 'true')
      ) AS f(key, val)
      WHERE p.code = 'pro'
      ON CONFLICT (plan_id, feature_key) DO UPDATE SET feature_value = EXCLUDED.feature_value
    `);

    // Preços PRO: mensal 27,90 / anual 247,90 (legado)
    await queryRunner.query(`
      DELETE FROM subscription.plan_prices
      WHERE plan_id = (SELECT id FROM subscription.plans WHERE code = 'pro')
    `);
    await queryRunner.query(`
      INSERT INTO subscription.plan_prices
        (plan_id, currency, billing_period, duration_days, amount, provider_price_id, is_active)
      SELECT p.id, 'BRL', 'monthly'::subscription.billing_period, 30, 27.90, NULL, true
      FROM subscription.plans p WHERE p.code = 'pro'
    `);
    await queryRunner.query(`
      INSERT INTO subscription.plan_prices
        (plan_id, currency, billing_period, duration_days, amount, provider_price_id, is_active)
      SELECT p.id, 'BRL', 'yearly'::subscription.billing_period, 365, 247.90, NULL, true
      FROM subscription.plans p WHERE p.code = 'pro'
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DELETE FROM subscription.plan_prices
      WHERE plan_id = (SELECT id FROM subscription.plans WHERE code = 'pro')
    `);
    await queryRunner.query(`
      DELETE FROM subscription.plan_features
      WHERE plan_id IN (SELECT id FROM subscription.plans WHERE code IN ('free', 'pro'))
    `);
    await queryRunner.query(`
      UPDATE subscription.plans
      SET is_active = false,
          description = 'Plano pago. Sem preço até o admin gravar. Limites da Maya ainda não têm número.',
          updated_at = now()
      WHERE code = 'pro'
    `);
  }
}
