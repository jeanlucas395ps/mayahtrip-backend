import sharp from 'sharp';

/** Lado maior alinhado ao CHECK do banco (≤ 1920), que também cabe no AC (≤ 2048). */
export const MAX_LADO_FOTO_ENVIO = 1920;
/** AC-O3: cada foto guardada cabe em 1 MB. */
export const MAX_BYTES_FOTO_ENVIO = 1024 * 1024;
/** Corpo aceito antes de comprimir — abaixo do teto de 32 MB do Cloud Run. */
export const LIMITE_ENTRADA_FOTO = 15 * 1024 * 1024;

/** Formatos reais aceitos após inspeção de magic bytes via sharp (KAN-420). */
const FORMATOS_FOTO_ACEITOS = new Set(['jpeg', 'png', 'webp', 'heif']);

const MIMES_FOTO_ENTRADA = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/heic',
  'image/heif',
  'image/heic-sequence',
]);

export type FotoNormalizada = {
  bytes: Buffer;
  width: number;
  height: number;
  mime: 'image/webp';
};

/**
 * KAN-420: normaliza qualquer foto (JPEG/PNG/WebP/HEIC) para WebP (≤ 1 MB, ≤ 1920 px),
 * aplicando .rotate() para preservar orientação e descartando EXIF/GPS (LGPD).
 * Devolve null quando os bytes não são uma imagem suportada ou HEIC não decodificável.
 */
export async function comprimirFotoReview(bytes: Buffer): Promise<FotoNormalizada | null> {
  if (!bytes || bytes.length === 0 || bytes.length > LIMITE_ENTRADA_FOTO) return null;
  try {
    const meta = await sharp(bytes, { failOn: 'none' }).metadata();
    if (!meta.width || !meta.height || !meta.format || !FORMATOS_FOTO_ACEITOS.has(meta.format)) {
      return null;
    }
  } catch {
    return null;
  }

  let lado = MAX_LADO_FOTO_ENVIO;
  let quality = 82;
  let ultimo: FotoNormalizada | null = null;
  for (let i = 0; i < 8; i++) {
    try {
      const out = await sharp(bytes, { failOn: 'none' })
        .rotate()
        .resize({ width: lado, height: lado, fit: 'inside', withoutEnlargement: true })
        .webp({ quality })
        .toBuffer({ resolveWithObject: true });
      ultimo = { bytes: out.data, width: out.info.width, height: out.info.height, mime: 'image/webp' };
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

/**
 * KAN-420: normaliza sempre via sharp (sem bypass para JPEG pequeno), garantindo
 * remoção de EXIF GPS, preservação de orientação (.rotate()) e saída em image/webp.
 * Retorna null quando o arquivo não é uma imagem válida ou HEIC não suportado.
 */
export async function normalizarFotoUpload<T extends FotoComBytes>(arquivo: T): Promise<T | null> {
  const mime = (arquivo.mime || '').toLowerCase().trim();
  if (!MIMES_FOTO_ENTRADA.has(mime)) return null;
  const comprimida = await comprimirFotoReview(arquivo.bytes);
  if (!comprimida) return null;
  return {
    ...arquivo,
    bytes: comprimida.bytes,
    mime: comprimida.mime,
    width: comprimida.width,
    height: comprimida.height,
  };
}

/** Alias compatível mantido para callers/testes legados. */
export const encolherFotoSePrecisar = normalizarFotoUpload;
