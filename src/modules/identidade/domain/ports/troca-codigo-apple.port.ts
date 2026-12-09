export const TROCA_CODIGO_APPLE = Symbol('TROCA_CODIGO_APPLE');

/**
 * Troca o authorization code por um refresh token da Apple, guardado
 * cifrado para revogar na exclusão da conta. Falha não bloqueia o login.
 */
export interface IdentidadeAppleTrocada {
  sub: string;
  refresh: string | null;
}

export interface TrocaCodigoApple {
  trocar(authorizationCode: string): Promise<string | null>;
  /** Uma única troca: o code da Apple vale uma vez. Devolve o sub do id_token. */
  identificar(authorizationCode: string): Promise<IdentidadeAppleTrocada | null>;
  /** Revoga o refresh na Apple. Falha não bloqueia a exclusão da conta. */
  revogar(refreshToken: string): Promise<boolean>;
}
