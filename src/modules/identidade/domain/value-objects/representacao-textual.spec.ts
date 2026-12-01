import { describe, expect, it } from 'vitest';
import { CodigoVerificacao } from './codigo-verificacao.vo';
import { Email } from './email.vo';
import { Username } from './username.vo';
import { RecuperacaoDeSenha } from '../entities/recuperacao-de-senha';

describe('representação textual dos objetos de valor', () => {
  it('o código de verificação nunca aparece em log nem em JSON', () => {
    const codigo = CodigoVerificacao.reconstituir('4821', new Date('2026-01-01T00:00:00Z'), 10);
    expect(String(codigo)).toBe('[código oculto]');
    expect(JSON.stringify({ codigo })).toBe('{"codigo":"[código oculto]"}');
    expect(`${codigo}`).not.toContain('4821');
  });

  it('e-mail e username viram o próprio valor normalizado', () => {
    expect(`${new Email('  Ana@Exemplo.COM ')}`).toBe('ana@exemplo.com');
    expect(`${new Username('@ana.lima')}`).toBe('ana.lima');
  });

  it('a recuperação de senha expõe o código vigente', () => {
    const codigo = CodigoVerificacao.reconstituir('1234', new Date(), 10);
    expect(RecuperacaoDeSenha.abrir('r1', codigo).codigoVerificacao).toBe(codigo);
  });
});
