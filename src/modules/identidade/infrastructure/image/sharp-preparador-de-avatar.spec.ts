import { describe, expect, it } from 'vitest';
import sharp from 'sharp';
import { SharpPreparadorDeAvatar } from './sharp-preparador-de-avatar';

describe('SharpPreparadorDeAvatar', () => {
  const preparador = new SharpPreparadorDeAvatar();

  it('recorta o centro de uma imagem larga e reduz para 256', async () => {
    const origem = await sharp({
      create: { width: 400, height: 200, channels: 3, background: { r: 10, g: 20, b: 30 } },
    })
      .jpeg()
      .toBuffer();

    const pronto = await preparador.preparar(origem, 'image/jpeg');
    const meta = await sharp(pronto.bytes).metadata();

    expect(pronto.mime).toBe('image/jpeg');
    expect(meta.width).toBe(256);
    expect(meta.height).toBe(256);
  });

  it('aceita WebP e converte para JPEG', async () => {
    const origem = await sharp({
      create: { width: 300, height: 300, channels: 3, background: { r: 40, g: 50, b: 60 } },
    })
      .webp()
      .toBuffer();

    const pronto = await preparador.preparar(origem, 'image/webp');
    expect(pronto.mime).toBe('image/jpeg');
    const meta = await sharp(pronto.bytes).metadata();
    expect(meta.width).toBe(256);
  });

  it('detecta JPEG mesmo com mime octet-stream', async () => {
    const origem = await sharp({
      create: { width: 120, height: 120, channels: 3, background: { r: 1, g: 2, b: 3 } },
    })
      .jpeg()
      .toBuffer();
    const pronto = await preparador.preparar(origem, 'application/octet-stream');
    expect(pronto.mime).toBe('image/jpeg');
  });

  it('recusa o que não é imagem', async () => {
    await expect(preparador.preparar(Buffer.from('texto'), 'text/plain')).rejects.toThrow('mime');
  });
});

describe('SharpPreparadorDeAvatar — formatos', () => {
  const preparador = new SharpPreparadorDeAvatar();
  const imagem = (formato: 'png' | 'jpeg' | 'webp' | 'gif') =>
    sharp({ create: { width: 64, height: 32, channels: 3, background: { r: 9, g: 9, b: 9 } } })[formato]().toBuffer();

  it('PNG preserva o formato', async () => {
    const pronto = await preparador.preparar(await imagem('png'), 'image/png');
    expect(pronto.mime).toBe('image/png');
    expect((await sharp(pronto.bytes).metadata()).format).toBe('png');
  });

  it.each(['image/jpg', ' IMAGE/JPEG '])('aceita o mime %j', async (mime) => {
    expect((await preparador.preparar(await imagem('jpeg'), mime)).mime).toBe('image/jpeg');
  });

  it.each([
    ['png', 'image/png'],
    ['webp', 'image/jpeg'],
    ['jpeg', 'image/jpeg'],
  ] as const)('sem mime confiável, descobre %s pelo conteúdo', async (formato, esperado) => {
    expect((await preparador.preparar(await imagem(formato), '')).mime).toBe(esperado);
  });

  it('formato real não suportado (GIF) com mime genérico é recusado', async () => {
    await expect(preparador.preparar(await imagem('gif'), 'application/octet-stream')).rejects.toThrow('mime');
  });

  it('bytes corrompidos com mime de imagem falham ao processar', async () => {
    await expect(preparador.preparar(Buffer.from('nao e imagem'), 'image/png')).rejects.toThrow();
  });
});
