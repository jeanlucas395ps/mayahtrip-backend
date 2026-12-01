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
