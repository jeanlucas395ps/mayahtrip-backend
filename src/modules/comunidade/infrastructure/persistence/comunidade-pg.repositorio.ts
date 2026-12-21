import { Inject, Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { currentLocale } from '../../../../common/i18n/locale-context';
import { escolherJanelaEmAlta, viewDentroDe24h } from '../../domain/em-alta';
import { resumoLugarNoFeed } from '../../domain/lugar-no-feed';
import { urlDaMidiaDoPost } from '../../application/variante-midia';
import { LinhaPessoaRestrita, PessoaRestrita, pessoaRestrita } from '../../domain/pessoa-restrita';
import {
  AbaDoFeed,
  AvaliacaoNova,
  ComentarioLido,
  ComunidadeRepositorio,
  CurtidaLida,
  PessoaBusca,
  PessoaLista,
  DenunciaNova,
  EdicaoPublicacao,
  FalhaComunidade,
  FeedEmAltaResposta,
  FeedPaginacao,
  FeedResposta,
  MidiaNova,
  PublicacaoLida,
  PublicacaoNova,
  ViewRegistrada,
} from '../../domain/comunidade.port';

/** Silêncio esconde o autor só no feed e nas listas, não no perfil dele (KAN-328 AC-O4). */
const FILTRO_SILENCIO = `      AND NOT EXISTS (
        SELECT 1 FROM community.user_mutes silencio
        WHERE silencio.muter_user_id = $1 AND silencio.muted_user_id = p.user_id
      )
`;

function visivelPara(comSilencio: boolean): string {
  return `
  p.deleted_at IS NULL AND p.status = 'published'
  AND (
    p.user_id = $1
    OR (
      p.visibility = 'public'
      AND NOT EXISTS (
        SELECT 1 FROM community.user_blocks bloqueio
        WHERE (bloqueio.blocker_user_id = $1 AND bloqueio.blocked_user_id = p.user_id)
           OR (bloqueio.blocker_user_id = p.user_id AND bloqueio.blocked_user_id = $1)
      )
${comSilencio ? FILTRO_SILENCIO : ""}      AND (
        EXISTS (SELECT 1 FROM identity.user_profiles perfil WHERE perfil.user_id = p.user_id AND perfil.visibility = 'public')
        OR EXISTS (SELECT 1 FROM community.user_follows segue WHERE segue.follower_user_id = $1 AND segue.followed_user_id = p.user_id)
      )
    )
  )
`;
}

const VISIVEL = visivelPara(true);

/** KAN-427: o feed logado não devolve o post do próprio leitor. Perfil e leitura por id continuam com VISIVEL. */
const SEM_POST_PROPRIO = `AND p.user_id <> $1`;

/** Grade do perfil de outra pessoa: bloqueio e privacidade valem; silêncio não. */
const VISIVEL_NO_PERFIL = visivelPara(false);

/** Leitura anónima (KAN-119): só posts públicos de perfis públicos. */
const VISIVEL_PUBLICO = `
  p.deleted_at IS NULL AND p.status = 'published'
  AND p.visibility = 'public'
  AND EXISTS (
    SELECT 1 FROM identity.user_profiles perfil
    WHERE perfil.user_id = p.user_id AND perfil.visibility = 'public'
  )
`;

/**
 * Score «Em alta» (KAN-147 / D-2): likes_7d + comments_7d + views_7d (soma simples).
 * `inicio`/`fim` em timestamptz; fim exclusivo na janela anterior.
 */
function notaDaReview(bruto: number | string | null | undefined): number | null {
  if (bruto == null) return null;
  const n = Number(bruto);
  return Number.isInteger(n) && n >= 1 && n <= 5 ? n : null;
}

function scoreEmAltaSql(inicio: string, fim?: string): string {
  const ate = fim ? `AND c.created_at < ${fim}` : '';
  const ateV = fim ? `AND v.created_at < ${fim}` : '';
  return `(
    (SELECT count(*)::float FROM community.post_likes c
      WHERE c.post_id = p.id AND c.created_at >= ${inicio} ${ate})
    +
    (SELECT count(*)::float FROM community.comments c
      WHERE c.post_id = p.id
        AND c.parent_comment_id IS NULL
        AND c.deleted_at IS NULL
        AND c.created_at >= ${inicio} ${ate})
    +
    (SELECT count(*)::float FROM community.post_views v
      WHERE v.post_id = p.id AND v.created_at >= ${inicio} ${ateV})
  )`;
}

/** Janelas em timestamptz (relógio do servidor; ambiente api-v2 em UTC). */
const INICIO_ATUAL = `now() - INTERVAL '7 days'`;
const INICIO_ANTERIOR = `now() - INTERVAL '14 days'`;
const FIM_ANTERIOR = `now() - INTERVAL '7 days'`;
const SCORE_ATUAL = scoreEmAltaSql(INICIO_ATUAL);
const SCORE_ANTERIOR = scoreEmAltaSql(INICIO_ANTERIOR, FIM_ANTERIOR);

@Injectable()
export class ComunidadePgRepositorio implements ComunidadeRepositorio {
  constructor(@Inject(DataSource) private readonly dados: DataSource) {}

  async feed(userId: string | null, aba: AbaDoFeed, paginacao: FeedPaginacao = { page: 1, pageSize: 30 }): Promise<FeedResposta> {
    const { page, pageSize } = paginacao;
    const offset = (page - 1) * pageSize;

    if (aba === 'em-alta') {
      return this.feedEmAlta(userId, pageSize, offset);
    }

    if (userId === null) {
      // Convidado: só «para-voce» global (cronológico). Seguindo/salvos ficam 401 no controller.
      return this.listarPublico(
        `WHERE ${VISIVEL_PUBLICO} ORDER BY p.created_at DESC LIMIT $1 OFFSET $2`,
        [pageSize, offset],
      );
    }

    if (aba === 'para-voce') {
      return this.feedParaVoce(userId, pageSize, offset);
    }
    const extra =
      aba === 'seguindo'
        ? `AND EXISTS (SELECT 1 FROM community.user_follows segue WHERE segue.follower_user_id = $1 AND segue.followed_user_id = p.user_id)`
        : aba === 'salvos'
          ? `AND EXISTS (SELECT 1 FROM community.saved_posts salvo WHERE salvo.user_id = $1 AND salvo.post_id = p.id)`
          : aba === 'proximas-viagens'
            ? `AND EXISTS (
                SELECT 1
                FROM community.post_places marca
                JOIN catalog.places lugar ON lugar.id = marca.place_id
                JOIN travel.trip_destinations dest ON dest.city_id = lugar.city_id
                JOIN travel.trips viagem ON viagem.id = dest.trip_id AND viagem.deleted_at IS NULL AND viagem.is_active
                JOIN travel.trip_participants pessoa
                  ON pessoa.trip_id = viagem.id AND pessoa.user_id = $1 AND pessoa.joined_at IS NOT NULL AND pessoa.removed_at IS NULL
                WHERE marca.post_id = p.id
                  AND (
                    viagem.end_date IS NULL AND (viagem.start_date IS NULL OR viagem.start_date >= CURRENT_DATE)
                    OR viagem.end_date >= CURRENT_DATE
                  )
              )`
            : '';
    return this.listar(`WHERE ${VISIVEL} ${SEM_POST_PROPRIO} ${extra} ORDER BY p.created_at DESC LIMIT $2 OFFSET $3`, [userId, pageSize, offset]);
  }

  /** KAN-324: posts publicados do próprio autor, do mais novo ao mais antigo. */
  async meusPosts(userId: string, paginacao: FeedPaginacao = { page: 1, pageSize: 30 }): Promise<PublicacaoLida[]> {
    const { page, pageSize } = paginacao;
    const offset = (page - 1) * pageSize;
    return this.listar(
      `WHERE p.user_id = $1 AND ${VISIVEL} ORDER BY p.created_at DESC LIMIT $2 OFFSET $3`,
      [userId, pageSize, offset],
    );
  }

  /** Posts em que o leitor foi marcado, respeitando bloqueio e perfil privado. */
  async mencoes(userId: string, paginacao: FeedPaginacao = { page: 1, pageSize: 30 }): Promise<PublicacaoLida[]> {
    const { page, pageSize } = paginacao;
    const offset = (page - 1) * pageSize;
    return this.listar(
      `WHERE ${VISIVEL}
         AND EXISTS (
           SELECT 1 FROM community.post_mentions mencao
           WHERE mencao.post_id = p.id AND mencao.mentioned_user_id = $1
         )
       ORDER BY p.created_at DESC LIMIT $2 OFFSET $3`,
      [userId, pageSize, offset],
    );
  }

  async editar(userId: string, postId: string, entrada: EdicaoPublicacao): Promise<PublicacaoLida | FalhaComunidade> {
    const dono = await this.donoDoPost(userId, postId);
    if (dono !== 'ok') return dono;
    if (entrada.content !== undefined) {
      await this.dados.query(
        `UPDATE community.posts SET content = $3, updated_at = clock_timestamp() WHERE id = $2 AND user_id = $1`,
        [userId, postId, entrada.content],
      );
      await this.dados.query(
        `UPDATE community.place_reviews
         SET review_text = $3, updated_at = clock_timestamp()
         WHERE post_id = $2 AND user_id = $1 AND status = 'published'`,
        [userId, postId, entrada.content],
      );
    }
    if (entrada.rating != null) {
      await this.dados.query(
        `UPDATE community.place_reviews
         SET rating = $3, updated_at = clock_timestamp()
         WHERE post_id = $2 AND user_id = $1 AND status = 'published'`,
        [userId, postId, entrada.rating],
      );
    }
    const ordem = entrada.mediaOrder ?? [];
    for (let i = 0; i < ordem.length; i++) {
      await this.dados.query(
        `UPDATE community.post_media SET sort_order = $3, is_cover = $4 WHERE post_id = $1 AND id = $2`,
        [postId, ordem[i], i, i === 0],
      );
    }
    const lista = await this.listar(`WHERE p.id = $2 AND p.user_id = $1 AND ${VISIVEL}`, [userId, postId]);
    return lista[0] ?? 'ausente';
  }

  async apagar(userId: string, postId: string): Promise<'ok' | FalhaComunidade> {
    const dono = await this.donoDoPost(userId, postId);
    if (dono !== 'ok') return dono;
    await this.dados.transaction(async (tx) => {
      await tx.query(
        `UPDATE community.posts
         SET status = 'hidden', deleted_at = clock_timestamp(), updated_at = clock_timestamp()
         WHERE id = $1`,
        [postId],
      );
      await tx.query(
        `UPDATE community.place_reviews SET status = 'hidden', updated_at = clock_timestamp() WHERE post_id = $1`,
        [postId],
      );
      await tx.query(
        `UPDATE community.comments
         SET deleted_at = clock_timestamp(), updated_at = clock_timestamp()
         WHERE post_id = $1 AND deleted_at IS NULL`,
        [postId],
      );
      await tx.query(`DELETE FROM community.post_likes WHERE post_id = $1`, [postId]);
      await tx.query(`DELETE FROM community.saved_posts WHERE post_id = $1`, [postId]);
    });
    return 'ok';
  }

  private async donoDoPost(userId: string, postId: string): Promise<'ok' | FalhaComunidade> {
    const linhas = await this.dados.query<{ user_id: string }[]>(
      `SELECT user_id FROM community.posts WHERE id = $1 AND deleted_at IS NULL`,
      [postId],
    );
    if (linhas.length === 0) return 'ausente';
    if (linhas[0].user_id !== userId) return 'autor';
    return 'ok';
  }

  /**
   * Ranking semanal KAN-147: soma likes+comentários+views; score > 0; desempate por data.
   * Fallback: se a janela actual (7d UTC) estiver vazia, usa os 7 dias anteriores.
   * Convidado = plataforma (VISIVEL_PUBLICO); logado mantém VISIVEL (sem alterar «perto de mim»).
   */
  private async feedEmAlta(userId: string | null, limit: number, offset: number): Promise<FeedEmAltaResposta> {
    const atualTem = await this.temElegiveisEmAlta(userId, SCORE_ATUAL);
    const janela = escolherJanelaEmAlta(atualTem);
    const score = janela === 'atual' ? SCORE_ATUAL : SCORE_ANTERIOR;
    const items =
      userId === null
        ? await this.listarPublico(
            `WHERE ${VISIVEL_PUBLICO} AND ${score} > 0
             ORDER BY ${score} DESC, p.updated_at DESC, p.created_at DESC
             LIMIT $1 OFFSET $2`,
            [limit, offset],
          )
        : await this.listar(
            `WHERE ${VISIVEL} ${SEM_POST_PROPRIO} AND ${score} > 0
             ORDER BY ${score} DESC, p.updated_at DESC, p.created_at DESC
             LIMIT $2 OFFSET $3`,
            [userId, limit, offset],
          );
    return { items, janela: items.length === 0 && !atualTem ? 'anterior' : janela };
  }

  private async temElegiveisEmAlta(userId: string | null, score: string): Promise<boolean> {
    if (userId === null) {
      const linhas = await this.dados.query<{ ok: number }[]>(
        `SELECT 1 AS ok FROM community.posts p
         JOIN identity.user_profiles perfil ON perfil.user_id = p.user_id
         WHERE ${VISIVEL_PUBLICO} AND ${score} > 0
         LIMIT 1`,
      );
      return linhas.length > 0;
    }
    const linhas = await this.dados.query<{ ok: number }[]>(
      `SELECT 1 AS ok FROM community.posts p
       JOIN identity.user_profiles perfil ON perfil.user_id = p.user_id
       WHERE ${VISIVEL} ${SEM_POST_PROPRIO} AND ${score} > 0
       LIMIT 1`,
      [userId],
    );
    return linhas.length > 0;
  }

  /**
   * Ranking “Para você”: viagens atuais/próximas > buscas > visitados/passadas >
   * curtidas/salvos/paradas (gostos) > engajamento/recência. Sem sinais → cronológico.
   */
  private async feedParaVoce(userId: string, limit: number, offset: number): Promise<PublicacaoLida[]> {
    return this.listar(
      `WHERE ${VISIVEL} ${SEM_POST_PROPRIO}
       ORDER BY (
         COALESCE((
           SELECT sum(sinal.peso)
           FROM community.post_places marca
           JOIN catalog.places lugar ON lugar.id = marca.place_id
           JOIN (
             SELECT d.city_id AS city_id, NULL::uuid AS place_id, NULL::uuid AS category_id, 12.0::float AS peso
             FROM travel.trips t
             JOIN travel.trip_destinations d ON d.trip_id = t.id
             WHERE t.deleted_at IS NULL AND t.is_active AND d.city_id IS NOT NULL
               AND (t.end_date IS NULL OR t.end_date >= CURRENT_DATE)
               AND (
                 t.owner_user_id = $1
                 OR EXISTS (
                   SELECT 1 FROM travel.trip_participants part
                   WHERE part.trip_id = t.id AND part.user_id = $1 AND part.joined_at IS NOT NULL AND part.removed_at IS NULL
                 )
               )
             UNION ALL
             SELECT d.city_id, NULL, NULL, 5.0
             FROM travel.trips t
             JOIN travel.trip_destinations d ON d.trip_id = t.id
             WHERE t.deleted_at IS NULL AND t.is_active AND d.city_id IS NOT NULL
               AND t.end_date IS NOT NULL AND t.end_date < CURRENT_DATE
               AND t.end_date >= CURRENT_DATE - INTERVAL '18 months'
               AND (
                 t.owner_user_id = $1
                 OR EXISTS (
                   SELECT 1 FROM travel.trip_participants part
                   WHERE part.trip_id = t.id AND part.user_id = $1 AND part.joined_at IS NOT NULL AND part.removed_at IS NULL
                 )
               )
             UNION ALL
             SELECT city_id, NULL, NULL, 4.0 FROM identity.user_visited_cities WHERE user_id = $1
             UNION ALL
             SELECT lugar2.city_id, lugar2.id, cat.category_id, 3.5
             FROM community.post_likes curtida
             JOIN community.post_places marca2 ON marca2.post_id = curtida.post_id
             JOIN catalog.places lugar2 ON lugar2.id = marca2.place_id
             LEFT JOIN catalog.place_category_relations cat ON cat.place_id = lugar2.id
             WHERE curtida.user_id = $1
             UNION ALL
             SELECT lugar3.city_id, lugar3.id, cat2.category_id, 3.0
             FROM community.saved_posts salvo
             JOIN community.post_places marca3 ON marca3.post_id = salvo.post_id
             JOIN catalog.places lugar3 ON lugar3.id = marca3.place_id
             LEFT JOIN catalog.place_category_relations cat2 ON cat2.place_id = lugar3.id
             WHERE salvo.user_id = $1
             UNION ALL
             SELECT lugar4.city_id, lugar4.id, cat3.category_id, 3.0
             FROM travel.trips t
             JOIN itinerary.trip_itineraries roteiro ON roteiro.trip_id = t.id AND roteiro.is_active
             JOIN itinerary.itinerary_days dia ON dia.itinerary_id = roteiro.id
             JOIN itinerary.itinerary_stops parada ON parada.itinerary_day_id = dia.id
             JOIN catalog.places lugar4 ON lugar4.id = parada.place_id
             LEFT JOIN catalog.place_category_relations cat3 ON cat3.place_id = lugar4.id
             WHERE t.deleted_at IS NULL AND t.is_active
               AND (
                 t.owner_user_id = $1
                 OR EXISTS (
                   SELECT 1 FROM travel.trip_participants part
                   WHERE part.trip_id = t.id AND part.user_id = $1 AND part.joined_at IS NOT NULL AND part.removed_at IS NULL
                 )
               )
             UNION ALL
             SELECT lugar5.city_id, lugar5.id, NULL, 6.0
             FROM catalog.user_search_events busca
             JOIN catalog.places lugar5 ON lugar5.name ILIKE ('%' || busca.query || '%')
             WHERE busca.user_id = $1
               AND busca.created_at >= now() - INTERVAL '90 days'
               AND length(trim(busca.query)) >= 2
             UNION ALL
             SELECT cidade.id, NULL, NULL, 5.5
             FROM catalog.user_search_events busca
             JOIN geography.cities cidade ON cidade.name ILIKE ('%' || busca.query || '%')
             WHERE busca.user_id = $1
               AND busca.created_at >= now() - INTERVAL '90 days'
               AND length(trim(busca.query)) >= 2
           ) sinal ON (
             (sinal.city_id IS NOT NULL AND sinal.city_id = lugar.city_id)
             OR (sinal.place_id IS NOT NULL AND sinal.place_id = lugar.id)
             OR (
               sinal.category_id IS NOT NULL
               AND EXISTS (
                 SELECT 1 FROM catalog.place_category_relations pcm
                 WHERE pcm.place_id = lugar.id AND pcm.category_id = sinal.category_id
               )
             )
           )
           WHERE marca.post_id = p.id
         ), 0)
         + LN(2 + (SELECT count(*) FROM community.post_likes c WHERE c.post_id = p.id))
         + CASE WHEN p.created_at >= now() - INTERVAL '7 days' THEN 1.5 ELSE 0 END
       ) DESC,
       p.created_at DESC
       LIMIT $2 OFFSET $3`,
      [userId, limit, offset],
    );
  }

  async criar(userId: string, entrada: PublicacaoNova): Promise<PublicacaoLida | FalhaComunidade> {
    const lugar = await this.lugares(entrada.placeIds);
    if (lugar !== 'ok') return lugar;
    const gente = await this.validarMencoes(userId, entrada.mentionIds);
    if (gente !== 'ok') return gente;
    const criadas = await this.dados.query<{ id: string }[]>(
      `INSERT INTO community.posts (user_id, content, visibility, origin, status, published_at)
       VALUES ($1, $2, $3::community.audience, 'user', 'published', clock_timestamp())
       RETURNING id`,
      [userId, entrada.content, entrada.visibility],
    );
    const id = criadas[0].id;
    await this.ligarLugares(id, entrada.placeIds);
    await this.ligarMencoes(id, entrada.mentionIds);
    const lista = await this.listar(`WHERE p.id = $2 AND p.user_id = $1`, [userId, id]);
    return lista[0];
  }

  async anexar(userId: string, postId: string, midia: MidiaNova): Promise<PublicacaoLida | FalhaComunidade> {
    const dono = await this.dono(userId, postId);
    if (dono !== 'ok') return dono;
    const capas = await this.dados.query<{ id: string }[]>(
      `SELECT id FROM community.post_media WHERE post_id = $1 AND is_cover`,
      [postId],
    );
    await this.dados.query(
      `INSERT INTO community.post_media (post_id, media_type, storage_key, width, height, byte_size, is_cover)
       VALUES ($1, 'photo', $2, $3, $4, $5, $6)`,
      [postId, midia.storageKey, midia.width, midia.height, midia.byteSize, capas.length === 0],
    );
    const lista = await this.listar(`WHERE p.id = $2 AND p.user_id = $1`, [userId, postId]);
    return lista[0];
  }

  async salvar(userId: string, postId: string, salvo: boolean): Promise<PublicacaoLida | FalhaComunidade> {
    if (!(await this.ve(userId, postId))) return 'ausente';
    if (salvo) {
      await this.dados.query(
        `INSERT INTO community.saved_posts (user_id, post_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
        [userId, postId],
      );
    } else {
      await this.dados.query(`DELETE FROM community.saved_posts WHERE user_id = $1 AND post_id = $2`, [userId, postId]);
    }
    const lista = await this.listar(`WHERE p.id = $2 AND ${VISIVEL}`, [userId, postId]);
    return lista[0];
  }

  async curtir(userId: string, postId: string, ativo: boolean): Promise<PublicacaoLida | FalhaComunidade> {
    if (!(await this.ve(userId, postId))) return 'ausente';
    if (ativo) {
      await this.dados.query(`INSERT INTO community.post_likes (post_id, user_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`, [postId, userId]);
    } else {
      await this.dados.query(`DELETE FROM community.post_likes WHERE post_id = $1 AND user_id = $2`, [postId, userId]);
    }
    const lista = await this.listar(`WHERE p.id = $2 AND ${VISIVEL}`, [userId, postId]);
    return lista[0];
  }

  async registrarView(userId: string | null, postId: string, viewerKey: string): Promise<ViewRegistrada | FalhaComunidade> {
    const visivel = userId ? await this.ve(userId, postId) : await this.vePublico(postId);
    if (!visivel) return 'ausente';

    const recentes = await this.dados.query<{ created_at: Date }[]>(
      `SELECT created_at FROM community.post_views
       WHERE post_id = $1 AND viewer_key = $2
       ORDER BY created_at DESC LIMIT 1`,
      [postId, viewerKey],
    );
    const ultima = recentes[0]?.created_at ?? null;
    let counted = false;
    if (!viewDentroDe24h(ultima)) {
      await this.dados.query(`INSERT INTO community.post_views (post_id, viewer_key) VALUES ($1, $2)`, [postId, viewerKey]);
      counted = true;
    }

    const lista = userId
      ? await this.listar(`WHERE p.id = $2 AND ${VISIVEL}`, [userId, postId])
      : await this.listarPublico(`WHERE p.id = $1 AND ${VISIVEL_PUBLICO}`, [postId]);
    const publicacao = lista[0];
    if (!publicacao) return 'ausente';
    return { publicacao, counted };
  }

  async comentarios(userId: string, postId: string): Promise<ComentarioLido[] | FalhaComunidade> {
    if (!(await this.ve(userId, postId))) return 'ausente';
    return this.lerComentarios(userId, postId);
  }

  async comentar(userId: string, postId: string, content: string, parentId: string | null): Promise<ComentarioLido[] | FalhaComunidade> {
    if (!(await this.ve(userId, postId))) return 'ausente';
    if (await this.bloqueadoNoPost(userId, postId)) return 'proibido';
    if (parentId) {
      const pais = await this.dados.query<{ post_id: string; parent_comment_id: string | null }[]>(
        `SELECT post_id, parent_comment_id FROM community.comments WHERE id = $1 AND deleted_at IS NULL`,
        [parentId],
      );
      if (pais.length === 0 || pais[0].post_id !== postId) return 'ausente';
      if (pais[0].parent_comment_id) return 'nivel';
    }
    try {
      await this.dados.query(
        `INSERT INTO community.comments (post_id, user_id, parent_comment_id, content)
         VALUES ($1, $2, $3, $4)`,
        [postId, userId, parentId, content],
      );
    } catch (erro) {
      if (mensagemDe(erro).includes('comentario so tem um nivel')) return 'nivel';
      if (codigoDe(erro) === '23503') return 'ausente';
      throw erro;
    }
    return this.lerComentarios(userId, postId);
  }

  async apagarComentario(userId: string, commentId: string): Promise<'ok' | FalhaComunidade> {
    const linhas = await this.dados.query<{ user_id: string; author_id: string; respostas: string }[]>(
      `SELECT comentario.user_id, publicacao.user_id AS author_id,
              (SELECT count(*) FROM community.comments resposta
                WHERE resposta.parent_comment_id = comentario.id AND resposta.deleted_at IS NULL)::text AS respostas
       FROM community.comments comentario
       JOIN community.posts publicacao ON publicacao.id = comentario.post_id
       WHERE comentario.id = $1 AND comentario.deleted_at IS NULL AND comentario.removed_at IS NULL`,
      [commentId],
    );
    if (linhas.length === 0) return 'ausente';
    if (linhas[0].user_id !== userId && linhas[0].author_id !== userId) return 'proibido';
    if (Number(linhas[0].respostas) > 0) {
      await this.dados.query(
        `UPDATE community.comments
         SET removed_at = clock_timestamp(), content = '', updated_at = clock_timestamp()
         WHERE id = $1`,
        [commentId],
      );
      return 'ok';
    }
    await this.dados.query(
      `UPDATE community.comments SET deleted_at = clock_timestamp(), updated_at = clock_timestamp() WHERE id = $1`,
      [commentId],
    );
    return 'ok';
  }

  async editarComentario(userId: string, commentId: string, content: string): Promise<ComentarioLido[] | FalhaComunidade> {
    // KAN-315: só o autor edita. Checa a autoria antes do UPDATE, porque o TypeORM
    // devolve UPDATE ... RETURNING como [linhas, total] e o par nunca vem vazio.
    const existentes = await this.dados.query<{ user_id: string; post_id: string }[]>(
      `SELECT user_id, post_id FROM community.comments WHERE id = $1 AND deleted_at IS NULL AND removed_at IS NULL`,
      [commentId],
    );
    if (existentes.length === 0) return 'ausente';
    if (existentes[0].user_id !== userId) return 'proibido';
    await this.dados.query(
      `UPDATE community.comments
       SET content = $3, edited_at = clock_timestamp(), updated_at = clock_timestamp()
       WHERE id = $1 AND user_id = $2 AND deleted_at IS NULL AND removed_at IS NULL`,
      [commentId, userId, content],
    );
    return this.lerComentarios(userId, existentes[0].post_id);
  }

  async curtidas(userId: string, postId: string, paginacao: FeedPaginacao = { page: 1, pageSize: 30 }): Promise<CurtidaLida[] | FalhaComunidade> {
    if (!(await this.ve(userId, postId))) return 'ausente';
    const offset = (paginacao.page - 1) * paginacao.pageSize;
    const linhas = await this.dados.query<{
      user_id: string;
      username: string;
      display_name: string;
      following: boolean;
      requested: boolean;
    }[]>(
      `SELECT conta.id AS user_id, perfil.username, COALESCE(perfil.display_name, '') AS display_name,
              EXISTS (
                SELECT 1 FROM community.user_follows segue
                WHERE segue.follower_user_id = $1 AND segue.followed_user_id = conta.id
              ) AS following,
              EXISTS (
                SELECT 1 FROM community.user_follow_requests pedido
                WHERE pedido.requester_user_id = $1 AND pedido.target_user_id = conta.id AND pedido.status = 'pending'
              ) AS requested
       FROM community.post_likes curtida
       JOIN identity.users conta ON conta.id = curtida.user_id AND conta.deleted_at IS NULL
       JOIN identity.user_profiles perfil ON perfil.user_id = conta.id
       WHERE curtida.post_id = $2
         AND NOT EXISTS (
           SELECT 1 FROM community.user_blocks bloqueio
           WHERE (bloqueio.blocker_user_id = $1 AND bloqueio.blocked_user_id = conta.id)
              OR (bloqueio.blocker_user_id = conta.id AND bloqueio.blocked_user_id = $1)
         )
       ORDER BY (conta.id = $1) DESC, perfil.display_name, conta.id
       LIMIT $3 OFFSET $4`,
      [userId, postId, paginacao.pageSize, offset],
    );
    return linhas.map((linha) => ({
      userId: linha.user_id,
      username: linha.username,
      displayName: linha.display_name,
      following: linha.following,
      requested: linha.requested,
    }));
  }

  async postsDe(userId: string | null, authorId: string, paginacao: FeedPaginacao = { page: 1, pageSize: 30 }): Promise<PublicacaoLida[] | FalhaComunidade> {
    const existe = await this.existe(authorId);
    if (!existe) return 'ausente';
    const offset = (paginacao.page - 1) * paginacao.pageSize;
    if (userId === null) {
      return this.listarPublico(
        `WHERE p.user_id = $3 AND ${VISIVEL_PUBLICO} ORDER BY p.created_at DESC LIMIT $1 OFFSET $2`,
        [paginacao.pageSize, offset, authorId],
      );
    }
    if (await this.bloqueio(userId, authorId)) return [];
    return this.listar(
      `WHERE p.user_id = $4 AND ${VISIVEL_NO_PERFIL} ORDER BY p.created_at DESC LIMIT $2 OFFSET $3`,
      [userId, paginacao.pageSize, offset, authorId],
    );
  }

  async buscarPessoas(userId: string | null, q: string, paginacao: FeedPaginacao = { page: 1, pageSize: 20 }): Promise<PessoaBusca[]> {
    const termo = q.trim();
    if (termo.length < 2) {
      if (termo.length === 0 && userId) return this.companheiros(userId, paginacao);
      return [];
    }
    const offset = (paginacao.page - 1) * paginacao.pageSize;
    const linhas = await this.dados.query<{
      user_id: string;
      username: string;
      display_name: string;
      cidade: string | null;
      privado: boolean;
    }[]>(
      `SELECT conta.id AS user_id, perfil.username, COALESCE(perfil.display_name, '') AS display_name,
              perfil.home_city_label AS cidade, (perfil.visibility = 'private') AS privado
       FROM identity.user_profiles perfil
       JOIN identity.users conta ON conta.id = perfil.user_id AND conta.deleted_at IS NULL AND conta.status = 'active'
       WHERE (
         translate(lower(perfil.username), 'áàâãäéèêëíìîïóòôõöúùûüç', 'aaaaaeeeeiiiiooooouuuuc')
           LIKE translate(lower($1), 'áàâãäéèêëíìîïóòôõöúùûüç', 'aaaaaeeeeiiiiooooouuuuc')
         OR translate(lower(perfil.display_name), 'áàâãäéèêëíìîïóòôõöúùûüç', 'aaaaaeeeeiiiiooooouuuuc')
           LIKE translate(lower($1), 'áàâãäéèêëíìîïóòôõöúùûüç', 'aaaaaeeeeiiiiooooouuuuc')
       )
         AND ($2::uuid IS NULL OR NOT EXISTS (
           SELECT 1 FROM community.user_blocks bloqueio
           WHERE (bloqueio.blocker_user_id = $2 AND bloqueio.blocked_user_id = conta.id)
              OR (bloqueio.blocker_user_id = conta.id AND bloqueio.blocked_user_id = $2)
         ))
       ORDER BY perfil.display_name, perfil.username
       LIMIT $3 OFFSET $4`,
      [`%${termo}%`, userId, paginacao.pageSize, offset],
    );
    return linhas.map((linha) => ({
      userId: linha.user_id,
      username: linha.username,
      displayName: linha.display_name,
      city: linha.cidade,
      isPrivate: linha.privado,
    }));
  }

  /** KAN-318: com a busca vazia, sugere quem viaja com o leitor. */
  private async companheiros(userId: string, paginacao: FeedPaginacao): Promise<PessoaBusca[]> {
    const offset = (paginacao.page - 1) * paginacao.pageSize;
    const linhas = await this.dados.query<{
      user_id: string;
      username: string;
      display_name: string;
      cidade: string | null;
      privado: boolean;
    }[]>(
      `SELECT conta.id AS user_id, perfil.username, COALESCE(perfil.display_name, '') AS display_name,
              perfil.home_city_label AS cidade, (perfil.visibility = 'private') AS privado
       FROM travel.trip_participants eu
       JOIN travel.trips viagem
         ON viagem.id = eu.trip_id AND viagem.deleted_at IS NULL AND viagem.is_active
       JOIN travel.trip_participants outro
         ON outro.trip_id = eu.trip_id
        AND outro.user_id IS NOT NULL
        AND outro.user_id <> eu.user_id
        AND outro.removed_at IS NULL
       JOIN identity.users conta
         ON conta.id = outro.user_id AND conta.deleted_at IS NULL AND conta.status = 'active'
       JOIN identity.user_profiles perfil ON perfil.user_id = conta.id
       WHERE eu.user_id = $1 AND eu.removed_at IS NULL
         AND (
           viagem.end_date IS NULL AND (viagem.start_date IS NULL OR viagem.start_date >= CURRENT_DATE)
           OR viagem.end_date >= CURRENT_DATE
         )
         AND NOT EXISTS (
           SELECT 1 FROM community.user_blocks bloqueio
           WHERE (bloqueio.blocker_user_id = $1 AND bloqueio.blocked_user_id = conta.id)
              OR (bloqueio.blocker_user_id = conta.id AND bloqueio.blocked_user_id = $1)
         )
       GROUP BY conta.id, perfil.username, perfil.display_name, perfil.home_city_label, perfil.visibility
       ORDER BY perfil.display_name, perfil.username
       LIMIT $2 OFFSET $3`,
      [userId, paginacao.pageSize, offset],
    );
    return linhas.map((linha) => ({
      userId: linha.user_id,
      username: linha.username,
      displayName: linha.display_name,
      city: linha.cidade,
      isPrivate: linha.privado,
    }));
  }

  async listarSeguidores(userId: string, paginacao: FeedPaginacao = { page: 1, pageSize: 20 }): Promise<PessoaLista[]> {
    const offset = (paginacao.page - 1) * paginacao.pageSize;
    const linhas = await this.dados.query<{
      user_id: string; username: string; display_name: string; cidade: string | null; privado: boolean; has_avatar: boolean;
    }[]>(
      `SELECT conta.id AS user_id, perfil.username, COALESCE(perfil.display_name, '') AS display_name,
              perfil.home_city_label AS cidade, (perfil.visibility = 'private') AS privado,
              (perfil.avatar_storage_key IS NOT NULL) AS has_avatar
       FROM community.user_follows f
       JOIN identity.users conta ON conta.id = f.follower_user_id AND conta.deleted_at IS NULL AND conta.status = 'active'
       JOIN identity.user_profiles perfil ON perfil.user_id = conta.id
       WHERE f.followed_user_id = $1
       ORDER BY f.created_at DESC
       LIMIT $2 OFFSET $3`,
      [userId, paginacao.pageSize, offset],
    );
    return linhas.map((r) => ({ userId: r.user_id, username: r.username, displayName: r.display_name, city: r.cidade, isPrivate: r.privado, hasAvatar: r.has_avatar }));
  }

  async listarSeguindo(userId: string, paginacao: FeedPaginacao = { page: 1, pageSize: 20 }): Promise<PessoaLista[]> {
    const offset = (paginacao.page - 1) * paginacao.pageSize;
    const linhas = await this.dados.query<{
      user_id: string; username: string; display_name: string; cidade: string | null; privado: boolean; has_avatar: boolean;
    }[]>(
      `SELECT conta.id AS user_id, perfil.username, COALESCE(perfil.display_name, '') AS display_name,
              perfil.home_city_label AS cidade, (perfil.visibility = 'private') AS privado,
              (perfil.avatar_storage_key IS NOT NULL) AS has_avatar
       FROM community.user_follows f
       JOIN identity.users conta ON conta.id = f.followed_user_id AND conta.deleted_at IS NULL AND conta.status = 'active'
       JOIN identity.user_profiles perfil ON perfil.user_id = conta.id
       WHERE f.follower_user_id = $1
       ORDER BY f.created_at DESC
       LIMIT $2 OFFSET $3`,
      [userId, paginacao.pageSize, offset],
    );
    return linhas.map((r) => ({ userId: r.user_id, username: r.username, displayName: r.display_name, city: r.cidade, isPrivate: r.privado, hasAvatar: r.has_avatar }));
  }

  async curtirComentario(userId: string, commentId: string, ativo: boolean): Promise<'ok' | FalhaComunidade> {
    const linhas = await this.dados.query<{ post_id: string }[]>(
      `SELECT post_id FROM community.comments WHERE id = $1 AND deleted_at IS NULL`,
      [commentId],
    );
    if (linhas.length === 0 || !(await this.ve(userId, linhas[0].post_id))) return 'ausente';
    if (ativo) {
      await this.dados.query(`INSERT INTO community.comment_likes (comment_id, user_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`, [commentId, userId]);
    } else {
      await this.dados.query(`DELETE FROM community.comment_likes WHERE comment_id = $1 AND user_id = $2`, [commentId, userId]);
    }
    return 'ok';
  }

  async seguir(userId: string, alvoId: string): Promise<'segue' | 'pedido' | FalhaComunidade> {
    if (userId === alvoId) return 'pessoa';
    if (await this.bloqueio(userId, alvoId)) return 'proibido';
    const perfis = await this.dados.query<{ visibility: 'public' | 'private' }[]>(
      `SELECT visibility::text AS visibility
       FROM identity.user_profiles perfil
       JOIN identity.users conta ON conta.id = perfil.user_id
       WHERE perfil.user_id = $1 AND conta.deleted_at IS NULL AND conta.status = 'active'`,
      [alvoId],
    );
    if (perfis.length === 0) return 'ausente';
    const ja = await this.dados.query(`SELECT 1 FROM community.user_follows WHERE follower_user_id = $1 AND followed_user_id = $2`, [userId, alvoId]);
    if (ja.length > 0) return 'segue';
    if (perfis[0].visibility === 'public') {
      await this.dados.query(`INSERT INTO community.user_follows (follower_user_id, followed_user_id) VALUES ($1, $2)`, [userId, alvoId]);
      return 'segue';
    }
    await this.dados.query(
      `INSERT INTO community.user_follow_requests (requester_user_id, target_user_id, status)
       VALUES ($1, $2, 'pending')
       ON CONFLICT (requester_user_id, target_user_id)
       DO UPDATE SET status = 'pending', resolved_at = NULL, created_at = clock_timestamp()`,
      [userId, alvoId],
    );
    return 'pedido';
  }

  async deixarDeSeguir(userId: string, alvoId: string): Promise<'ok' | FalhaComunidade> {
    await this.dados.query(`DELETE FROM community.user_follows WHERE follower_user_id = $1 AND followed_user_id = $2`, [userId, alvoId]);
    return 'ok';
  }

  async responderPedido(userId: string, requesterId: string, aceitar: boolean): Promise<'ok' | FalhaComunidade> {
    const pedidos = await this.dados.query(
      `SELECT 1 FROM community.user_follow_requests
       WHERE requester_user_id = $1 AND target_user_id = $2 AND status = 'pending'`,
      [requesterId, userId],
    );
    if (pedidos.length === 0) return 'pedido';
    await this.dados.transaction(async (tx) => {
      await tx.query(
        `UPDATE community.user_follow_requests
         SET status = $3::community.follow_request_status, resolved_at = clock_timestamp()
         WHERE requester_user_id = $1 AND target_user_id = $2`,
        [requesterId, userId, aceitar ? 'accepted' : 'rejected'],
      );
      if (aceitar) {
        await tx.query(
          `INSERT INTO community.user_follows (follower_user_id, followed_user_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
          [requesterId, userId],
        );
      }
    });
    return 'ok';
  }

  async bloquear(userId: string, alvoId: string, ativo: boolean): Promise<'ok' | FalhaComunidade> {
    if (userId === alvoId) return 'pessoa';
    if (!(await this.existe(alvoId))) return 'ausente';
    if (!ativo) {
      await this.dados.query(`DELETE FROM community.user_blocks WHERE blocker_user_id = $1 AND blocked_user_id = $2`, [userId, alvoId]);
      return 'ok';
    }
    await this.dados.transaction(async (tx) => {
      await tx.query(
        `INSERT INTO community.user_blocks (blocker_user_id, blocked_user_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
        [userId, alvoId],
      );
      await tx.query(
        `DELETE FROM community.user_follows
         WHERE (follower_user_id = $1 AND followed_user_id = $2) OR (follower_user_id = $2 AND followed_user_id = $1)`,
        [userId, alvoId],
      );
      await tx.query(
        `DELETE FROM community.user_follow_requests
         WHERE (requester_user_id = $1 AND target_user_id = $2) OR (requester_user_id = $2 AND target_user_id = $1)`,
        [userId, alvoId],
      );
    });
    return 'ok';
  }

  async silenciar(userId: string, alvoId: string, ativo: boolean): Promise<'ok' | FalhaComunidade> {
    if (userId === alvoId) return 'pessoa';
    if (!(await this.existe(alvoId))) return 'ausente';
    if (ativo) {
      await this.dados.query(
        `INSERT INTO community.user_mutes (muter_user_id, muted_user_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
        [userId, alvoId],
      );
    } else {
      await this.dados.query(`DELETE FROM community.user_mutes WHERE muter_user_id = $1 AND muted_user_id = $2`, [userId, alvoId]);
    }
    return 'ok';
  }

  async listarBloqueados(userId: string): Promise<PessoaRestrita[]> {
    return this.listarRestritos('community.user_blocks', 'blocker_user_id', 'blocked_user_id', userId);
  }

  async listarSilenciados(userId: string): Promise<PessoaRestrita[]> {
    return this.listarRestritos('community.user_mutes', 'muter_user_id', 'muted_user_id', userId);
  }

  private async listarRestritos(tabela: string, dono: string, alvo: string, userId: string): Promise<PessoaRestrita[]> {
    const linhas = await this.dados.query<LinhaPessoaRestrita[]>(
      `SELECT conta.id AS user_id, perfil.display_name AS nome, perfil.username,
              (perfil.avatar_storage_key IS NOT NULL) AS tem_avatar
       FROM ${tabela} relacao
       JOIN identity.users conta ON conta.id = relacao.${alvo} AND conta.deleted_at IS NULL
       JOIN identity.user_profiles perfil ON perfil.user_id = conta.id
       WHERE relacao.${dono} = $1
       ORDER BY perfil.display_name, conta.id`,
      [userId],
    );
    return linhas.map(pessoaRestrita);
  }

  async avaliar(userId: string, placeId: string, entrada: AvaliacaoNova): Promise<PublicacaoLida | FalhaComunidade> {
    const lugar = await this.lugares([placeId]);
    if (lugar !== 'ok') return lugar;
    if (!Number.isInteger(entrada.rating) || entrada.rating < 1 || entrada.rating > 5) return 'nota';
    if (!entrada.midias?.length || entrada.midias.length > 10) return 'midia';
    const texto = entrada.reviewText?.trim() || null;
    if (texto && texto.length > 500) return 'legenda';
    try {
      const postId = await this.dados.transaction(async (tx) => {
        await tx.query(
          `UPDATE community.place_reviews r
           SET status = 'hidden', updated_at = clock_timestamp()
           FROM community.posts p
           WHERE r.post_id = p.id
             AND p.origin = 'review'
             AND p.status = 'published'
             AND p.deleted_at IS NULL
             AND p.created_at < clock_timestamp() - interval '1 hour'
             AND NOT EXISTS (SELECT 1 FROM community.post_media m WHERE m.post_id = p.id)`,
        );
        await tx.query(
          `UPDATE community.posts p
           SET status = 'hidden', deleted_at = clock_timestamp(), updated_at = clock_timestamp()
           WHERE p.origin = 'review'
             AND p.status = 'published'
             AND p.deleted_at IS NULL
             AND p.created_at < clock_timestamp() - interval '1 hour'
             AND NOT EXISTS (SELECT 1 FROM community.post_media m WHERE m.post_id = p.id)`,
        );
        const criadas = await tx.query<{ id: string }[]>(
          `INSERT INTO community.posts (user_id, content, visibility, origin, status, published_at)
           VALUES ($1, $2, 'public', 'review', 'published', clock_timestamp())
           RETURNING id`,
          [userId, texto ?? ''],
        );
        const id = criadas[0].id;
        await tx.query(`INSERT INTO community.post_places (post_id, place_id, sort_order) VALUES ($1, $2, 0)`, [id, placeId]);
        const avaliacoes = await tx.query<{ id: string }[]>(
          `INSERT INTO community.place_reviews (place_id, user_id, post_id, rating, review_text, status, tags)
           VALUES ($1, $2, $3, $4, $5, 'published', $6::text[])
           RETURNING id`,
          [placeId, userId, id, entrada.rating, texto, entrada.tags ?? []],
        );
        for (let i = 0; i < entrada.midias.length; i++) {
          const midia = entrada.midias[i];
          const duracao = midia.mediaType === 'video' ? midia.durationSeconds ?? null : null;
          await tx.query(
            `INSERT INTO community.post_media (post_id, media_type, storage_key, width, height, byte_size, duration_seconds, is_cover, sort_order)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
            [id, midia.mediaType, midia.storageKey, midia.width, midia.height, midia.byteSize, duracao, i === 0, i],
          );
          await tx.query(
            `INSERT INTO community.place_review_media (review_id, media_type, storage_key, width, height, byte_size, duration_seconds, is_cover)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
            [avaliacoes[0].id, midia.mediaType, midia.storageKey, midia.width, midia.height, midia.byteSize, duracao, i === 0],
          );
        }
        if (entrada.markStopDone && entrada.stopId) {
          await tx.query(
            `UPDATE itinerary.itinerary_stops
             SET completed_at = COALESCE(completed_at, clock_timestamp()), completed_by_user_id = COALESCE(completed_by_user_id, $2)
             WHERE id = $1 AND completed_at IS NULL`,
            [entrada.stopId, userId],
          );
        }
        return id;
      });
      const lista = await this.listar(`WHERE p.id = $2 AND p.user_id = $1`, [userId, postId]);
      if (lista[0]) return lista[0];
      // KAN-200: sem perfil o JOIN antigo sumia a linha e virava resposta vazia/500 no cliente.
      const nome = await this.nomeDe(userId);
      return {
        id: postId,
        authorId: userId,
        username: nome || 'voce',
        displayName: nome || 'Você',
        content: texto,
        visibility: 'public',
        origin: 'review',
        liked: false,
        saved: false,
        likeCount: 0,
        commentCount: 0,
        viewCount: 0,
        places: [],
        mentions: [],
        cover: null,
        media: [],
        rating: entrada.rating,
        tags: entrada.tags ?? [],
      };
    } catch (erro) {
      const codigo = codigoDe(erro);
      if (codigo === '23514') return 'midia';
      if (codigo === '22001') return 'legenda';
      if (codigo === '22P02') return 'midia'; // uuid/enum inválido
      if (codigo === '23503') return 'lugar'; // FK (lugar/stop/user)
      throw erro;
    }
  }

  async nomeDe(userId: string): Promise<string> {
    const linhas = await this.dados.query<{ display_name: string }[]>(`SELECT display_name FROM identity.user_profiles WHERE user_id = $1`, [userId]);
    return linhas[0]?.display_name ?? '';
  }

  async autorDaPublicacao(postId: string): Promise<string | null> {
    const linhas = await this.dados.query<{ user_id: string }[]>(`SELECT user_id FROM community.posts WHERE id = $1 AND deleted_at IS NULL`, [postId]);
    return linhas[0]?.user_id ?? null;
  }

  async autorDoComentario(commentId: string): Promise<string | null> {
    const linhas = await this.dados.query<{ user_id: string }[]>(`SELECT user_id FROM community.comments WHERE id = $1 AND deleted_at IS NULL`, [commentId]);
    return linhas[0]?.user_id ?? null;
  }

  categorias(): Promise<{ id: string; name: string }[]> {
    return this.dados.query(`SELECT id, name FROM moderation.report_categories WHERE is_active ORDER BY name`);
  }

  async denunciar(userId: string, entrada: DenunciaNova): Promise<{ id: string } | FalhaComunidade> {
    const alvos = [entrada.postId, entrada.commentId, entrada.reviewId, entrada.reportedUserId].filter(Boolean);
    if (alvos.length !== 1) return 'alvo';
    const categorias = await this.dados.query(`SELECT 1 FROM moderation.report_categories WHERE id = $1 AND is_active`, [entrada.categoryId]);
    if (categorias.length === 0) return 'categoria';
    const criadas = await this.dados.query<{ id: string }[]>(
      `INSERT INTO moderation.user_reports
         (reporter_user_id, reported_user_id, post_id, comment_id, review_id, category_id, description, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, 'pending')
       RETURNING id`,
      [userId, entrada.reportedUserId, entrada.postId, entrada.commentId, entrada.reviewId, entrada.categoryId, entrada.description],
    );
    return { id: criadas[0].id };
  }

  private async listar(where: string, params: unknown[]): Promise<PublicacaoLida[]> {
    const linhas = await this.dados.query<{
      id: string;
      user_id: string;
      username: string;
      display_name: string;
      content: string | null;
      visibility: 'public' | 'private';
      origin: 'user' | 'review';
      liked: boolean;
      saved: boolean;
      following: boolean;
      likes: string;
      comments: string;
      views: string;
    }[]>(
      `SELECT p.id, p.user_id,
              COALESCE(perfil.username, '') AS username,
              COALESCE(perfil.display_name, '') AS display_name,
              p.content, p.visibility::text AS visibility, p.origin::text AS origin,
              EXISTS (SELECT 1 FROM community.post_likes curtida WHERE curtida.post_id = p.id AND curtida.user_id = $1) AS liked,
              EXISTS (SELECT 1 FROM community.saved_posts salvo WHERE salvo.post_id = p.id AND salvo.user_id = $1) AS saved,
              EXISTS (SELECT 1 FROM community.user_follows segue WHERE segue.follower_user_id = $1 AND segue.followed_user_id = p.user_id) AS following,
              (SELECT count(*) FROM community.post_likes curtida WHERE curtida.post_id = p.id)::text AS likes,
              (SELECT count(*) FROM community.comments comentario WHERE comentario.post_id = p.id AND comentario.deleted_at IS NULL)::text AS comments,
              (SELECT count(*) FROM community.post_views visualizacao WHERE visualizacao.post_id = p.id)::text AS views
       FROM community.posts p
       LEFT JOIN identity.user_profiles perfil ON perfil.user_id = p.user_id
       ${where}`,
      params,
    );
    return this.montarPublicacoes(linhas);
  }

  /** Listagem anónima: liked/saved sempre false; sem PII além de username/displayName. */
  private async listarPublico(where: string, params: unknown[]): Promise<PublicacaoLida[]> {
    const linhas = await this.dados.query<{
      id: string;
      user_id: string;
      username: string;
      display_name: string;
      content: string | null;
      visibility: 'public' | 'private';
      origin: 'user' | 'review';
      liked: boolean;
      saved: boolean;
      following: boolean;
      likes: string;
      comments: string;
      views: string;
    }[]>(
      `SELECT p.id, p.user_id,
              COALESCE(perfil.username, '') AS username,
              COALESCE(perfil.display_name, '') AS display_name,
              p.content, p.visibility::text AS visibility, p.origin::text AS origin,
              false AS liked,
              false AS saved,
              (SELECT count(*) FROM community.post_likes curtida WHERE curtida.post_id = p.id)::text AS likes,
              (SELECT count(*) FROM community.comments comentario WHERE comentario.post_id = p.id AND comentario.deleted_at IS NULL)::text AS comments,
              (SELECT count(*) FROM community.post_views visualizacao WHERE visualizacao.post_id = p.id)::text AS views
       FROM community.posts p
       LEFT JOIN identity.user_profiles perfil ON perfil.user_id = p.user_id
       ${where}`,
      params,
    );
    return this.montarPublicacoes(linhas);
  }

  private async montarPublicacoes(
    linhas: {
      id: string;
      user_id: string;
      username: string;
      display_name: string;
      content: string | null;
      visibility: 'public' | 'private';
      origin: 'user' | 'review';
      liked: boolean;
      saved: boolean;
      following: boolean;
      likes: string;
      comments: string;
      views: string;
    }[],
  ): Promise<PublicacaoLida[]> {
    if (linhas.length === 0) return [];
    const ids = linhas.map((linha) => linha.id);
    const idioma = currentLocale();
    const lugares = await this.dados.query<
      {
        post_id: string;
        id: string;
        name: string;
        city_id: string | null;
        city_name: string | null;
        average_rating: string | null;
        total_reviews: string | null;
        category_slugs: string[] | null;
      }[]
    >(
      `SELECT marca.post_id, lugar.id, lugar.name,
              c.id AS city_id,
              COALESCE(tc.translated_name, c.name) AS city_name,
              rs.average_rating::text AS average_rating,
              rs.total_reviews::text AS total_reviews,
              ARRAY(
                SELECT cat.slug
                FROM catalog.place_category_relations r
                JOIN catalog.place_categories cat ON cat.id = r.category_id
                WHERE r.place_id = lugar.id
                ORDER BY cat.slug
              ) AS category_slugs
       FROM community.post_places marca
       JOIN catalog.places lugar ON lugar.id = marca.place_id
       LEFT JOIN catalog.place_ratings_summary rs ON rs.place_id = lugar.id
       LEFT JOIN geography.cities c ON c.id = lugar.city_id
       LEFT JOIN geography.geographic_translations tc
         ON tc.entity_type = 'city' AND tc.entity_id = c.id AND tc.locale = $2
       WHERE marca.post_id = ANY($1::uuid[])
       ORDER BY marca.sort_order, lugar.name`,
      [ids, idioma],
    );
    const mencoes = await this.dados.query<{ post_id: string; user_id: string; username: string }[]>(
      `SELECT mencao.post_id, mencao.mentioned_user_id AS user_id, perfil.username
       FROM community.post_mentions mencao
       JOIN identity.user_profiles perfil ON perfil.user_id = mencao.mentioned_user_id
       WHERE mencao.post_id = ANY($1::uuid[])`,
      [ids],
    );
    const capas = await this.dados.query<{ id: string; post_id: string; width: number; height: number }[]>(
      `SELECT id, post_id, width, height FROM community.post_media WHERE post_id = ANY($1::uuid[]) AND is_cover`,
      [ids],
    );
    const midias = await this.dados.query<
      { id: string; post_id: string; media_type: 'photo' | 'video'; width: number; height: number }[]
    >(
      `SELECT id, post_id, media_type, width, height
       FROM community.post_media
       WHERE post_id = ANY($1::uuid[])
       ORDER BY sort_order ASC NULLS LAST, created_at ASC, id ASC`,
      [ids],
    );
    const notas = await this.dados.query<{ post_id: string; rating: number; tags: string[] | null }[]>(
      `SELECT post_id, rating, tags FROM community.place_reviews WHERE post_id = ANY($1::uuid[]) AND status = 'published'`,
      [ids],
    );
    return linhas.map((linha) => ({
      id: linha.id,
      authorId: linha.user_id,
      username: linha.username,
      displayName: linha.display_name,
      content: linha.content,
      visibility: linha.visibility,
      origin: linha.origin,
      liked: linha.liked,
      saved: linha.saved,
      following: Boolean(linha.following),
      likeCount: Number(linha.likes),
      commentCount: Number(linha.comments),
      viewCount: Number(linha.views),
      places: lugares
        .filter((lugar) => lugar.post_id === linha.id)
        .map((lugar) => ({
          id: lugar.id,
          name: lugar.name,
          cityId: lugar.city_id,
          cityName: lugar.city_name,
          ...resumoLugarNoFeed(lugar, idioma),
        })),
      mentions: mencoes.filter((mencao) => mencao.post_id === linha.id).map((mencao) => ({ userId: mencao.user_id, username: mencao.username })),
      cover: capas.filter((capa) => capa.post_id === linha.id).map((capa) => ({ id: capa.id, width: capa.width, height: capa.height }))[0] ?? null,
      media: midias
        .filter((midia) => midia.post_id === linha.id)
        .map((midia, ordem) => ({
          id: midia.id,
          type: midia.media_type,
          url: urlDaMidiaDoPost(linha.id, midia.id),
          thumbnailUrl: urlDaMidiaDoPost(linha.id, midia.id, 'thumb'),
          width: midia.width,
          height: midia.height,
          order: ordem,
        })),
      rating: notaDaReview(notas.find((nota) => nota.post_id === linha.id)?.rating),
      // KAN-322 (QA 11053): etiquetas gravadas na review.
      tags: notas.find((nota) => nota.post_id === linha.id)?.tags ?? [],
    }));
  }

  async lerMidia(
    postId: string,
    mediaId: string,
    userId: string | null,
  ): Promise<{ storageKey: string; mediaType: 'photo' | 'video' } | 'ausente'> {
    const visivel = userId ? await this.ve(userId, postId) : await this.vePublico(postId);
    if (!visivel) return 'ausente';
    const linhas = await this.dados.query<{ storage_key: string; media_type: 'photo' | 'video' }[]>(
      `SELECT storage_key, media_type FROM community.post_media WHERE id = $1 AND post_id = $2`,
      [mediaId, postId],
    );
    const linha = linhas[0];
    if (!linha) return 'ausente';
    return { storageKey: linha.storage_key, mediaType: linha.media_type };
  }

  private async lerComentarios(userId: string, postId: string): Promise<ComentarioLido[]> {
    const linhas = await this.dados.query<{
      id: string;
      user_id: string;
      username: string;
      display_name: string;
      content: string;
      parent_comment_id: string | null;
      edited: boolean;
      removed: boolean;
      likes: string;
      liked: boolean;
    }[]>(
      `SELECT comentario.id, comentario.user_id, perfil.username, COALESCE(perfil.display_name, '') AS display_name,
              comentario.content, comentario.parent_comment_id,
              (comentario.edited_at IS NOT NULL) AS edited,
              (comentario.removed_at IS NOT NULL) AS removed,
              (SELECT count(*) FROM community.comment_likes curtida WHERE curtida.comment_id = comentario.id)::text AS likes,
              EXISTS (SELECT 1 FROM community.comment_likes curtida WHERE curtida.comment_id = comentario.id AND curtida.user_id = $2) AS liked
       FROM community.comments comentario
       JOIN identity.user_profiles perfil ON perfil.user_id = comentario.user_id
       WHERE comentario.post_id = $1 AND comentario.deleted_at IS NULL
         AND NOT EXISTS (
           SELECT 1 FROM community.user_blocks bloqueio
           WHERE (bloqueio.blocker_user_id = $2 AND bloqueio.blocked_user_id = comentario.user_id)
              OR (bloqueio.blocker_user_id = comentario.user_id AND bloqueio.blocked_user_id = $2)
         )
       ORDER BY comentario.created_at DESC, comentario.id`,
      [postId, userId],
    );
    const pais = linhas.filter((linha) => !linha.parent_comment_id);
    return pais.map((pai) => ({
      ...comentarioDe(pai),
      replies: linhas.filter((linha) => linha.parent_comment_id === pai.id).reverse().map(comentarioDe),
    }));
  }

  private async lugares(ids: string[]): Promise<'ok' | 'lugar'> {
    const unicos = [...new Set(ids)];
    const linhas = await this.dados.query(`SELECT id FROM catalog.places WHERE status = 'active' AND id = ANY($1::uuid[])`, [unicos]);
    return linhas.length === unicos.length ? 'ok' : 'lugar';
  }

  private async validarMencoes(userId: string, ids: string[]): Promise<'ok' | FalhaComunidade> {
    if (ids.length === 0) return 'ok';
    const unicos = [...new Set(ids)];
    const linhas = await this.dados.query<{ id: string }[]>(
      `SELECT conta.id FROM identity.users conta WHERE conta.deleted_at IS NULL AND conta.id = ANY($1::uuid[])`,
      [unicos],
    );
    if (linhas.length !== unicos.length) return 'pessoa';
    const bloqueio = await this.dados.query(
      `SELECT 1 FROM community.user_blocks
       WHERE (blocker_user_id = $1 AND blocked_user_id = ANY($2::uuid[]))
          OR (blocked_user_id = $1 AND blocker_user_id = ANY($2::uuid[]))`,
      [userId, unicos],
    );
    return bloqueio.length > 0 ? 'proibido' : 'ok';
  }

  private async ligarLugares(postId: string, ids: string[]): Promise<void> {
    for (const [ordem, id] of [...new Set(ids)].entries()) {
      await this.dados.query(`INSERT INTO community.post_places (post_id, place_id, sort_order) VALUES ($1, $2, $3)`, [postId, id, ordem]);
    }
  }

  private async ligarMencoes(postId: string, ids: string[]): Promise<void> {
    for (const id of [...new Set(ids)]) {
      await this.dados.query(`INSERT INTO community.post_mentions (post_id, mentioned_user_id) VALUES ($1, $2)`, [postId, id]);
    }
  }

  private async dono(userId: string, postId: string): Promise<'ok' | 'ausente'> {
    const linhas = await this.dados.query(`SELECT 1 FROM community.posts WHERE id = $1 AND user_id = $2 AND deleted_at IS NULL`, [postId, userId]);
    return linhas.length > 0 ? 'ok' : 'ausente';
  }

  private async ve(userId: string, postId: string): Promise<boolean> {
    const linhas = await this.dados.query(`SELECT 1 FROM community.posts p WHERE p.id = $2 AND ${VISIVEL}`, [userId, postId]);
    return linhas.length > 0;
  }

  private async vePublico(postId: string): Promise<boolean> {
    const linhas = await this.dados.query(
      `SELECT 1 FROM community.posts p
       JOIN identity.user_profiles perfil ON perfil.user_id = p.user_id
       WHERE p.id = $1 AND ${VISIVEL_PUBLICO}`,
      [postId],
    );
    return linhas.length > 0;
  }

  private async bloqueadoNoPost(userId: string, postId: string): Promise<boolean> {
    const linhas = await this.dados.query(
      `SELECT 1 FROM community.posts p
       JOIN community.user_blocks bloqueio
         ON (bloqueio.blocker_user_id = $1 AND bloqueio.blocked_user_id = p.user_id)
         OR (bloqueio.blocker_user_id = p.user_id AND bloqueio.blocked_user_id = $1)
       WHERE p.id = $2`,
      [userId, postId],
    );
    return linhas.length > 0;
  }

  private async bloqueio(a: string, b: string): Promise<boolean> {
    const linhas = await this.dados.query(
      `SELECT 1 FROM community.user_blocks
       WHERE (blocker_user_id = $1 AND blocked_user_id = $2) OR (blocker_user_id = $2 AND blocked_user_id = $1)`,
      [a, b],
    );
    return linhas.length > 0;
  }

  private async existe(userId: string): Promise<boolean> {
    const linhas = await this.dados.query(`SELECT 1 FROM identity.users WHERE id = $1 AND deleted_at IS NULL AND status = 'active'`, [userId]);
    return linhas.length > 0;
  }
}

function comentarioDe(linha: {
  id: string;
  user_id: string;
  username: string;
  display_name: string;
  content: string;
  parent_comment_id: string | null;
  edited: boolean;
  removed: boolean;
  likes: string;
  liked: boolean;
}): ComentarioLido {
  return {
    id: linha.id,
    authorId: linha.user_id,
    username: linha.username,
    displayName: linha.display_name,
    content: linha.removed ? '' : linha.content,
    parentId: linha.parent_comment_id,
    likeCount: Number(linha.likes),
    liked: linha.liked,
    edited: linha.edited,
    removed: linha.removed,
    replies: [],
  };
}

function codigoDe(erro: unknown): string | undefined {
  if (typeof erro !== 'object' || erro === null) return undefined;
  const direto = 'code' in erro ? (erro as { code?: unknown }).code : undefined;
  if (typeof direto === 'string') return direto;
  const driver = 'driverError' in erro ? (erro as { driverError?: { code?: unknown } }).driverError : undefined;
  return typeof driver?.code === 'string' ? driver.code : undefined;
}

function mensagemDe(erro: unknown): string {
  if (!(erro instanceof Error)) return '';
  const driver = 'driverError' in erro ? (erro as { driverError?: { message?: unknown } }).driverError : undefined;
  return `${erro.message} ${typeof driver?.message === 'string' ? driver.message : ''}`;
}
