import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const kafka = vi.hoisted(() => ({
  connect: vi.fn(),
  disconnect: vi.fn(),
  send: vi.fn(),
  producerCriado: 0,
}));

vi.mock('kafkajs', () => ({
  Kafka: class {
    producer() {
      kafka.producerCriado += 1;
      return { connect: kafka.connect, disconnect: kafka.disconnect, send: kafka.send };
    }
  },
  logLevel: { ERROR: 1 },
}));

import { OutboxPublisherService } from './outbox-publisher.service';

const cfg = (brokers: string[]) =>
  ({ brokers, clientId: 'api', topicTripInvite: 'notification.trip_invite', topicPlaceUpsert: 'catalog.place_upsert' }) as never;

describe('OutboxPublisherService', () => {
  const query = vi.fn();
  beforeEach(() => {
    vi.useFakeTimers();
    query.mockReset();
    kafka.connect.mockReset().mockResolvedValue(undefined);
    kafka.disconnect.mockReset().mockResolvedValue(undefined);
    kafka.send.mockReset().mockResolvedValue(undefined);
    kafka.producerCriado = 0;
  });
  afterEach(() => vi.useRealTimers());

  it('não liga sem brokers', async () => {
    const s = new OutboxPublisherService({ query } as never, cfg([]));
    await s.onModuleInit();
    expect(kafka.producerCriado).toBe(0);
    await s.onModuleDestroy();
  });

  it('publica os eventos pendentes e marca como publicados', async () => {
    query.mockResolvedValueOnce([
      { id: 'e1', event_type: 'notification.trip_invite', payload: { a: 1 } },
      { id: 'e2', event_type: 'catalog.place_upsert', payload: '{"b":2}' },
    ]);
    query.mockResolvedValue([]);
    const s = new OutboxPublisherService({ query } as never, cfg(['k:9092']));
    await s.onModuleInit();
    await vi.advanceTimersByTimeAsync(2100);
    expect(kafka.send).toHaveBeenCalledTimes(2);
    expect(kafka.send.mock.calls[0][0]).toMatchObject({ topic: 'notification.trip_invite', messages: [{ key: 'e1', value: '{"a":1}' }] });
    expect(kafka.send.mock.calls[1][0].messages[0].value).toBe('{"b":2}');
    expect(query.mock.calls.filter(([sql]) => String(sql).includes('published_at = clock_timestamp()'))).toHaveLength(2);
    await s.onModuleDestroy();
    expect(kafka.disconnect).toHaveBeenCalled();
  });

  it('registra falha de publicação e libera para a próxima rodada', async () => {
    query.mockRejectedValueOnce(new Error('db'));
    query.mockRejectedValueOnce('texto');
    query.mockResolvedValue([]);
    const s = new OutboxPublisherService({ query } as never, cfg(['k:9092']));
    await s.onModuleInit();
    await vi.advanceTimersByTimeAsync(2100);
    await vi.advanceTimersByTimeAsync(2100);
    await vi.advanceTimersByTimeAsync(2100);
    expect(query.mock.calls.length).toBeGreaterThanOrEqual(3);
    await s.onModuleDestroy();
  });

  it('segue sem producer quando o Kafka não conecta', async () => {
    kafka.connect.mockRejectedValueOnce(new Error('off'));
    const s = new OutboxPublisherService({ query } as never, cfg(['k:9092']));
    await s.onModuleInit();
    await vi.advanceTimersByTimeAsync(5000);
    expect(query).not.toHaveBeenCalled();
    kafka.connect.mockRejectedValueOnce('texto');
    await new OutboxPublisherService({ query } as never, cfg(['k:9092'])).onModuleInit();
    await s.onModuleDestroy();
  });

  it('ignora erro ao desconectar', async () => {
    const s = new OutboxPublisherService({ query } as never, cfg(['k:9092']));
    await s.onModuleInit();
    kafka.disconnect.mockRejectedValueOnce(new Error('x'));
    await expect(s.onModuleDestroy()).resolves.toBeUndefined();
  });
});
