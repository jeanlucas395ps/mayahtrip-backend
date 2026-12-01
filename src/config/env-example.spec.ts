import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const exemplo = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '../../.env.example'), 'utf8');

describe('.env.example', () => {
  it('não publica chave privada', () => {
    expect(exemplo).not.toContain('BEGIN PRIVATE KEY');
    expect(exemplo).not.toContain('BEGIN RSA PRIVATE KEY');
  });

  it('deixa FCM_PRIVATE_KEY como placeholder', () => {
    const linha = exemplo.split('\n').find((item) => item.startsWith('FCM_PRIVATE_KEY='));
    expect(linha).toBe('FCM_PRIVATE_KEY="<cole-aqui-a-chave-do-secret-manager>"');
  });

  it('não deixa URL com utilizador e senha', () => {
    expect(exemplo).not.toMatch(/[a-z]+:\/\/[^:/\s]+:[^@/\s]+@/i);
  });
});
