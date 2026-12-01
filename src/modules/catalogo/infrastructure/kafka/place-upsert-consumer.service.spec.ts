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

import { PlaceUpsertConsumerService } from './place-upsert-consumer.service';

const cfg = (brokers: string[]) =>
  ({ brokers, clientId: 'api', groupIdCatalog: 'g', topicPlaceUpsert: 'catalog.place_upsert' }) as never;

const mensagem = (valor: unknown, outboxId: string | null = 'ob-1') => ({
  message: {
    headers: outboxId ? { outboxId: Buffer.from(outboxId) } : undefined,
    key: null,
    value: valor === null ? null : Buffer.from(typeof valor === 'string' ? valor : JSON.stringify(valor)),
  },
});

describe('PlaceUpsertConsumerService', () => {
  const query = vi.fn();
  const upsertDeOsm = vi.fn();
  const apagarPendente = vi.fn();
  const detalhes = vi.fn();
  const urlFotoSeOk = vi.fn();

  const servico = (brokers = ['k:9092']) =>
    new PlaceUpsertConsumerService(
      { query } as never,
      cfg(brokers),
      { upsertDeOsm } as never,
      { apagarPendente } as never,
      { detalhes, urlFotoSeOk, foto: vi.fn(), nearby: vi.fn(), textSearch: vi.fn() } as never,
    );

  beforeEach(() => {
    vi.useFakeTimers();
    query.mockReset().mockResolvedValue([]);
    upsertDeOsm.mockReset().mockResolvedValue(undefined);
    apagarPendente.mockReset().mockResolvedValue(undefined);
    detalhes.mockReset().mockResolvedValue(null);
    urlFotoSeOk.mockReset().mockResolvedValue(null);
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

  it('faz o upsert do lugar OSM, limpa o pendente e marca o evento', async () => {
    const s = servico();
    await s.onModuleInit();
    await vi.advanceTimersByTimeAsync(10);
    const corpo = { placeId: 'p1', externalId: 'node/1', name: 'Praça', provider: 'osm' };
    await kafka.handler!(mensagem(corpo));
    expect(upsertDeOsm).toHaveBeenCalledWith(corpo);
    expect(detalhes).not.toHaveBeenCalled();
    expect(apagarPendente).toHaveBeenCalledWith('p1');
    expect(query).toHaveBeenLastCalledWith(expect.stringContaining('processed_events'), ['catalog.place_upsert', 'ob-1']);

    upsertDeOsm.mockClear();
    query.mockResolvedValueOnce([{ id: 'ja' }]);
    await kafka.handler!(mensagem(corpo));
    expect(upsertDeOsm).not.toHaveBeenCalled();
    await s.onModuleDestroy();
  });

  it('enriquece Google com Details e só cadastra fotos HTTP 200', async () => {
    detalhes.mockResolvedValueOnce({
      placeId: 'gp1',
      name: 'Museu',
      lat: 1,
      lng: 2,
      types: ['museum'],
      phone: '11',
      website: 'https://m.test',
      description: 'Desc',
      rating: 4.5,
      userRatingsTotal: 10,
      priceLevel: 2,
      businessStatus: 'OPERATIONAL',
      openingHoursWeekdayText: ['seg'],
      openingHoursPeriods: [{ open: { day: 1, time: '0900' }, close: { day: 1, time: '1800' } }],
      reviews: [],
      photos: [
        { reference: 'ok', width: 10, height: 20 },
        { reference: 'ruim' },
      ],
      photoReference: 'ok',
    });
    urlFotoSeOk.mockResolvedValueOnce('https://cdn.test/ok.jpg').mockResolvedValueOnce(null);
    const s = servico();
    await s.onModuleInit();
    await vi.advanceTimersByTimeAsync(10);
    const corpo = {
      placeId: 'p-g',
      provider: 'google_places',
      externalId: 'gp1',
      name: 'Museu',
      idioma: 'pt-BR',
      osmType: 'google',
      osmId: 'gp1',
      lat: 0,
      lng: 0,
      categorySlug: 'museu-e-arte',
      cityName: null,
      countryCode: null,
      neighborhood: null,
      line1: null,
      displayName: null,
    };
    await kafka.handler!(mensagem(corpo));
    expect(detalhes).toHaveBeenCalledWith('gp1', 'pt-BR');
    expect(urlFotoSeOk).toHaveBeenCalledTimes(2);
    expect(upsertDeOsm).toHaveBeenCalledWith(
      expect.objectContaining({
        phone: '11',
        website: 'https://m.test',
        description: 'Desc',
        fotosValidadas: [{ url: 'https://cdn.test/ok.jpg', reference: 'ok', width: 10, height: 20 }],
      }),
    );
    await s.onModuleDestroy();
  });

  it('descarta mensagens sem id, sem valor, inválidas ou incompletas', async () => {
    const s = servico();
    await s.onModuleInit();
    await vi.advanceTimersByTimeAsync(10);
    await kafka.handler!(mensagem({}, null));
    await kafka.handler!(mensagem(null));
    await kafka.handler!(mensagem('{quebrado'));
    await kafka.handler!(mensagem({ placeId: 'p' }));
    await kafka.handler!({ message: { headers: undefined, key: Buffer.from('k'), value: Buffer.from('{}') } });
    expect(upsertDeOsm).not.toHaveBeenCalled();
    await s.onModuleDestroy();
  });

  it('propaga a falha do upsert para o Kafka reentregar', async () => {
    const s = servico();
    await s.onModuleInit();
    await vi.advanceTimersByTimeAsync(10);
    upsertDeOsm.mockRejectedValueOnce(new Error('db'));
    await expect(kafka.handler!(mensagem({ placeId: 'p', externalId: 'e', name: 'n' }))).rejects.toThrow('db');
    upsertDeOsm.mockRejectedValueOnce('texto');
    await expect(kafka.handler!(mensagem({ placeId: 'p', externalId: 'e', name: 'n' }))).rejects.toBe('texto');
    await s.onModuleDestroy();
  });

  it('tenta de novo quando o tópico não existe e para ao destruir', async () => {
    kafka.subscribe.mockRejectedValueOnce(new Error('sem tópico')).mockRejectedValueOnce('texto');
    const s = servico();
    await s.onModuleInit();
    await vi.advanceTimersByTimeAsync(5100);
    await vi.advanceTimersByTimeAsync(5100);
    expect(kafka.run).toHaveBeenCalledTimes(1);
    await s.onModuleDestroy();

    kafka.connect.mockRejectedValue(new Error('off'));
    kafka.disconnect.mockRejectedValue(new Error('x'));
    const outro = servico();
    await outro.onModuleInit();
    await vi.advanceTimersByTimeAsync(100);
    await outro.onModuleDestroy();
    await vi.advanceTimersByTimeAsync(6000);
  });
});
