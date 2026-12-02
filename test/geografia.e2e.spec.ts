import { randomUUID } from 'node:crypto';
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { AppModule } from '../src/app.module';
import { prepararAplicacao } from '../src/common/http/preparar-aplicacao';
import { REMETENTE_DE_EMAIL } from '../src/modules/identidade/domain/ports/remetente-de-email.port';

describe('Geografia (e2e, Postgres real)', () => {
  let app: INestApplication;
  let dados: DataSource;
  const enviarCodigoDeVerificacao = vi.fn().mockResolvedValue({ entregue: true });

  beforeAll(async () => {
    process.env.RATE_LIMIT_LIMITE = '1000';
    const modulo = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(REMETENTE_DE_EMAIL)
      .useValue({ enviarCodigoDeVerificacao })
      .compile();
    app = modulo.createNestApplication();
    prepararAplicacao(app);
    await app.init();
    dados = modulo.get(DataSource);
  });

  afterAll(async () => {
    await app.close();
  });

  it('lista cidades paginadas em público e lê ficha no idioma pedido', async () => {
    const lugar = await semear(dados);

    // Público: sem token.
    const semToken = await request(app.getHttpServer())
      .get('/v1/geography/cities')
      .query({ q: lugar.marca, page: 1, pageSize: 20 });
    expect(semToken.status).toBe(200);
    expect(semToken.body).toMatchObject({
      page: 1,
      pageSize: 20,
      total: expect.any(Number),
      items: expect.arrayContaining([
        expect.objectContaining({
          cityId: lugar.cidadeId,
          cityName: `Cidade ${lugar.marca}`,
          countryName: `Pais ${lugar.marca}`,
        }),
      ]),
    });

    const porApelido = await request(app.getHttpServer())
      .get('/v1/geography/cities')
      .query({ q: lugar.apelido, idioma: 'es', page: 1, pageSize: 20 });
    expect(porApelido.status).toBe(200);
    expect(porApelido.body.items).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          cityId: lugar.cidadeId,
          cityName: `Ciudad ${lugar.marca}`,
          countryName: `País ${lugar.marca}`,
          continentName: `Continente ${lugar.marca}`,
          regionName: `Región ${lugar.marca}`,
        }),
      ]),
    );

    const porAliasSemLocale = await request(app.getHttpServer())
      .get('/v1/geography/cities')
      .query({ q: `lixo-geonames-${lugar.marca}`, idioma: 'pt-BR', page: 1, pageSize: 20 });
    expect(porAliasSemLocale.status).toBe(200);
    expect(porAliasSemLocale.body.items).not.toEqual(
      expect.arrayContaining([expect.objectContaining({ cityId: lugar.cidadeId })]),
    );

    const porPais = await request(app.getHttpServer())
      .get('/v1/geography/destinations')
      .query({ q: `Seed Country ${lugar.marca}`, idioma: 'en', page: 1, pageSize: 20 });
    expect(porPais.body.items).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          cityId: lugar.cidadeId,
          cityName: `Seed City ${lugar.marca}`,
          countryName: `Seed Country ${lugar.marca}`,
        }),
      ]),
    );

    const ficha = await request(app.getHttpServer())
      .get(`/v1/geography/cities/${lugar.cidadeId}`)
      .query({ idioma: 'es' });
    expect(ficha.status).toBe(200);
    expect(ficha.body).toMatchObject({
      cityName: `Cidade ${lugar.marca}`,
      regionName: `Região ${lugar.marca}`,
      countryName: `País ${lugar.marca}`,
      continentName: `Continente ${lugar.marca}`,
      latitude: -23.5,
      longitude: -46.6,
      timezone: 'America/Sao_Paulo',
    });
    expect(await request(app.getHttpServer()).get(`/v1/geography/cities/${randomUUID()}`)).toMatchObject({
      status: 404,
    });

    const paises = await request(app.getHttpServer()).get('/v1/geography/countries').query({ idioma: 'pt-BR' });
    expect(paises.body).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: lugar.paisId,
          name: `País ${lugar.marca}`,
          continentName: `Continente ${lugar.marca}`,
        }),
      ]),
    );
    const populares = await request(app.getHttpServer()).get('/v1/geography/countries/popular');
    expect(populares.status).toBe(200);
    expect(Array.isArray(populares.body)).toBe(true);

    const continentes = await request(app.getHttpServer())
      .get('/v1/geography/continents')
      .query({ idioma: 'pt-BR' });
    expect(continentes.body).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ id: lugar.continenteId, name: `Continente ${lugar.marca}`, countryCount: 1 }),
      ]),
    );

    const lido = await dados.query<{ translated_name: string }[]>(
      `SELECT translated_name FROM geography.geographic_translations WHERE entity_id = $1 AND locale = 'en'`,
      [lugar.cidadeId],
    );
    expect(lido[0]?.translated_name).toBe(`Seed City ${lugar.marca}`);
  });

  it('KAN-130: cities/popular devolve Nova York / Nueva York / New York', async () => {
    const ny = await semearNewYorkPopular(dados);

    for (const [idioma, cityName] of [
      ['pt-BR', 'Nova York'],
      ['es', 'Nueva York'],
      ['en', 'New York'],
    ] as const) {
      const res = await request(app.getHttpServer())
        .get('/v1/geography/cities/popular')
        .query({ idioma });
      expect(res.status).toBe(200);
      expect(res.body).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            cityId: ny.cidadeId,
            cityName,
            countryName: expect.any(String),
          }),
        ]),
      );
    }
  });
});

