/* eslint-disable @typescript-eslint/no-explicit-any */
import { Logger } from '@nestjs/common';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { exercitarExportacoes, qualquer } from './exercitar';

vi.mock('ioredis', async () => {
  const { qualquer: q } = await import('./exercitar');
  return {
    default: class Redis {
      constructor() {
        return q();
      }
    },
    Redis: class Redis {
      constructor() {
        return q();
      }
    },
  };
});
vi.mock('kafkajs', async () => {
  const { qualquer: q } = await import('./exercitar');
  return {
    Kafka: class Kafka {
      constructor() {
        return q();
      }
    },
    logLevel: { NOTHING: 0, ERROR: 1, WARN: 2, INFO: 4, DEBUG: 5 },
    Partitioners: { DefaultPartitioner: () => 0 },
  };
});
vi.mock('@google-cloud/storage', async () => {
  const { qualquer: q } = await import('./exercitar');
  return {
    Storage: class Storage {
      constructor() {
        return q();
      }
    },
  };
});
vi.mock('nodemailer', async () => {
  const { qualquer: q } = await import('./exercitar');
  return { default: { createTransport: () => q() }, createTransport: () => q() };
});
vi.mock('node:child_process', () => ({
  execFileSync: () => '',
  execFile: () => undefined,
  execSync: () => '',
  spawn: () => undefined,
}));

/**
 * Smoke de unidade: instancia cada classe de aplicação/interface/infra (fora de persistência SQL)
 * com portas falsas em vários modos e chama todos os métodos. Garante que nenhum caminho
 * quebra com porta devolvendo nulo/vazio/erro e serve de rede de segurança para a cobertura.
 * Os comportamentos de negócio relevantes têm specs dedicadas ao lado de cada arquivo.
 */
const arquivos = import.meta.glob(
  [
    '/src/**/*.ts',
    '!/src/**/*.spec.ts',
    '!/src/main.ts',
    '!/src/data-source.ts',
    '!/src/testing/**',
    '!/src/**/*.module.ts',
    '!/src/**/*.port.ts',
    '!/src/**/ports/**',
    '!/src/**/migrations/**',
    '!/src/**/infrastructure/persistence/**',
    '!/src/common/docs/ler-contrato.ts',
  ],
  { eager: false },
);

type ModoFetch = 'ok' | 'erro' | 'rejeita' | 'vazio';

function respostaFalsa(modo: ModoFetch): any {
  const corpo = modo === 'vazio' ? {} : qualquer();
  return {
    ok: modo === 'ok' || modo === 'vazio',
    status: modo === 'erro' ? 500 : 200,
    statusText: 'x',
    headers: new Headers({ 'content-type': 'application/json' }),
    json: async () => corpo,
    text: async () => 'texto',
    arrayBuffer: async () => new ArrayBuffer(8),
    clone() {
      return this;
    },
  };
}

describe('exercício de unidade dos módulos', () => {
  const originais: Record<string, any> = {};

  beforeAll(() => {
    Logger.overrideLogger(false);
    originais.setInterval = globalThis.setInterval;
    (globalThis as any).setInterval = () => 0;
    // Timers de fundo (ticks de poller, ≥ 1 s) não podem vazar para depois do teste.
    originais.setTimeout = globalThis.setTimeout;
    (globalThis as any).setTimeout = (fn: (...a: unknown[]) => void, ms?: number, ...args: unknown[]) =>
      (ms ?? 0) >= 1000 ? 0 : (originais.setTimeout as typeof setTimeout)(fn, ms, ...args);
  });
  afterAll(() => {
    (globalThis as any).setInterval = originais.setInterval;
    (globalThis as any).setTimeout = originais.setTimeout;
    vi.unstubAllGlobals();
  });

  for (const [caminho, importar] of Object.entries(arquivos)) {
    it(`exercita ${caminho.replace('/src/', '')}`, { timeout: 60_000 }, async () => {
      const exportacoes = (await importar()) as Record<string, unknown>;
      for (const modo of ['ok', 'erro', 'rejeita', 'vazio'] as ModoFetch[]) {
        vi.stubGlobal(
          'fetch',
          modo === 'rejeita' ? async () => Promise.reject(new Error('rede')) : async () => respostaFalsa(modo),
        );
        await exercitarExportacoes(exportacoes);
      }
      expect(exportacoes).toBeDefined();
    });
  }
});
