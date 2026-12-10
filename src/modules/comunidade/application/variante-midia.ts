import sharp from 'sharp';

/** KAN-322: thumb 400 px e full 1080 px, sem aumentar foto já menor. */
export async function varianteDeFoto(
  bytes: Buffer,
  mime: string,
  variante: 'thumb' | 'full',
): Promise<{ bytes: Buffer; mime: string }> {
  if (!mime.startsWith('image/')) return { bytes, mime: mime || 'application/octet-stream' };
  const lado = variante === 'thumb' ? 400 : 1080;
  const out = await sharp(bytes)
    .rotate()
    .resize({ width: lado, height: lado, fit: 'inside', withoutEnlargement: true })
    .jpeg({ quality: 80 })
    .toBuffer();
  return { bytes: out, mime: 'image/jpeg' };
}

export function urlDaMidiaDoPost(postId: string, mediaId: string, variante?: 'thumb'): string {
  const base = `/v1/posts/${postId}/media/${mediaId}`;
  return variante === 'thumb' ? `${base}?v=thumb` : base;
}
