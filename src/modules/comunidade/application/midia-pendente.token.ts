import { createHmac, timingSafeEqual } from 'node:crypto';

export interface MidiaPendenteClaims {
  sub: string;
  key: string;
  mime: string;
  w: number;
  h: number;
  n: number;
  kind: 'photo' | 'video';
  dur: number | null;
  exp: number;
}

function b64url(buf: Buffer): string {
  return buf.toString('base64url');
}

/** Token opaco da mídia já gravada. O review só referencia, sem reenviar os bytes. */
export function assinarMidiaPendente(claims: MidiaPendenteClaims, segredo: string): string {
  const payload = b64url(Buffer.from(JSON.stringify(claims)));
  const sig = b64url(createHmac('sha256', segredo).update(payload).digest());
  return `${payload}.${sig}`;
}

export function lerMidiaPendente(token: string, segredo: string): MidiaPendenteClaims | null {
  if (!segredo) return null;
  const ponto = token.indexOf('.');
  if (ponto <= 0) return null;
  const payload = token.slice(0, ponto);
  const sig = token.slice(ponto + 1);
  if (!payload || !sig || sig.includes('.')) return null;
  const esperado = b64url(createHmac('sha256', segredo).update(payload).digest());
  const a = Buffer.from(sig);
  const b = Buffer.from(esperado);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const claims = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as MidiaPendenteClaims;
    if (!claims || claims.exp < Date.now()) return null;
    if (!claims.sub || !claims.key || !claims.mime) return null;
    if (claims.kind !== 'photo' && claims.kind !== 'video') return null;
    return claims;
  } catch {
    return null;
  }
}

export function segredoMidiaPendente(): string {
  return process.env.JWT_ACCESS_SECRET ?? '';
}
