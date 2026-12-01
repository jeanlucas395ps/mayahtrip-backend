export type TipoDeDivisao = 'equal' | 'percent' | 'fixed';

export interface ParteDaDivisao {
  participantId: string;
  allocationType: TipoDeDivisao;
  allocationValue?: number;
}

export interface ParteFechada {
  participantId: string;
  allocationType: TipoDeDivisao;
  allocationValue: number | null;
  shareAmount: number;
}

export function fecharDivisao(valor: number, partes: ParteDaDivisao[]): ParteFechada[] | 'divisao' {
  if (partes.length === 0 || partes.some((parte, indice) => partes.findIndex((outra) => outra.participantId === parte.participantId) !== indice)) {
    return 'divisao';
  }
  const tipos = new Set(partes.map((parte) => parte.allocationType));
  if (tipos.size !== 1) return 'divisao';
  const ordenadas = [...partes].sort((a, b) => a.participantId.localeCompare(b.participantId));
  const tipo = ordenadas[0].allocationType;
  if (tipo === 'equal') {
    const base = Math.floor((valor * 100) / ordenadas.length) / 100;
    const resto = centavos(valor - base * ordenadas.length);
    return ordenadas.map((parte, indice) => ({
      participantId: parte.participantId,
      allocationType: 'equal',
      allocationValue: null,
      shareAmount: indice === ordenadas.length - 1 ? centavos(base + resto) : base,
    }));
  }
  // Percentual e valor fixo exigem o valor em todas as partes; a partir daqui ele existe.
  if (ordenadas.some((parte) => parte.allocationValue === undefined)) return 'divisao';
  const alocados = ordenadas.map((parte) => ({ participantId: parte.participantId, valor: parte.allocationValue as number }));
  const soma = alocados.reduce((total, parte) => total + parte.valor, 0);
  if (tipo === 'percent') {
    if (Math.abs(soma - 100) > 0.01) return 'divisao';
    const cotas = alocados.map((parte) => centavos((valor * parte.valor) / 100));
    cotas[cotas.length - 1] = centavos(cotas[cotas.length - 1] + centavos(valor - cotas.reduce((a, b) => a + b, 0)));
    return alocados.map((parte, indice) => ({
      participantId: parte.participantId,
      allocationType: 'percent',
      allocationValue: parte.valor,
      shareAmount: cotas[indice],
    }));
  }
  if (Math.abs(soma - valor) > 0.01) return 'divisao';
  return alocados.map((parte) => ({
    participantId: parte.participantId,
    allocationType: 'fixed',
    allocationValue: parte.valor,
    shareAmount: centavos(parte.valor),
  }));
}

function centavos(valor: number): number {
  return Math.round(valor * 100) / 100;
}
