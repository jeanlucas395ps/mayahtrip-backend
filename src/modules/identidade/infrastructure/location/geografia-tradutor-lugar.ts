import { Inject, Injectable, Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { LugarTraduzido, TradutorDeLugar } from '../../domain/ports/tradutor-lugar.port';
import { LocaleOficial } from '../../domain/value-objects/idioma.vo';

/**
 * KAN-166: procura o país pelo ISO2 e a cidade pelo nome (original ou alguma tradução,
 * p.ex. «Lisbon») dentro desse país, e devolve o nome em `geography.geographic_translations`
 * no idioma pedido. Sem correspondência ou tradução fica o nome original.
 */
@Injectable()
export class GeografiaTradutorDeLugar implements TradutorDeLugar {
  private readonly logger = new Logger(GeografiaTradutorDeLugar.name);

  constructor(@Inject(DataSource) private readonly dados: DataSource) {}

  async traduzir(
    lugar: { cidade: string | null; paisCodigo: string | null; paisNome: string | null },
    locale: LocaleOficial,
  ): Promise<LugarTraduzido> {
    const original: LugarTraduzido = { cidade: lugar.cidade, pais: lugar.paisNome };
    const codigo = (lugar.paisCodigo ?? '').trim().toUpperCase();
    if (!/^[A-Z]{2}$/.test(codigo)) return original;
    try {
      const paises = await this.dados.query<{ nome: string | null }[]>(
        `SELECT COALESCE(tp.translated_name, p.name) AS nome
         FROM geography.countries p
         LEFT JOIN geography.geographic_translations tp
           ON tp.entity_type = 'country' AND tp.entity_id = p.id AND tp.locale = $2
         WHERE upper(p.iso2) = $1
         LIMIT 1`,
        [codigo, locale],
      );
      let cidade = lugar.cidade;
      const nomeCidade = (lugar.cidade ?? '').trim();
      if (nomeCidade) {
        const cidades = await this.dados.query<{ nome: string | null }[]>(
          `SELECT COALESCE(tc.translated_name, c.name) AS nome
           FROM geography.cities c
           JOIN geography.countries p ON p.id = c.country_id
           LEFT JOIN geography.geographic_translations tc
             ON tc.entity_type = 'city' AND tc.entity_id = c.id AND tc.locale = $3
           WHERE upper(p.iso2) = $1
             AND (lower(c.name) = lower($2) OR EXISTS (
               SELECT 1 FROM geography.geographic_translations qualquer
               WHERE qualquer.entity_type = 'city' AND qualquer.entity_id = c.id
                 AND lower(qualquer.translated_name) = lower($2)))
           ORDER BY c.is_popular DESC, c.id
           LIMIT 1`,
          [codigo, nomeCidade, locale],
        );
        cidade = cidades[0]?.nome?.trim() || lugar.cidade;
      }
      return { cidade, pais: paises[0]?.nome?.trim() || lugar.paisNome };
    } catch (erro) {
      this.logger.warn(`Falha ao traduzir a localização: ${erro instanceof Error ? erro.message : String(erro)}`);
      return original;
    }
  }
}
