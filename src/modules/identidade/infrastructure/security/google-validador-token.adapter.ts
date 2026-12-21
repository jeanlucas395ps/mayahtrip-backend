import { Injectable, Logger } from '@nestjs/common';
import {
  PerfilGoogle,
  TipoTokenGoogle,
  ValidadorTokenGoogle,
} from '../../domain/ports/validador-token-google.port';

/**
 * Valida id_token ou access_token do Google via tokeninfo e confere audiência
 * com os client IDs configurados (web, iOS, Android; aceita listas separadas
 * por vírgula). Em id_token também verifica o emissor (iss).
 */
const URL_TOKENINFO = 'https://oauth2.googleapis.com/tokeninfo';
const URL_USERINFO = 'https://www.googleapis.com/oauth2/v3/userinfo';
const ISSUERS_GOOGLE = new Set(['https://accounts.google.com', 'accounts.google.com']);

@Injectable()
export class GoogleValidadorTokenAdapter implements ValidadorTokenGoogle {
  private readonly logger = new Logger(GoogleValidadorTokenAdapter.name);

  async validar(token: string, tipo: TipoTokenGoogle = 'id_token'): Promise<PerfilGoogle | null> {
    const permitidos = audienciasPermitidas();
    if (permitidos.length === 0) {
      this.logger.warn('Google recusado: reason=missing_audience_config');
      return null;
    }

    const url = new URL(URL_TOKENINFO);
    url.searchParams.set(tipo === 'access_token' ? 'access_token' : 'id_token', token);

    try {
      const resposta = await fetch(url, { signal: AbortSignal.timeout(8_000) });
      if (!resposta.ok) {
        this.logger.warn(`Google recusado: reason=tokeninfo_http_${resposta.status} tipo=${tipo}`);
        return null;
      }

      const corpo = (await resposta.json()) as Record<string, unknown>;
      if (tipo === 'id_token') {
        const iss = texto(corpo.iss);
        if (iss && !ISSUERS_GOOGLE.has(iss)) {
          this.logger.warn(`Google recusado: reason=invalid_issuer iss=${iss}`);
          return null;
        }
      }

      const sub = texto(corpo.sub);
      const email = texto(corpo.email);
      if (!sub || !email) {
        this.logger.warn(
          `Google recusado: reason=incomplete_claims sub=${Boolean(sub)} email=${Boolean(email)} tipo=${tipo}`,
        );
        return null;
      }
      if (!emailVerificado(corpo.email_verified)) {
        this.logger.warn(`Google recusado: reason=email_unverified tipo=${tipo}`);
        return null;
      }

      const aud = texto(corpo.aud);
      const azp = texto(corpo.azp);
      if (!permitidos.includes(aud) && !permitidos.includes(azp)) {
        this.logger.warn(
          `Google recusado: reason=invalid_audience aud=${aud || 'n/a'} azp=${azp || 'n/a'} permitidos=${permitidos.length} tipo=${tipo}`,
        );
        return null;
      }

      const expiraEm = Number(corpo.exp) * 1000;
      if (!Number.isFinite(expiraEm) || expiraEm <= Date.now()) {
        this.logger.warn(`Google recusado: reason=token_expired tipo=${tipo}`);
        return null;
      }

      let nome = texto(corpo.name);
      if (!nome && tipo === 'access_token') {
        nome = await this.buscarNomeUserinfo(token);
      }
      return { sub, email, nome: nome || email };
    } catch (erro) {
      this.logger.error(
        `Google recusado: reason=network_error tipo=${tipo}`,
        erro instanceof Error ? erro.stack : erro,
      );
      return null;
    }
  }

  private async buscarNomeUserinfo(accessToken: string): Promise<string> {
    try {
      const resposta = await fetch(URL_USERINFO, {
        headers: { Authorization: `Bearer ${accessToken}` },
        signal: AbortSignal.timeout(5_000),
      });
      if (!resposta.ok) return '';
      const corpo = (await resposta.json()) as Record<string, unknown>;
      return texto(corpo.name) || texto(corpo.given_name);
    } catch {
      return '';
    }
  }
}

function texto(valor: unknown): string {
  return typeof valor === 'string' ? valor.trim() : '';
}

/** tokeninfo pode devolver '"true"' (string) ou 'true' (boolean). */
function emailVerificado(valor: unknown): boolean {
  return valor === true || valor === 'true';
}

export function audienciasPermitidas(): string[] {
  return [
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_WEB_CLIENT_ID,
    process.env.GOOGLE_IOS_CLIENT_ID,
    process.env.GOOGLE_ANDROID_CLIENT_ID,
  ]
    .flatMap((v) => (v ?? '').split(','))
    .map((v) => v.trim())
    .filter(Boolean);
}
