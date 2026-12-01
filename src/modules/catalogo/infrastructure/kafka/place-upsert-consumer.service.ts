import { Inject, Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigType } from '@nestjs/config';
import { Consumer, EachMessagePayload, Kafka, logLevel } from 'kafkajs';
import { DataSource } from 'typeorm';
import { kafkaConfig } from '../../../../config/kafka.config';
import { enriquecerUpsertGoogle } from '../../application/enriquecer-upsert-google';
import { CACHE_BUSCA_CATALOGO, CacheBuscaCatalogo } from '../../domain/ports/cache-busca.port';
import { CATALOGO, CatalogoRepositorio, PayloadUpsertOsm } from '../../domain/ports/catalogo.port';
import { GOOGLE_PLACES, GooglePlacesCliente } from '../../domain/ports/google-places.port';

const CONSUMER = 'catalog.place_upsert';

@Injectable()
export class PlaceUpsertConsumerService implements OnModuleInit, OnModuleDestroy {
  private readonly log = new Logger(PlaceUpsertConsumerService.name);
  private consumer: Consumer | null = null;
  private parado = false;
  private retryTimer: NodeJS.Timeout | null = null;

  constructor(
    @Inject(DataSource) private readonly dados: DataSource,
    @Inject(kafkaConfig.KEY) private readonly kafka: ConfigType<typeof kafkaConfig>,
    @Inject(CATALOGO) private readonly catalogo: CatalogoRepositorio,
    @Inject(CACHE_BUSCA_CATALOGO) private readonly cache: CacheBuscaCatalogo,
    @Inject(GOOGLE_PLACES) private readonly google: GooglePlacesCliente,
  ) {}

  async onModuleInit(): Promise<void> {
    if (this.kafka.brokers.length === 0) return;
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
          `Consumer OSM aguardando tópico: ${erro instanceof Error ? erro.message : String(erro)}`,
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
      clientId: `${this.kafka.clientId}-catalog-consumer`,
      brokers: this.kafka.brokers,
      logLevel: logLevel.ERROR,
      retry: { retries: 3 },
    });
    this.consumer = client.consumer({ groupId: this.kafka.groupIdCatalog });
    await this.consumer.connect();
    await this.consumer.subscribe({ topic: this.kafka.topicPlaceUpsert, fromBeginning: false });
    await this.consumer.run({ eachMessage: (payload) => this.tratar(payload) });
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

    let body: PayloadUpsertOsm;
    try {
      body = JSON.parse(message.value.toString()) as PayloadUpsertOsm;
    } catch {
      this.log.warn(`Payload OSM inválido outbox=${outboxId}`);
      return;
    }

    if (!body.placeId || !body.externalId || !body.name) {
      this.log.warn(`Payload OSM incompleto outbox=${outboxId}`);
      return;
    }

    try {
      const enriquecido =
        body.provider === 'google_places' ? await enriquecerUpsertGoogle(this.google, body) : body;
      await this.catalogo.upsertDeOsm(enriquecido);
      await this.cache.apagarPendente(body.placeId);
      await this.dados.query(
        `INSERT INTO platform.processed_events (consumer_name, event_id) VALUES ($1, $2::uuid)
         ON CONFLICT (consumer_name, event_id) DO NOTHING`,
        [CONSUMER, outboxId],
      );
    } catch (erro) {
      this.log.warn(`Upsert OSM falhou: ${erro instanceof Error ? erro.message : String(erro)}`);
      throw erro;
    }
  }
}
