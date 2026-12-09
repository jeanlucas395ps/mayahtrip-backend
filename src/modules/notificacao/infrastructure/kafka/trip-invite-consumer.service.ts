import { Inject, Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigType } from '@nestjs/config';
import { Consumer, Kafka, EachMessagePayload, logLevel } from 'kafkajs';
import { DataSource } from 'typeorm';
import { kafkaConfig } from '../../../../config/kafka.config';
import { NotificacaoUseCase } from '../../application/notificacao.use-case';

const CONSUMER = 'notification.trip_invite';

type PayloadConvite = {
  inviteId?: string;
  tripId?: string;
  inviteeUserId?: string;
  inviterName?: string;
  inviterUsername?: string;
  tripTitle?: string;
};

/** Consome `notification.trip_invite` e cria in-app + push. */
@Injectable()
export class TripInviteConsumerService implements OnModuleInit, OnModuleDestroy {
  private readonly log = new Logger(TripInviteConsumerService.name);
  private consumer: Consumer | null = null;
  private parado = false;
  private retryTimer: NodeJS.Timeout | null = null;

  constructor(
    @Inject(DataSource) private readonly dados: DataSource,
    @Inject(kafkaConfig.KEY) private readonly kafka: ConfigType<typeof kafkaConfig>,
    @Inject(NotificacaoUseCase) private readonly notificacoes: NotificacaoUseCase,
  ) {}

  async onModuleInit(): Promise<void> {
    if (this.kafka.brokers.length === 0) return;
    // Tópico nasce no primeiro produce; tenta de novo até existir.
    void this.ligarComRetry();
  }

  async onModuleDestroy(): Promise<void> {
    this.parado = true;
    if (this.retryTimer) clearTimeout(this.retryTimer);
    if (this.consumer) await this.consumer.disconnect().catch(() => undefined);
  }

  private async ligarComRetry(): Promise<void> {
    while (!this.parado) {
      try {
        await this.ligar();
        return;
      } catch (erro) {
        this.log.warn(
          `Consumer aguardando tópico (producer cria): ${erro instanceof Error ? erro.message : String(erro)}`,
        );
        if (this.consumer) {
          await this.consumer.disconnect().catch(() => undefined);
          this.consumer = null;
        }
        await new Promise<void>((resolve) => {
          this.retryTimer = setTimeout(resolve, 5000);
        });
      }
    }
  }

  private async ligar(): Promise<void> {
    const client = new Kafka({
      clientId: `${this.kafka.clientId}-consumer`,
      brokers: this.kafka.brokers,
      logLevel: logLevel.ERROR,
      retry: { retries: 3 },
    });
    this.consumer = client.consumer({ groupId: this.kafka.groupId });
    await this.consumer.connect();
    await this.consumer.subscribe({ topic: this.kafka.topicTripInvite, fromBeginning: false });
    await this.consumer.run({
      eachMessage: (payload) => this.tratar(payload),
    });
    this.log.log(`Consumer ${CONSUMER} ligado`);
  }

  private async tratar({ message }: EachMessagePayload): Promise<void> {
    const outboxId = message.headers?.outboxId?.toString() ?? message.key?.toString();
    if (!outboxId || !message.value) return;

    const ja = await this.dados.query<{ id: string }[]>(
      `SELECT id FROM platform.processed_events WHERE consumer_name = $1 AND event_id = $2`,
      [CONSUMER, outboxId],
    );
    if (ja.length > 0) return;

    let body: PayloadConvite;
    try {
      body = JSON.parse(message.value.toString()) as PayloadConvite;
    } catch {
      this.log.warn(`Payload inválido outbox=${outboxId}`);
      return;
    }

    const userId = body.inviteeUserId;
    const inviteId = body.inviteId;
    if (!userId || !inviteId) {
      this.log.warn(`Payload incompleto outbox=${outboxId}`);
      return;
    }

    await this.notificacoes.publicarConviteViagem({
      userId,
      inviteId,
      tripId: body.tripId ?? '',
      nome: body.inviterName ?? 'Alguém',
      viagem: body.tripTitle ?? 'viagem',
      ...(body.inviterUsername ? { username: body.inviterUsername } : {}),
    });

    await this.dados.query(
      `INSERT INTO platform.processed_events (consumer_name, event_id)
       VALUES ($1, $2)
       ON CONFLICT (consumer_name, event_id) DO NOTHING`,
      [CONSUMER, outboxId],
    );
  }
}
