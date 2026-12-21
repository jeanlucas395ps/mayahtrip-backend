import { Inject, Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { PerfilGravado, PerfilInvalidoError, VisibilidadeDoPerfil } from '../../../domain/perfil';
import { JornadaDoPerfil, JornadaPublica, PerfilRepositorio, ResumoPaisJornada, UsernameEmUsoError } from '../../../domain/ports/perfil-repositorio.port';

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
  journey_visible: boolean;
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
             journey_visible = $10,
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
          perfil.jornadaVisivel,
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
      WHERE p.trip_id = t.id AND p.user_id = $1 AND p.joined_at IS NOT NULL AND p.removed_at IS NULL
    ))`;
    const encerrada = `t.deleted_at IS NULL AND t.is_active AND t.end_date IS NOT NULL AND CURRENT_DATE > t.end_date AND ${acesso}`;
    const linhas = await this.dados.query<
      { seguidores: string; seguindo: string; posts: string; viagens: string; cidades: string; lugares: string; metros: string | null }[]
    >(
      `SELECT
         (SELECT count(*) FROM community.user_follows f WHERE f.followed_user_id = $1) AS seguidores,
         (SELECT count(*) FROM community.user_follows f WHERE f.follower_user_id = $1) AS seguindo,
         (SELECT count(*) FROM community.posts post
           WHERE post.user_id = $1 AND post.deleted_at IS NULL AND post.status = 'published') AS posts,
         (SELECT count(*) FROM travel.trips t WHERE t.deleted_at IS NULL AND t.is_active AND ${acesso}) AS viagens,
         (SELECT count(DISTINCT city_id) FROM (
           SELECT vc.city_id
           FROM identity.user_visited_cities vc
           WHERE vc.user_id = $1
             AND (
               vc.visit_source = 'manual'
               OR EXISTS (SELECT 1 FROM travel.trips t WHERE t.id = vc.trip_id AND ${encerrada})
             )
           UNION
           SELECT d.city_id
           FROM travel.trip_destinations d
           JOIN travel.trips t ON t.id = d.trip_id
           WHERE d.city_id IS NOT NULL AND ${encerrada}
         ) cidades_unificadas) AS cidades,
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

  async jornadaPublica(
    userId: string,
    locale: string,
    opcoes?: { apenasPublicas?: boolean },
  ): Promise<JornadaPublica> {
    // CTE `acesso`: viagens encerradas do usuário (dono ou participante).
    // KAN-407: quando consultada por terceiros (apenasPublicas=true), exclui viagens privadas.
    // CTE `paises_base`: UNION de user_visited_countries (manual + sync) com
    //   trip_destinations direto — garante que viagens sem sync ainda aparecem.
    // CTE `cidades_por_pais`: mesmo padrão para a contagem de cidades.
    const filtroVisibilidade = opcoes?.apenasPublicas ? "AND t.visibility = 'public'" : '';
    const linhas = await this.dados.query<
      { pais_id: string; iso2: string | null; nome: string; continente: string; cidades: string; nomes_cidades: string[] | null }[]
    >(
      `WITH acesso AS (
         SELECT t.id AS trip_id
         FROM travel.trips t
         WHERE t.deleted_at IS NULL
           AND t.is_active
           ${filtroVisibilidade}
           AND t.end_date IS NOT NULL
           AND CURRENT_DATE > t.end_date
           AND (
             t.owner_user_id = $1
             OR EXISTS (
               SELECT 1 FROM travel.trip_participants p
               WHERE p.trip_id = t.id
                 AND p.user_id = $1
                 AND p.joined_at IS NOT NULL
                 AND p.removed_at IS NULL
             )
           )
       ),
       paises_base AS (
         SELECT DISTINCT v.country_id
         FROM identity.user_visited_countries v
         WHERE v.user_id = $1
           AND (
             v.visit_source = 'manual'
             OR EXISTS (SELECT 1 FROM acesso a WHERE a.trip_id = v.trip_id)
           )
         UNION
         SELECT DISTINCT ci.country_id
         FROM acesso a
         JOIN travel.trip_destinations td ON td.trip_id = a.trip_id
         JOIN geography.cities ci ON ci.id = td.city_id
         WHERE td.city_id IS NOT NULL
       ),
       cidades_por_pais AS (
         SELECT
           x.country_id,
           COUNT(DISTINCT x.city_id) AS n,
           COALESCE(
             ARRAY_AGG(
               DISTINCT COALESCE(trc.translated_name, ci.name)
               ORDER BY COALESCE(trc.translated_name, ci.name)
             ),
             ARRAY[]::text[]
           ) AS nomes_cidades
         FROM (
           SELECT ci.country_id, vc.city_id
           FROM identity.user_visited_cities vc
           JOIN geography.cities ci ON ci.id = vc.city_id
           WHERE vc.user_id = $1
             AND (
               vc.visit_source = 'manual'
               OR EXISTS (SELECT 1 FROM acesso a WHERE a.trip_id = vc.trip_id)
             )
           UNION
           SELECT ci.country_id, td.city_id
           FROM acesso a
           JOIN travel.trip_destinations td ON td.trip_id = a.trip_id
           JOIN geography.cities ci ON ci.id = td.city_id
           WHERE td.city_id IS NOT NULL
         ) x
         JOIN geography.cities ci ON ci.id = x.city_id
         LEFT JOIN geography.geographic_translations trc
           ON trc.entity_type = 'city' AND trc.entity_id = ci.id AND trc.locale = $2
         GROUP BY x.country_id
       )
       SELECT
         pb.country_id AS pais_id,
         c.iso2,
         COALESCE(tr.translated_name, c.name) AS nome,
         COALESCE(tcont.translated_name, cont.name, 'Outros') AS continente,
         COALESCE(cpp.n, 0) AS cidades,
         COALESCE(cpp.nomes_cidades, ARRAY[]::text[]) AS nomes_cidades
       FROM paises_base pb
       JOIN geography.countries c ON c.id = pb.country_id
       LEFT JOIN geography.continents cont ON cont.id = c.continent_id
       LEFT JOIN geography.geographic_translations tr
         ON tr.entity_type = 'country' AND tr.entity_id = c.id AND tr.locale = $2
       LEFT JOIN geography.geographic_translations tcont
         ON tcont.entity_type = 'continent' AND tcont.entity_id = cont.id AND tcont.locale = $2
       LEFT JOIN cidades_por_pais cpp ON cpp.country_id = pb.country_id
       ORDER BY continente, nome`,
      [userId, locale],
    );

    const resumoPaises: ResumoPaisJornada[] = linhas.map((l) => ({
      paisId: l.pais_id,
      codigo: l.iso2 ?? '',
      nome: l.nome,
      bandeira: bandeiraDe(l.iso2),
      continente: l.continente,
      cidades: Number(l.cidades),
      nomesCidades: Array.isArray(l.nomes_cidades) ? l.nomes_cidades : [],
    }));

    const continentes = new Set(resumoPaises.map((p) => p.continente)).size;
    const totalCidades = resumoPaises.reduce((s, p) => s + p.cidades, 0);

    return {
      paises: resumoPaises.length,
      cidades: totalCidades,
      continentes,
      resumoPaises,
    };
  }
}

function bandeiraDe(iso2: string | null): string {
  if (!iso2 || iso2.length !== 2) return '';
  const base = 0x1f1e6 - 0x41;
  return String.fromCodePoint(base + iso2.toUpperCase().charCodeAt(0), base + iso2.toUpperCase().charCodeAt(1));
}

const consulta = `
  SELECT p.user_id, p.display_name, p.username, p.home_city_label, p.website_url,
         p.bio, p.avatar_storage_key, p.cover_storage_key, p.visibility, p.journey_visible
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
    jornadaVisivel: linha.journey_visible !== false,
  };
}

function codigoPg(erro: unknown): string | undefined {
  if (!erro || typeof erro !== 'object') return undefined;
  const candidato = erro as { code?: string; driverError?: { code?: string } };
  return candidato.code ?? candidato.driverError?.code;
}
