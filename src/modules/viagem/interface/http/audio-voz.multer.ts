import { BadRequestException } from '@nestjs/common';
import type { MulterOptions } from '@nestjs/platform-express/multer/interfaces/multer-options.interface';

import multer from 'multer';

/** KAN-416 (rework): import ESM default — o projeto é "type": "module" (sem require). */
const memoryStorage = () => multer.memoryStorage();

/** Limite máximo de áudio para rascunho por voz: 2 MB (KAN-416 AC-O1/AC-O3). */
export const LIMITE_AUDIO_VOZ_BYTES = 2 * 1024 * 1024;

/** Duração máxima de áudio para rascunho por voz: 90 segundos (KAN-416 AC-O1/AC-O3). */
export const DURACAO_MAXIMA_VOZ_SEGUNDOS = 90;

/** Formatos aceitos: m4a/aac, webm/opus e mp4/aac (iOS, Android e Web). */
export const MIMES_AUDIO_VOZ = new Set([
  'audio/mp4',
  'audio/m4a',
  'audio/x-m4a',
  'audio/aac',
  'audio/webm',
  'audio/ogg',
  'audio/opus',
  'video/mp4',
  'video/webm',
]);

const EXT_AUDIO_VOZ = /\.(m4a|aac|webm|mp4|opus|ogg)$/i;

export const MSG_FORMATO_AUDIO_VOZ =
  'Envie um áudio válido (M4A/AAC, WebM/Opus ou MP4/AAC), até 2 MB e 90 segundos.';

export const MSG_TAMANHO_AUDIO_VOZ =
  'O áudio excede o limite de 2 MB.';

export const MSG_DURACAO_AUDIO_VOZ =
  'O áudio excede a duração máxima de 90 segundos.';

export function normalizarMimeAudio(mimetype?: string): string {
  return (mimetype ?? '').split(';')[0].trim().toLowerCase();
}

export function mimeAudioVozAceito(mimetype?: string, originalname?: string): boolean {
  const mime = normalizarMimeAudio(mimetype);
  if (MIMES_AUDIO_VOZ.has(mime)) return true;
  if (mime === 'application/octet-stream' || mime === '') {
    return EXT_AUDIO_VOZ.test(originalname ?? '');
  }
  return false;
}

/**
 * AC-O2 (LGPD): storage exclusivamente em memória (memoryStorage),
 * nunca grava áudio em disco nem no GCS.
 */
export function opcoesMulterAudioVoz(): MulterOptions {
  return {
    storage: memoryStorage(),
    limits: {
      fileSize: LIMITE_AUDIO_VOZ_BYTES,
      files: 1,
    },
    fileFilter: (_req, file, cb) => {
      if (mimeAudioVozAceito(file.mimetype, file.originalname)) {
        cb(null, true);
        return;
      }
      cb(
        new BadRequestException({
          code: 'audio_format_unsupported',
          message: MSG_FORMATO_AUDIO_VOZ,
        }) as unknown as Error,
        false,
      );
    },
  };
}
