import { describe, expect, it, vi } from 'vitest';
import { WebhookAsaasIdempotenteKan961794852431610 as Migracao } from '../migrations/1794852431610-WebhookAsaasIdempotenteKan96';

describe('KAN-96 migration do webhook Asaas', () => {
  it('up: coluna do pagamento, move ids legados e cria índice único parcial', async () => {
    const query = vi.fn().mockResolvedValue(undefined);
    await new Migracao().up({ query } as never);
    const sql = query.mock.calls.map((c) => String(c[0]));
    expect(sql[0]).toContain('ADD COLUMN IF NOT EXISTS provider_payment_id');
    expect(sql[1]).toContain('SET provider_payment_id = provider_event_id, provider_event_id = NULL');
    expect(sql[2]).toContain('CREATE UNIQUE INDEX IF NOT EXISTS ux_subscription_events_provider_event');
    expect(sql[2]).toContain('(provider, provider_event_id)');
    expect(sql[2]).toContain("event_type <> 'checkout.created'");
  });

  it('down: desfaz na ordem inversa', async () => {
    const query = vi.fn().mockResolvedValue(undefined);
    await new Migracao().down({ query } as never);
    const sql = query.mock.calls.map((c) => String(c[0]));
    expect(sql[0]).toContain('DROP INDEX IF EXISTS');
    expect(sql[2]).toContain('DROP COLUMN IF EXISTS provider_payment_id');
  });
});
