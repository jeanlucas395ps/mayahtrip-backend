import { mkdtemp, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { LocalArmazenamento } from './local-armazenamento.adapter';

describe('LocalArmazenamento', () => {
  let raiz: string;
  const criar = (extra: Record<string, string> = {}) =>
    new LocalArmazenamento({ uploadsDir: raiz, bucket: 'b', bucketPlaces: '', ...extra } as never);
  beforeEach(async () => {
    raiz = await mkdtemp(join(tmpdir(), 'mayah-up-'));
  });
  afterEach(async () => {
    await rm(raiz, { recursive: true, force: true });
  });

  it('guarda, lê com mime, e apaga', async () => {
    const a = criar();
    await a.guardar('/x/y/foto.png', Buffer.from('abc'), 'image/png');
    expect(await readFile(join(raiz, 'b', 'x/y/foto.png'), 'utf8')).toBe('abc');
    expect(await a.ler('x/y/foto.png')).toEqual({ bytes: Buffer.from('abc'), mime: 'image/png' });
    await a.apagar('x/y/foto.png');
    expect(await a.ler('x/y/foto.png')).toBeNull();
    await a.apagar('x/y/foto.png');
    await expect(stat(join(raiz, 'b', 'x/y/foto.png.mime'))).rejects.toThrow();
  });

  it('usa mime padrão sem sidecar e respeita bucket das opções', async () => {
    const a = criar({ bucketPlaces: 'lugares' });
    await a.guardar('k', Buffer.from('1'), 'text/plain', { bucket: 'outro' } as never);
    await rm(join(raiz, 'outro', 'k.mime'));
    expect(await a.ler('k', { bucket: 'outro' } as never)).toMatchObject({ mime: 'application/octet-stream' });
    await writeFile(join(raiz, 'outro', 'k.mime'), '  ');
    expect(await a.ler('k', { bucket: 'outro' } as never)).toMatchObject({ mime: 'application/octet-stream' });
    await a.guardar('../k2', Buffer.from('2'), 'x');
    expect(await a.ler('/k2')).not.toBeNull();
    expect(await readFile(join(raiz, 'lugares', '/k2'), 'utf8')).toBe('2');
  });

  it('falha sem UPLOADS_DIR', async () => {
    await expect(criar({ uploadsDir: ' ' }).guardar('k', Buffer.from('x'), 'x')).rejects.toThrow('UPLOADS_DIR vazio');
  });
});
