export const TIMEOUT_DIA_MS = 180_000;

export const CODIGOS_ERRO_GERACAO = [
  'agent_missing',
  'openai_key_missing',
  'openai_timeout',
  'openai_rate_limited',
  'openai_unavailable',
  'invalid_ai_response',
  'places_unavailable',
] as const;

export type CodigoErroGeracao = (typeof CODIGOS_ERRO_GERACAO)[number];

export type StatsGeracao = {
  days: number;
  stops: number;
  placesResolved: number;
  placesNotFound: number;
  tokens: number;
  estimatedCostUsd?: number;
  durationMs?: number;
  missingDayNumbers?: number[];
};

export type EventoGeracao =
  | { type: 'day_started'; jobId: string; dayNumber: number; date: string | null }
  | {
      type: 'stop_created';
      jobId: string;
      stopId: string;
      dayNumber: number;
      time: string | null;
      title: string;
      city: string | null;
      isTransition: boolean;
    }
  | { type: 'stop_ready'; jobId: string; stopId: string; placeId: string | null; status: 'ready' | 'not_found' }
  | { type: 'day_failed'; jobId: string; dayNumber: number; code: CodigoErroGeracao }
  | { type: 'done'; jobId: string; status: 'completed' | 'done_partial' | 'failed'; stats: StatsGeracao }
  | { type: 'error'; jobId: string; code: CodigoErroGeracao | string; message: string };

const MENSAGENS: Record<CodigoErroGeracao, string> = {
  agent_missing: 'O agente de geração de roteiro não está configurado.',
  openai_key_missing: 'A chave da OpenAI não está configurada.',
  openai_timeout: 'A geração do roteiro excedeu o tempo limite.',
  openai_rate_limited: 'A OpenAI está temporariamente indisponível (limite de pedidos).',
  openai_unavailable: 'A OpenAI está indisponível no momento.',
  invalid_ai_response: 'A resposta da IA foi inválida neste dia.',
  places_unavailable: 'Não foi possível resolver os lugares agora.',
};

export function mensagemDeErroGeracao(codigo: string): string {
  return MENSAGENS[codigo as CodigoErroGeracao] ?? 'Não foi possível gerar o roteiro.';
}

export function codigoDeErroGeracao(erro: unknown): CodigoErroGeracao {
  const nome = erro instanceof Error ? erro.name : '';
  const codigo =
    erro && typeof erro === 'object' && 'code' in erro ? String((erro as { code: unknown }).code) : '';
  if (nome === 'ChaveAusente' || codigo === 'chave_ausente') return 'openai_key_missing';
  if (nome === 'AgenteAusente' || codigo === 'agent_missing') return 'agent_missing';
  if (nome === 'Timeout' || codigo === 'openai_timeout') return 'openai_timeout';
  if (nome === 'LimiteOpenAi' || codigo === 'openai_rate_limit') return 'openai_rate_limited';
  // KAN-194 (QA 10538): OpenAI fora do ar / chave recusada (HTTP != 429) não é «resposta inválida».
  if (nome === 'ErroOpenAi' || codigo === 'openai_error') return 'openai_unavailable';
  if (codigo === 'places_unavailable') return 'places_unavailable';
  return 'invalid_ai_response';
}

export function orcamentoTotalMs(dias: number): number {
  const n = Number.isFinite(dias) && dias > 0 ? Math.floor(dias) : 1;
  return n * TIMEOUT_DIA_MS;
}

/** Custo aproximado gpt-4o-mini (USD / 1M tokens), só para metadados do job. */
export function custoEstimadoUsd(tokensEntrada: number, tokensSaida: number): number {
  return Number(((tokensEntrada * 0.15 + tokensSaida * 0.6) / 1_000_000).toFixed(6));
}

export function eventoDuplicado(existentes: EventoGeracao[], evento: EventoGeracao): boolean {
  return existentes.some((atual) => mesmaIdentidade(atual, evento));
}

function mesmaIdentidade(a: EventoGeracao, b: EventoGeracao): boolean {
  if (a.type !== b.type) return false;
  if (a.type === 'stop_created' && b.type === 'stop_created') return a.stopId === b.stopId;
  if (a.type === 'stop_ready' && b.type === 'stop_ready') return a.stopId === b.stopId;
  if (a.type === 'day_started' && b.type === 'day_started') return a.dayNumber === b.dayNumber;
  if (a.type === 'day_failed' && b.type === 'day_failed') return a.dayNumber === b.dayNumber;
  if (a.type === 'done' && b.type === 'done') return true;
  if (a.type === 'error' && b.type === 'error') return true;
  return false;
}
