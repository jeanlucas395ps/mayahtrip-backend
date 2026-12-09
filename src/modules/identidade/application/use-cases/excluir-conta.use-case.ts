import { Inject, Injectable, Logger } from '@nestjs/common';
import { SessaoDeAcesso } from '../sessao-de-acesso';
import { ARMAZENAMENTO, ArmazenamentoDeArquivo } from '../../domain/ports/armazenamento.port';
import { ContaParaExcluir, EXCLUSAO_CONTA, ExclusaoConta } from '../../domain/ports/exclusao-conta.port';
import { HASH_DE_SENHA, HashDeSenha } from '../../domain/ports/hash-de-senha.port';
import { TROCA_CODIGO_APPLE, TrocaCodigoApple } from '../../domain/ports/troca-codigo-apple.port';
import { VALIDADOR_TOKEN_APPLE, ValidadorTokenApple } from '../../domain/ports/validador-token-apple.port';
import { VALIDADOR_TOKEN_GOOGLE, ValidadorTokenGoogle } from '../../domain/ports/validador-token-google.port';

const LIMITE_POR_HORA = 5;

export interface PedidoExcluirConta {
  confirm: string;
  password?: string;
  googleIdToken?: string;
  appleIdentityToken?: string;
  appleNonce?: string;
  appleAuthorizationCode?: string;
}

export type ResultadoExcluirConta =
  | { tipo: 'ok' }
  | { tipo: 'nao_autorizado' }
  | { tipo: 'proibido' }
  | { tipo: 'limite' };

/**
 * KAN-262 / diretriz 5.1.1(v). A pessoa inicia a exclusão no app.
 * Senha errada ou provedor de outra conta não altera nada.
 * Falha ao revogar a Apple não impede o apagamento.
 */
@Injectable()
export class ExcluirContaUseCase {
  private readonly logger = new Logger(ExcluirContaUseCase.name);

  constructor(
    @Inject(EXCLUSAO_CONTA) private readonly exclusao: ExclusaoConta,
    @Inject(HASH_DE_SENHA) private readonly hash: HashDeSenha,
    @Inject(VALIDADOR_TOKEN_GOOGLE) private readonly google: ValidadorTokenGoogle,
    @Inject(VALIDADOR_TOKEN_APPLE) private readonly apple: ValidadorTokenApple,
    @Inject(TROCA_CODIGO_APPLE) private readonly troca: TrocaCodigoApple,
    @Inject(SessaoDeAcesso) private readonly sessao: SessaoDeAcesso,
    @Inject(ARMAZENAMENTO) private readonly armazenamento: ArmazenamentoDeArquivo,
  ) {}

  async executar(userId: string, pedido: PedidoExcluirConta): Promise<ResultadoExcluirConta> {
    if (pedido.confirm !== 'EXCLUIR') return { tipo: 'nao_autorizado' };

    const conta = await this.exclusao.carregar(userId);
    if (!conta || conta.deleted) return { tipo: 'nao_autorizado' };
    if (conta.admin) return { tipo: 'proibido' };

    const tentativas = await this.exclusao.tentativasNaUltimaHora(userId);
    if (tentativas >= LIMITE_POR_HORA) return { tipo: 'limite' };
    await this.exclusao.registrarTentativa(userId);

    const refreshNovo = await this.confirmar(conta, pedido);
    if (refreshNovo === false) return { tipo: 'nao_autorizado' };

    await this.revogarApple(conta.refreshApple);
    if (refreshNovo) await this.revogarApple(refreshNovo);

    try {
      await this.sessao.encerrarTodas(userId);
    } catch {
      this.logger.warn('Falha ao revogar sessões; a exclusão segue');
    }

    const chaves = await this.exclusao.apagar(userId);
    await this.apagarArquivos(chaves);
    return { tipo: 'ok' };
  }

  /** `false` recusa. `null` confirma sem refresh novo. String é o refresh da troca. */
  private async confirmar(conta: ContaParaExcluir, pedido: PedidoExcluirConta): Promise<string | null | false> {
    if (pedido.password && conta.hashSenha) {
      const ok = await this.hash.conferir(pedido.password, conta.hashSenha).catch(() => false);
      return ok ? null : false;
    }
    if (pedido.googleIdToken && conta.googleSub) {
      const perfil = await this.google.validar(pedido.googleIdToken).catch(() => null);
      return perfil?.sub === conta.googleSub ? null : false;
    }
    if (pedido.appleIdentityToken && pedido.appleNonce && conta.appleSub) {
      const perfil = await this.apple.validar(pedido.appleIdentityToken, pedido.appleNonce).catch(() => null);
      return perfil?.sub === conta.appleSub ? null : false;
    }
    if (pedido.appleAuthorizationCode && conta.appleSub) {
      const identidade = await this.troca.identificar(pedido.appleAuthorizationCode).catch(() => null);
      if (!identidade || identidade.sub !== conta.appleSub) return false;
      return identidade.refresh;
    }
    return false;
  }

  private async revogarApple(refresh: string | null): Promise<void> {
    if (!refresh) return;
    try {
      const ok = await this.troca.revogar(refresh);
      if (!ok) this.logger.warn('Apple: revogação não concluída; a exclusão segue');
    } catch {
      this.logger.warn('Apple: falha ao revogar o refresh; a exclusão segue');
    }
  }

  private async apagarArquivos(chaves: string[]): Promise<void> {
    for (const chave of chaves) {
      try {
        await this.armazenamento.apagar(chave);
      } catch {
        this.logger.warn('Falha ao apagar arquivo da conta excluída');
      }
    }
  }
}
