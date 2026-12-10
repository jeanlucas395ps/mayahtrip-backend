import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { urlDaMidiaDoPost, varianteDeFoto } from './variante-midia';

describe('variante da mídia do post (KAN-322)', () => {
  it('thumb fica em 400 e full em 1080, os dois JPEG', async () => {
    const jpeg = await sharp({ create: { width: 2000, height: 1000, channels: 3, background: '#48a' } }).jpeg().toBuffer();
    const thumb = await varianteDeFoto(jpeg, 'image/jpeg', 'thumb');
    const full = await varianteDeFoto(jpeg, 'image/jpeg', 'full');
    const metaThumb = await sharp(thumb.bytes).metadata();
    const metaFull = await sharp(full.bytes).metadata();
    expect(thumb.mime).toBe('image/jpeg');
    expect(full.mime).toBe('image/jpeg');
    expect(Math.max(metaThumb.width ?? 0, metaThumb.height ?? 0)).toBeLessThanOrEqual(400);
    expect(Math.max(metaFull.width ?? 0, metaFull.height ?? 0)).toBeLessThanOrEqual(1080);
    expect(Math.max(metaFull.width ?? 0, metaFull.height ?? 0)).toBeGreaterThan(400);
  });

  it('vídeo passa direto e a URL aponta para a rota do post', async () => {
    const bytes = Buffer.from('video');
    expect(await varianteDeFoto(bytes, 'video/mp4', 'thumb')).toEqual({ bytes, mime: 'video/mp4' });
    expect(urlDaMidiaDoPost('p1', 'm1')).toBe('/v1/posts/p1/media/m1');
    expect(urlDaMidiaDoPost('p1', 'm1', 'thumb')).toBe('/v1/posts/p1/media/m1?v=thumb');
  });
});
