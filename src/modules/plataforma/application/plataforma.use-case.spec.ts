import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const ext = vi.hoisted(() => ({
  lerArquivo: vi.fn(),
  df: vi.fn(),
  redisPing: vi.fn(),
  redisConnect: vi.fn(),
  socketEvento: 'connect' as 'connect' | 'error' | 'timeout' | 'nenhum',
}));

vi.mock('node:fs', async (importOriginal) => ({
  ...(await importOriginal<typeof import('node:fs')>()),
  readFileSync: (...args: unknown[]) => ext.lerArquivo(...args),
}));
vi.mock('node:child_process', () => ({ execFileSync: (...args: unknown[]) => ext.df(...args) }));
vi.mock('node:net', () => ({
  Socket: class {
    private handlers = new Map<string, () => void>();
    setTimeout() {}
    once(evento: string, fn: () => void) {
      this.handlers.set(evento, fn);
      return this;
    }
    connect() {
      if (ext.socketEvento !== 'nenhum') queueMicrotask(() => this.handlers.get(ext.socketEvento)?.());
    }
    destroy() {}
  },
}));
vi.mock('ioredis', () => ({
  default: class Redis {
    on() {}
    connect = ext.redisConnect;
    ping = ext.redisPing;
    disconnect() {}
  },
}));

import { AJUSTES, PlataformaUseCase } from './plataforma.use-case';

type Rota = [string, unknown | ((sql: string, params?: unknown[]) => unknown)];

