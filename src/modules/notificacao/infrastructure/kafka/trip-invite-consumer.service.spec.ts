import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const kafka = vi.hoisted(() => ({
  connect: vi.fn(),
  disconnect: vi.fn(),
  subscribe: vi.fn(),
  run: vi.fn(),
  handler: undefined as undefined | ((p: unknown) => Promise<void>),
}));

vi.mock('kafkajs', () => ({
  Kafka: class {
    consumer() {
      return { connect: kafka.connect, disconnect: kafka.disconnect, subscribe: kafka.subscribe, run: kafka.run };
    }
  },
  logLevel: { ERROR: 1 },
}));

import { TripInviteConsumerService } from './trip-invite-consumer.service';

const cfg = (brokers: string[]) =>
  ({ brokers, clientId: 'api', groupId: 'g', topicTripInvite: 'notification.trip_invite' }) as never;

const mensagem = (valor: unknown, outboxId: string | null = 'ob-1') => ({
  message: {
    headers: outboxId ? { outboxId: Buffer.from(outboxId) } : undefined,
    key: null,
    value: valor === null ? null : Buffer.from(typeof valor === 'string' ? valor : JSON.stringify(valor)),
  },
});

describe('TripInviteConsumerService', () => {
  const query = vi.fn();
  const publicar = vi.fn();

  const servico = (brokers = ['k:9092']) =>
    new TripInviteConsumerService({ query } as never, cfg(brokers), { publicarConviteViagem: publicar } as never);

  beforeEach(() => {
    vi.useFakeTimers();
    query.mockReset().mockResolvedValue([]);
    publicar.mockReset().mockResolvedValue(undefined);
    kafka.connect.mockReset().mockResolvedValue(undefined);
    kafka.disconnect.mockReset().mockResolvedValue(undefined);
    kafka.subscribe.mockReset().mockResolvedValue(undefined);
    kafka.run.mockReset().mockImplementation(async ({ eachMessage }) => {
      kafka.handler = eachMessage;
    });
  });
  afterEach(() => vi.useRealTimers());

  it('não liga sem brokers', async () => {
    const s = servico([]);
    await s.onModuleInit();
    expect(kafka.connect).not.toHaveBeenCalled();
    await s.onModuleDestroy();
  });

  it('liga o consumer e publica o convite uma vez só', async () => {
    const s = servico();
    await s.onModuleInit();
    await vi.advanceTimersByTimeAsync(10);
    expect(kafka.subscribe).toHaveBeenCalledWith({ topic: 'notification.trip_invite', fromBeginning: false });
    await kafka.handler!(mensagem({ inviteeUserId: 'u1', inviteId: 'i1' }));
    expect(publicar).toHaveBeenCalledWith({ userId: 'u1', inviteId: 'i1', tripId: '', nome: 'Alguém', viagem: 'viagem' });
    expect(query).toHaveBeenLastCalledWith(expect.stringContaining('INSERT INTO platform.processed_events'), ['notification.trip_invite', 'ob-1']);

    await kafka.handler!(mensagem({ inviteeUserId: 'u1', inviteId: 'i1', tripId: 't', inviterName: 'Ana', tripTitle: 'Rio' }));
    expect(publicar).toHaveBeenLastCalledWith({ userId: 'u1', inviteId: 'i1', tripId: 't', nome: 'Ana', viagem: 'Rio' });

    publicar.mockClear();
    query.mockResolvedValueOnce([{ id: 'ja' }]);
    await kafka.handler!(mensagem({ inviteeUserId: 'u1', inviteId: 'i1' }));
    expect(publicar).not.toHaveBeenCalled();
    await s.onModuleDestroy();
  });

  it('descarta mensagens sem id, sem valor, inválidas ou incompletas', async () => {
    const s = servico();
    await s.onModuleInit();
    await vi.advanceTimersByTimeAsync(10);
    await kafka.handler!({ message: { headers: undefined, key: Buffer.from('k'), value: Buffer.from('{}') } });
    await kafka.handler!(mensagem({}, null));
    await kafka.handler!(mensagem(null));
    await kafka.handler!(mensagem('{quebrado'));
    await kafka.handler!(mensagem({ inviteId: 'só convite' }));
    expect(publicar).toHaveBeenCalledTimes(0);
    await s.onModuleDestroy();
  });

  it('tenta de novo quando o tópico ainda não existe e para ao destruir', async () => {
    kafka.subscribe.mockRejectedValueOnce(new Error('sem tópico')).mockRejectedValueOnce('texto');
    const s = servico();
    await s.onModuleInit();
    await vi.advanceTimersByTimeAsync(5100);
    await vi.advanceTimersByTimeAsync(5100);
    expect(kafka.run).toHaveBeenCalledTimes(1);
    expect(kafka.disconnect).toHaveBeenCalled();
    await s.onModuleDestroy();
  });

  it('para o laço de retry ao destruir', async () => {
    kafka.connect.mockRejectedValue(new Error('off'));
    kafka.disconnect.mockRejectedValue(new Error('x'));
    const s = servico();
    await s.onModuleInit();
    await vi.advanceTimersByTimeAsync(100);
    await s.onModuleDestroy();
    await vi.advanceTimersByTimeAsync(6000);
    expect(kafka.connect).toHaveBeenCalledTimes(1);
  });
});
