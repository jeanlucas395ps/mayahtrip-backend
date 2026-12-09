import { createHash, createVerify, KeyObject } from 'node:crypto';

export const ISS_APPLE = 'https://appleid.apple.com';

const FOLGA_SEGUNDOS = 60;

export interface ClaimsApple {
  sub: string;
  email: string | null;
  emailVerificado: boolean;
  emailPrivado: boolean;
}

export type MotivoApple = 'malformado' | 'assinatura' | 'expirado' | 'iat' | 'iss' | 'aud' | 'nonce' | 'sub';

export interface ResultadoAppleJwt {
  ok: boolean;
  perfil?: ClaimsApple;
  motivo?: MotivoApple;
}

/**
 * Confere um identity token RS256 já resolvido para a chave pública do `kid`.
 * O nonce cru do app vira SHA-256 hex e tem de bater com a claim `nonce`.
 */
export function validarJwtApple(params: {
  token: string;
  nonce: string;
  agoraSegundos: number;
  audiencias: string[];
  chavePublica: KeyObject;
  /** A troca do authorization code devolve um id_token sem a claim nonce. */
  exigirNonce?: boolean;
}): ResultadoAppleJwt {
  const partes = params.token.split('.');
  if (partes.length !== 3 || partes.some((parte) => parte.length === 0)) {
    return { ok: false, motivo: 'malformado' };
  }
  const [cabecalhoB64, corpoB64, assinaturaB64] = partes;

  let cabecalho: { alg?: string };
  let payload: Record<string, unknown>;
  try {
    cabecalho = JSON.parse(Buffer.from(cabecalhoB64, 'base64url').toString('utf8')) as { alg?: string };
    payload = JSON.parse(Buffer.from(corpoB64, 'base64url').toString('utf8')) as Record<string, unknown>;
  } catch {
    return { ok: false, motivo: 'malformado' };
  }
  if (cabecalho.alg !== 'RS256') return { ok: false, motivo: 'assinatura' };

  let assinaturaOk = false;
  try {
    const verifier = createVerify('RSA-SHA256');
    verifier.update(`${cabecalhoB64}.${corpoB64}`);
    assinaturaOk = verifier.verify(params.chavePublica, Buffer.from(assinaturaB64, 'base64url'));
  } catch {
    return { ok: false, motivo: 'assinatura' };
  }
  if (!assinaturaOk) return { ok: false, motivo: 'assinatura' };

  if (payload.iss !== ISS_APPLE) return { ok: false, motivo: 'iss' };

  const auds = audienciasDaClaim(payload.aud);
  if (params.audiencias.length === 0 || !auds.some((aud) => params.audiencias.includes(aud))) {
    return { ok: false, motivo: 'aud' };
  }

  const exp = numero(payload.exp);
  const iat = numero(payload.iat);
  if (exp === null || exp + FOLGA_SEGUNDOS < params.agoraSegundos) return { ok: false, motivo: 'expirado' };
  if (iat === null || iat > params.agoraSegundos + FOLGA_SEGUNDOS) return { ok: false, motivo: 'iat' };

  if (params.exigirNonce !== false) {
    const esperado = createHash('sha256').update(params.nonce).digest('hex');
    if (typeof payload.nonce !== 'string' || payload.nonce !== esperado) return { ok: false, motivo: 'nonce' };
  }

  const sub = typeof payload.sub === 'string' ? payload.sub.trim() : '';
  if (!sub) return { ok: false, motivo: 'sub' };

  const emailBruto = typeof payload.email === 'string' ? payload.email.trim().toLowerCase() : '';
  const email = emailBruto.length > 0 ? emailBruto : null;
  const emailVerificado = payload.email_verified === true || payload.email_verified === 'true';
  const emailPrivado =
    payload.is_private_email === true ||
    payload.is_private_email === 'true' ||
    (email?.endsWith('@privaterelay.appleid.com') ?? false);

  return { ok: true, perfil: { sub, email, emailVerificado, emailPrivado } };
}

export function kidDoJwt(token: string): string | null {
  const cabecalho = token.split('.')[0];
  if (!cabecalho) return null;
  try {
    const json = JSON.parse(Buffer.from(cabecalho, 'base64url').toString('utf8')) as { kid?: unknown };
    return typeof json.kid === 'string' && json.kid.trim() ? json.kid.trim() : null;
  } catch {
    return null;
  }
}

function audienciasDaClaim(aud: unknown): string[] {
  if (typeof aud === 'string' && aud.trim()) return [aud.trim()];
  if (Array.isArray(aud)) return aud.filter((item): item is string => typeof item === 'string' && item.trim().length > 0);
  return [];
}

function numero(valor: unknown): number | null {
  const n = typeof valor === 'number' ? valor : typeof valor === 'string' ? Number(valor) : NaN;
  return Number.isFinite(n) ? n : null;
}
