import sharp from 'sharp';

/** Lado maior alinhado ao CHECK do banco (≤ 1920), que também cabe no AC (≤ 2048). */
export const MAX_LADO_FOTO_ENVIO = 1920;
/** AC-O3: cada foto guardada cabe em 1 MB. */
export const MAX_BYTES_FOTO_ENVIO = 1024 * 1024;
/** Corpo aceito antes de comprimir — abaixo do teto de 32 MB do Cloud Run. */
export const LIMITE_ENTRADA_FOTO = 15 * 1024 * 1024;

/**
 * Redimensiona e reencoda em JPEG (~qualidade 80) até caber em 1 MB e 1920 px.
 * Devolve null quando os bytes não são uma imagem que o sharp consegue ler.
 */
export async function comprimirFotoReview(
  bytes: Buffer,
): Promise<{ bytes: Buffer; width: number; height: number } | null> {
  try {
    const meta = await sharp(bytes, { failOn: 'none' }).metadata();
    if (!meta.width || !meta.height) return null;
  } catch {
    return null;
  }

  let lado = MAX_LADO_FOTO_ENVIO;
  let quality = 80;
  let ultimo: { bytes: Buffer; width: number; height: number } | null = null;
  for (let i = 0; i < 8; i++) {
    try {
      const out = await sharp(bytes, { failOn: 'none' })
        .rotate()
        .resize({ width: lado, height: lado, fit: 'inside', withoutEnlargement: true })
        .jpeg({ quality })
        .toBuffer({ resolveWithObject: true });
      ultimo = { bytes: out.data, width: out.info.width, height: out.info.height };
      if (
        out.data.length <= MAX_BYTES_FOTO_ENVIO &&
        out.info.width <= MAX_LADO_FOTO_ENVIO &&
        out.info.height <= MAX_LADO_FOTO_ENVIO
      ) {
        return ultimo;
      }
    } catch {
      return null;
    }
    if (quality > 45) quality -= 10;
    else lado = Math.max(480, Math.round(lado * 0.7));
  }
  if (
    ultimo &&
    ultimo.bytes.length <= MAX_BYTES_FOTO_ENVIO &&
    ultimo.width <= MAX_LADO_FOTO_ENVIO &&
    ultimo.height <= MAX_LADO_FOTO_ENVIO
  ) {
    return ultimo;
  }
  return null;
}

type FotoComBytes = { bytes: Buffer; mime: string; width: number; height: number };

/** JPEG já dentro do teto passa direto. PNG/WebP/HEIC e fotos grandes viram JPEG. */
export async function encolherFotoSePrecisar<T extends FotoComBytes>(arquivo: T): Promise<T> {
  const mime = (arquivo.mime || '').toLowerCase().trim();
  const heic = mime === 'image/heic' || mime === 'image/heif' || mime === 'image/heic-sequence';
  const foto =
    mime === 'image/jpeg' || mime === 'image/jpg' || mime === 'image/png' || mime === 'image/webp' || heic;
  if (!foto) return arquivo;
  const jpegPequeno =
    (mime === 'image/jpeg' || mime === 'image/jpg') &&
    arquivo.bytes.length > 0 &&
    arquivo.bytes.length <= MAX_BYTES_FOTO_ENVIO &&
    Number.isFinite(arquivo.width) &&
    Number.isFinite(arquivo.height) &&
    arquivo.width >= 1 &&
    arquivo.height >= 1 &&
    arquivo.width <= MAX_LADO_FOTO_ENVIO &&
    arquivo.height <= MAX_LADO_FOTO_ENVIO;
  if (jpegPequeno) {
    try {
      const meta = await sharp(arquivo.bytes, { failOn: 'none' }).metadata();
      if (
        meta.width &&
        meta.height &&
        meta.width <= MAX_LADO_FOTO_ENVIO &&
        meta.height <= MAX_LADO_FOTO_ENVIO
      ) {
        return arquivo;
      }
    } catch {
      return arquivo;
    }
  }
  const comprimida = await comprimirFotoReview(arquivo.bytes);
  if (!comprimida) return arquivo;
  return { ...arquivo, bytes: comprimida.bytes, mime: 'image/jpeg', width: comprimida.width, height: comprimida.height };
}
