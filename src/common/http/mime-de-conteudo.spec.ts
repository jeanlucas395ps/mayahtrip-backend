import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { mimeDeConteudo, normalizarDocumento } from './mime-de-conteudo';

describe('mime de conteúdo (KAN-323)', () => {
  it('lê JPEG, PNG e PDF mesmo com octet-stream', () => {
    expect(mimeDeConteudo(Buffer.from([0xff, 0xd8, 0xff, 0xe0]), 'application/octet-stream', 'a.bin')).toBe('image/jpeg');
    expect(mimeDeConteudo(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), 'application/octet-stream', 'a.txt')).toBe('image/png');
    expect(mimeDeConteudo(Buffer.from('%PDF-1.4'), 'application/octet-stream', 'a.bin')).toBe('application/pdf');
  });

  it('sem magic usa a extensão e HEIC ilegível é recusado', async () => {
    expect(mimeDeConteudo(Buffer.from('texto'), 'application/octet-stream', 'foto.jpg')).toBe('image/jpeg');
    expect(mimeDeConteudo(Buffer.from('texto'), 'application/octet-stream', 'nota.txt')).toBe('application/octet-stream');
    const heic = Buffer.alloc(12);
    heic.write('ftyp', 4, 'ascii');
    heic.write('heic', 8, 'ascii');
    expect(mimeDeConteudo(heic, 'application/octet-stream', 'a.bin')).toBe('image/heic');
    expect(await normalizarDocumento(heic, 'application/octet-stream', 'a.heic')).toBeNull();
    const jpeg = await sharp({ create: { width: 2, height: 2, channels: 3, background: '#abc' } }).jpeg().toBuffer();
    const ok = await normalizarDocumento(jpeg, 'application/octet-stream', 'a.bin');
    expect(ok?.mime).toBe('image/jpeg');
  });
});
