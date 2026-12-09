export const TROCA_CODIGO_APPLE = Symbol('TROCA_CODIGO_APPLE');

/**
 * Troca o authorization code por um refresh token da Apple, guardado
 * cifrado para revogar na exclusão da conta. Falha não bloqueia o login.
 */
export interface TrocaCodigoApple {
  trocar(authorizationCode: string): Promise<string | null>;
}
