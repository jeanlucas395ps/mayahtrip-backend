import { timingSafeEqual } from 'node:crypto';
import { Controller, Headers, HttpCode, HttpException, HttpStatus, Inject, Post, Body, VERSION_NEUTRAL } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { DataSource } from 'typeorm';

/**
 * O contrato veio do projeto de referência da Asaas: o header
 * asaas-access-token precisa bater com ASAAS_WEBHOOK_TOKEN.
 * Sem o token configurado, a rota recusa. O corpo fica no histórico
 * de assinatura e não vai para o log.
 */
@ApiTags('asaas')
@Controller({ path: 'webhooks/asaas', version: VERSION_NEUTRAL })
export class AsaasWebhookController {
  constructor(@Inject(DataSource) private readonly dados: DataSource) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  async receber(
    @Headers('asaas-access-token') token: string | undefined,
    @Body() corpo: Record<string, unknown>,
  ): Promise<{ recebido: true }> {
    const esperado = process.env.ASAAS_WEBHOOK_TOKEN ?? '';
    if (!tokenConfere(esperado, token)) {
      throw new HttpException({ message: 'Não foi possível entrar.' }, HttpStatus.UNAUTHORIZED);
    }

    const evento = typeof corpo.event === 'string' ? corpo.event : 'unknown';
    const pagamento = corpo.payment;
    const pagamentoObjeto = pagamento && typeof pagamento === 'object' ? (pagamento as Record<string, unknown>) : null;
    const pagamentoId = pagamentoObjeto && 'id' in pagamentoObjeto ? String(pagamentoObjeto.id) : null;
    const assinaturaExterna = pagamentoObjeto && typeof pagamentoObjeto.subscription === 'string' ? pagamentoObjeto.subscription : null;
    const limpo = semSegredo(corpo);
    const efeito = classificarEvento(evento);
    const chave = chaveDoEvento(corpo, evento, pagamentoId);

    // KAN-96: tudo numa transação. Qualquer falha desfaz as escritas e
    // devolve 5xx para a Asaas reenviar; o reenvio de um evento já
    // processado (mesma chave) cai no ON CONFLICT e não tem efeito.
    try {
      await this.dados.transaction(async (tx) => {
        const gravado = await tx.query<{ id: string }[]>(
          `INSERT INTO subscription.subscription_events
             (subscription_id, provider, event_type, provider_event_id, provider_payment_id, payload, processed_at)
           VALUES (
             COALESCE(
               (SELECT subscription_id FROM subscription.subscription_payments WHERE provider_payment_id = $4 LIMIT 1),
               (SELECT id FROM subscription.user_subscriptions WHERE provider_subscription_id = $5 LIMIT 1)
             ),
             'asaas', $1, $2, $4, $3::jsonb, now()
           )
           ON CONFLICT (provider, provider_event_id)
             WHERE provider_event_id IS NOT NULL AND event_type <> 'checkout.created'
             DO NOTHING
           RETURNING id`,
          [evento, chave, JSON.stringify(limpo), pagamentoId, assinaturaExterna],
        );
        if (gravado.length === 0) return;
        await aplicarEfeito(tx, efeito, pagamentoId, assinaturaExterna);
      });
    } catch (erro) {
      if (erro instanceof HttpException) throw erro;
      throw new HttpException({ message: 'Não foi possível processar o evento agora.' }, HttpStatus.SERVICE_UNAVAILABLE);
    }

    return { recebido: true };
  }
}

function semSegredo(corpo: Record<string, unknown>): Record<string, unknown> {
  const copia: Record<string, unknown> = { ...corpo };
  delete copia.creditCard;
  delete copia.creditCardToken;
  delete copia.token;
  if (copia.payment && typeof copia.payment === 'object') {
    const pagamento = { ...(copia.payment as Record<string, unknown>) };
    delete pagamento.creditCard;
    delete pagamento.creditCardToken;
    copia.payment = pagamento;
  }
  return copia;
}

