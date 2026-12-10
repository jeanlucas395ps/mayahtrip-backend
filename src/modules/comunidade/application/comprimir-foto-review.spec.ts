import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { comprimirFotoReview, encolherFotoSePrecisar, MAX_BYTES_FOTO_ENVIO, MAX_LADO_FOTO_ENVIO } from './comprimir-foto-review';
import { assinarMidiaPendente, lerMidiaPendente } from './midia-pendente.token';

describe('comprimirFotoReview (KAN-320)', () => {
  it('reduz o lado maior para 1920 e cabe em 1 MB', async () => {
    const larga = await sharp({
      create: { width: 3000, height: 1600, channels: 3, background: '#2255aa' },
    })
      .jpeg()
      .toBuffer();
    const out = await comprimirFotoReview(larga);
    expect(out).not.toBeNull();
    expect(out!.width).toBeLessThanOrEqual(MAX_LADO_FOTO_ENVIO);
    expect(out!.height).toBeLessThanOrEqual(MAX_LADO_FOTO_ENVIO);
    expect(Math.max(out!.width, out!.height)).toBe(MAX_LADO_FOTO_ENVIO);
    expect(out!.bytes.length).toBeLessThanOrEqual(MAX_BYTES_FOTO_ENVIO);
    expect(out!.bytes[0]).toBe(0xff);
    expect(out!.bytes[1]).toBe(0xd8);
  });

  it('ruído grande também fica ≤ 1 MB', async () => {
    const raw = Buffer.alloc(2200 * 1600 * 3);
    for (let i = 0; i < raw.length; i += 64) raw[i] = (i * 13) % 256;
    const ruidosa = await sharp(raw, { raw: { width: 2200, height: 1600, channels: 3 } })
      .jpeg({ quality: 95 })
      .toBuffer();
    const out = await comprimirFotoReview(ruidosa);
    expect(out).not.toBeNull();
    expect(out!.bytes.length).toBeLessThanOrEqual(MAX_BYTES_FOTO_ENVIO);
    expect(out!.width).toBeLessThanOrEqual(MAX_LADO_FOTO_ENVIO);
    expect(out!.height).toBeLessThanOrEqual(MAX_LADO_FOTO_ENVIO);
  });

  it('recusa bytes que não são imagem', async () => {
    expect(await comprimirFotoReview(Buffer.from('não é imagem'))).toBeNull();
  });

  it('não confia na largura declarada quando o JPEG real passa de 1920', async () => {
    const larga = await sharp({ create: { width: 2400, height: 800, channels: 3, background: '#abc' } }).jpeg().toBuffer();
    const out = await encolherFotoSePrecisar({ bytes: larga, mime: 'image/jpeg', width: 100, height: 100 });
    expect(out.width).toBeLessThanOrEqual(MAX_LADO_FOTO_ENVIO);
    expect(out.height).toBeLessThanOrEqual(MAX_LADO_FOTO_ENVIO);
    expect(Math.max(out.width, out.height)).toBe(MAX_LADO_FOTO_ENVIO);
  });
});

describe('token de mídia pendente (KAN-320)', () => {
  const claims = {
    sub: 'user-1',
    key: 'comunidade/pendentes/user-1/abc.jpg',
    mime: 'image/jpeg',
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
