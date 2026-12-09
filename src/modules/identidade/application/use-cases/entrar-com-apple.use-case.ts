import { randomUUID } from 'node:crypto';
import { Inject, Injectable, Logger } from '@nestjs/common';
import { Conta } from '../../domain/entities/conta.entity';
import { CONTA_REPOSITORIO, ContaRepositorio } from '../../domain/ports/conta-repositorio.port';
import { RELOGIO, Relogio } from '../../domain/ports/relogio.port';
import { TROCA_CODIGO_APPLE, TrocaCodigoApple } from '../../domain/ports/troca-codigo-apple.port';
import { VALIDADOR_TOKEN_APPLE, PerfilApple, ValidadorTokenApple } from '../../domain/ports/validador-token-apple.port';
import { Email } from '../../domain/value-objects/email.vo';
import { ParDeTokens, SessaoDeAcesso } from '../sessao-de-acesso';

export type ResultadoEntrarApple =
  | { tipo: 'ok'; tokens: ParDeTokens; userId: string; email: string }
  | { tipo: 'recusado' }
  | { tipo: 'desabilitado' };

export interface EntradaApple {
  identityToken: string;
  nonce: string;
  authorizationCode?: string;
  givenName?: string;
  familyName?: string;
  manterConectado: boolean;
}

@Injectable()
export class EntrarComAppleUseCase {
  private readonly logger = new Logger(EntrarComAppleUseCase.name);

  constructor(
    @Inject(CONTA_REPOSITORIO) private readonly repositorio: ContaRepositorio,
    @Inject(VALIDADOR_TOKEN_APPLE) private readonly validador: ValidadorTokenApple,
    @Inject(TROCA_CODIGO_APPLE) private readonly troca: TrocaCodigoApple,
    @Inject(RELOGIO) private readonly relogio: Relogio,
    @Inject(SessaoDeAcesso) private readonly sessao: SessaoDeAcesso,
  ) {}

  async executar(entrada: EntradaApple): Promise<ResultadoEntrarApple> {
    if (!appleHabilitado()) {
      this.logger.warn('Apple recusado: sign-in desabilitado no ambiente');
      return { tipo: 'desabilitado' };
    }

    const perfil = await this.validador.validar(entrada.identityToken, entrada.nonce);
    if (!perfil) return { tipo: 'recusado' };

    const conta = await this.resolverConta(perfil, entrada.givenName, entrada.familyName);
    if (!conta) return { tipo: 'recusado' };

    await this.repositorio.salvar(conta);
    await this.guardarRefresh(conta.id, perfil.sub, entrada.authorizationCode);
    const tokens = await this.sessao.emitir(conta.id, entrada.manterConectado);
    return { tipo: 'ok', tokens, userId: conta.id, email: conta.email.valor };
  }

  private async resolverConta(perfil: PerfilApple, givenName?: string, familyName?: string): Promise<Conta | null> {
    const porSub = await this.repositorio.buscarPorAppleSub(perfil.sub);
    if (porSub) return porSub;

    const emailTexto = perfil.email;
    if (!emailTexto) {
      this.logger.warn('Apple recusado: primeiro login sem e-mail');
      return null;
    }

    const relay = perfil.emailPrivado || emailTexto.endsWith('@privaterelay.appleid.com');
    const podeVincular = perfil.emailVerificado && !relay;
    if (podeVincular) {
      const existente = await this.repositorio.buscarPorEmail(new Email(emailTexto));
      if (existente) {
        existente.confirmarPorApple(perfil.sub);
        this.logger.log('Apple: vinculando conta existente por e-mail verificado');
        return existente;
      }
    } else {
      const ocupado = await this.repositorio.buscarPorEmail(new Email(emailTexto));
      if (ocupado) {
        this.logger.warn('Apple: e-mail relay ou não verificado já pertence a outra conta; sem vínculo');
        return null;
      }
    }

    this.logger.log(relay ? 'Apple: criando conta com e-mail relay' : 'Apple: criando conta confirmada');
    return Conta.criarPorApple({
      id: randomUUID(),
      nome: nomeDe(givenName, familyName, emailTexto),
      email: new Email(emailTexto),
      appleSub: perfil.sub,
      criadaEm: this.relogio.agora(),
    });
  }

  private async guardarRefresh(userId: string, appleSub: string, authorizationCode?: string): Promise<void> {
    const codigo = authorizationCode?.trim();
    if (!codigo) return;
    try {
      const refresh = await this.troca.trocar(codigo);
      if (!refresh) return;
      await this.repositorio.guardarRefreshApple(userId, appleSub, refresh);
    } catch {
      this.logger.warn('Apple: falha ao guardar refresh; o login segue');
    }
  }
}

export function appleHabilitado(): boolean {
  const flag = (process.env.APPLE_SIGN_IN_ENABLED ?? '').trim().toLowerCase();
  if (flag === '0' || flag === 'false') return false;
  if (flag === '1' || flag === 'true') return true;
  return !!(process.env.APPLE_CLIENT_ID ?? '').trim();
}

function nomeDe(givenName?: string, familyName?: string, email?: string): string {
  const completo = [givenName, familyName]
    .map((parte) => (parte ?? '').trim())
    .filter(Boolean)
    .join(' ')
    .slice(0, 120);
  if (completo) return completo;
  const local = (email ?? '').split('@')[0] ?? '';
  if (local && !email?.endsWith('@privaterelay.appleid.com')) return local.slice(0, 120);
  return 'Viajante';
}
