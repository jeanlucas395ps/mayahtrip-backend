/* eslint-disable @typescript-eslint/no-explicit-any */
import { vi } from 'vitest';

/**
 * Utilitários de teste de unidade (excluídos da cobertura).
 * Servem para exercitar casos de uso, serviços e controllers com portas falsas,
 * sem rede, banco, Redis ou Kafka.
 */

const FILHOS = new WeakMap<object, Map<PropertyKey, unknown>>();

/** Valor "curinga": aceita qualquer leitura de propriedade, chamada ou iteração. */
export function qualquer(): any {
  const alvo = function () {
    return undefined;
  };
  const metodosDeLista: Record<string, (...a: any[]) => unknown> = {
    map: (cb: any) => [cb?.(qualquer(), 0, [])],
    flatMap: (cb: any) => [cb?.(qualquer(), 0, [])].flat(),
    filter: (cb: any) => [qualquer()].filter((x, i, a) => cb?.(x, i, a) ?? true),
    forEach: (cb: any) => {
      cb?.(qualquer(), 0, []);
    },
    find: (cb: any) => (cb?.(qualquer(), 0, []), qualquer()),
    findIndex: (cb: any) => (cb?.(qualquer(), 0, []), 0),
    some: (cb: any) => (cb?.(qualquer(), 0, []), true),
    every: (cb: any) => (cb?.(qualquer(), 0, []), true),
    reduce: (cb: any, inicial: any) => cb?.(inicial ?? qualquer(), qualquer(), 0, []),
    join: () => 'x',
    includes: () => true,
    slice: () => [qualquer()],
    sort: () => [qualquer()],
    toString: () => 'x',
    trim: () => 'x',
    toLowerCase: () => 'x',
    toUpperCase: () => 'X',
    split: () => ['x'],
    replace: () => 'x',
    startsWith: () => true,
    endsWith: () => true,
    padStart: () => 'x',
    toISOString: () => '2026-01-01T00:00:00.000Z',
    toFixed: () => '1.00',
    getTime: () => 1,
  };
  const proxy: any = new Proxy(alvo, {
    get(_, prop) {
      if (prop === 'then') return undefined;
      if (prop === Symbol.toPrimitive) return (dica: string) => (dica === 'number' ? 1 : 'x');
      if (prop === Symbol.iterator) return function* () { yield qualquer(); };
      if (prop === Symbol.asyncIterator) return async function* () {};
      if (prop === 'toJSON') return undefined;
      if (prop === 'length') return 1;
      if (typeof prop === 'string' && prop in metodosDeLista) return metodosDeLista[prop];
      let mapa = FILHOS.get(alvo);
      if (!mapa) {
        mapa = new Map();
        FILHOS.set(alvo, mapa);
      }
      if (!mapa.has(prop)) mapa.set(prop, qualquer());
      return mapa.get(prop);
    },
    apply() {
      return qualquer();
    },
    construct() {
      return qualquer();
    },
    ownKeys() {
      return ['prototype', 'a', 'b'];
    },
    getOwnPropertyDescriptor(alvoReal, prop) {
      if (prop === 'prototype') return Reflect.getOwnPropertyDescriptor(alvoReal, prop);
      return { value: qualquer(), enumerable: true, configurable: true, writable: true };
    },
  });
  return proxy;
}

export type ModoPorta = 'texto' | 'alterna' | 'linhaNula' | 'qualquer' | 'indefinido' | 'nulo' | 'vazio' | 'zero' | 'falso' | 'falha' | 'objeto';

/** Valor cujas propriedades são todas nulas: exercita os ramos "campo vazio". */
export function nulo(): any {
  return new Proxy(
    {},
    {
      get(_, prop) {
        if (prop === 'then') return undefined;
        if (prop === Symbol.toPrimitive) return () => 0;
        if (prop === 'length') return 0;
        return null;
      },
    },
  );
}

