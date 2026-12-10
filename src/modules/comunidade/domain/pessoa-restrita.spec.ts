import { describe, expect, it } from 'vitest';
import { pessoaRestrita } from './pessoa-restrita';

describe('pessoaRestrita (KAN-328)', () => {
  it('monta nome, usuário e avatar só quando a foto existe', () => {
    expect(
      pessoaRestrita({ user_id: 'u1', nome: ' Bia ', username: '@bia', tem_avatar: true }),
    ).toEqual({
      userId: 'u1',
      nome: 'Bia',
      username: 'bia',
      avatarUrl: '/profiles/bia/avatar',
    });
    expect(pessoaRestrita({ user_id: 'u2', nome: null, username: null, tem_avatar: false })).toEqual({
      userId: 'u2',
      nome: 'Viajante',
      username: '',
      avatarUrl: null,
    });
  });
});
