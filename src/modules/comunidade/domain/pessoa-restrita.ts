export interface PessoaRestrita {
  userId: string;
  nome: string;
  username: string;
  avatarUrl: string | null;
}

export interface LinhaPessoaRestrita {
  user_id: string;
  nome: string | null;
  username: string | null;
  tem_avatar: boolean;
}

export function pessoaRestrita(linha: LinhaPessoaRestrita): PessoaRestrita {
  const username = (linha.username ?? '').replace(/^@+/, '').trim();
  return {
    userId: linha.user_id,
    nome: linha.nome?.trim() || username || 'Viajante',
    username,
    avatarUrl: linha.tem_avatar && username ? `/profiles/${encodeURIComponent(username)}/avatar` : null,
  };
}
