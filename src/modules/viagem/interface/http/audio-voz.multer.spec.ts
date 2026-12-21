import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  LIMITE_AUDIO_VOZ_BYTES,
  mimeAudioVozAceito,
  opcoesMulterAudioVoz,
} from './audio-voz.multer';

describe('audio-voz.multer (AC-O2 / AC-O3)', () => {
  it.each([
    ['audio/mp4', 'voz.m4a', true],
    ['audio/m4a', 'voz.m4a', true],
    ['audio/x-m4a', 'voz.m4a', true],
    ['audio/aac', 'voz.aac', true],
    ['audio/webm', 'voz.webm', true],
    ['audio/webm;codecs=opus', 'voz.webm', true],
    ['audio/ogg; codecs=opus', 'voz.ogg', true],
    ['video/mp4', 'voz.mp4', true],
    ['application/octet-stream', 'voz.m4a', true],
    ['application/octet-stream', 'voz.webm', true],
    ['image/jpeg', 'foto.jpg', false],
    ['application/pdf', 'doc.pdf', false],
    ['text/plain', 'texto.txt', false],
    ['application/octet-stream', 'malware.exe', false],
  ])('mime=%s nome=%s -> %s', (mime, nome, esperado) => {
    expect(mimeAudioVozAceito(mime, nome)).toBe(esperado);
  });

  it('usa memoryStorage e limita tamanho em 2 MB', () => {
    const opts = opcoesMulterAudioVoz();
    expect(opts.limits?.fileSize).toBe(LIMITE_AUDIO_VOZ_BYTES);
    expect(opts.limits?.fileSize).toBe(2 * 1024 * 1024);
    expect(opts.storage).toBeDefined();
    // memoryStorage do multer tem _handleFile e _removeFile e não possui getDestination em disco
    expect(typeof (opts.storage as { _handleFile?: unknown })._handleFile).toBe('function');
    expect((opts.storage as { getDestination?: unknown }).getDestination).toBeUndefined();
  });

  it('KAN-416 rework: não usa require() (projeto ESM)', () => {
    const fonte = readFileSync(resolve(__dirname, 'audio-voz.multer.ts'), 'utf8');
    expect(fonte).not.toMatch(/\brequire\(/);
  });
});
