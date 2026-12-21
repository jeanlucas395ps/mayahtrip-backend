import { Inject, Injectable } from '@nestjs/common';
import { DataSource, EntityManager } from 'typeorm';
import { LinhaPaisPlanejado, PaisPlanejado, agruparPaisesPlanejados } from '../../../domain/paises-planejados';
import { OrigemVisita, VisitaAtual, decidirMarcacao, podeRemover } from '../../../domain/visita';
import {
  Marcacao,
  VisitaCidade,
  VisitaPais,
  VisitaRepositorio,
  ViagemParaMapa,
} from '../../../domain/ports/visita-repositorio.port';

interface LinhaAtual {
  visit_source: OrigemVisita;
  trip_id: string | null;
  visited_at: string | null;
}

@Injectable()
export class VisitaTypeOrmRepositorio implements VisitaRepositorio {
  constructor(@Inject(DataSource) private readonly dados: DataSource) {}

  async paisExiste(paisId: string): Promise<boolean> {
    const linhas = await this.dados.query<{ id: string }[]>(`SELECT id FROM geography.countries WHERE id = $1`, [paisId]);
    return Boolean(linhas[0]);
  }

  async paisIdPorIso2(iso2: string): Promise<string | null> {
    const codigo = iso2.trim().toUpperCase();
    if (!/^[A-Z]{2}$/.test(codigo)) return null;
    const linhas = await this.dados.query<{ id: string }[]>(
      `SELECT id FROM geography.countries WHERE upper(iso2) = $1 LIMIT 1`,
      [codigo],
    );
    return linhas[0]?.id ?? null;
  }

  async cidade(cidadeId: string): Promise<{ paisId: string } | null> {
    const linhas = await this.dados.query<{ country_id: string }[]>(`SELECT country_id FROM geography.cities WHERE id = $1`, [cidadeId]);
    return linhas[0] ? { paisId: linhas[0].country_id } : null;
  }

  async listarPaises(userId: string, locale: string): Promise<VisitaPais[]> {
    const linhas = await this.dados.query<
      {
        id: string;
        country_id: string;
        nome: string;
        iso2: string | null;
        visit_source: OrigemVisita;
        trip_id: string | null;
        visited_at: string | null;
      }[]
    >(
      `SELECT v.id, v.country_id, COALESCE(tr.translated_name, c.name) AS nome, c.iso2,
              v.visit_source::text, v.trip_id, v.visited_at::text
       FROM identity.user_visited_countries v
       JOIN geography.countries c ON c.id = v.country_id
       LEFT JOIN geography.geographic_translations tr
         ON tr.entity_type = 'country' AND tr.entity_id = c.id AND tr.locale = $2
       WHERE v.user_id = $1
       ORDER BY nome`,
      [userId, locale],
    );
    return linhas.map((linha) => ({
      id: linha.id,
      paisId: linha.country_id,
      nome: linha.nome,
      iso2: linha.iso2?.trim() || null,
      origem: linha.visit_source,
      viagemId: linha.trip_id,
      quando: linha.visited_at,
    }));
  }

  async listarCidades(userId: string, locale: string): Promise<VisitaCidade[]> {
    const linhas = await this.dados.query<
      {
        id: string;
        city_id: string;
        country_id: string;
        nome: string;
        visit_source: OrigemVisita;
        trip_id: string | null;
        visited_at: string | null;
      }[]
    >(
      `SELECT v.id, v.city_id, ci.country_id, COALESCE(tr.translated_name, ci.name) AS nome,
              v.visit_source::text, v.trip_id, v.visited_at::text
       FROM identity.user_visited_cities v
       JOIN geography.cities ci ON ci.id = v.city_id
       LEFT JOIN geography.geographic_translations tr
         ON tr.entity_type = 'city' AND tr.entity_id = ci.id AND tr.locale = $2
       WHERE v.user_id = $1
       ORDER BY nome`,
      [userId, locale],
    );
    return linhas.map((linha) => ({
      id: linha.id,
      cidadeId: linha.city_id,
      paisId: linha.country_id,
      nome: linha.nome,
      origem: linha.visit_source,
      viagemId: linha.trip_id,
      quando: linha.visited_at,
    }));
  }

  async contarPlanejados(userId: string): Promise<number> {
    const linhas = await this.dados.query<{ total: string }[]>(
      `SELECT count(*)::text AS total FROM (${sqlPaisesPlanejados()}) q`,
      [userId],
    );
    return Number(linhas[0]?.total ?? 0);
  }

  async listarPlanejados(userId: string, locale: string): Promise<PaisPlanejado[]> {
    const linhas = await this.dados.query<LinhaPaisPlanejado[]>(
      `SELECT c.id AS pais_id,
              COALESCE(tr.translated_name, c.name) AS nome,
              c.iso2,
              COALESCE(tc.translated_name, ci.name) AS cidade,
              d.arrival_date::text AS chegada,
              d.departure_date::text AS saida
       FROM travel.trips t
       JOIN travel.trip_destinations d ON d.trip_id = t.id
       JOIN geography.cities ci ON ci.id = d.city_id
       JOIN geography.countries c ON c.id = ci.country_id
       LEFT JOIN geography.geographic_translations tr
         ON tr.entity_type = 'country' AND tr.entity_id = c.id AND tr.locale = $2
       LEFT JOIN geography.geographic_translations tc
         ON tc.entity_type = 'city' AND tc.entity_id = ci.id AND tc.locale = $2
       WHERE ${sqlFiltroPlanejado()}
       ORDER BY nome, d.arrival_date NULLS LAST, cidade`,
      [userId, locale],
    );
    return agruparPaisesPlanejados(linhas);
  }

