import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { urlDaMidiaDoPost, varianteDeFoto } from './variante-midia';

describe('variante da mídia do post (KAN-322 / KAN-420)', () => {
  it('thumb fica em 400 e full em 1080, ambos em WebP sem EXIF', async () => {
    const jpegComExif = await sharp({ create: { width: 2000, height: 1000, channels: 3, background: '#48a' } })
      .withExif({ IFD3: { GPSLatitudeRef: 'N', GPSLatitude: '38/1 43/1 0/1' } })
      .jpeg()
      .toBuffer();
    const thumb = await varianteDeFoto(jpegComExif, 'image/jpeg', 'thumb');
    const full = await varianteDeFoto(jpegComExif, 'image/jpeg', 'full');
    const metaThumb = await sharp(thumb.bytes).metadata();
    const metaFull = await sharp(full.bytes).metadata();
    expect(thumb.mime).toBe('image/webp');
    expect(full.mime).toBe('image/webp');
    expect(metaThumb.format).toBe('webp');
    expect(metaFull.format).toBe('webp');
    expect(metaThumb.exif).toBeUndefined();
    expect(metaFull.exif).toBeUndefined();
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
