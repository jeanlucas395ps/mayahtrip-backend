import { LocaleOficial } from '../value-objects/idioma.vo';

export const TRADUTOR_LUGAR = Symbol('TRADUTOR_LUGAR');

export interface LugarTraduzido {
  cidade: string | null;
  pais: string | null;
}

/**
 * KAN-166: traduz cidade/país da geolocalização (ipapi devolve em inglês) pelo
 * catálogo geográfico. Sem tradução devolve o nome original.
 */
export interface TradutorDeLugar {
  traduzir(
    lugar: { cidade: string | null; paisCodigo: string | null; paisNome: string | null },
    locale: LocaleOficial,
  ): Promise<LugarTraduzido>;
}