describe('PlataformaUseCase', () => {
  const query = vi.fn();
  const arquivos = { guardar: vi.fn(), apagar: vi.fn() };
  const dados: { query: typeof query; transaction: (cb: (tx: unknown) => unknown) => unknown } = {
    query,
    transaction: (cb) => cb(dados),
  };
  let uc: PlataformaUseCase;
  const envOriginal = { ...process.env };
  const fetchMock = vi.fn();

  /** Responde cada SQL pelo primeiro trecho que casar; o resto devolve lista vazia. */
  function sql(...rotas: Rota[]) {
    query.mockImplementation(async (texto: string, params?: unknown[]) => {
      for (const [trecho, valor] of rotas) {
        if (texto.includes(trecho)) return typeof valor === 'function' ? (valor as (s: string, p?: unknown[]) => unknown)(texto, params) : valor;
      }
      return [];
    });
  }

  beforeEach(() => {
    query.mockReset().mockResolvedValue([]);
    arquivos.guardar.mockReset().mockResolvedValue(undefined);
    arquivos.apagar.mockReset().mockResolvedValue(undefined);
    ext.lerArquivo.mockReset().mockImplementation(() => {
      throw new Error('sem arquivo');
    });
    ext.df.mockReset().mockReturnValue('Filesystem 1K-blocks Used Available\n/dev/x 100 40 60\n');
    ext.redisConnect.mockReset().mockResolvedValue(undefined);
    ext.redisPing.mockReset().mockResolvedValue('PONG');
    ext.socketEvento = 'connect';
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
    uc = new PlataformaUseCase(dados as never, arquivos as never);
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    process.env = { ...envOriginal };
  });

  describe('fontes', () => {
    it('garante as fontes padrão e lista', async () => {
      sql(['FROM ingestion.content_sources fonte\n       LEFT JOIN', [{ id: 'f1' }]]);
      await uc.garantirFontes();
      expect(query).toHaveBeenCalledTimes(3);
      expect(await uc.fontes()).toEqual([{ id: 'f1' }]);
    });

    it('ativa a fonte e devolve a lista atualizada', async () => {
      sql(['UPDATE ingestion.content_sources SET is_active', [{ id: 'f1' }]], ['LEFT JOIN LATERAL', [{ id: 'f1', isActive: true }]]);
      expect(await uc.ativarFonte('f1', 'adm', true)).toEqual({ id: 'f1', isActive: true });
      sql(['UPDATE ingestion.content_sources SET is_active', [[], 0]]);
      expect(await uc.ativarFonte('f2', 'adm', true)).toBe('ausente');
      sql(['UPDATE ingestion.content_sources SET is_active', [{ id: 'f1' }]], ['LEFT JOIN LATERAL', []]);
      expect(await uc.ativarFonte('f1', 'adm', false)).toBe('ausente');
    });

    it('atualiza a política só de fontes conhecidas', async () => {
      sql(['SELECT 1 FROM ingestion.content_sources', []]);
      expect(await uc.atualizarPolitica('f', 'a', 10, null, null)).toBe('ausente');
      sql(['SELECT 1 FROM ingestion.content_sources', [{}]], ['LEFT JOIN LATERAL', [{ id: 'f' }]]);
      expect(await uc.atualizarPolitica('f', 'a', 10, 'https://t', 'n')).toEqual({ id: 'f' });
      sql(['SELECT 1 FROM ingestion.content_sources', [{}]]);
      expect(await uc.atualizarPolitica('f', 'a', 10, null, null)).toBe('ausente');
    });
  });

  describe('coleta', () => {
    const entrada = { sourceId: 's', externalId: 'e', title: 't', originalUrl: 'https://x', mediaUrl: 'https://m', mediaType: 'video' as const, metadataKey: 'k', metadataValue: 'v', licenseName: ' CC ' };

    it('coleta com mídia, metadados e chave de idempotência', async () => {
      sql(
        ['SELECT is_active FROM ingestion.content_sources', [{ is_active: true }]],
        ['INSERT INTO ingestion.ingestion_jobs', [{ id: 'job' }]],
        ['INSERT INTO ingestion.ingestion_items', [{ id: 'item' }]],
        ['INSERT INTO platform.outbox_events', [{ id: 'ev' }]],
      );
      expect(await uc.coletar(entrada, 'chave-1')).toEqual({ jobId: 'job', itemId: 'item', eventId: 'ev', reused: false });
      const textos = query.mock.calls.map((c) => c[0] as string);
      expect(textos.some((t) => t.includes('ingestion_item_media'))).toBe(true);
      expect(textos.some((t) => t.includes('ingestion_item_metadata'))).toBe(true);
      expect(textos.some((t) => t.includes('idempotency_keys') && t.includes('INSERT'))).toBe(true);
    });

    it('coleta mínima sem chave nem mídia', async () => {
      sql(
        ['SELECT is_active FROM ingestion.content_sources', [{ is_active: true }]],
        ['INSERT INTO ingestion.ingestion_jobs', [[{ id: 'job' }], 1]],
        ['INSERT INTO ingestion.ingestion_items', [{ id: 'item' }]],
        ['INSERT INTO platform.outbox_events', [{ id: 'ev' }]],
      );
      const r = await uc.coletar({ sourceId: 's', externalId: 'e', title: 't' }, null);
      expect(r).toMatchObject({ reused: false });
      const textos = query.mock.calls.map((c) => c[0] as string);
      expect(textos.some((t) => t.includes('ingestion_item_media'))).toBe(false);
    });

    it('recusa fonte inexistente ou inativa', async () => {
      sql(['SELECT is_active FROM ingestion.content_sources', []]);
      expect(await uc.coletar(entrada, null)).toBe('fonte');
      sql(['SELECT is_active FROM ingestion.content_sources', [{ is_active: false }]]);
      expect(await uc.coletar(entrada, null)).toBe('inativa');
    });

    it('reaproveita a resposta guardada pela chave e rejeita chave de outro escopo', async () => {
      sql(['FROM platform.idempotency_keys', [{ scope: 'ingestion.collect', response_body: { jobId: 'j', itemId: 'i', eventId: 'e', reused: false } }]]);
      expect(await uc.coletar(entrada, 'k')).toEqual({ jobId: 'j', itemId: 'i', eventId: 'e', reused: true });
      sql(['FROM platform.idempotency_keys', [{ scope: 'outro', response_body: {} }]]);
      expect(await uc.coletar(entrada, 'k')).toBe('chave');
    });

    it('resolve corrida de chave duplicada (23505) e propaga outros erros', async () => {
      let lidas = 0;
      sql(
        ['FROM platform.idempotency_keys', () => (lidas++ === 0 ? [] : [{ scope: 'ingestion.collect', response_body: { jobId: 'j', itemId: 'i', eventId: 'e', reused: false } }])],
        ['SELECT is_active', () => {
          throw Object.assign(new Error('dup'), { code: '23505' });
        }],
      );
      expect(await uc.coletar(entrada, 'k')).toMatchObject({ reused: true });

      lidas = 0;
      sql(
        ['FROM platform.idempotency_keys', []],
        ['SELECT is_active', () => {
          throw { driverError: { code: '23505' } };
        }],
      );
      expect(await uc.coletar(entrada, 'k')).toBe('chave');

      sql(['SELECT is_active', () => {
        throw new Error('outro');
      }]);
      await expect(uc.coletar(entrada, null)).rejects.toThrow('outro');
      sql(['SELECT is_active', () => {
        throw 'texto';
      }]);
      await expect(uc.coletar(entrada, null)).rejects.toBe('texto');
      sql(['SELECT is_active', () => {
        throw Object.assign(new Error('x'), { code: 5 });
      }]);
      await expect(uc.coletar(entrada, 'k')).rejects.toThrow('x');
    });
  });

  describe('itens', () => {
    it('avança o estado do item validando status e notas', async () => {
      expect(await uc.avancarItem('i', 'inexistente', {})).toBe('estado');
      expect(await uc.avancarItem('i', 'failed', { relevanceScore: 2 })).toBe('faixa');
      expect(await uc.avancarItem('i', 'failed', { qualityScore: -1 })).toBe('faixa');
      sql(['UPDATE ingestion.ingestion_items', []]);
      expect(await uc.avancarItem('i', 'failed', {})).toBe('ausente');
      sql(['UPDATE ingestion.ingestion_items', [{ id: 'i', external_id: 'e', source_id: 's' }]]);
      expect(await uc.avancarItem('i', 'ai_validated', { relevanceScore: 0.5, qualityScore: null, duplicateScore: 0 })).toEqual({ id: 'i', status: 'ai_validated' });
      expect(query.mock.calls.some((c) => String(c[0]).includes('content_ai_validations'))).toBe(true);
      query.mockClear();
      expect(await uc.avancarItem('i', 'pending_review', {})).toEqual({ id: 'i', status: 'pending_review' });
      expect(query.mock.calls.some((c) => String(c[0]).includes('content_ai_validations'))).toBe(false);
    });

    it('grava mídia por URL e bloqueia chave de armazenamento vinda de fora', async () => {
      expect(await uc.gravarMidia('i', 'image', null, 'caminho')).toBe('bloqueado');
      sql(['SELECT 1 FROM ingestion.ingestion_items', []]);
      expect(await uc.gravarMidia('i', 'image', 'https://x', ' ')).toBe('ausente');
      sql(['SELECT 1 FROM ingestion.ingestion_items', [{}]], ['INSERT INTO ingestion.ingestion_item_media', [{ id: 'm' }]]);
      expect(await uc.gravarMidia('i', 'video', 'https://x', null)).toEqual({ id: 'm' });
    });

    it('associa lugar, reavalia licença e pede remoção', async () => {
      sql(['SELECT 1 FROM catalog.places', []]);
      expect(await uc.associarLugar('i', 'p')).toBe('ausente');
      sql(['SELECT 1 FROM catalog.places', [{}]], ['UPDATE ingestion.ingestion_items SET place_id', []]);
      expect(await uc.associarLugar('i', 'p')).toBe('ausente');
      sql(['SELECT 1 FROM catalog.places', [{}]], ['UPDATE ingestion.ingestion_items SET place_id', [{ id: 'i' }]]);
      expect(await uc.associarLugar('i', 'p')).toEqual({ id: 'i', placeId: 'p' });

      sql(['SELECT 1 FROM ingestion.ingestion_items', []]);
      expect(await uc.reavaliarLicenca('i', 'CC', null, null)).toBe('ausente');
      sql(['SELECT 1 FROM ingestion.ingestion_items', [{}]], ['INSERT INTO ingestion.content_licenses', [{ id: 'l' }]]);
      expect(await uc.reavaliarLicenca('i', ' ', null, null)).toEqual({ id: 'l', licenseName: 'unknown', licenseLabel: 'unknown' });
      expect(await uc.reavaliarLicenca('i', ' CC ', 'u', 'a')).toMatchObject({ licenseName: 'CC' });

      sql(['SELECT external_id, source_id', []]);
      expect(await uc.pedirRemocao('i', null, null)).toBe('ausente');
      sql(['SELECT external_id, source_id', [{ external_id: 'e', source_id: 's' }]], ['INSERT INTO moderation.content_removal_requests', [{ id: 'r' }]]);
      expect(await uc.pedirRemocao('i', 'a@b.co', 'motivo')).toEqual({ id: 'r' });
      sql(['SELECT 1 FROM ingestion', []]);
      query.mockClear();
      sql(['FROM ingestion.ingestion_items item', [{ id: 'i' }]]);
      expect(await uc.itens()).toEqual([{ id: 'i' }]);
    });
  });

  describe('gravarArquivo', () => {
    const item = (extra: Record<string, unknown> = {}) => [{ is_active: true, can_store: true, license_label: 'cc0', ...extra }];

    it('recusa item ausente, fonte inativa e política que não autoriza', async () => {
      sql(['FROM ingestion.ingestion_items item', []]);
      expect(await uc.gravarArquivo('i', 'image', Buffer.from('x'), 'image/png')).toBe('ausente');
      sql(['FROM ingestion.ingestion_items item', item({ is_active: false })]);
      expect(await uc.gravarArquivo('i', 'image', Buffer.from('x'), 'image/png')).toBe('bloqueado');
      sql(['FROM ingestion.ingestion_items item', item({ can_store: null })]);
      expect(await uc.gravarArquivo('i', 'image', Buffer.from('x'), 'image/png')).toBe('bloqueado');
      expect(arquivos.guardar).not.toHaveBeenCalled();
    });

    it('valida tipo, vazio e teto de tamanho por mídia', async () => {
      sql(['FROM ingestion.ingestion_items item', item()]);
      expect(await uc.gravarArquivo('i', 'image', Buffer.from('x'), 'video/mp4')).toBe('midia');
      expect(await uc.gravarArquivo('i', 'video', Buffer.from('x'), 'image/png')).toBe('midia');
      expect(await uc.gravarArquivo('i', 'image', Buffer.alloc(0), 'image/png')).toBe('midia');
      expect(await uc.gravarArquivo('i', 'image', Buffer.alloc(10 * 1024 * 1024 + 1), 'image/png')).toBe('midia');
      expect(await uc.gravarArquivo('i', 'video', Buffer.alloc(50 * 1024 * 1024 + 1), 'video/mp4')).toBe('midia');
    });

    it('guarda o binário com chave gerada pelo servidor e registra a mídia', async () => {
      sql(['FROM ingestion.ingestion_items item', item()], ['INSERT INTO ingestion.ingestion_item_media', [{ id: 'm1' }]]);
      const r = await uc.gravarArquivo('i1', 'image', Buffer.from('x'), 'image/webp');
      expect(r).toMatchObject({ id: 'm1', storageKey: expect.stringMatching(/^ingestao\/i1\/midia-/) });
      expect(arquivos.guardar).toHaveBeenCalledWith((r as { storageKey: string }).storageKey, Buffer.from('x'), 'image/webp');
      expect(query.mock.calls.at(-1)?.[1]).toEqual(['i1', 'image', (r as { storageKey: string }).storageKey, 'cc0']);
    });

    it('usa rótulo desconhecido e apaga o arquivo se o registro falhar', async () => {
      sql(['FROM ingestion.ingestion_items item', item({ license_label: null })], ['INSERT INTO ingestion.ingestion_item_media', [{ id: 'm' }]]);
      await uc.gravarArquivo('i', 'video', Buffer.from('x'), 'video/webm');
      expect(query.mock.calls.at(-1)?.[1]?.[3]).toBe('unknown');
      sql(['FROM ingestion.ingestion_items item', item()], ['INSERT INTO ingestion.ingestion_item_media', () => {
        throw new Error('db');
      }]);
      await expect(uc.gravarArquivo('i', 'image', Buffer.from('x'), 'image/png')).rejects.toThrow('db');
      expect(arquivos.apagar).toHaveBeenCalledOnce();
    });
  });

  describe('jobs, ajustes e bandeiras', () => {
    it('transita jobs e diferencia ausente de estado inválido', async () => {
      sql(['UPDATE ingestion.ingestion_jobs', [{ id: 'j', status: 'running' }]]);
      for (const acao of ['run', 'pause', 'cancel', 'finish'] as const) {
        expect(await uc.transitarJob('j', acao)).toEqual({ id: 'j', status: 'running' });
      }
      sql(['UPDATE ingestion.ingestion_jobs', [[], 0]], ['SELECT 1 FROM ingestion.ingestion_jobs', []]);
      expect(await uc.transitarJob('j', 'run')).toBe('ausente');
      sql(['UPDATE ingestion.ingestion_jobs', [[], 0]], ['SELECT 1 FROM ingestion.ingestion_jobs', [{}]]);
      expect(await uc.transitarJob('j', 'run')).toBe('estado');
    });

    it('lista ajustes com valores gravados, texto numérico e padrões', async () => {
      sql(['FROM platform.system_settings', [
        { setting_key: 'trip_calendar_max_days', setting_value: 100, description: 'desc' },
        { setting_key: 'trip_flexible_max_days', setting_value: '45', description: null },
        { setting_key: 'handoff_ttl_seconds', setting_value: 'x', description: null },
      ]]);
      const r = await uc.ajustes();
      expect(r.find((a) => a.key === 'trip_calendar_max_days')).toMatchObject({ value: 100, description: 'desc' });
      expect(r.find((a) => a.key === 'trip_flexible_max_days')?.value).toBe(45);
      const padroes = Object.fromEntries(r.map((a) => [a.key, a.value]));
      expect(padroes).toMatchObject({ handoff_ttl_seconds: 60, refresh_keep_signed_in_days: 30, refresh_session_days: 1, 'refund.trial_days': 7, 'refund.duplicate_days': 60 });
      expect(Object.keys(padroes)).toEqual(Object.keys(AJUSTES));
    });

    it('salva ajuste dentro da faixa e espelha quando há espelho', async () => {
      expect(await uc.salvarAjuste('a', 'nao-existe', 1)).toBe('chave');
      expect(await uc.salvarAjuste('a', 'trip_calendar_max_days', 0)).toBe('faixa');
      expect(await uc.salvarAjuste('a', 'trip_calendar_max_days', 1.5)).toBe('faixa');
      expect(await uc.salvarAjuste('a', 'trip_calendar_max_days', 400)).toBe('faixa');
      expect(await uc.salvarAjuste('a', 'trip_calendar_max_days', 90)).toEqual({ key: 'trip_calendar_max_days', value: 90 });
      expect(query).toHaveBeenCalledTimes(1);
      query.mockClear();
      await uc.salvarAjuste('a', 'refund.trial_days', 10);
      expect(query).toHaveBeenCalledTimes(2);
    });

    it('cria, lista e alterna bandeiras', async () => {
      sql(['FROM platform.feature_flags', [{ id: 'f' }]]);
      expect(await uc.bandeiras()).toEqual([{ id: 'f' }]);
      expect(await uc.criarBandeira('a', 'Inválida!', null)).toBe('chave');
      sql(['INSERT INTO platform.feature_flags', [{ id: 'f' }]]);
      expect(await uc.criarBandeira('a', 'nova.flag', 'd')).toEqual({ id: 'f', flagKey: 'nova.flag', isEnabled: false });
      sql(['INSERT INTO platform.feature_flags', () => {
        throw Object.assign(new Error('dup'), { code: '23505' });
      }]);
      expect(await uc.criarBandeira('a', 'nova.flag', null)).toBe('chave');
      sql(['INSERT INTO platform.feature_flags', () => {
        throw new Error('db');
      }]);
      await expect(uc.criarBandeira('a', 'nova.flag', null)).rejects.toThrow('db');
      sql(['UPDATE platform.feature_flags', [{ id: 'f', flagKey: 'x', isEnabled: true }]]);
      expect(await uc.alternarBandeira('a', 'f')).toMatchObject({ isEnabled: true });
      sql(['UPDATE platform.feature_flags', []]);
      expect(await uc.alternarBandeira('a', 'f')).toBe('ausente');
    });

    it('confirma evento uma vez só', async () => {
      expect(await uc.confirmarEvento('Inválido!', 'e')).toBe('chave');
      sql(['SELECT 1 FROM platform.outbox_events', []]);
      expect(await uc.confirmarEvento('consumidor', 'e')).toBe('ausente');
      sql(['SELECT 1 FROM platform.outbox_events', [{}]], ['INSERT INTO platform.processed_events', [{ id: 'p' }]]);
      expect(await uc.confirmarEvento('consumidor', 'e')).toEqual({ eventId: 'e', duplicated: false });
      sql(['SELECT 1 FROM platform.outbox_events', [{}]], ['INSERT INTO platform.processed_events', []]);
      expect(await uc.confirmarEvento('consumidor', 'e')).toEqual({ eventId: 'e', duplicated: true });
    });

    it('expira assinaturas e lista corridas', async () => {
      sql(['UPDATE subscription.user_subscriptions', [{ id: 's1' }, { id: 's2' }]], ['INSERT INTO platform.scheduled_job_runs', [{ id: 'run' }]]);
      expect(await uc.expirar()).toEqual({ expired: 2, runId: 'run' });
      sql(['FROM platform.scheduled_job_runs', [{ id: 'run' }]]);
      expect(await uc.corridas()).toEqual([{ id: 'run' }]);
    });
  });

  describe('filas', () => {
    it('resume as filas e o estado dos workers', async () => {
      sql(
        ['GROUP BY status', [{ status: 'pending', total: 2 }, { status: 'processing', total: 1 }, { status: 'running', total: 4 }, { status: 'failed', total: 3 }]],
        ['ORDER BY created_at DESC LIMIT 20', [{ status: 'pending' }]],
      );
      process.env.KAFKA_BROKERS = 'localhost:9092';
      const r = await uc.filas();
      expect(r.workers).toEqual({ itinerary: 'rodando', notification: 'rodando', ingestion: 'rodando' });
      expect(r.itinerary).toMatchObject({ pending: 2, processing: 1, failed: 3 });
      expect(r.ingestion).toMatchObject({ processing: 4 });
    });

    it('marca workers ociosos com Kafka no ar e parados sem ele', async () => {
      sql(['GROUP BY status', []], ['ORDER BY created_at DESC LIMIT 20', [{ status: 'completed' }]]);
      process.env.KAFKA_BROKERS = 'localhost:9092';
      expect((await uc.filas()).workers.itinerary).toBe('ocioso');
      delete process.env.KAFKA_BROKERS;
      expect((await uc.filas()).workers.itinerary).toBe('parado');
    });

    it('limpa filas conforme o tipo e o escopo', async () => {
      expect(await uc.limparFila('desconhecida', 'pending')).toBe('chave');
      sql(['UPDATE itinerary.itinerary_generation_jobs', [{ id: 1 }, { id: 2 }]]);
      expect(await uc.limparFila('itinerary', 'processing')).toEqual({ cleared: 2 });
      expect(await uc.limparFila('itinerary', 'pending')).toEqual({ cleared: 2 });
      expect(await uc.limparFila('notification', 'processing')).toEqual({ cleared: 0 });
      sql(['UPDATE notification.notification_deliveries', [{ id: 1 }]]);
      expect(await uc.limparFila('notification', 'pending')).toEqual({ cleared: 1 });
      sql(['UPDATE ingestion.ingestion_jobs', [[{ id: 1 }], 1]]);
      expect(await uc.limparFila('ingestion', 'processing')).toEqual({ cleared: 1 });
      expect(await uc.limparFila('ingestion', 'pending')).toEqual({ cleared: 1 });
    });

    it('recoloca jobs falhos na fila', async () => {
      expect(await uc.recolocar('x', null)).toBe('chave');
      const casos: [string, string, string, string][] = [
        ['itinerary', 'itinerary.itinerary_generation_jobs', 'pending', 'processing'],
        ['notification', 'notification.notification_deliveries', 'pending', 'pending'],
        ['ingestion', 'ingestion.ingestion_jobs', 'pending', 'running'],
      ];
      for (const [fila, tabela, mantem1, mantem2] of casos) {
        sql([`FROM ${tabela} WHERE id`, []]);
        expect(await uc.recolocar(fila, 'j')).toBe('ausente');
        for (const status of [mantem1, mantem2]) {
          sql([`FROM ${tabela} WHERE id`, [{ status }]]);
          expect(await uc.recolocar(fila, 'j')).toEqual({ updated: 0, kept: true });
        }
        sql([`FROM ${tabela} WHERE id`, [{ status: 'completed' }]]);
        expect(await uc.recolocar(fila, 'j')).toBe('estado');
        sql([`FROM ${tabela} WHERE id`, [{ status: 'failed' }]], [`UPDATE ${tabela}`, [{ id: 'j' }]]);
        expect(await uc.recolocar(fila, 'j')).toEqual({ updated: 1, kept: false });
        sql([`UPDATE ${tabela}`, [[{ id: 'a' }, { id: 'b' }], 2]]);
        expect(await uc.recolocar(fila, null)).toEqual({ updated: 2, kept: false });
      }
    });

    it('apaga jobs falhos e marca geração como falha', async () => {
      expect(await uc.apagarFalhos('x', null)).toBe('chave');
      sql(['DELETE FROM itinerary.itinerary_generation_jobs', [{ id: 1 }]]);
      expect(await uc.apagarFalhos('itinerary', null)).toEqual({ deleted: 1 });
      sql(['DELETE FROM notification.notification_deliveries', [{ id: 1 }, { id: 2 }]]);
      expect(await uc.apagarFalhos('notification', 'x')).toEqual({ deleted: 2 });
      sql(['DELETE FROM ingestion.ingestion_jobs', [{ id: 1 }]]);
      expect(await uc.apagarFalhos('ingestion', null)).toEqual({ deleted: 1 });

      sql(['UPDATE itinerary.itinerary_generation_jobs', [{ id: 'g', tripId: 't' }]]);
      expect(await uc.falharGeracao('g')).toEqual({ id: 'g', tripId: 't' });
      sql(['UPDATE itinerary.itinerary_generation_jobs', [[], 0]], ['SELECT 1 FROM itinerary', []]);
      expect(await uc.falharGeracao('g')).toBe('ausente');
      sql(['UPDATE itinerary.itinerary_generation_jobs', [[], 0]], ['SELECT 1 FROM itinerary', [{}]]);
      expect(await uc.falharGeracao('g')).toBe('estado');
    });
  });

  describe('painel e financeiro', () => {
    it('monta o painel com e sem dados', async () => {
      sql(
        ['AS trips', [{ trips: 1, users: 2, admins: 1, itineraries: 3, agents: 1 }]],
        ['AS free', [{ free: 1, pro: 2 }]],
        ['count(DISTINCT usuario)', [{ total: 5 }]],
        ['FROM identity.users\n', [{ day: '2026-01-01', total: 1 }]],
      );
      const r = await uc.painel('2026-01-01', '2026-01-31', 2026);
      expect(r).toMatchObject({ totals: { trips: 1 }, acquisitions: { free: 1, pro: 2 }, activePro: 5 });
      sql();
      const vazio = await uc.painel('2026-01-01', '2026-01-31', 2026);
      expect(vazio).toMatchObject({ acquisitions: { free: 0, pro: 0 }, activePro: 0 });
    });

    it('calcula financeiro com projeção de meses futuros, passados e moeda padrão', async () => {
      const ano = new Date().getFullYear();
      sql(
        ['FILTER (WHERE status = \'paid\')', [{ currency: 'BRL', paid: '100', pending: '10', refunded: '20' }]],
        ['FROM subscription.user_subscriptions GROUP BY', [{ status: 'active', total: 3 }]],
        ['EXTRACT(MONTH', [{ currency: 'BRL', month: 1, total: '50' }, { currency: 'USD', month: 2, total: '5' }]],
      );
      const atual = await uc.financeiro(ano);
      expect(atual.currencies).toEqual([{ currency: 'BRL', paid: 100, pending: 10, refunded: 20, net: 80 }]);
      expect(atual.subscriptions.find((s) => s.status === 'active')?.total).toBe(3);
      expect(atual.subscriptions.find((s) => s.status === 'expired')?.total).toBe(0);
      expect(atual.months).toHaveLength(24);
      const passado = await uc.financeiro(ano - 1);
      expect(passado.months.every((m) => !m.projected)).toBe(true);
      const futuro = await uc.financeiro(ano + 1);
      expect(futuro.months.every((m) => m.projected && m.total === 0)).toBe(true);
      sql();
      const vazio = await uc.financeiro(ano);
      expect(vazio.currencies).toEqual([{ currency: 'BRL', paid: 0, pending: 0, refunded: 0, net: 0 }]);
    });
  });

  describe('saude', () => {
    function ambienteSaudavel() {
      Object.assign(process.env, {
        REDIS_URL: 'redis://x',
        KAFKA_BROKERS: 'localhost:9092',
        GOOGLE_PLACES_API_KEY: 'g',
        OPENAI_API_KEY: 'o',
        ASAAS_API_KEY: 'a',
        ASAAS_API_URL: 'https://asaas.test/',
        ASAAS_ENV: 'prod',
        UNSPLASH_ACCESS_KEY: 'u',
        RESEND_API_KEY: 'r',
        GCS_BUCKET: 'bucket',
        JWT_ACCESS_SECRET: 'x'.repeat(32),
      });
      fetchMock.mockImplementation(async (url: unknown, init?: RequestInit) => {
        const alvo = String(url);
        if (alvo.includes('places.googleapis.com') || alvo.includes('places:searchNearby')) {
          return { ok: true, status: 200, json: async () => ({ places: [] }) };
        }
        if (init?.method === 'POST' && alvo.includes('places')) {
          return { ok: true, status: 200, json: async () => ({ places: [] }) };
        }
        return { ok: true, status: 200, json: async () => ({}) };
      });
    }

    it('reporta tudo saudável no ambiente completo', async () => {
      ambienteSaudavel();
      ext.lerArquivo.mockImplementation((caminho: string) => {
        if (caminho.endsWith('memory.current')) return '50';
        if (caminho.endsWith('memory.max')) return 'max';
        return 'usage_usec 1000\n';
      });
      sql(['count(*)::int AS total FROM maya.maya_model_configs', [{ total: 2 }]], ['FROM integration.integration_logs\n       WHERE created_at', [{ provider: 'x', failed: 0, total: 1 }]]);
      const r = await uc.saude();
      expect(r.services.map((s) => s.status)).toEqual(['saudavel', 'saudavel', 'saudavel', 'saudavel', 'saudavel']);
      expect(r.flows.every((f) => f.status === 'saudavel')).toBe(true);
      expect(r.host.disk).toBe(40);
    });

    it('reporta tudo fora sem configuração e com falhas de infraestrutura', async () => {
      for (const chave of Object.keys(process.env)) {
        if (/^(REDIS_URL|KAFKA_BROKERS|GOOGLE_|OPENAI_|ASAAS_|UNSPLASH_|RESEND_|SMTP_|MAIL_|GCS_|UPLOADS_DIR|JWT_ACCESS)/.test(chave)) delete process.env[chave];
      }
      ext.df.mockImplementation(() => {
        throw new Error('sem df');
      });
      query.mockImplementation(async (texto: string) => {
        if (texto.includes('SELECT 1')) throw new Error('postgres fora');
        if (texto.includes('maya_model_configs')) throw new Error('erro db');
        return [];
      });
      const r = await uc.saude();
      expect(r.services.find((s) => s.name === 'postgres')?.status).toBe('fora');
      expect(r.services.find((s) => s.name === 'kafka')).toMatchObject({ status: 'fora', detail: 'sem_broker' });
      expect(r.flows.map((f) => f.status)).toEqual(['fora', 'fora', 'fora', 'fora', 'fora', 'fora', 'fora', 'fora']);
      expect(r.host.disk).toBeNull();
    });

    it('cobre variações de Google, OpenAI, Asaas, SMTP, storage, Redis e Kafka', async () => {
      Object.assign(process.env, {
        GOOGLE_MAPS_API_KEY: 'g',
        OPENAI_API_KEY: 'o',
        ASAAS_API_KEY: 'a',
        SMTP_HOST: 'smtp',
        SMTP_FROM: 'a@b.co',
        UPLOADS_DIR: '/tmp/up',
        REDIS_URL: 'redis://x',
        KAFKA_BROKERS: 'semporta',
        JWT_ACCESS_SECRET: 'curto',
      });
      fetchMock.mockImplementation(async (url: unknown) => {
        if (String(url).includes('places.googleapis') || String(url).includes('places:searchNearby')) {
          return {
            ok: false,
            status: 403,
            json: async () => ({ error: { status: 'PERMISSION_DENIED', message: 'billing' } }),
          };
        }
        if (String(url).includes('openai')) return { ok: false, status: 401, json: async () => ({}) };
        return { ok: false, status: 403, json: async () => ({}) };
      });
      ext.redisPing.mockResolvedValue('NOPE');
      sql(['count(*)::int AS total FROM maya.maya_model_configs', [{ total: 0 }]]);
      let r = await uc.saude();
      expect(r.flows.find((f) => f.id === 'google_places')).toMatchObject({ status: 'fora', detail: 'billing' });
      expect(r.flows.find((f) => f.id === 'openai')).toMatchObject({ detail: 'HTTP 401' });
      expect(r.flows.find((f) => f.id === 'asaas')).toMatchObject({ detail: 'HTTP 403' });
      expect(r.flows.find((f) => f.id === 'email')).toMatchObject({ status: 'degradado' });
      expect(r.flows.find((f) => f.id === 'storage')).toMatchObject({ status: 'degradado' });
      expect(r.flows.find((f) => f.id === 'maya_agent')).toMatchObject({ status: 'degradado' });
      expect(r.flows.find((f) => f.id === 'jwt_access_secret')).toMatchObject({ status: 'fora' });
      expect(r.services.find((s) => s.name === 'redis')?.status).toBe('fora');
      expect(r.services.find((s) => s.name === 'kafka')?.status).toBe('fora');

      process.env.SMTP_USER = 'u';
      process.env.GOOGLE_PLACES_API_KEY = 'g';
      fetchMock.mockImplementation(async () => ({
        ok: false,
        status: 429,
        json: async () => ({ error: { status: 'RESOURCE_EXHAUSTED', message: 'quota' } }),
      }));
      ext.redisConnect.mockRejectedValue(new Error('x'));
      r = await uc.saude();
      expect(r.flows.find((f) => f.id === 'google_places')).toMatchObject({ status: 'degradado', detail: 'OVER_QUERY_LIMIT' });
      expect(r.flows.find((f) => f.id === 'email')).toMatchObject({ status: 'saudavel' });

      fetchMock.mockImplementation(async () => ({ ok: true, status: 200, json: async () => ({}) }));
      r = await uc.saude();
      expect(r.flows.find((f) => f.id === 'google_places')).toMatchObject({ status: 'degradado', detail: 'HTTP 200' });

      fetchMock.mockRejectedValue(new Error('rede'));
      r = await uc.saude();
      expect(r.flows.find((f) => f.id === 'google_places')).toMatchObject({ status: 'fora', detail: 'rede' });
      expect(r.flows.find((f) => f.id === 'openai')).toMatchObject({ detail: 'rede' });
      expect(r.flows.find((f) => f.id === 'asaas')).toMatchObject({ detail: 'rede' });
      fetchMock.mockRejectedValue('texto');
      r = await uc.saude();
      expect(r.flows.find((f) => f.id === 'google_places')).toMatchObject({ detail: 'falha de rede' });
      expect(r.flows.find((f) => f.id === 'openai')).toMatchObject({ detail: 'falha de rede' });
      expect(r.flows.find((f) => f.id === 'asaas')).toMatchObject({ detail: 'falha de rede' });
    });

    it('lê métricas de cgroup, limite numérico e Kafka com erro/timeout', async () => {
      process.env.KAFKA_BROKERS = 'localhost:9092';
      let leituras = 0;
      ext.lerArquivo.mockImplementation((caminho: string) => {
        if (caminho.endsWith('memory.current')) return '50';
        if (caminho.endsWith('memory.max')) return '200';
        leituras += 1;
        return `usage_usec ${leituras * 10_000}\n`;
      });
      const r = await uc.saude();
      expect(r.host.containerMemory).toBe(25);
      expect(r.host.containerCpu).not.toBeNull();
      for (const evento of ['error', 'timeout'] as const) {
        ext.socketEvento = evento;
        expect((await uc.saude()).services.find((s) => s.name === 'kafka')?.status).toBe('fora');
      }
      ext.lerArquivo.mockImplementation((caminho: string) => (caminho.endsWith('cpu.stat') ? 'outra 1\n' : '0'));
      expect((await uc.saude()).host.containerCpu).toBeNull();
    });

    it('pingKafka cobre host sem porta', async () => {
      process.env.KAFKA_BROKERS = ':abc';
      expect((await uc.saude()).services.find((s) => s.name === 'kafka')?.status).toBe('fora');
    });
  });
});
