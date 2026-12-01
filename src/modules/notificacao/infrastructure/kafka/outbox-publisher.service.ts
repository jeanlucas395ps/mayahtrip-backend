import { Inject, Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigType } from '@nestjs/config';
import { Kafka, Producer, logLevel } from 'kafkajs';
import { DataSource } from 'typeorm';
import { kafkaConfig } from '../../../../config/kafka.config';

type OutboxRow = {
  id: string;
  event_type: string;
  payload: Record<string, unknown> | string;
};

/** Publica `platform.outbox_events` pendentes no Kafka (poll curto). */
@Injectable()
export class OutboxPublisherService implements OnModuleInit, OnModuleDestroy {
  private readonly log = new Logger(OutboxPublisherService.name);
  private producer: Producer | null = null;
  private timer: NodeJS.Timeout | null = null;
  private rodando = false;

  constructor(
    @Inject(DataSource) private readonly dados: DataSource,
    @Inject(kafkaConfig.KEY) private readonly kafka: ConfigType<typeof kafkaConfig>,
  ) {}

  async onModuleInit(): Promise<void> {
    if (this.kafka.brokers.length === 0) {
      this.log.warn('KAFKA_BROKERS vazio — outbox de notificação não publica até configurar.');
      return;
    }
    try {
      const client = new Kafka({
        clientId: `${this.kafka.clientId}-outbox`,
        brokers: this.kafka.brokers,
        logLevel: logLevel.ERROR,
        retry: { retries: 3 },
      });
      this.producer = client.producer();
      await this.producer.connect();
      this.timer = setInterval(() => {
        void this.publicarPendentes();
      }, 2000);
      this.log.log(`Outbox publisher ligado (${this.kafka.brokers.join(',')})`);
    } catch (erro) {
      this.producer = null;
      this.log.warn(
        `Kafka indisponível no boot — outbox fica no Postgres: ${erro instanceof Error ? erro.message : String(erro)}`,
      );
    }
  }

  async onModuleDestroy(): Promise<void> {
    if (this.timer) clearInterval(this.timer);
    if (this.producer) await this.producer.disconnect().catch(() => undefined);
  }

  private async publicarPendentes(): Promise<void> {
    if (!this.producer || this.rodando) return;
    this.rodando = true;
    try {
      const topicos = [this.kafka.topicTripInvite, this.kafka.topicPlaceUpsert];
      const linhas = await this.dados.query<OutboxRow[]>(
        `SELECT id, event_type, payload
         FROM platform.outbox_events
         WHERE published_at IS NULL AND event_type = ANY($1::text[])
         ORDER BY created_at ASC
         LIMIT 50`,
        [topicos],
      );
      for (const linha of linhas) {
        const payload = typeof linha.payload === 'string' ? linha.payload : JSON.stringify(linha.payload);
        await this.producer.send({
          topic: linha.event_type,
          messages: [{ key: linha.id, value: payload, headers: { outboxId: linha.id } }],
        });
        await this.dados.query(`UPDATE platform.outbox_events SET published_at = clock_timestamp() WHERE id = $1`, [
          linha.id,
        ]);
      }
    } catch (erro) {
      this.log.warn(`Falha ao publicar outbox: ${erro instanceof Error ? erro.message : String(erro)}`);
    } finally {
      this.rodando = false;
    }
  }
}
