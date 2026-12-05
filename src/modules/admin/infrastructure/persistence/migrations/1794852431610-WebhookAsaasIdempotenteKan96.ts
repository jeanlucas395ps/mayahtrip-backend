import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * KAN-96: idempotência do webhook da Asaas por id do EVENTO.
 * - Nova coluna provider_payment_id (o id do pagamento sai de provider_event_id).
 * - Linhas antigas de webhook guardavam o id do pagamento em provider_event_id:
 *   o valor vai para provider_payment_id e provider_event_id fica NULL, para
 *   os reenvios antigos não quebrarem o índice único.
 * - Índice único parcial (provider, provider_event_id), fora checkout.created
 *   (que continua guardando o id do pagamento, lido no histórico).
 */
export class WebhookAsaasIdempotenteKan961794852431610 implements MigrationInterface {
  name = 'WebhookAsaasIdempotenteKan961794852431610';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE subscription.subscription_events ADD COLUMN IF NOT EXISTS provider_payment_id varchar(255)`,
    );
    await queryRunner.query(
      `UPDATE subscription.subscription_events
          SET provider_payment_id = provider_event_id, provider_event_id = NULL
        WHERE provider = 'asaas' AND event_type <> 'checkout.created' AND provider_event_id IS NOT NULL`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX IF NOT EXISTS ux_subscription_events_provider_event
         ON subscription.subscription_events (provider, provider_event_id)
         WHERE provider_event_id IS NOT NULL AND event_type <> 'checkout.created'`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX IF EXISTS subscription.ux_subscription_events_provider_event`);
    await queryRunner.query(
      `UPDATE subscription.subscription_events
          SET provider_event_id = provider_payment_id
        WHERE provider = 'asaas' AND event_type <> 'checkout.created' AND provider_payment_id IS NOT NULL`,
    );
    await queryRunner.query(`ALTER TABLE subscription.subscription_events DROP COLUMN IF EXISTS provider_payment_id`);
  }
}
