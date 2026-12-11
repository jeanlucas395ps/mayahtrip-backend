import { Inject, Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { PerfilGravado, PerfilInvalidoError, VisibilidadeDoPerfil } from '../../../domain/perfil';
import { JornadaDoPerfil, PerfilRepositorio, UsernameEmUsoError } from '../../../domain/ports/perfil-repositorio.port';

interface LinhaPerfil {
  user_id: string;
  display_name: string;
  username: string;
  home_city_label: string | null;
  website_url: string | null;
  bio: string | null;
  avatar_storage_key: string | null;
  cover_storage_key: string | null;
  visibility: VisibilidadeDoPerfil;
}

@Injectable()
export class PerfilTypeOrmRepositorio implements PerfilRepositorio {
  constructor(@Inject(DataSource) private readonly dados: DataSource) {}

  async buscarPorUsuario(userId: string): Promise<PerfilGravado | null> {
    const linhas = await this.dados.query<LinhaPerfil[]>(`${consulta} WHERE p.user_id = $1`, [userId]);
    return linhas[0] ? paraDominio(linhas[0]) : null;
  }

  async buscarPorUsername(username: string): Promise<PerfilGravado | null> {
    const linhas = await this.dados.query<LinhaPerfil[]>(`${consulta} WHERE lower(p.username) = lower($1)`, [username]);
    return linhas[0] ? paraDominio(linhas[0]) : null;
  }

  async salvar(perfil: PerfilGravado): Promise<void> {
    try {
      const linhas = await this.dados.query<{ user_id: string }[]>(
        `UPDATE identity.user_profiles
         SET display_name = $2,
             username = $3,
             home_city_label = $4,
             website_url = $5,
             bio = $6,
             visibility = $7::identity.profile_visibility,
             avatar_storage_key = $8,
             cover_storage_key = $9,
             updated_at = now()
         WHERE user_id = $1
         RETURNING user_id`,
        [
          perfil.userId,
          perfil.displayName,
          perfil.username,
          perfil.homeCity,
          perfil.websiteUrl,
          perfil.bio,
          perfil.visibility,
          perfil.avatarStorageKey,
          perfil.coverStorageKey,
        ],
      );
      if (!linhas[0]) {
        throw new Error('perfil ausente');
      }
    } catch (erro) {
      if (codigoPg(erro) === '23505') throw new UsernameEmUsoError();
      if (codigoPg(erro) === '23514') throw new PerfilInvalidoError('username');
      throw erro;
    }
  }

  async segue(seguidorId: string, seguidoId: string): Promise<boolean> {
    const linhas = await this.dados.query<{ ok: number }[]>(
      `SELECT 1 AS ok
       FROM community.user_follows
       WHERE follower_user_id = $1 AND followed_user_id = $2`,
      [seguidorId, seguidoId],
    );
    return Boolean(linhas[0]);
  }

  async pedidoPendente(seguidorId: string, seguidoId: string): Promise<boolean> {
    const linhas = await this.dados.query<{ ok: number }[]>(
      `SELECT 1 AS ok
       FROM community.user_follow_requests
       WHERE requester_user_id = $1 AND target_user_id = $2 AND status = 'pending'`,
      [seguidorId, seguidoId],
    );
    return Boolean(linhas[0]);
  }

  async bloqueioEntre(espectadorId: string, perfilUserId: string): Promise<'nenhum' | 'bloqueei' | 'bloqueou'> {
    const linhas = await this.dados.query<{ bloqueei: boolean; bloqueou: boolean }[]>(
      `SELECT
         EXISTS (
           SELECT 1 FROM community.user_blocks
           WHERE blocker_user_id = $1 AND blocked_user_id = $2
         ) AS bloqueei,
         EXISTS (
           SELECT 1 FROM community.user_blocks
           WHERE blocker_user_id = $2 AND blocked_user_id = $1
         ) AS bloqueou`,
      [espectadorId, perfilUserId],
    );
    if (linhas[0]?.bloqueou) return 'bloqueou';
    if (linhas[0]?.bloqueei) return 'bloqueei';
    return 'nenhum';
  }

  async jornada(userId: string): Promise<JornadaDoPerfil> {
    const acesso = `(t.owner_user_id = $1 OR EXISTS (
      SELECT 1 FROM travel.trip_participants p
      WHERE p.trip_id = t.id AND p.user_id = $1 AND p.removed_at IS NULL
    ))`;
    const encerrada = `t.deleted_at IS NULL AND t.is_active AND t.start_date IS NOT NULL AND CURRENT_DATE > t.end_date AND ${acesso}`;
    const linhas = await this.dados.query<
      { seguidores: string; seguindo: string; posts: string; viagens: string; cidades: string; lugares: string; metros: string | null }[]
    >(
      `SELECT
         (SELECT count(*) FROM community.user_follows f WHERE f.followed_user_id = $1) AS seguidores,
         (SELECT count(*) FROM community.user_follows f WHERE f.follower_user_id = $1) AS seguindo,
         (SELECT count(*) FROM community.posts post
           WHERE post.user_id = $1 AND post.deleted_at IS NULL AND post.status = 'published') AS posts,
         (SELECT count(*) FROM travel.trips t WHERE t.deleted_at IS NULL AND t.is_active AND ${acesso}) AS viagens,
         (SELECT count(DISTINCT d.city_id) FROM travel.trip_destinations d
           JOIN travel.trips t ON t.id = d.trip_id
           WHERE d.city_id IS NOT NULL AND ${encerrada}) AS cidades,
         (SELECT count(DISTINCT s.place_id)
           FROM itinerary.itinerary_stops s
           JOIN itinerary.itinerary_days dia ON dia.id = s.itinerary_day_id
           JOIN itinerary.trip_itineraries r ON r.id = dia.itinerary_id AND r.is_active
           JOIN travel.trips t ON t.id = r.trip_id
           WHERE s.deleted_at IS NULL AND s.place_id IS NOT NULL AND ${encerrada}) AS lugares,
         (SELECT sum(tr.distance_meters)
           FROM itinerary.itinerary_transfers tr
           JOIN itinerary.itinerary_days dia ON dia.id = tr.itinerary_day_id
           JOIN itinerary.trip_itineraries r ON r.id = dia.itinerary_id AND r.is_active
           JOIN travel.trips t ON t.id = r.trip_id
           WHERE ${encerrada}) AS metros`,
      [userId],
    );
    const linha = linhas[0];
    const metros = Number(linha?.metros ?? 0);
    return {
      seguidores: Number(linha?.seguidores ?? 0),
      seguindo: Number(linha?.seguindo ?? 0),
      posts: Number(linha?.posts ?? 0),
      viagens: Number(linha?.viagens ?? 0),
      cidades: Number(linha?.cidades ?? 0),
      lugares: Number(linha?.lugares ?? 0),
      km: metros > 0 ? Math.round(metros / 1000) : null,
    };
  }
}

const consulta = `
  SELECT p.user_id, p.display_name, p.username, p.home_city_label, p.website_url,
         p.bio, p.avatar_storage_key, p.cover_storage_key, p.visibility
  FROM identity.user_profiles p
`;

function paraDominio(linha: LinhaPerfil): PerfilGravado {
  return {
    userId: linha.user_id,
    displayName: linha.display_name,
    username: linha.username,
    homeCity: linha.home_city_label,
    websiteUrl: linha.website_url,
    bio: linha.bio,
    avatarStorageKey: linha.avatar_storage_key,
    coverStorageKey: linha.cover_storage_key,
    visibility: linha.visibility,
  };
}

function codigoPg(erro: unknown): string | undefined {
  if (!erro || typeof erro !== 'object') return undefined;
  const candidato = erro as { code?: string; driverError?: { code?: string } };
  return candidato.code ?? candidato.driverError?.code;
}
