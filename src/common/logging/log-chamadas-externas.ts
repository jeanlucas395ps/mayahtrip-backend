import { AsyncLocalStorage } from 'node:async_hooks';

export type TipoChamada = 'gpt' | 'google';

export interface LinhaChamada {
  origin: string;
  operation: string;
  method: string;
  url: string;
  httpStatus: number | null;
  durationMs: number;
  requestPayload: unknown;
  responsePayload: unknown;
  errorMessage: string | null;
}

const LIMITE = 80_000;
const CHAVES_SECRETAS = new Set([
  'authorization',
  'apikey',
  'key',
  'token',
  'accesstoken',
  'refreshtoken',
  'password',
  'privatekey',
  'clientsecret',
  'xgoogapikey',
]);

export const origemChamada = new AsyncLocalStorage<string>();

export function comOrigem<T>(origem: string, fn: () => T): T {
  return origemChamada.run(origem, fn);
}

export function flagLigada(nome: 'LOG_GPT_ENABLED' | 'LOG_GOOGLE_ENABLED'): boolean {
  return (process.env[nome] ?? '').trim().toLowerCase() === 'true';
}

export function classificarUrl(bruta: string): TipoChamada | null {
  let host = '';
  try {
    host = new URL(bruta).host.toLowerCase();
  } catch {
    return null;
  }
  if (host === 'api.openai.com' || host.endsWith('.openai.com')) return 'gpt';
  if (
    host.endsWith('googleapis.com') ||
    host.endsWith('googleusercontent.com') ||
    host === 'maps.google.com' ||
    host.endsWith('.maps.google.com')
  ) {
    return 'google';
  }
  return null;
}

export function origemPadrao(bruta: string, marcada?: string): string {
  if (marcada) return marcada;
  let url: URL;
  try {
    url = new URL(bruta);
  } catch {
    return 'sistema';
  }
  const path = url.pathname.toLowerCase();
  if (path.includes('computeroutes') || path.includes('directions')) return 'roteiro';
  if (path.includes('/tokeninfo')) return 'login';
  if (path.includes('/messages:send') || path.endsWith('/token')) return 'notificacao';
  if (url.host.includes('places.googleapis')) return 'catalogo';
  if (classificarUrl(bruta) === 'gpt') return 'gpt';
  return 'sistema';
}

export function redigirUrl(bruta: string): string {
  try {
    const url = new URL(bruta);
    for (const nome of [...url.searchParams.keys()]) {
      if (secreta(nome)) url.searchParams.set(nome, '[redigido]');
    }
    return url.toString();
  } catch {
    return bruta.slice(0, 500);
  }
}

export function redigir(valor: unknown): unknown {
  if (Array.isArray(valor)) return valor.map((item) => redigir(item));
  if (valor && typeof valor === 'object') {
    const saida: Record<string, unknown> = {};
    for (const [chave, item] of Object.entries(valor as Record<string, unknown>)) {
      saida[chave] = secreta(chave) ? '[redigido]' : redigir(item);
    }
    return saida;
  }
  if (typeof valor === 'string' && /bearer\s+\S+/i.test(valor)) {
    return valor.replace(/bearer\s+\S+/gi, 'Bearer [redigido]');
  }
  return valor;
}

export function cortar(valor: unknown): unknown {
  let texto: string;
  try {
    texto = JSON.stringify(redigir(valor));
  } catch {
    return { texto: String(valor).slice(0, LIMITE) };
  }
  if (texto.length <= LIMITE) {
    try {
      return JSON.parse(texto);
    } catch {
      return { texto: texto.slice(0, LIMITE) };
    }
  }
  return { cortado: true, texto: texto.slice(0, LIMITE) };
}

function secreta(chave: string): boolean {
  return CHAVES_SECRETAS.has(chave.toLowerCase().replace(/[_-]/g, ''));
}

type EntradaFetch = Parameters<typeof fetch>[0];
type CorpoFetch = RequestInit['body'];

function urlDe(input: EntradaFetch): string {
  if (typeof input === 'string') return input;
  if (input instanceof URL) return input.toString();
  return input.url;
}

function lerCorpo(body: CorpoFetch): unknown {
  if (body == null) return null;
  if (typeof body === 'string') {
    try {
      return JSON.parse(body);
    } catch {
      return body.slice(0, LIMITE);
    }
  }
  if (body instanceof URLSearchParams) return Object.fromEntries(body.entries());
  if (body instanceof Uint8Array) return { bytes: body.byteLength };
  return { tipo: 'corpo-nao-lido' };
}

function headersDe(init: RequestInit | undefined, input: EntradaFetch): Record<string, string> {
  const headers = new Headers(init?.headers ?? (input instanceof Request ? input.headers : undefined));
  const saida: Record<string, string> = {};
  headers.forEach((valor, chave) => {
    saida[chave] = valor;
  });
  return saida;
}

function operacaoDe(bruta: string): string {
  try {
    const url = new URL(bruta);
    return url.pathname.replace(/^\//, '') || url.host;
  } catch {
    return 'desconhecida';
  }
}

export async function observarFetch(
  original: typeof fetch,
  input: EntradaFetch,
  init: RequestInit | undefined,
  deps: {
    habilitado: (tipo: TipoChamada) => boolean;
    salvar: (tipo: TipoChamada, linha: LinhaChamada) => void;
  },
): Promise<Response> {
  const bruta = urlDe(input);
  const tipo = classificarUrl(bruta);
  if (!tipo || !deps.habilitado(tipo)) return original(input, init);

  const inicio = Date.now();
  const method = (init?.method ?? (input instanceof Request ? input.method : 'GET')).toUpperCase();
  const pedido = cortar({
    headers: headersDe(init, input),
    body: lerCorpo(init?.body),
  });
  const base = {
    origin: origemPadrao(bruta, origemChamada.getStore()),
    operation: operacaoDe(bruta),
    method,
    url: redigirUrl(bruta),
    requestPayload: pedido,
  };

  try {
    const resposta = await original(input, init);
    const tipoConteudo = resposta.headers.get('content-type') ?? '';
    let responsePayload: unknown;
    if (tipoConteudo.startsWith('image/') || tipoConteudo.startsWith('audio/') || tipoConteudo.startsWith('video/')) {
      responsePayload = { omitido: true, contentType: tipoConteudo };
    } else {
      try {
        const texto = await resposta.clone().text();
        try {
          responsePayload = cortar(JSON.parse(texto));
        } catch {
          responsePayload = cortar({ texto });
        }
      } catch {
        responsePayload = { texto: 'resposta-nao-lida' };
      }
    }
    deps.salvar(tipo, {
      ...base,
      httpStatus: resposta.status,
      durationMs: Date.now() - inicio,
      responsePayload,
      errorMessage: resposta.ok ? null : `HTTP ${resposta.status}`,
    });
    return resposta;
  } catch (erro) {
    deps.salvar(tipo, {
      ...base,
      httpStatus: null,
      durationMs: Date.now() - inicio,
      responsePayload: null,
      errorMessage: (erro instanceof Error ? erro.message : String(erro)).slice(0, 500),
    });
    throw erro;
  }
}

let instalado = false;

export function instalarLogDeChamadas(deps: {
  habilitado: (tipo: TipoChamada) => boolean;
  salvar: (tipo: TipoChamada, linha: LinhaChamada) => void;
}): void {
  if (instalado) return;
  const original = globalThis.fetch.bind(globalThis);
  globalThis.fetch = ((input: EntradaFetch, init?: RequestInit) =>
    observarFetch(original, input, init, deps)) as typeof fetch;
  instalado = true;
}
