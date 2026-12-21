import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import {
  comprimirFotoReview,
  encolherFotoSePrecisar,
  LIMITE_ENTRADA_FOTO,
  MAX_BYTES_FOTO_ENVIO,
  MAX_LADO_FOTO_ENVIO,
  normalizarFotoUpload,
} from './comprimir-foto-review';
import { assinarMidiaPendente, lerMidiaPendente } from './midia-pendente.token';

describe('comprimirFotoReview e normalizarFotoUpload (KAN-320 / KAN-420)', () => {
  it('reduz o lado maior para 1920, gera WebP e cabe em 1 MB', async () => {
    const larga = await sharp({
      create: { width: 3000, height: 1600, channels: 3, background: '#2255aa' },
    })
      .jpeg()
      .toBuffer();
    const out = await comprimirFotoReview(larga);
    expect(out).not.toBeNull();
    expect(out!.mime).toBe('image/webp');
    expect(out!.width).toBeLessThanOrEqual(MAX_LADO_FOTO_ENVIO);
    expect(out!.height).toBeLessThanOrEqual(MAX_LADO_FOTO_ENVIO);
    expect(Math.max(out!.width, out!.height)).toBe(MAX_LADO_FOTO_ENVIO);
    expect(out!.bytes.length).toBeLessThanOrEqual(MAX_BYTES_FOTO_ENVIO);
    expect(out!.bytes.subarray(0, 4).toString('ascii')).toBe('RIFF');
    expect(out!.bytes.subarray(8, 12).toString('ascii')).toBe('WEBP');
  });

  it('ruído grande também fica ≤ 1 MB em WebP', async () => {
    const raw = Buffer.alloc(2200 * 1600 * 3);
    for (let i = 0; i < raw.length; i += 64) raw[i] = (i * 13) % 256;
    const ruidosa = await sharp(raw, { raw: { width: 2200, height: 1600, channels: 3 } })
      .jpeg({ quality: 95 })
      .toBuffer();
    const out = await comprimirFotoReview(ruidosa);
    expect(out).not.toBeNull();
    expect(out!.mime).toBe('image/webp');
    expect(out!.bytes.length).toBeLessThanOrEqual(MAX_BYTES_FOTO_ENVIO);
    expect(out!.width).toBeLessThanOrEqual(MAX_LADO_FOTO_ENVIO);
    expect(out!.height).toBeLessThanOrEqual(MAX_LADO_FOTO_ENVIO);
  });

  it('AC-O1: remove EXIF GPS de JPEG pequeno (sem bypass), aplica .rotate() e converte para WebP', async () => {
    const jpegComGpsEOrientacao = await sharp({
      create: { width: 200, height: 100, channels: 3, background: '#336699' },
    })
      .withExif({
        IFD0: { Make: 'Apple', Model: 'iPhone 15 Pro' },
        IFD3: {
          GPSLatitudeRef: 'N',
          GPSLatitude: '38/1 43/1 0/1',
          GPSLongitudeRef: 'W',
          GPSLongitude: '9/1 8/1 0/1',
        },
      })
      .withMetadata({ orientation: 6 })
      .jpeg()
      .toBuffer();

    const metaEntrada = await sharp(jpegComGpsEOrientacao).metadata();
    expect(metaEntrada.exif).toBeDefined();
    expect(metaEntrada.orientation).toBe(6);

    const out = await normalizarFotoUpload({
      bytes: jpegComGpsEOrientacao,
      mime: 'image/jpeg',
      width: 200,
      height: 100,
    });
    expect(out).not.toBeNull();
    expect(out!.mime).toBe('image/webp');
    // Orientation 6 = 90° CW: 200x100 passa a ser 100x200 nos pixels físicos
    expect(out!.width).toBe(100);
    expect(out!.height).toBe(200);

    const metaSaida = await sharp(out!.bytes).metadata();
    expect(metaSaida.format).toBe('webp');
    expect(metaSaida.exif).toBeUndefined();
    expect(metaSaida.orientation).toBeUndefined();
  });

  it('AC-O1: remove EXIF GPS de PNG, WebP e HEIC/HEIF e gera WebP limpo', async () => {
    const exifGps = {
      IFD3: {
        GPSLatitudeRef: 'S',
        GPSLatitude: '23/1 33/1 0/1',
        GPSLongitudeRef: 'W',
        GPSLongitude: '46/1 38/1 0/1',
      },
    };
    const png = await sharp({ create: { width: 120, height: 80, channels: 3, background: '#228844' } })
      .withExif(exifGps)
      .png()
      .toBuffer();
    const webp = await sharp({ create: { width: 120, height: 80, channels: 3, background: '#884422' } })
      .withExif(exifGps)
      .webp()
      .toBuffer();
    const heif = await sharp({ create: { width: 120, height: 80, channels: 3, background: '#442288' } })
      .withExif(exifGps)
      .heif({ compression: 'av1' })
      .toBuffer();

    for (const [mime, bytes] of [
      ['image/png', png],
      ['image/webp', webp],
      ['image/heic', heif],
    ] as const) {
      const metaIn = await sharp(bytes).metadata();
      expect(metaIn.exif, mime).toBeDefined();

      const out = await normalizarFotoUpload({ bytes, mime, width: 120, height: 80 });
      expect(out, mime).not.toBeNull();
      expect(out!.mime, mime).toBe('image/webp');

      const metaOut = await sharp(out!.bytes).metadata();
      expect(metaOut.format, mime).toBe('webp');
      expect(metaOut.exif, mime).toBeUndefined();
    }
  });

  it('recusa bytes que não são imagem, HEIC corrompido e arquivos acima de LIMITE_ENTRADA_FOTO', async () => {
    expect(await comprimirFotoReview(Buffer.from('não é imagem'))).toBeNull();
    expect(
      await normalizarFotoUpload({
        bytes: Buffer.from('ftypheic-corrompido'),
        mime: 'image/heic',
        width: 100,
        height: 100,
      }),
    ).toBeNull();
    expect(
      await normalizarFotoUpload({
        bytes: Buffer.alloc(LIMITE_ENTRADA_FOTO + 1),
        mime: 'image/jpeg',
        width: 100,
        height: 100,
      }),
    ).toBeNull();
  });

  it('não confia na largura declarada quando o JPEG real passa de 1920', async () => {
    const larga = await sharp({ create: { width: 2400, height: 800, channels: 3, background: '#abc' } }).jpeg().toBuffer();
    const out = await encolherFotoSePrecisar({ bytes: larga, mime: 'image/jpeg', width: 100, height: 100 });
    expect(out).not.toBeNull();
    expect(out!.mime).toBe('image/webp');
    expect(out!.width).toBeLessThanOrEqual(MAX_LADO_FOTO_ENVIO);
    expect(out!.height).toBeLessThanOrEqual(MAX_LADO_FOTO_ENVIO);
    expect(Math.max(out!.width, out!.height)).toBe(MAX_LADO_FOTO_ENVIO);
  });
});

describe('token de mídia pendente (KAN-320)', () => {
  const claims = {
    sub: 'user-1',
    key: 'comunidade/pendentes/user-1/abc.webp',
    mime: 'image/webp',
    w: 800,
    h: 600,
    n: 1200,
    kind: 'photo' as const,
    dur: null,
    exp: Date.now() + 60_000,
  };

  it('roundtrip e rejeita adulteração, outro segredo e expirado', () => {
    const token = assinarMidiaPendente(claims, 'segredo');
    expect(lerMidiaPendente(token, 'segredo')).toMatchObject({ sub: 'user-1', w: 800 });
    expect(lerMidiaPendente(token, 'outro')).toBeNull();
    expect(lerMidiaPendente(`${token}x`, 'segredo')).toBeNull();
    expect(lerMidiaPendente('sem-ponto', 'segredo')).toBeNull();
    const velho = assinarMidiaPendente({ ...claims, exp: Date.now() - 1000 }, 'segredo');
    expect(lerMidiaPendente(velho, 'segredo')).toBeNull();
  });
});
