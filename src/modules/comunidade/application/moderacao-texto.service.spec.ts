import { describe, expect, it } from 'vitest';
import { ModeracaoTextoService } from './moderacao-texto.service';

const servico = new ModeracaoTextoService();

const legitimos = [
  'Scunthorpe',
  'classic',
  'document',
  'assumption',
  'assist',
  'class',
  'grape',
  'passenger',
  'therapist',
  'night',
  'butter',
  'success',
  'book',
  'coffee',
  'assessment',
  'associate',
  'passion',
  'compass',
  'cassette',
  'cucumber',
  'computador',
  'deputado',
];

describe('ModeracaoTextoService', () => {
  it('recusa termo inteiro em pt-BR, en e es', () => {
    expect(servico.recusado('que puta vista')).toBe(true);
    expect(servico.recusado('this is shit')).toBe(true);
    expect(servico.recusado('menuda mierda de fila')).toBe(true);
  });

  it('aceita 20 palavras legítimas que contêm trechos parecidos', () => {
    for (const palavra of legitimos) expect(servico.recusado(palavra)).toBe(false);
  });

  it('recusa evasão por ponto, leet, acento, maiúscula e repetição', () => {
    expect(servico.recusado('p.u.t.a')).toBe(true);
    expect(servico.recusado('pu7a')).toBe(true);
    expect(servico.recusado('PÚTA')).toBe(true);
    expect(servico.recusado('puuuta')).toBe(true);
    expect(servico.recusado('f.u.c.k')).toBe(true);
    expect(servico.recusado('b1tch')).toBe(true);
    expect(servico.recusado('p u t a')).toBe(true);
    expect(servico.recusado('sh1t')).toBe(true);
    expect(servico.recusado('m1erda')).toBe(true);
  });
});
