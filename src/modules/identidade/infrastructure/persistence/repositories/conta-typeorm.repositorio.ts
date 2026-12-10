import { Inject, Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { cifrarRefreshApple } from '../../security/apple-refresh-cofre';
import { chaveCapaPadraoAleatoria } from '../../../domain/capas-padrao';
import { Conta, OrigemConta } from '../../../domain/entities/conta.entity';
import { ContaRepositorio } from '../../../domain/ports/conta-repositorio.port';
import { Email } from '../../../domain/value-objects/email.vo';
import { CodigoVerificacao, hashDeCodigo } from '../../../domain/value-objects/codigo-verificacao.vo';

const TTL_CODIGO_MINUTOS = 10;

interface LinhaConta {
  id: string;
  email: string;
  password_hash: string | null;
  status: 'pending' | 'active' | 'inactive';
  created_at: Date;
  display_name: string | null;
  username: string | null;
  code_hash: string | null;
  last_sent_at: Date | null;
  attempts: number | null;
  google_sub: string | null;
  apple_sub: string | null;
}

/**
 * Persiste a conta em identity.users e nas tabelas irmãs.
 * O código de 4 dígitos fica só como sha256.
 */
@Injectable()
export class ContaTypeOrmRepositorio implements ContaRepositorio {
  constructor(@Inject(DataSource) private readonly dados: DataSource) {}

  async existePorEmail(email: Email): Promise<boolean> {
    const linhas = await this.dados.query<{ total: string }[]>(
      `SELECT count(*)::text AS total FROM identity.users WHERE lower(email) = lower($1) AND deleted_at IS NULL`,
      [email.valor],
    );
    return Number(linhas[0]?.total ?? 0) > 0;
  }

  async buscarPorEmail(email: Email): Promise<Conta | null> {
    const linhas = await this.dados.query<LinhaConta[]>(`${consulta} WHERE lower(u.email) = lower($1) AND u.deleted_at IS NULL AND u.status <> 'inactive'`, [
      email.valor,
    ]);
    return linhas[0] ? paraDominio(linhas[0]) : null;
  }

  async buscarPorGoogleSub(googleSub: string): Promise<Conta | null> {
    const linhas = await this.dados.query<LinhaConta[]>(
      `${consulta} WHERE g.provider_user_id = $1 AND u.deleted_at IS NULL AND u.status <> 'inactive'`,
      [googleSub],
    );
    return linhas[0] ? paraDominio(linhas[0]) : null;
  }

  async buscarPorAppleSub(appleSub: string): Promise<Conta | null> {
    const linhas = await this.dados.query<LinhaConta[]>(
      `${consulta} WHERE a.provider_user_id = $1 AND u.deleted_at IS NULL AND u.status <> 'inactive'`,
      [appleSub],
    );
    return linhas[0] ? paraDominio(linhas[0]) : null;
  }

  async guardarRefreshApple(userId: string, appleSub: string, refreshToken: string): Promise<void> {
    const segredo = (process.env.APPLE_PRIVATE_KEY ?? '').trim();
    if (!segredo) return;
    const cifrado = cifrarRefreshApple(refreshToken, segredo);
    await this.dados.query(
      `UPDATE identity.user_auth_providers
          SET refresh_token_enc = $3
        WHERE user_id = $1 AND provider = 'apple' AND provider_user_id = $2`,
      [userId, appleSub, cifrado],
    );
  }

  async salvar(conta: Conta): Promise<Conta> {
    const codigo = conta.codigoVerificacao;
    const status = conta.estado === 'confirmada' ? 'active' : 'pending';
    await this.dados.transaction(async (tx) => {
      const username = conta.username ?? (await usernameLivre(tx, conta.nome.trim() || conta.email.valor, conta.id));
      await tx.query(
        `INSERT INTO identity.users (id, email, password_hash, status, email_verified_at, created_at, updated_at)
         VALUES ($1, $2, $3, $4::identity.user_status, CASE WHEN $5 = 'active' THEN now() ELSE NULL END, $6, now())
         ON CONFLICT (id) DO UPDATE SET
           email = EXCLUDED.email,
           password_hash = EXCLUDED.password_hash,
           status = EXCLUDED.status,
           email_verified_at = COALESCE(identity.users.email_verified_at, EXCLUDED.email_verified_at),
           updated_at = now()`,
        [conta.id, conta.email.valor, conta.obterHashSenhaParaPersistencia(), status, status, conta.criadaEm],
      );
      await tx.query(
        `INSERT INTO identity.user_profiles (user_id, display_name, username, cover_storage_key)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (user_id) DO UPDATE SET
           display_name = EXCLUDED.display_name,
           username = EXCLUDED.username,
           cover_storage_key = COALESCE(identity.user_profiles.cover_storage_key, EXCLUDED.cover_storage_key),
           updated_at = now()`,
        [conta.id, conta.nome.slice(0, 120), username, chaveCapaPadraoAleatoria()],
      );
      await tx.query(
        `INSERT INTO identity.user_preferences (user_id) VALUES ($1) ON CONFLICT (user_id) DO NOTHING`,
        [conta.id],
      );
      if (conta.googleSub) {
        await tx.query(
          `INSERT INTO identity.user_auth_providers (user_id, provider, provider_user_id)
           VALUES ($1, 'google', $2)
           ON CONFLICT (provider, provider_user_id) DO NOTHING`,
          [conta.id, conta.googleSub],
        );
      }
      if (conta.appleSub) {
        await tx.query(
          `INSERT INTO identity.user_auth_providers (user_id, provider, provider_user_id)
           VALUES ($1, 'apple', $2)
           ON CONFLICT (provider, provider_user_id) DO NOTHING`,
          [conta.id, conta.appleSub],
        );
      }
      await tx.query(
        `DELETE FROM identity.user_verification_codes WHERE user_id = $1 AND purpose = 'sign_up' AND used_at IS NULL`,
        [conta.id],
      );
      if (codigo) {
        const usado = conta.estado === 'confirmada' ? new Date() : null;
        await tx.query(
          `INSERT INTO identity.user_verification_codes
             (user_id, code_hash, purpose, attempts, expires_at, last_sent_at, used_at)
           VALUES ($1, $2, 'sign_up', $3, $4, $5, $6)`,
          [
            conta.id,
            hashParaGravar(codigo.valor),
            conta.tentativasCodigo,
            new Date(codigo.geradoEm.getTime() + TTL_CODIGO_MINUTOS * 60_000),
            codigo.geradoEm,
            usado,
          ],
        );
      }
    });

    return conta;
  }
}

const consulta = `
  SELECT u.id, u.email, u.password_hash, u.status, u.created_at,
         p.display_name, p.username,
         c.code_hash, c.last_sent_at, c.attempts,
         g.provider_user_id AS google_sub,
         a.provider_user_id AS apple_sub
  FROM identity.users u
  LEFT JOIN identity.user_profiles p ON p.user_id = u.id
  LEFT JOIN LATERAL (
    SELECT code_hash, last_sent_at, attempts
    FROM identity.user_verification_codes
    WHERE user_id = u.id AND purpose = 'sign_up' AND used_at IS NULL
    ORDER BY created_at DESC
    LIMIT 1
  ) c ON true
  LEFT JOIN identity.user_auth_providers g ON g.user_id = u.id AND g.provider = 'google'
  LEFT JOIN LATERAL (
    SELECT provider_user_id
    FROM identity.user_auth_providers
    WHERE user_id = u.id AND provider = 'apple'
    ORDER BY created_at
    LIMIT 1
  ) a ON true
`;

function paraDominio(linha: LinhaConta): Conta {
  const codigo =
    linha.code_hash && linha.last_sent_at
      ? CodigoVerificacao.reconstituir(linha.code_hash, new Date(linha.last_sent_at), TTL_CODIGO_MINUTOS)
      : null;
  const origem: OrigemConta = linha.google_sub ? 'google' : linha.apple_sub ? 'apple' : 'senha';
  return Conta.reconstituir({
    id: linha.id,
    nome: linha.display_name ?? linha.email,
    email: new Email(linha.email),
    username: linha.username,
    hashSenha: linha.password_hash,
    codigoVerificacao: codigo,
    estado: linha.status === 'active' ? 'confirmada' : 'pendente',
    criadaEm: new Date(linha.created_at),
    tentativasCodigo: linha.attempts ?? 0,
    googleSub: linha.google_sub,
    appleSub: linha.apple_sub,
    origem,
  });
}

function hashParaGravar(valor: string): string {
  return /^[0-9a-f]{64}$/.test(valor) ? valor : hashDeCodigo(valor);
}

/** KAN-326: @ a partir do nome, sem sufixo de UUID. */
export function baseDeUsername(nomeOuEmail: string): string {
  const fonte = nomeOuEmail.includes('@') ? (nomeOuEmail.split('@')[0] ?? '') : nomeOuEmail;
  const semAcento = fonte.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const limpo = semAcento.toLowerCase().replace(/[^a-z0-9]/g, '');
  const base = limpo.slice(0, 24);
  return base.length >= 3 ? base : 'viajante';
}

async function usernameLivre(
  tx: { query: DataSource['query'] },
  nomeOuEmail: string,
  userId: string,
): Promise<string> {
  const raiz = baseDeUsername(nomeOuEmail);
  for (let n = 0; n < 100; n++) {
    const candidato = (n === 0 ? raiz : `${raiz}${n + 1}`).slice(0, 30);
    const linhas = await tx.query<{ user_id: string }[]>(
      `SELECT user_id FROM identity.user_profiles WHERE lower(username) = lower($1) LIMIT 1`,
      [candidato],
    );
    if (linhas.length === 0 || linhas[0].user_id === userId) return candidato;
  }
  return `${raiz}2`.slice(0, 30);
}
