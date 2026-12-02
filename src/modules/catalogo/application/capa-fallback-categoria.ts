import sharp from 'sharp';
import { categoriaPorSlug } from '../domain/categoria-lugar';

export type CapaFallback = { bytes: Buffer; mime: string };

/**
 * KAN-129 / BUSINESS/07: imagem genérica por categoria (degradê das cores oficiais).
 * Usada quando o lugar existe mas não há mídia local/Google/Unsplash.
 */
export async function gerarCapaFallbackCategoria(slug: string | null | undefined): Promise<CapaFallback> {
  const cat = categoriaPorSlug(slug);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1000" viewBox="0 0 800 1000">
  <defs>
    <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${cat.corInicial}"/>
      <stop offset="100%" stop-color="${cat.corFinal}"/>
    </linearGradient>
  </defs>
  <rect width="800" height="1000" fill="url(#g)"/>
  <circle cx="120" cy="120" r="90" fill="#ffffff" fill-opacity="0.12"/>
</svg>`;
  const bytes = await sharp(Buffer.from(svg)).png().toBuffer();
  return { bytes, mime: 'image/png' };
}
