import { BadRequestException, HttpException, HttpStatus } from '@nestjs/common';
import type { MulterOptions } from '@nestjs/platform-express/multer/interfaces/multer-options.interface';

/** Fotos e vídeos aceites em `POST /places/:id/reviews` (campo `arquivos`). */
export const MIMES_REVIEW = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/heic',
  'image/heif',
  'image/heic-sequence',
  'video/mp4',
  'video/quicktime',
  'video/webm',
  'video/mov',
]);

const EXT_REVIEW = /.(jpe?g|png|webp|heic|heif|mp4|mov|webm)$/i;

/** Uma mídia por `POST /media`, abaixo do teto de 32 MB do Cloud Run. */
export const LIMITE_MIDIA_AVULSA_BYTES = 15 * 1024 * 1024;

/** Limite máximo de arquivos por requisição multipart de avaliação (KAN-420 / OWASP API4). */
export const MAX_ARQUIVOS_REVIEW = 10;

export const MSG_MIDIA_REVIEW =
  'Envie 1 a 10 fotos (JPG/PNG/WebP/HEIC) ou vídeos (MP4/MOV/WebM), até 50 MB cada.';

/**
 * KAN-185: rejeita MIME inválido com HttpException (400).
 * Erro não-HTTP no fileFilter virava 500 no filtro global.
 */
export function mimeReviewAceite(mimetype?: string, originalname?: string): boolean {
  const mime = (mimetype || '').trim().toLowerCase();
  if (MIMES_REVIEW.has(mime)) return true;
  // multipart sem sniff: aceita só se a extensão for de mídia válida.
  if (mime === 'application/octet-stream' || mime === '') {
    return EXT_REVIEW.test(originalname || '');
  }
  return false;
}

export function opcoesMulterReview(limiteBytes: number, maxArquivos?: number): MulterOptions {
  return {
    limits: {
      fileSize: limiteBytes,
      ...(maxArquivos ? { files: maxArquivos } : {}),
    },
    fileFilter: (_req, file, cb) => {
      if (mimeReviewAceite(file.mimetype, file.originalname)) {
        cb(null, true);
        return;
      }
      // HttpException — nunca Error cru (vira 500 no AllExceptionsFilter).
      cb(new BadRequestException({ message: MSG_MIDIA_REVIEW }) as unknown as Error, false);
    },
  };
}

/** Multer/ Nest: LIMIT_* e erros de filtro sem status HTTP → 400/413 estável. */
export function httpDeErroUpload(erro: unknown): HttpException | null {
  if (erro instanceof HttpException) return erro;
  if (!erro || typeof erro !== 'object') return null;
  const e = erro as { name?: string; code?: string; message?: string; status?: number };
  const multer =
    e.name === 'MulterError' ||
    (typeof e.code === 'string' && e.code.startsWith('LIMIT_')) ||
    /unexpected field|file too large|too many files|multer/i.test(e.message ?? '');
  if (!multer) return null;
  if (e.code === 'LIMIT_FILE_SIZE') {
    return new HttpException({ message: MSG_MIDIA_REVIEW }, HttpStatus.PAYLOAD_TOO_LARGE);
  }
  return new HttpException({ message: MSG_MIDIA_REVIEW }, HttpStatus.BAD_REQUEST);
}
