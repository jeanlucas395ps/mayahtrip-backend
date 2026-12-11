export const CATEGORIAS_AVISO = [
  'roteiro',
  'convites',
  'atividade',
  'comentarios',
  'curtidas',
  'seguidores',
  'maya',
  'marketing',
] as const;

export type CategoriaAviso = (typeof CATEGORIAS_AVISO)[number];

export interface CanaisDeAviso {
  push: Record<CategoriaAviso, boolean>;
  email: Record<CategoriaAviso, boolean>;
}

export function canaisPadrao(): CanaisDeAviso {
  const ligado = () => Object.fromEntries(CATEGORIAS_AVISO.map((categoria) => [categoria, true])) as Record<CategoriaAviso, boolean>;
  return { push: ligado(), email: ligado() };
}

export class PreferenciaNotificacaoInvalidaError extends Error {
  constructor() {
    super('categoria');
    this.name = 'PreferenciaNotificacaoInvalidaError';
  }
}

export function canaisDe(bruto: unknown): CanaisDeAviso {
  const base = canaisPadrao();
  if (!bruto || typeof bruto !== 'object') return base;
  const corpo = bruto as { push?: unknown; email?: unknown };
  return {
    push: mesclar(base.push, corpo.push),
    email: mesclar(base.email, corpo.email),
  };
}

export function aplicarCanais(atual: CanaisDeAviso, entrada: { push?: Record<string, boolean>; email?: Record<string, boolean> }): CanaisDeAviso {
  return {
    push: mesclar(atual.push, entrada.push),
    email: mesclar(atual.email, entrada.email),
  };
}

export function pushDaCategoriaLigado(canais: CanaisDeAviso, categoria: CategoriaAviso | null): boolean {
  if (!categoria) return true;
  return canais.push[categoria] !== false;
}

function mesclar(base: Record<CategoriaAviso, boolean>, entrada: unknown): Record<CategoriaAviso, boolean> {
  const saida = { ...base };
  if (!entrada || typeof entrada !== 'object') return saida;
  for (const [chave, valor] of Object.entries(entrada as Record<string, unknown>)) {
    if (!(CATEGORIAS_AVISO as readonly string[]).includes(chave)) throw new PreferenciaNotificacaoInvalidaError();
    if (typeof valor !== 'boolean') throw new PreferenciaNotificacaoInvalidaError();
    saida[chave as CategoriaAviso] = valor;
  }
  return saida;
}
