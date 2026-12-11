export const RITMOS_VIAGEM = ['tranquilo', 'equilibrado', 'intenso'] as const;
export const ORCAMENTOS_VIAGEM = ['economico', 'moderado', 'luxuoso'] as const;
export const INTERESSES_VIAGEM = ['Gastronomia', 'História e cultura', 'Vida noturna', 'Compras', 'Natureza', 'Arte'] as const;
export const DIETAS_VIAGEM = ['vegetariana', 'vegana', 'sem-gluten', 'sem-lactose', 'halal', 'kosher'] as const;

export type RitmoViagem = (typeof RITMOS_VIAGEM)[number];
export type OrcamentoViagem = (typeof ORCAMENTOS_VIAGEM)[number];

export interface PreferenciaDeViagem {
  ritmo: RitmoViagem;
  orcamento: OrcamentoViagem;
  interesses: string[];
  dietas: string[];
}

export const PREFERENCIA_VIAGEM_PADRAO: PreferenciaDeViagem = {
  ritmo: 'equilibrado',
  orcamento: 'moderado',
  interesses: ['Gastronomia'],
  dietas: [],
};

export class PreferenciaViagemInvalidaError extends Error {
  constructor(readonly motivo: 'ritmo' | 'orcamento' | 'interesse' | 'dieta') {
    super(motivo);
    this.name = 'PreferenciaViagemInvalidaError';
  }
}

export function preferenciaDeViagem(bruto: unknown): PreferenciaDeViagem {
  if (!bruto || typeof bruto !== 'object') return { ...PREFERENCIA_VIAGEM_PADRAO, interesses: [...PREFERENCIA_VIAGEM_PADRAO.interesses] };
  const corpo = bruto as Record<string, unknown>;
  return normalizarViagem({
    ritmo: typeof corpo.ritmo === 'string' ? corpo.ritmo : undefined,
    orcamento: typeof corpo.orcamento === 'string' ? corpo.orcamento : undefined,
    interesses: Array.isArray(corpo.interesses) ? corpo.interesses.filter((item): item is string => typeof item === 'string') : undefined,
    dietas: Array.isArray(corpo.dietas) ? corpo.dietas.filter((item): item is string => typeof item === 'string') : undefined,
  });
}

export function normalizarViagem(entrada: {
  ritmo?: string;
  orcamento?: string;
  interesses?: string[];
  dietas?: string[];
}): PreferenciaDeViagem {
  const ritmo = (entrada.ritmo ?? PREFERENCIA_VIAGEM_PADRAO.ritmo) as RitmoViagem;
  const orcamento = (entrada.orcamento ?? PREFERENCIA_VIAGEM_PADRAO.orcamento) as OrcamentoViagem;
  if (!RITMOS_VIAGEM.includes(ritmo)) throw new PreferenciaViagemInvalidaError('ritmo');
  if (!ORCAMENTOS_VIAGEM.includes(orcamento)) throw new PreferenciaViagemInvalidaError('orcamento');
  const interesses = unicos(entrada.interesses ?? PREFERENCIA_VIAGEM_PADRAO.interesses, INTERESSES_VIAGEM, 'interesse');
  const dietas = unicos(entrada.dietas ?? [], DIETAS_VIAGEM, 'dieta');
  return { ritmo, orcamento, interesses, dietas };
}

function unicos(valores: string[], permitidos: readonly string[], motivo: 'interesse' | 'dieta'): string[] {
  const vistos = new Set<string>();
  for (const valor of valores) {
    const limpo = valor.trim();
    if (!permitidos.includes(limpo)) throw new PreferenciaViagemInvalidaError(motivo);
    vistos.add(limpo);
  }
  return [...vistos];
}
