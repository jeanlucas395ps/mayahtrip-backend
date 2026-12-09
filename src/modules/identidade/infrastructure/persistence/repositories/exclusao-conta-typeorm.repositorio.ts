import { Inject, Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { ContaParaExcluir, ExclusaoConta } from '../../../domain/ports/exclusao-conta.port';
import { decifrarRefreshApple } from '../../security/apple-refresh-cofre';
import { comandosDeExclusao, emailAnonimizado } from './exclusao-conta.sql';

interface LinhaConta {
  id: string;
  email: string;
  password_hash: string | null;
  deleted_at: Date | null;
  google_sub: string | null;
  apple_sub: string | null;
  refresh_apple: string | null;
  admin: boolean;
}

/**
 * KAN-262: a exclusão é uma transação. O arquivo no storage sai depois,
 * para uma falha de rede não desfazer o apagamento da conta.
 */
@Injectable()
export class ExclusaoContaTypeOrmRepositorio implements ExclusaoConta {
  constructor(@Inject(DataSource) private readonly dados: DataSource) {}

  async carregar(userId: string): Promise<ContaParaExcluir | null> {
    const linhas = await this.dados.query<LinhaConta[]>(
      `SELECT u.id,
              u.email,
              u.password_hash,
              u.deleted_at,
              g.provider_user_id AS google_sub,
              a.provider_user_id AS apple_sub,
              a.refresh_token_enc AS refresh_apple,
              EXISTS (
                SELECT 1 FROM admin.admin_users adm
                WHERE lower(adm.email) = lower(u.email) AND adm.deleted_at IS NULL
              ) AS admin
         FROM identity.users u
         LEFT JOIN identity.user_auth_providers g
           ON g.user_id = u.id AND g.provider = 'google'
         LEFT JOIN identity.user_auth_providers a
           ON a.user_id = u.id AND a.provider = 'apple'
        WHERE u.id = $1`,
      [userId],
    );
    const linha = linhas[0];
    if (!linha) return null;
    return {
      id: linha.id,
      email: linha.email,
      hashSenha: linha.password_hash,
      googleSub: linha.google_sub,
      appleSub: linha.apple_sub,
      refreshApple: this.refreshEmClaro(linha.refresh_apple),
      admin: linha.admin === true,
      deleted: linha.deleted_at != null,
    };
  }

  async tentativasNaUltimaHora(userId: string): Promise<number> {
    const linhas = await this.dados.query<{ total: string }[]>(
      `SELECT count(*)::text AS total
         FROM identity.account_deletion_attempts
        WHERE user_id = $1 AND created_at > now() - interval '1 hour'`,
      [userId],
    );
    return Number(linhas[0]?.total ?? 0);
  }

  async registrarTentativa(userId: string): Promise<void> {
    await this.dados.query(`INSERT INTO identity.account_deletion_attempts (user_id) VALUES ($1)`, [userId]);
  }

  async apagar(userId: string): Promise<string[]> {
    return this.dados.transaction(async (tx) => {
      const chaves = await tx.query<{ chave: string }[]>(
        `SELECT chave FROM (
           SELECT storage_key AS chave FROM identity.user_documents WHERE user_id = $1
           UNION
           SELECT avatar_storage_key FROM identity.user_profiles
            WHERE user_id = $1 AND avatar_storage_key IS NOT NULL
           UNION
           SELECT cover_storage_key FROM identity.user_profiles
            WHERE user_id = $1 AND cover_storage_key IS NOT NULL
           UNION
           SELECT storage_key FROM community.post_media
            WHERE post_id IN (SELECT id FROM community.posts WHERE user_id = $1)
           UNION
           SELECT thumbnail_key FROM community.post_media
            WHERE thumbnail_key IS NOT NULL
              AND post_id IN (SELECT id FROM community.posts WHERE user_id = $1)
           UNION
           SELECT storage_key FROM community.place_review_media
            WHERE review_id IN (SELECT id FROM community.place_reviews WHERE user_id = $1)
           UNION
           SELECT storage_key FROM organization.trip_documents
            WHERE uploaded_by_user_id = $1
               OR trip_id IN (SELECT id FROM travel.trips WHERE owner_user_id = $1)
           UNION
           SELECT receipt_storage_key FROM finance.expenses
            WHERE receipt_storage_key IS NOT NULL
              AND (created_by_user_id = $1 OR trip_id IN (SELECT id FROM travel.trips WHERE owner_user_id = $1))
         ) arquivos
         WHERE chave IS NOT NULL AND chave <> ''`,
        [userId],
      );
      for (const sql of comandosDeExclusao()) {
        await tx.query(sql, [userId]);
      }
      const email = emailAnonimizado(userId);
      const atualizado = await tx.query<{ id: string }[]>(
        `UPDATE identity.users
            SET email = $2,
                password_hash = NULL,
                status = 'inactive',
                deleted_at = now(),
                updated_at = now()
          WHERE id = $1 AND deleted_at IS NULL
          RETURNING id`,
        [userId, email],
      );
      if (!atualizado[0]) throw new Error('conta já excluída');
      return chaves.map((linha) => linha.chave);
    });
  }

  private refreshEmClaro(cifrado: string | null): string | null {
    const segredo = process.env.APPLE_PRIVATE_KEY ?? '';
    if (!cifrado || !segredo.trim()) return null;
    try {
      return decifrarRefreshApple(cifrado, segredo);
    } catch {
      return null;
    }
  }
}
