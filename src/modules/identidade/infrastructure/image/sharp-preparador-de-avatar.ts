import { Injectable } from '@nestjs/common';
import sharp from 'sharp';
import { PreparadorDeAvatar } from '../../domain/ports/preparador-de-avatar.port';

const LADO = 256;

@Injectable()
export class SharpPreparadorDeAvatar implements PreparadorDeAvatar {
  async preparar(bytes: Buffer, mime: string): Promise<{ bytes: Buffer; mime: string }> {
    const formato = await resolverFormato(bytes, mime);
    if (!formato) {
      throw new Error('mime');
    }

    const rotacionada = await sharp(bytes, { failOn: 'error' }).rotate().toBuffer();
    const meta = await sharp(rotacionada).metadata();
    if (!meta.width || !meta.height) {
      throw new Error('sem tamanho');
    }

    const lado = Math.min(meta.width, meta.height);
    const left = Math.floor((meta.width - lado) / 2);
    const top = Math.floor((meta.height - lado) / 2);
    // WebP (e similares) saem como JPEG; PNG/JPEG preservam o formato.
    const saidaFormato = formato === 'png' ? 'png' : 'jpeg';
    const saida = await sharp(rotacionada)
      .extract({ left, top, width: lado, height: lado })
      .resize(LADO, LADO)
      .toFormat(saidaFormato)
      .toBuffer();

    return { bytes: saida, mime: saidaFormato === 'png' ? 'image/png' : 'image/jpeg' };
  }
}

async function resolverFormato(bytes: Buffer, mime: string): Promise<'jpeg' | 'png' | 'webp' | 'heif' | null> {
  const m = (mime || '').toLowerCase().trim();
  if (m === 'image/png') return 'png';
  if (m === 'image/jpeg' || m === 'image/jpg') return 'jpeg';
  if (m === 'image/webp') return 'webp';
  if (m === 'image/heic' || m === 'image/heif') return 'heif';

  // Flutter web / alguns pickers mandam application/octet-stream — sniff pelo buffer.
  try {
    const meta = await sharp(bytes, { failOn: 'none' }).metadata();
    if (meta.format === 'png') return 'png';
    if (meta.format === 'jpeg') return 'jpeg';
    if (meta.format === 'webp') return 'webp';
    if (meta.format === 'heif') return 'heif';
  } catch {
    return null;
  }
  return null;
}
