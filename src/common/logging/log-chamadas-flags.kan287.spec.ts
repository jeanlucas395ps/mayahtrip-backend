import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { Logger } from '@nestjs/common';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { flagLigada } from './log-chamadas-externas';
import { LogChamadasService } from './log-chamadas.service';

/**
 * KAN-287 (QA 11038): as tabelas de log ficavam com 0 linhas. As flags
 * LOG_GPT_ENABLED/LOG_GOOGLE_ENABLED estavam no env do job de deploy, mas o
 * render-dotenv-from-env.py só escreve as chaves da lista KEYS, e elas não
 * estavam lá: o .env do servidor saía sem as flags e o log ficava desligado.
 */
const raiz = process.cwd();
const script = readFileSync(join(raiz, 'scripts/ci/render-dotenv-from-env.py'), 'utf8');
const workflow = readFileSync(join(raiz, '.github/workflows/deploy-hml.yml'), 'utf8');
const chavesDoScript = new Set([...script.matchAll(/^\s+"([A-Z0-9_]+)",\s*$/gm)].map((m) => m[1]));

describe('KAN-287: flags de log chegam ao .env do deploy', () => {
  it('render-dotenv escreve LOG_GPT_ENABLED e LOG_GOOGLE_ENABLED', () => {
    expect(chavesDoScript.has('LOG_GPT_ENABLED')).toBe(true);
    expect(chavesDoScript.has('LOG_GOOGLE_ENABLED')).toBe(true);
  });

  it('toda chave LOG_* do env do deploy está na lista do render-dotenv', () => {
    const doWorkflow = [...workflow.matchAll(/^\s+(LOG_[A-Z0-9_]+):/gm)].map((m) => m[1]);
    expect(doWorkflow.length).toBeGreaterThan(0);
    for (const chave of doWorkflow) expect(chavesDoScript.has(chave)).toBe(true);
  });
});

describe('KAN-287: padrão da flag', () => {
  afterEach(() => {
    delete process.env.LOG_GPT_ENABLED;
    delete process.env.LOG_GOOGLE_ENABLED;
    vi.restoreAllMocks();
  });

  it('só «true» (sem diferenciar maiúsculas e espaços) liga; ausente ou outro valor desliga', () => {
    for (const v of ['true', 'TRUE', ' True ']) {
      process.env.LOG_GOOGLE_ENABLED = v;
      expect(flagLigada('LOG_GOOGLE_ENABLED')).toBe(true);
    }
    for (const v of ['', 'false', '1', 'yes']) {
      process.env.LOG_GOOGLE_ENABLED = v;
      expect(flagLigada('LOG_GOOGLE_ENABLED')).toBe(false);
    }
    delete process.env.LOG_GOOGLE_ENABLED;
    expect(flagLigada('LOG_GOOGLE_ENABLED')).toBe(false);
  });

  it('ao instalar, registra no log do servidor se cada flag está ligada (sem valores sensíveis)', () => {
    process.env.LOG_GOOGLE_ENABLED = 'true';
    const log = vi.spyOn(Logger.prototype, 'log').mockImplementation(() => undefined);
    new LogChamadasService({} as never).instalar();
    const textos = log.mock.calls.map((c) => String(c[0]));
    expect(textos.some((t) => t.includes('LOG_GPT_ENABLED=desligado') && t.includes('LOG_GOOGLE_ENABLED=ligado'))).toBe(true);
  });
});
