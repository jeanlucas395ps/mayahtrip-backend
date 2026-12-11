const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

const UNIAO_EUROPEIA = new Set([
  'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE', 'IT', 'LV', 'LT', 'LU', 'MT', 'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE',
]);

export interface SugestaoMala {
  name: string;
  notes: string | null;
}

export interface ContextoMala {
  cidades: string[];
  mes: number | null;
  dias: number;
  paradas: string[];
}

/** Documento padrão da mala: residência × destinos. null mantém o catálogo. */
export function nomeDocumentoPadrao(residenciaIso: string | null, destinosIso: string[]): string | null {
  const residencia = (residenciaIso ?? '').toUpperCase();
  const destinos = [...new Set(destinosIso.map((iso) => iso.toUpperCase()).filter((iso) => iso.length === 2))];
  if (!residencia || destinos.length === 0) return null;
  const noBloco = destinos.every((iso) => iso === residencia || UNIAO_EUROPEIA.has(iso));
  if (residencia === 'PT' && noBloco) return 'Cartão de Cidadão ou Passaporte';
  if (destinos.some((iso) => iso !== residencia)) return 'Passaporte';
  return null;
}

/** Sugestões só citam cidades e o mês desta viagem. */
export function sugerirMala(ctx: ContextoMala): SugestaoMala[] {
  const cidade = ctx.cidades.map((nome) => nome.trim()).find((nome) => nome.length > 0) ?? 'o destino';
  const mes = ctx.mes !== null && ctx.mes >= 1 && ctx.mes <= 12 ? MESES[ctx.mes - 1] : null;
  const dias = ctx.dias > 0 ? ctx.dias : 1;
  const chuva = mes ? `${mes[0].toUpperCase()}${mes.slice(1)} em ${cidade} pede capa de chuva.` : `Leve capa de chuva para ${cidade}.`;
  const passos = ctx.paradas.length > 0 ? `${dias} dias de caminhada em ${cidade}` : `Para andar em ${cidade}`;
  return [
    { name: 'Guarda-chuva compacto', notes: chuva },
    { name: 'Sapato confortável', notes: passos },
    { name: 'Garrafa reutilizável', notes: null },
    { name: 'Cópia digital do documento', notes: null },
  ];
}

export function impressaoDaMala(ctx: ContextoMala): string {
  return [ctx.cidades.join('|'), String(ctx.mes ?? ''), String(ctx.dias), ctx.paradas.join('|')].join('§');
}