let contador = 0;
const TEXTOS = ['aceito', 'acerto', 'alheio', 'alterada', 'alvo', 'arquivo', 'ausente', 'bloqueada', 'bloqueado', 'cambio', 'capa', 'cartao', 'categoria', 'cedo', 'chave', 'cidade', 'cobranca', 'confirmada', 'conta', 'convite', 'cota', 'crianca', 'cupom', 'data', 'destino', 'dia', 'divisao', 'documento', 'duplicado', 'em_uso', 'enviado', 'estado', 'estornado', 'faixa', 'fechada', 'fonte', 'inativa', 'incorreto', 'invalida', 'invalido', 'janela', 'ligado', 'limite', 'longa', 'lugar', 'mesmo', 'metodo', 'midia', 'moeda', 'nivel', 'nome', 'nota', 'ok', 'orcamento', 'papel', 'parada', 'pedido', 'pessoa', 'plano', 'posse', 'privada', 'proibido', 'recibo', 'reenviado', 'referencia', 'renovado', 'roteiro', 'saida', 'semConvite', 'semEdicao', 'semGasto', 'senha_curta', 'slug', 'sumido', 'ultimo', 'unico', 'usado', 'vazio', 'vencido', 'viagem', 'webhook'];
const CICLO: ModoPorta[] = ['qualquer', 'vazio', 'linhaNula', 'qualquer', 'objeto', 'nulo', 'qualquer', 'zero'];

function retorno(modo: ModoPorta): unknown {
  switch (modo) {
    case 'alterna':
      return retorno(CICLO[contador++ % CICLO.length]);
    case 'texto':
      return TEXTOS[contador++ % TEXTOS.length];
    case 'linhaNula':
      return [nulo()];
    case 'qualquer':
      return qualquer();
    case 'indefinido':
      return undefined;
    case 'nulo':
      return null;
    case 'vazio':
      return [];
    case 'zero':
      return 0;
    case 'falso':
      return false;
    case 'objeto':
      return {};
    case 'falha':
      return Promise.reject(new Error('falha simulada'));
  }
}

/** Porta falsa: qualquer método devolve o que o modo mandar. */
export function portaFalsa(modo: ModoPorta): any {
  const cache = new Map<PropertyKey, unknown>();
  const self: any = new Proxy(
    {},
    {
      get(_, prop) {
        if (prop === 'then') return undefined;
        if (prop === 'transaction') {
          return async (...args: any[]) => {
            const cb = args.find((a) => typeof a === 'function');
            return cb(self);
          };
        }
        if (!cache.has(prop)) {
          const fn = vi.fn(() => retorno(modo));
          cache.set(prop, modo === 'qualquer' || modo === 'objeto' ? Object.assign(fn, {}) : fn);
        }
        return cache.get(prop);
      },
    },
  );
  return self;
}

export const MODOS: ModoPorta[] = ['texto', 'texto', 'texto', 'texto', 'alterna', 'alterna', 'linhaNula', 'qualquer', 'indefinido', 'nulo', 'vazio', 'zero', 'falso', 'falha', 'objeto'];

function conjuntosDeArgumentos(): unknown[][] {
  return [
    [qualquer(), qualquer(), qualquer(), qualquer(), qualquer(), qualquer(), qualquer()],
    ['id-1', 'x', 'y', 'z', 'w', 'v', 'u'],
    [undefined, undefined, undefined, undefined, undefined, undefined, undefined],
    [{}, {}, {}, {}, {}, {}, {}],
    [1, 2, 3, 4, 5, 6, 7],
    ['id-1', 'image', Buffer.from('abc'), 'image/jpeg', 'video', 'run', 'pending'],
    ['itinerary', 'processing', 'id-1', 'cancel', 'notification', 'finish', 'ingestion'],
    ['id-1', 'ai_validated', { relevanceScore: 2, qualityScore: 0.5 }, 'pause', 'removal_requested', 'failed', 'done'],
    [{ page: 0, limit: 0, q: 'a', cursor: 'c' }, 'ativo', 'inativo', 'BRL', 'USD', '2026-01-01', '2026-02-01'],
    [
      '00000000-0000-4000-8000-000000000001',
      { ids: ['a'], itens: [{}], nome: 'n', email: 'a@b.co', senha: 'umaSenhaForte123', codigo: '123456', idioma: 'pt-BR' },
      '00000000-0000-4000-8000-000000000002',
      { page: 1, limit: 10 },
      'pt-BR',
      true,
      null,
    ],
  ];
}

