import { describe, expect, it } from 'vitest';
import { aplicarEdicao, normalizarUsername, PerfilGravado, PerfilInvalidoError } from './perfil';

const atual: PerfilGravado = {
  userId: 'id-1',
  displayName: 'Ana',
  username: 'ana',
  homeCity: 'Lisboa',
  websiteUrl: 'https://ana.example',
  bio: 'Olá',
  avatarStorageKey: null,
  coverStorageKey: null,
  visibility: 'public',
};

describe('aplicarEdicao', () => {
  it('mantém o valor anterior quando o campo vem vazio e tira o @ inicial', () => {
    const editado = aplicarEdicao(atual, {
      displayName: '  ',
      username: '@Ana.Silva',
      homeCity: '',
      bio: '',
      websiteUrl: '',
    });

    expect(editado.displayName).toBe('Ana');
    expect(editado.username).toBe('Ana.Silva');
    expect(editado.homeCity).toBe('Lisboa');
    expect(editado.bio).toBe('Olá');
    expect(editado.websiteUrl).toBe('https://ana.example');
  });

  it('rejeita username fora do conjunto, bio acima de 150 e nome acima de 120', () => {
    expect(() => aplicarEdicao(atual, { username: 'ana silva' })).toThrow(PerfilInvalidoError);
    expect(() => aplicarEdicao(atual, { username: 'ana!' })).toThrow(PerfilInvalidoError);
    expect(() => aplicarEdicao(atual, { bio: 'a'.repeat(151) })).toThrow(PerfilInvalidoError);
    expect(() => aplicarEdicao(atual, { displayName: 'a'.repeat(121) })).toThrow(PerfilInvalidoError);
    expect(aplicarEdicao(atual, { bio: 'a'.repeat(150) }).bio).toHaveLength(150);
    expect(aplicarEdicao(atual, { username: `@${'á'.repeat(80)}` }).username).toBe('á'.repeat(80));
    expect(aplicarEdicao(atual, { username: 'ana#$&' }).username).toBe('ana#$&');
  });
});

describe('aplicarEdicao — bordas', () => {
  it('site informado é aparado e substitui o anterior', () => {
    expect(aplicarEdicao(atual, { websiteUrl: '  https://novo.example ' }).websiteUrl).toBe('https://novo.example');
  });

  it('username só com arrobas mantém o atual; ausente também; campos vazios mantêm os atuais', () => {
    expect(aplicarEdicao(atual, { username: '@@' }).username).toBe('ana');
    expect(aplicarEdicao(atual, {}).username).toBe('ana');
    expect(aplicarEdicao({ ...atual, homeCity: null, bio: null }, { homeCity: ' ', bio: '' })).toMatchObject({ homeCity: null, bio: null });
  });

  it('username com caracteres proibidos é recusado com o motivo "username"', () => {
    expect(() => aplicarEdicao(atual, { username: 'nome com espaço' })).toThrowError(expect.objectContaining({ motivo: 'username' }));
  });

  it('normalizarUsername devolve null para vazio e propaga erros que não são de username', () => {
    expect(normalizarUsername('  @ ')).toBeNull();
    expect(normalizarUsername('@Ana')).toBe('Ana');
    expect(() => normalizarUsername(undefined as never)).toThrow(TypeError);
  });

  it('texto acima do limite é recusado com o motivo do campo', () => {
    expect(() => aplicarEdicao(atual, { bio: 'x'.repeat(151) })).toThrowError(expect.objectContaining({ motivo: 'bio' }));
    expect(() => aplicarEdicao(atual, { displayName: 'x'.repeat(121) })).toThrowError(expect.objectContaining({ motivo: 'nome' }));
    expect(() => aplicarEdicao(atual, { homeCity: 'x'.repeat(151) })).toThrowError(expect.objectContaining({ motivo: 'cidade' }));
  });
});
