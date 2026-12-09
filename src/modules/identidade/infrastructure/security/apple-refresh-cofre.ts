import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto';

/** AES-256-GCM. A chave deriva de APPLE_PRIVATE_KEY — não há segredo novo no ambiente. */
export function cifrarRefreshApple(texto: string, segredo: string): string {
  const key = createHash('sha256').update(segredo).digest();
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  const cifrado = Buffer.concat([cipher.update(texto, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return Buffer.concat([iv, tag, cifrado]).toString('base64url');
}

export function decifrarRefreshApple(pacote: string, segredo: string): string {
  const buf = Buffer.from(pacote, 'base64url');
  const iv = buf.subarray(0, 12);
  const tag = buf.subarray(12, 28);
  const cifrado = buf.subarray(28);
  const key = createHash('sha256').update(segredo).digest();
  const decipher = createDecipheriv('aes-256-gcm', key, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(cifrado), decipher.final()]).toString('utf8');
}
