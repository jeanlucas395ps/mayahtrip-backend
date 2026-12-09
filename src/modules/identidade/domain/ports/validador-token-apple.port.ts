export const VALIDADOR_TOKEN_APPLE = Symbol('VALIDADOR_TOKEN_APPLE');

export interface PerfilApple {
  sub: string;
  email: string | null;
  emailVerificado: boolean;
  emailPrivado: boolean;
}

/**
 * A API valida o identity token da Apple (JWKS RS256). O app não
 * chama a Apple para essa verificação.
 */
export interface ValidadorTokenApple {
  validar(identityToken: string, nonce: string): Promise<PerfilApple | null>;
}