  async viagensEncerradasDoUsuario(userId: string): Promise<string[]> {
    // Dono ou participante joined (KAN-205): backfill do mapa ao abrir /me/visits.
    const linhas = await this.dados.query<{ id: string }[]>(
      `SELECT t.id
       FROM travel.trips t
       WHERE t.deleted_at IS NULL
         AND t.is_active
         AND t.end_date IS NOT NULL
         AND t.end_date < CURRENT_DATE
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
       ORDER BY t.end_date DESC`,
      [userId],
    );
    return linhas.map((linha) => linha.id);
  }

  async marcarPais(paisId: string, marcacao: Marcacao): Promise<void> {
    await this.dados.transaction((tx) => this.aplicar(tx, 'identity.user_visited_countries', 'country_id', paisId, marcacao));
  }

  async marcarCidade(cidadeId: string, marcacao: Marcacao): Promise<void> {
    await this.dados.transaction((tx) => this.aplicar(tx, 'identity.user_visited_cities', 'city_id', cidadeId, marcacao));
  }

  async removerPais(userId: string, paisId: string): Promise<'removido' | 'ausente' | 'viagem'> {
    return this.remover('identity.user_visited_countries', 'country_id', userId, paisId);
  }

  async removerCidade(userId: string, cidadeId: string): Promise<'removido' | 'ausente' | 'viagem'> {
    return this.remover('identity.user_visited_cities', 'city_id', userId, cidadeId);
  }

  async removerVisitasDaViagem(tripId: string): Promise<string[]> {
    return this.dados.transaction(async (tx) => {
      const paises = await tx.query<{ user_id: string }[]>(
        `DELETE FROM identity.user_visited_countries
         WHERE visit_source = 'trip' AND trip_id = $1
         RETURNING user_id`,
        [tripId],
      );
      const cidades = await tx.query<{ user_id: string }[]>(
        `DELETE FROM identity.user_visited_cities
         WHERE visit_source = 'trip' AND trip_id = $1
         RETURNING user_id`,
        [tripId],
      );
      return [...new Set([...paises, ...cidades].map((linha) => linha.user_id))];
    });
  }

  async limparVisitasOrfasDoUsuario(userId: string): Promise<void> {
    const acessoEncerrado = `t.deleted_at IS NULL
      AND t.is_active
      AND t.end_date IS NOT NULL
      AND t.end_date < CURRENT_DATE
      AND (
        t.owner_user_id = $1
        OR EXISTS (
          SELECT 1 FROM travel.trip_participants p
          WHERE p.trip_id = t.id
            AND p.user_id = $1
            AND p.joined_at IS NOT NULL
            AND p.removed_at IS NULL
        )
      )`;
    await this.dados.transaction(async (tx) => {
      await tx.query(
        `DELETE FROM identity.user_visited_countries v
         WHERE v.user_id = $1
           AND v.visit_source = 'trip'
           AND NOT EXISTS (
             SELECT 1
             FROM travel.trips t
             JOIN travel.trip_destinations d ON d.trip_id = t.id
             JOIN geography.cities ci ON ci.id = d.city_id
             WHERE t.id = v.trip_id
               AND ci.country_id = v.country_id
               AND ${acessoEncerrado}
           )`,
        [userId],
      );
      await tx.query(
        `DELETE FROM identity.user_visited_cities v
         WHERE v.user_id = $1
           AND v.visit_source = 'trip'
           AND NOT EXISTS (
             SELECT 1
             FROM travel.trips t
             JOIN travel.trip_destinations d ON d.trip_id = t.id
             WHERE t.id = v.trip_id
               AND d.city_id = v.city_id
               AND ${acessoEncerrado}
           )`,
        [userId],
      );
    });
  }

  async viagem(tripId: string): Promise<ViagemParaMapa | null> {
    const viagens = await this.dados.query<
      { id: string; owner_user_id: string; encerrada: boolean; quando: string | null; deleted_at: string | null; is_active: boolean }[]
    >(
      `SELECT id, owner_user_id, (end_date < CURRENT_DATE) AS encerrada, end_date::text AS quando, deleted_at, is_active
       FROM travel.trips WHERE id = $1`,
      [tripId],
    );
    const viagem = viagens[0];
    if (!viagem || viagem.deleted_at || !viagem.is_active) return null;
    const destinos = await this.dados.query<{ city_id: string; country_id: string }[]>(
      `SELECT d.city_id, ci.country_id
       FROM travel.trip_destinations d
       JOIN geography.cities ci ON ci.id = d.city_id
       WHERE d.trip_id = $1 AND d.city_id IS NOT NULL`,
      [tripId],
    );
    const participantes = await this.dados.query<{ user_id: string }[]>(
      `SELECT user_id FROM travel.trip_participants
       WHERE trip_id = $1
         AND user_id IS NOT NULL
         AND joined_at IS NOT NULL
         AND removed_at IS NULL`,
      [tripId],
    );
    const userIds = new Set<string>([viagem.owner_user_id, ...participantes.map((p) => p.user_id)]);
    return {
      id: viagem.id,
      donoId: viagem.owner_user_id,
      userIds: [...userIds],
      encerrada: viagem.encerrada,
      quando: viagem.quando,
      destinos: destinos.map((destino) => ({ cidadeId: destino.city_id, paisId: destino.country_id })),
    };
  }

