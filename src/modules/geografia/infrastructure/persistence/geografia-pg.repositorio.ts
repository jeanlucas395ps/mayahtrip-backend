import { Inject, Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import {
  CidadeLida,
  ContinenteLido,
  DestinoLido,
  GeografiaRepositorio,
  IdiomaGeografia,
  PaginaDeDestinos,
  PaisLido,
} from '../../domain/ports/geografia.port';

@Injectable()
export class GeografiaPgRepositorio implements GeografiaRepositorio {
  constructor(@Inject(DataSource) private readonly dados: DataSource) {}

  async buscarDestinos(
    texto: string,
    idioma: IdiomaGeografia,
    page: number,
    pageSize: number,
  ): Promise<PaginaDeDestinos> {
    const offset = (page - 1) * pageSize;
    const temBusca = texto.trim().length > 0;
    // Relevantes: match em qualquer ponto (`%q%`). Demais: só no começo (`q%`).
    const contem = temBusca ? comoBuscaContem(texto) : null;
    const prefixo = temBusca ? comoBuscaPrefixo(texto) : null;
    const exato = temBusca ? escaparLike(texto) : null;
    // País só com 3+ chars — "re" não pode casar "República Tcheca".
    const incluirPais = temBusca && escaparLike(texto).length >= 3;

    if (!temBusca) {
      const totalLinhas = await this.dados.query<{ total: string }[]>(
        `SELECT COUNT(*)::text AS total FROM geography.cities c`,
      );
      const linhas = await this.dados.query<LinhaDestino[]>(
        `${baseCidade}
         ORDER BY c.is_relevant DESC, c.relevant_sort ASC, city_name ASC, country_name ASC
         LIMIT $2 OFFSET $3`,
        [idioma, pageSize, offset],
      );
      return {
        items: linhas.map(paraDestino),
        total: Number(totalLinhas[0]?.total ?? 0),
        page,
        pageSize,
      };
    }

    // UNION de ids candidatos — cada ramo usa ILIKE direto na coluna indexada
    // (sem OR com COALESCE) para o planner aproveitar gin_trgm_ops.
    const candidatos = sqlCandidatos(incluirPais);

    const totalLinhas = await this.dados.query<{ total: string }[]>(
      `SELECT COUNT(*)::text AS total FROM (${candidatos}) candidatos`,
      [idioma, contem, prefixo],
    );

    const ordem = `ORDER BY
           CASE
             WHEN LOWER(c.name) = LOWER($4)
               OR LOWER(COALESCE(tc.translated_name, '')) = LOWER($4) THEN 0
             WHEN c.name ILIKE $3 ESCAPE '\\'
               OR COALESCE(tc.translated_name, '') ILIKE $3 ESCAPE '\\' THEN 1
             ELSE 2
           END,
           c.is_relevant DESC,
           c.relevant_sort ASC,
           city_name ASC,
           country_name ASC`;

    const linhas = await this.dados.query<LinhaDestino[]>(
      `${baseCidade}
       WHERE c.id IN (${candidatos})
       ${ordem}
       LIMIT $5 OFFSET $6`,
      [idioma, contem, prefixo, exato, pageSize, offset],
    );

    return {
      items: linhas.map(paraDestino),
      total: Number(totalLinhas[0]?.total ?? 0),
      page,
      pageSize,
    };
  }

  async cidade(id: string, idioma: IdiomaGeografia): Promise<CidadeLida | null> {
    const linhas = await this.dados.query<LinhaCidade[]>(`${baseCidade} WHERE c.id = $2`, [idioma, id]);
    const linha = linhas[0];
    if (!linha) return null;
    return {
      ...paraDestino(linha),
      latitude: numero(linha.latitude),
      longitude: numero(linha.longitude),
      timezone: linha.timezone,
    };
  }

  async chaveCapaCidade(id: string): Promise<string | null> {
    const linhas = await this.dados.query<{ cover_storage_key: string | null }[]>(
      `SELECT cover_storage_key FROM geography.cities WHERE id = $1`,
      [id],
    );
    return linhas[0]?.cover_storage_key ?? null;
  }

  async chaveCapaPais(id: string): Promise<string | null> {
    const linhas = await this.dados.query<{ cover_storage_key: string | null }[]>(
      `SELECT cover_storage_key FROM geography.countries WHERE id = $1`,
      [id],
    );
    return linhas[0]?.cover_storage_key ?? null;
  }

  async paises(idioma: IdiomaGeografia): Promise<PaisLido[]> {
    const linhas = await this.dados.query<LinhaPais[]>(
      `SELECT p.id, p.iso2, p.cover_storage_key, p.is_popular, p.popular_sort,
              COALESCE(tp.translated_name, p.name) AS name,
              cont.id AS continent_id,
              COALESCE(tcont.translated_name, cont.name) AS continent_name
       FROM geography.countries p
       LEFT JOIN geography.continents cont ON cont.id = p.continent_id
       LEFT JOIN geography.geographic_translations tp
         ON tp.entity_type = 'country' AND tp.entity_id = p.id AND tp.locale = $1
       LEFT JOIN geography.geographic_translations tcont
         ON tcont.entity_type = 'continent' AND tcont.entity_id = cont.id AND tcont.locale = $1
       ORDER BY name, p.id`,
      [idioma],
    );
    return linhas.map(paraPais);
  }

  async paisesPopulares(idioma: IdiomaGeografia): Promise<PaisLido[]> {
    const linhas = await this.dados.query<LinhaPais[]>(
      `SELECT p.id, p.iso2, p.cover_storage_key, p.is_popular, p.popular_sort,
              COALESCE(tp.translated_name, p.name) AS name,
              cont.id AS continent_id,
              COALESCE(tcont.translated_name, cont.name) AS continent_name
       FROM geography.countries p
       LEFT JOIN geography.continents cont ON cont.id = p.continent_id
       LEFT JOIN geography.geographic_translations tp
         ON tp.entity_type = 'country' AND tp.entity_id = p.id AND tp.locale = $1
       LEFT JOIN geography.geographic_translations tcont
         ON tcont.entity_type = 'continent' AND tcont.entity_id = cont.id AND tcont.locale = $1
       WHERE p.is_popular
       ORDER BY p.popular_sort ASC, name ASC`,
      [idioma],
    );
    return linhas.map(paraPais);
  }

  async cidadesPopulares(idioma: IdiomaGeografia): Promise<DestinoLido[]> {
    const linhas = await this.dados.query<LinhaDestino[]>(
      `${baseCidade}
       WHERE c.is_popular
       ORDER BY c.popular_sort ASC, city_name ASC`,
      [idioma],
    );
    return linhas.map(paraDestino);
  }

  async continentes(idioma: IdiomaGeografia): Promise<ContinenteLido[]> {
    const linhas = await this.dados.query<LinhaContinente[]>(
      `SELECT cont.id, cont.code,
              COALESCE(t.translated_name, cont.name) AS name,
              count(p.id)::text AS country_count
       FROM geography.continents cont
       LEFT JOIN geography.countries p ON p.continent_id = cont.id
       LEFT JOIN geography.geographic_translations t
         ON t.entity_type = 'continent' AND t.entity_id = cont.id AND t.locale = $1
       GROUP BY cont.id, cont.code, COALESCE(t.translated_name, cont.name)
       ORDER BY name, cont.id`,
      [idioma],
    );
    return linhas.map((linha) => ({
      id: linha.id,
      code: linha.code,
      name: linha.name,
      countryCount: Number(linha.country_count),
    }));
  }
}

/**
 * Ramos indexáveis: name / translated_name / alias (cidade) e país (prefixo).
 * $1 = locale, $2 = %q% (relevantes), $3 = q% (demais / país).
 */
function sqlCandidatos(incluirPais: boolean): string {
  const cidade = `
    SELECT c.id
    FROM geography.cities c
    WHERE c.is_relevant AND c.name ILIKE $2 ESCAPE '\\'
    UNION
    SELECT c.id
    FROM geography.cities c
    WHERE NOT c.is_relevant AND c.name ILIKE $3 ESCAPE '\\'
    UNION
    SELECT tc.entity_id
    FROM geography.geographic_translations tc
    JOIN geography.cities c ON c.id = tc.entity_id
    WHERE tc.entity_type = 'city' AND tc.locale = $1
      AND c.is_relevant AND tc.translated_name ILIKE $2 ESCAPE '\\'
    UNION
    SELECT tc.entity_id
    FROM geography.geographic_translations tc
    JOIN geography.cities c ON c.id = tc.entity_id
    WHERE tc.entity_type = 'city' AND tc.locale = $1
      AND NOT c.is_relevant AND tc.translated_name ILIKE $3 ESCAPE '\\'
    UNION
    SELECT a.entity_id
    FROM geography.geographic_aliases a
    JOIN geography.cities c ON c.id = a.entity_id
    WHERE a.entity_type = 'city' AND a.locale IS NOT NULL
      AND c.is_relevant AND a.alias ILIKE $2 ESCAPE '\\'
    UNION
    SELECT a.entity_id
    FROM geography.geographic_aliases a
    JOIN geography.cities c ON c.id = a.entity_id
    WHERE a.entity_type = 'city' AND a.locale IS NOT NULL
      AND NOT c.is_relevant AND a.alias ILIKE $3 ESCAPE '\\'
  `;
  if (!incluirPais) return cidade;
  return `${cidade}
    UNION
    SELECT c.id
    FROM geography.cities c
    JOIN geography.countries p ON p.id = c.country_id
    WHERE p.name ILIKE $3 ESCAPE '\\'
    UNION
    SELECT c.id
    FROM geography.cities c
    JOIN geography.countries p ON p.id = c.country_id
    JOIN geography.geographic_translations tp
      ON tp.entity_type = 'country' AND tp.entity_id = p.id AND tp.locale = $1
    WHERE tp.translated_name ILIKE $3 ESCAPE '\\'
    UNION
    SELECT c.id
    FROM geography.cities c
    JOIN geography.countries p ON p.id = c.country_id
    JOIN geography.geographic_aliases a
      ON a.entity_type = 'country' AND a.entity_id = p.id AND a.locale IS NOT NULL
    WHERE a.alias ILIKE $3 ESCAPE '\\'
  `;
}

const baseCidade = `
  SELECT c.id AS city_id,
         COALESCE(tc.translated_name, c.name) AS city_name,
         p.id AS country_id,
         COALESCE(tp.translated_name, p.name) AS country_name,
         p.iso2 AS country_iso2,
         COALESCE(tcont.translated_name, cont.name) AS continent_name,
         COALESCE(tr.translated_name, r.name) AS region_name,
         c.cover_storage_key,
         p.cover_storage_key AS country_cover_storage_key,
         c.is_popular,
         c.is_relevant,
         c.relevant_sort,
         c.latitude, c.longitude, c.timezone
  FROM geography.cities c
  JOIN geography.countries p ON p.id = c.country_id
  LEFT JOIN geography.continents cont ON cont.id = p.continent_id
  LEFT JOIN geography.regions r ON r.id = c.region_id
  LEFT JOIN geography.geographic_translations tc
    ON tc.entity_type = 'city' AND tc.entity_id = c.id AND tc.locale = $1
  LEFT JOIN geography.geographic_translations tp
    ON tp.entity_type = 'country' AND tp.entity_id = p.id AND tp.locale = $1
  LEFT JOIN geography.geographic_translations tcont
    ON tcont.entity_type = 'continent' AND tcont.entity_id = cont.id AND tcont.locale = $1
  LEFT JOIN geography.geographic_translations tr
    ON tr.entity_type = 'region' AND tr.entity_id = r.id AND tr.locale = $1
`;

interface LinhaDestino {
  city_id: string;
  city_name: string;
  country_id: string;
  country_name: string;
  country_iso2: string | null;
  continent_name: string | null;
  region_name: string | null;
  cover_storage_key: string | null;
  country_cover_storage_key: string | null;
  is_popular: boolean;
  is_relevant: boolean;
  relevant_sort: number;
}

interface LinhaCidade extends LinhaDestino {
  latitude: string | null;
  longitude: string | null;
  timezone: string | null;
}

interface LinhaPais {
  id: string;
  iso2: string | null;
  name: string;
  continent_id: string | null;
  continent_name: string | null;
  cover_storage_key: string | null;
  is_popular: boolean;
  popular_sort: number;
}

interface LinhaContinente {
  id: string;
  code: string | null;
  name: string;
  country_count: string;
}

function paraDestino(linha: LinhaDestino): DestinoLido {
  return {
    cityId: linha.city_id,
    cityName: linha.city_name,
    countryId: linha.country_id,
    countryName: linha.country_name,
    countryIso2: linha.country_iso2,
    continentName: linha.continent_name,
    regionName: linha.region_name,
    coverStorageKey: linha.cover_storage_key,
    countryCoverStorageKey: linha.country_cover_storage_key,
    isPopular: Boolean(linha.is_popular),
    isRelevant: Boolean(linha.is_relevant),
    relevantSort: Number(linha.relevant_sort ?? 0),
  };
}

function paraPais(linha: LinhaPais): PaisLido {
  return {
    id: linha.id,
    iso2: linha.iso2,
    name: linha.name,
    continentId: linha.continent_id,
    continentName: linha.continent_name,
    coverStorageKey: linha.cover_storage_key,
    isPopular: Boolean(linha.is_popular),
    popularSort: Number(linha.popular_sort ?? 0),
  };
}

function numero(valor: string | null): number | null {
  if (valor === null) return null;
  const lido = Number(valor);
  return Number.isFinite(lido) ? lido : null;
}

function escaparLike(valor: string): string {
  return valor.trim().replace(/[\\%_]/g, (trecho) => `\\${trecho}`);
}

/** Match em qualquer ponto — cidades `is_relevant`. */
function comoBuscaContem(valor: string): string {
  return `%${escaparLike(valor)}%`;
}

/** Match só no começo — cidades sem relevância. */
function comoBuscaPrefixo(valor: string): string {
  return `${escaparLike(valor)}%`;
}