async function semear(
  dados: DataSource,
): Promise<{ marca: string; apelido: string; continenteId: string; paisId: string; cidadeId: string }> {
  const marca = randomUUID().slice(0, 8);
  const continenteId = randomUUID();
  const paisId = randomUUID();
  const regiaoId = randomUUID();
  const cidadeId = randomUUID();
  const apelido = `apelido-${marca}`;
  await dados.query(`INSERT INTO geography.continents (id, name, code) VALUES ($1, $2, $3)`, [
    continenteId,
    `Continente ${marca}`,
    marca.slice(0, 8),
  ]);
  await dados.query(`INSERT INTO geography.countries (id, continent_id, name) VALUES ($1, $2, $3)`, [
    paisId,
    continenteId,
    `Pais ${marca}`,
  ]);
  await dados.query(`INSERT INTO geography.regions (id, country_id, name, region_type) VALUES ($1, $2, $3, 'state')`, [
    regiaoId,
    paisId,
    `Regiao ${marca}`,
  ]);
  await dados.query(
    `INSERT INTO geography.cities (id, country_id, region_id, name, latitude, longitude, timezone) VALUES ($1, $2, $3, $4, -23.5, -46.6, 'America/Sao_Paulo')`,
    [cidadeId, paisId, regiaoId, `Cidade ${marca}`],
  );
  const nomes: Record<string, [string, string, string, string]> = {
    'pt-BR': [`Continente ${marca}`, `País ${marca}`, `Região ${marca}`, `Cidade ${marca}`],
    'es': [`Continente ${marca}`, `País ${marca}`, `Região ${marca}`, `Cidade ${marca}`],
    en: [`Seed Continent ${marca}`, `Seed Country ${marca}`, `Seed Region ${marca}`, `Seed City ${marca}`],
    es: [`Continente ${marca}`, `País ${marca}`, `Región ${marca}`, `Ciudad ${marca}`],
  };
  for (const [locale, [continente, pais, regiao, cidade]] of Object.entries(nomes)) {
    await dados.query(
      `INSERT INTO geography.geographic_translations (entity_type, entity_id, locale, translated_name) VALUES
       ('continent', $1, $5, $6), ('country', $2, $5, $7), ('region', $3, $5, $8), ('city', $4, $5, $9)`,
      [continenteId, paisId, regiaoId, cidadeId, locale, continente, pais, regiao, cidade],
    );
  }
  await dados.query(
    `INSERT INTO geography.geographic_aliases (entity_type, entity_id, alias, locale) VALUES ('city', $1, $2, 'es')`,
    [cidadeId, apelido],
  );
  // Alias GeoNames sem locale não deve entrar na busca (falso positivo tipo Beresford→Paris).
  await dados.query(
    `INSERT INTO geography.geographic_aliases (entity_type, entity_id, alias, locale) VALUES ('city', $1, $2, NULL)`,
    [cidadeId, `lixo-geonames-${marca}`],
  );
  return { marca, apelido, continenteId, paisId, cidadeId };
}

/** New York estável (P-1) + traduções KAN-130; idempotente para reexecução e2e. */
async function semearNewYorkPopular(dados: DataSource): Promise<{ cidadeId: string }> {
  const cidadeId = '1ca337e4-2895-5e5c-b367-684b39b27047';
  const paisId = randomUUID();
  await dados.query(
    `
    INSERT INTO geography.countries (id, name, iso2, iso3)
    SELECT $1, 'United States', 'US', 'USA'
    WHERE NOT EXISTS (SELECT 1 FROM geography.countries WHERE iso2 = 'US')
    `,
    [paisId],
  );
  await dados.query(
    `
    INSERT INTO geography.cities (id, country_id, name, latitude, longitude, is_popular, popular_sort)
    SELECT $1, c.id, 'New York', 40.785091, -73.968285, true, 6
    FROM geography.countries c
    WHERE c.iso2 = 'US'
      AND NOT EXISTS (
        SELECT 1 FROM geography.cities ci
        WHERE ci.country_id = c.id AND lower(ci.name) = 'new york'
      )
    `,
    [cidadeId],
  );
  await dados.query(
    `
    UPDATE geography.cities c
    SET is_popular = true, popular_sort = 6
    FROM geography.countries p
    WHERE c.country_id = p.id AND p.iso2 = 'US' AND lower(c.name) = 'new york'
    `,
  );
  for (const [locale, nome] of [
    ['pt-BR', 'Nova York'],
    ['en', 'New York'],
    ['es', 'Nueva York'],
  ] as const) {
    await dados.query(
      `
      INSERT INTO geography.geographic_translations (entity_type, entity_id, locale, translated_name)
      SELECT 'city', c.id, $1, $2
      FROM geography.cities c
      JOIN geography.countries p ON p.id = c.country_id
      WHERE p.iso2 = 'US' AND lower(c.name) = 'new york'
      ON CONFLICT (entity_type, entity_id, locale)
      DO UPDATE SET translated_name = EXCLUDED.translated_name
      `,
      [locale, nome],
    );
  }
  const linhas = await dados.query<{ id: string }[]>(
    `SELECT c.id FROM geography.cities c
     JOIN geography.countries p ON p.id = c.country_id
     WHERE p.iso2 = 'US' AND lower(c.name) = 'new york' LIMIT 1`,
  );
  return { cidadeId: linhas[0]?.id ?? cidadeId };
}
