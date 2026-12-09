export const EXCLUSAO_CONTA = Symbol('EXCLUSAO_CONTA');

export interface ContaParaExcluir {
  id: string;
  email: string;
  hashSenha: string | null;
  googleSub: string | null;
  appleSub: string | null;
  refreshApple: string | null;
  admin: boolean;
  deleted: boolean;
}

export interface ExclusaoConta {
  carregar(userId: string): Promise<ContaParaExcluir | null>;
  tentativasNaUltimaHora(userId: string): Promise<number>;
  registrarTentativa(userId: string): Promise<void>;
  /** Apaga o conteúdo e anonimiza a conta. Devolve chaves de arquivo para o storage. */
  apagar(userId: string): Promise<string[]>;
}
