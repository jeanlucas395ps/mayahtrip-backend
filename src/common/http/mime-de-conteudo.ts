import sharp from 'sharp';

const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const PDF = Buffer.from('%PDF-');

/** Tipos que só valem com os magic bytes certos (KAN-323). */
const EXIGEM_MAGICO = new Set(['image/jpeg', 'image/png', 'image/webp', 'application/pdf', 'image/heic', 'image/heif']);

/**
 * KAN-323: octet-stream não decide o tipo. Magic bytes primeiro. Header ou
 * extensão que dizem imagem/PDF sem os bytes certos → `application/octet-stream`
 * (ex.: um .txt mandado como image/jpeg), e o controller recusa com 400.
 */
export function mimeDeConteudo(bytes: Buffer, declarado?: string, nome?: string): string {
  const magico = porBytes(bytes);
  if (magico) return magico;
  const bruto = (declarado || '').toLowerCase().trim();
  const header = bruto === 'image/jpg' ? 'image/jpeg' : bruto;
  const n = (nome || '').toLowerCase();
  const porNome = n.endsWith('.png')
    ? 'image/png'
    : n.endsWith('.webp')
      ? 'image/webp'
      : n.endsWith('.pdf')
        ? 'application/pdf'
        : n.endsWith('.jpg') || n.endsWith('.jpeg')
          ? 'image/jpeg'
          : n.endsWith('.heic') || n.endsWith('.heif')
            ? 'image/heic'
            : '';
  const alegado = header && header !== 'application/octet-stream' ? header : porNome;
  if (!alegado || EXIGEM_MAGICO.has(alegado)) return 'application/octet-stream';
  return alegado;
}

function porBytes(bytes: Buffer): string | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'image/jpeg';
  if (bytes.length >= 8 && bytes.subarray(0, 8).equals(PNG)) return 'image/png';
  if (bytes.length >= 12 && bytes.subarray(0, 4).toString('ascii') === 'RIFF' && bytes.subarray(8, 12).toString('ascii') === 'WEBP') {
    return 'image/webp';
  }
  if (bytes.length >= 5 && bytes.subarray(0, 5).equals(PDF)) return 'application/pdf';
  if (bytes.length >= 12 && bytes.subarray(4, 8).toString('ascii') === 'ftyp') {
    const marca = bytes.subarray(8, 12).toString('ascii');
    if (marca.startsWith('hei') || marca.startsWith('hev') || marca === 'mif1' || marca === 'msf1') return 'image/heic';
  }
  return null;
}

/** HEIC vira JPEG quando o sharp consegue ler. Senão, null = recusa clara. */
export async function normalizarDocumento(bytes: Buffer, declarado?: string, nome?: string): Promise<{ bytes: Buffer; mime: string } | null> {
  const mime = mimeDeConteudo(bytes, declarado, nome);
  if (mime !== 'image/heic' && mime !== 'image/heif') return { bytes, mime };
  try {
    const jpeg = await sharp(bytes).rotate().jpeg({ quality: 80 }).toBuffer();
    if (!jpeg.length) return null;
    return { bytes: jpeg, mime: 'image/jpeg' };
  } catch {
    return null;
  }
}