  private async aplicar(
    tx: EntityManager,
    tabela: 'identity.user_visited_countries' | 'identity.user_visited_cities',
    coluna: 'country_id' | 'city_id',
    lugarId: string,
    marcacao: Marcacao,
  ): Promise<void> {
    const atual = await this.atual(tx, tabela, coluna, marcacao.userId, lugarId);
    const decisao = decidirMarcacao(atual, { origem: marcacao.origem, viagemId: marcacao.viagemId, quando: marcacao.quando });
    if (decisao.tipo === 'inserir') {
      try {
        await tx.query(
          `INSERT INTO ${tabela} (user_id, ${coluna}, visit_source, trip_id, visited_at)
           VALUES ($1, $2, $3::identity.visit_source, $4, $5)`,
          [marcacao.userId, lugarId, marcacao.origem, marcacao.viagemId, marcacao.quando],
        );
      } catch (erro) {
        if (!chaveUnica(erro)) throw erro;
        const existente = await this.atual(tx, tabela, coluna, marcacao.userId, lugarId);
        const repetida = decidirMarcacao(existente, { origem: marcacao.origem, viagemId: marcacao.viagemId, quando: marcacao.quando });
        if (repetida.tipo !== 'atualizar') return;
        await tx.query(
          `UPDATE ${tabela}
           SET visit_source = $3::identity.visit_source, trip_id = $4, visited_at = $5
           WHERE user_id = $1 AND ${coluna} = $2`,
          [marcacao.userId, lugarId, repetida.origem, repetida.viagemId, repetida.quando],
        );
      }
      return;
    }
    if (decisao.tipo === 'atualizar') {
      await tx.query(
        `UPDATE ${tabela}
         SET visit_source = $3::identity.visit_source, trip_id = $4, visited_at = $5
         WHERE user_id = $1 AND ${coluna} = $2`,
        [marcacao.userId, lugarId, decisao.origem, decisao.viagemId, decisao.quando],
      );
    }
  }

  private async remover(
    tabela: 'identity.user_visited_countries' | 'identity.user_visited_cities',
    coluna: 'country_id' | 'city_id',
    userId: string,
    lugarId: string,
  ): Promise<'removido' | 'ausente' | 'viagem'> {
    return this.dados.transaction(async (tx) => {
      const atual = await this.atual(tx, tabela, coluna, userId, lugarId);
      const decisao = podeRemover(atual);
      if (decisao !== 'remover') return decisao;
      await tx.query(`DELETE FROM ${tabela} WHERE user_id = $1 AND ${coluna} = $2 AND visit_source = 'manual'`, [userId, lugarId]);
      return 'removido';
    });
  }

  private async atual(
    tx: EntityManager,
    tabela: string,
    coluna: string,
    userId: string,
    lugarId: string,
  ): Promise<VisitaAtual | null> {
    const linhas = await tx.query<LinhaAtual[]>(
      `SELECT visit_source::text, trip_id, visited_at::text FROM ${tabela} WHERE user_id = $1 AND ${coluna} = $2`,
      [userId, lugarId],
    );
    const linha = linhas[0];
    if (!linha) return null;
    return { origem: linha.visit_source, viagemId: linha.trip_id, quando: linha.visited_at };
  }
}

function chaveUnica(erro: unknown): boolean {
  if (typeof erro !== 'object' || erro === null) return false;
  const candidato = erro as { code?: string; driverError?: { code?: string } };
  return candidato.code === '23505' || candidato.driverError?.code === '23505';
}

/** $1 = userId. Países de viagens com fim ≥ hoje (próximas ou em curso), ainda não visitados. */
function sqlFiltroPlanejado(): string {
  return `t.deleted_at IS NULL
         AND t.is_active
         AND t.end_date IS NOT NULL
         AND t.end_date >= CURRENT_DATE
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
         AND NOT EXISTS (
           SELECT 1 FROM identity.user_visited_countries v
           WHERE v.user_id = $1 AND v.country_id = c.id
         )`;
}

function sqlPaisesPlanejados(): string {
  return `SELECT DISTINCT c.id AS pais_id
       FROM travel.trips t
       JOIN travel.trip_destinations d ON d.trip_id = t.id
       JOIN geography.cities ci ON ci.id = d.city_id
       JOIN geography.countries c ON c.id = ci.country_id
       WHERE ${sqlFiltroPlanejado()}`;
}
