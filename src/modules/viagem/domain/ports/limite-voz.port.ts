export const LIMITE_VOZ = Symbol('LIMITE_VOZ');

export const LIMITE_DIARIO_VOZ_PADRAO = 20;

export interface ResultadoLimiteVoz {
  permitido: boolean;
  usados: number;
  limite: number;
  restantes: number;
}

export interface LimiteVozPort {
  consumir(contaId: string, dataChave?: string): Promise<ResultadoLimiteVoz>;
}
