import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Garante tetos de viagem e moedas ativas.
 * Em alguns ambientes o seed do ModeloProduto não materializou essas linhas,
 * e POST /v1/trips falhava com "configuração não disponível" / moeda inválida.
 */
export class SeedViagemConfigMoedas1794852431574 implements MigrationInterface {
  name = 'SeedViagemConfigMoedas1794852431574';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
INSERT INTO platform.system_settings (setting_key, setting_value, description) VALUES
  ('trip_calendar_max_days', '92', 'Teto do calendário, cerca de 3 meses. O admin ajusta.'),
  ('trip_flexible_max_days', '30', 'Teto dos dias flexíveis. O admin ajusta. O valor de partida continua 30.'),
  ('refund_window_days', '60', 'Janela do painel para estornar cobrança duplicada. O admin pode mudar, de 1 a 365.'),
  ('trial_refund_days', '7', 'Estorno comum só até 7 dias depois do teste gratuito.'),
  ('handoff_ttl_seconds', '60', 'Código que abre o site a partir do app. Uso único.'),
  ('refresh_keep_signed_in_days', '30', 'Sessão com manter conectado.'),
  ('refresh_session_days', '1', 'Sessão sem manter conectado.')
ON CONFLICT (setting_key) DO NOTHING
`);

    await queryRunner.query(`
INSERT INTO finance.currency_definitions (code, name, symbol, decimal_places, is_display) VALUES
  ('BRL', 'Real brasileiro', 'R$', 2, true),
  ('USD', 'Dólar americano', 'US$', 2, true),
  ('GBP', 'Libra esterlina', '£', 2, true),
  ('CAD', 'Dólar canadense', 'C$', 2, true),
  ('AUD', 'Dólar australiano', 'A$', 2, true),
  ('EUR', 'Euro', '€', 2, true),
  ('MXN', 'Peso mexicano', 'MX$', 2, true),
  ('CHF', 'Franco suíço', 'CHF', 2, true),
  ('CNY', 'Yuan chinês', 'CN¥', 2, true),
  ('JPY', 'Iene japonês', '¥', 0, true),
  ('BGN', 'Lev búlgaro', 'BGN', 2, false),
  ('CZK', 'Coroa checa', 'Kč', 2, false),
  ('DKK', 'Coroa dinamarquesa', 'kr', 2, false),
  ('HKD', 'Dólar de Hong Kong', 'HK$', 2, false),
  ('HUF', 'Florim húngaro', 'Ft', 0, false),
  ('IDR', 'Rupia indonésia', 'Rp', 0, false),
  ('ILS', 'Novo shekel', '₪', 2, false),
  ('INR', 'Rupia indiana', '₹', 2, false),
  ('ISK', 'Coroa islandesa', 'kr', 0, false),
  ('KRW', 'Won sul-coreano', '₩', 0, false),
  ('MYR', 'Ringgit', 'RM', 2, false),
  ('NOK', 'Coroa norueguesa', 'kr', 2, false),
  ('NZD', 'Dólar neozelandês', 'NZ$', 2, false),
  ('PHP', 'Peso filipino', '₱', 2, false),
  ('PLN', 'Zloty', 'zł', 2, false),
  ('RON', 'Leu romeno', 'lei', 2, false),
  ('SEK', 'Coroa sueca', 'kr', 2, false),
  ('SGD', 'Dólar de Singapura', 'S$', 2, false),
  ('THB', 'Baht', '฿', 2, false),
  ('TRY', 'Lira turca', '₺', 2, false),
  ('ZAR', 'Rand', 'R', 2, false)
ON CONFLICT (code) DO UPDATE SET
  is_active = true,
  name = EXCLUDED.name,
  symbol = EXCLUDED.symbol,
  decimal_places = EXCLUDED.decimal_places,
  is_display = EXCLUDED.is_display
`);
  }

  public async down(): Promise<void> {
    // Seeds idempotentes — não remove moedas/config em uso.
  }
}
