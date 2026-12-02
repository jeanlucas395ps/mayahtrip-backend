import { createHash } from 'node:crypto';
import type { Request, Response } from 'express';

/**
 * ETag forte (SHA-256 do corpo) + 304 em If-None-Match.
 * Escreve no `res` (sem `@Res({ passthrough })`) para o lerContrato
 * continuar a ler a assinatura com regex simples.
 * Cache-Control de capa fica no middleware de rotas públicas.
 */
export function responderCapa(
  req: Request,
  res: Response,
  capa: { bytes: Buffer; mime: string },
): void {
  const etag = `"${createHash('sha256').update(capa.bytes).digest('hex')}"`;
  res.setHeader('ETag', etag);

  const cliente = req.headers['if-none-match'];
  if (typeof cliente === 'string' && etagCoincide(cliente, etag)) {
    res.status(304).end();
    return;
  }

  res.setHeader('Content-Type', capa.mime);
  res.status(200).send(capa.bytes);
}

function etagCoincide(cliente: string, etag: string): boolean {
  return cliente
    .split(',')
    .map((parte) => parte.trim().replace(/^W\//, ''))
    .includes(etag);
}