export function tokenConfere(esperado: string, recebido: string | undefined): boolean {
  if (!esperado || !recebido) return false;
  const a = Buffer.from(esperado);
  const b = Buffer.from(recebido);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

type Efeito = 'pago' | 'estornado' | 'estornoParcial' | 'vencido' | 'ignorar';

export function classificarEvento(evento: string): Efeito {
  if (evento === 'PAYMENT_CONFIRMED' || evento === 'PAYMENT_RECEIVED' || evento === 'PAYMENT_RECEIVED_IN_CASH') return 'pago';
  if (evento === 'PAYMENT_REFUNDED') return 'estornado';
  // KAN-96: estorno parcial não é total — só fica registrado no histórico.
  if (evento === 'PAYMENT_PARTIALLY_REFUNDED') return 'estornoParcial';
  if (evento === 'PAYMENT_OVERDUE') return 'vencido';
  return 'ignorar';
}

/**
 * KAN-96: chave de idempotência. A Asaas manda o id do evento no topo do
 * corpo (`id`, ex.: «evt_…»). Sem ele, cai em «evento:pagamento».
 */
export function chaveDoEvento(corpo: Record<string, unknown>, evento: string, pagamentoId: string | null): string | null {
  if (typeof corpo.id === 'string' && corpo.id.trim()) return corpo.id.trim();
  if (pagamentoId) return `${evento}:${pagamentoId}`;
  return null;
}

type Executor = { query: <T = unknown>(sql: string, params?: unknown[]) => Promise<T> };

async function aplicarEfeito(tx: Executor, efeito: Efeito, pagamentoId: string | null, assinaturaExterna: string | null): Promise<void> {
  if (pagamentoId && efeito === 'pago') {
    // KAN-96 AC-O3: só o pagamento com o id exato do evento. Fallback apenas
    // para um único pending da assinatura ainda sem id de provedor.
    await tx.query(
      `UPDATE subscription.subscription_payments
       SET status = 'paid',
           provider_payment_id = COALESCE(provider_payment_id, $1),
           paid_at = COALESCE(paid_at, clock_timestamp())
       WHERE status = 'pending'
         AND (
           provider_payment_id = $1
           OR (
             NOT EXISTS (SELECT 1 FROM subscription.subscription_payments WHERE provider_payment_id = $1)
             AND $2::text IS NOT NULL
             AND provider_payment_id IS NULL
             AND subscription_id IN (SELECT id FROM subscription.user_subscriptions WHERE provider_subscription_id = $2)
             AND (
               SELECT count(*) = 1 FROM subscription.subscription_payments sp
               WHERE sp.status = 'pending' AND sp.provider_payment_id IS NULL
                 AND sp.subscription_id IN (SELECT id FROM subscription.user_subscriptions WHERE provider_subscription_id = $2)
             )
           )
         )`,
      [pagamentoId, assinaturaExterna],
    );
    await tx.query(
      `UPDATE subscription.user_subscriptions
       SET status = 'active', updated_at = clock_timestamp()
       WHERE id IN (SELECT subscription_id FROM subscription.subscription_payments WHERE provider_payment_id = $1)
         AND status = 'past_due'`,
      [pagamentoId],
    );
  }
  if (pagamentoId && efeito === 'estornado') {
    await tx.query(
      `UPDATE subscription.subscription_payments
       SET status = 'refunded', refunded_at = COALESCE(refunded_at, clock_timestamp())
       WHERE provider_payment_id = $1 AND status <> 'refunded'`,
      [pagamentoId],
    );
  }
  if (efeito === 'vencido') {
    await tx.query(
      `UPDATE subscription.user_subscriptions
       SET status = 'past_due', updated_at = clock_timestamp()
       WHERE status = 'active'
         AND (
           ($1::text IS NOT NULL AND provider_subscription_id = $1)
           OR id IN (SELECT subscription_id FROM subscription.subscription_payments WHERE provider_payment_id = $2)
         )`,
      [assinaturaExterna, pagamentoId],
    );
  }
}