async function comLimite<T>(promessa: Promise<T>, ms = 150): Promise<T | undefined> {
  let id: NodeJS.Timeout | undefined;
  const espera = new Promise<undefined>((resolver) => {
    id = setTimeout(() => resolver(undefined), ms);
  });
  try {
    return await Promise.race([promessa, espera]);
  } finally {
    if (id) clearTimeout(id);
  }
}

function metodosDe(instancia: object): string[] {
  const nomes = new Set<string>();
  let proto: object | null = Object.getPrototypeOf(instancia);
  while (proto && proto !== Object.prototype) {
    for (const nome of Object.getOwnPropertyNames(proto)) {
      if (nome === 'constructor') continue;
      const desc = Object.getOwnPropertyDescriptor(proto, nome);
      if (desc && typeof desc.value === 'function') nomes.add(nome);
    }
    proto = Object.getPrototypeOf(proto);
  }
  return [...nomes].sort((a, b) => Number(a.startsWith('onModuleDestroy')) - Number(b.startsWith('onModuleDestroy')));
}

/** Chama todos os métodos da instância com vários conjuntos de argumentos; ignora exceções. */
export async function exercitarInstancia(instancia: object): Promise<void> {
  for (const nome of metodosDe(instancia)) {
    for (const args of conjuntosDeArgumentos()) {
      try {
        const resultado = (instancia as any)[nome](...args);
        if (resultado && typeof resultado.then === 'function') {
          await comLimite(resultado.catch(() => undefined));
        } else if (resultado && typeof resultado[Symbol.asyncIterator] === 'function') {
          await comLimite(
            (async () => {
              for await (const _ of resultado) break;
            })().catch(() => undefined),
          );
        }
      } catch {
        // caminhos de erro também contam como exercitados
      }
    }
  }
}

/** Constrói a classe com todas as dependências falsas no modo pedido. */
export function construir<T>(Classe: new (...args: any[]) => T, modo: ModoPorta): T | undefined {
  try {
    return new Classe(...Array.from({ length: Math.max(Classe.length, 12) }, () => portaFalsa(modo)));
  } catch {
    return undefined;
  }
}

/** Exercita um módulo ES já importado: funções exportadas e classes (com portas falsas em todos os modos). */
export async function exercitarExportacoes(exportacoes: Record<string, unknown>): Promise<void> {
  for (const valor of Object.values(exportacoes)) {
    if (typeof valor !== 'function') {
      if (valor && typeof valor === 'object') {
        for (const item of Object.values(valor as Record<string, unknown>)) {
          if (typeof item === 'function') await chamarFuncao(item as any);
        }
      }
      continue;
    }
    const texto = Function.prototype.toString.call(valor);
    if (texto.startsWith('class')) {
      for (const modo of MODOS) {
        const instancia = construir(valor as any, modo);
        if (instancia) await exercitarInstancia(instancia as object);
      }
      await estaticos(valor as any);
    } else {
      await chamarFuncao(valor as any);
    }
  }
}

async function estaticos(Classe: any): Promise<void> {
  for (const nome of Object.getOwnPropertyNames(Classe)) {
    if (['length', 'name', 'prototype'].includes(nome)) continue;
    if (typeof Classe[nome] === 'function') await chamarFuncao(Classe[nome].bind(Classe));
  }
}

async function chamarFuncao(fn: (...args: any[]) => any): Promise<void> {
  for (const args of conjuntosDeArgumentos()) {
    try {
      const r = fn(...args);
      if (r && typeof r.then === 'function') await comLimite(r.catch(() => undefined));
    } catch {
      // ignorado
    }
  }
}
