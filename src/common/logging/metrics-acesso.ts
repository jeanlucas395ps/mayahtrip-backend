import { timingSafeEqual } from 'node:crypto';

const LOOPBACK = new Set(['127.0.0.1', '::1', '::ffff:127.0.0.1']);

/**
 * O scrape em loopback passa, desde que o Express tenha `trust proxy` em
 * loopback: o pedido que chega pelo Apache traz o IP do cliente. Fora
 * disso, production exige `Authorization: Bearer`. Sem token, development
 * e test continuam abertos para o teste local.
 */
export function metricsAberto(
  ambiente: string | undefined,
  token: string | undefined,
  authorization: string | undefined,
  ip: string | undefined,
): boolean {
  if (ip && LOOPBACK.has(ip)) return true;
  const esperado = token ?? '';
  const recebido = authorization?.startsWith('Bearer ') ? authorization.slice('Bearer '.length) : '';
  if (!esperado) return (ambiente ?? 'development') !== 'production';
  if (!recebido || esperado.length !== recebido.length) return false;
  return timingSafeEqual(Buffer.from(esperado), Buffer.from(recebido));
}
