import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { appConfig } from './app.config';
import { authConfig } from './auth.config';
import { databaseConfig } from './database.config';
import { emailConfig } from './email.config';
import { GOOGLE_PLACES_CACHE_TTL_PADRAO_SEGUNDOS, googlePlacesConfig } from './google-places.config';
import { kafkaConfig } from './kafka.config';
import { rateLimitConfig } from './rate-limit.config';
import { readmeConfig } from './readme.config';
import { redisConfig } from './redis.config';
import { signUpConfig } from './sign-up.config';
import { storageConfig } from './storage.config';
import { unsplashConfig } from './unsplash.config';
import { validationSchema } from './validation.schema';

const ENV_ORIGINAL = { ...process.env };

/** Tudo o que as factories leem: começa cada teste limpo para exercitar os defaults. */
const CHAVES = [
  'PORT',
  'NODE_ENV',
  'JWT_ACCESS_SECRET',
  'JWT_ACCESS_TTL_SECONDS',
  'REFRESH_TTL_MANTER_CONECTADO_SEGUNDOS',
  'REFRESH_TTL_SEM_MANTER_CONECTADO_SEGUNDOS',
  'HANDOFF_TTL_SEGUNDOS',
  'DB_HOST',
  'DB_PORT',
  'DB_USERNAME',
  'DB_PASSWORD',
  'DB_NAME',
  'SMTP_HOST',
  'MAIL_HOST',
  'SMTP_PORT',
  'MAIL_PORT',
  'SMTP_USER',
  'MAIL_USERNAME',
  'SMTP_PASSWORD',
  'MAIL_PASSWORD',
  'MAIL_FROM_ADDRESS',
  'MAIL_FROM_NAME',
  'SMTP_FROM',
  'APP_PUBLIC_URL',
  'GOOGLE_PLACES_API_KEY',
  'GOOGLE_MAPS_API_KEY',
  'GOOGLE_PLACES_API_URL',
  'GOOGLE_PLACES_LANGUAGE',
  'GOOGLE_PLACES_NEARBY_RADIUS_M',
  'GOOGLE_PLACES_TEXT_RADIUS_M',
  'GOOGLE_PLACES_CACHE_TTL_SECONDS',
  'KAFKA_BROKERS',
  'KAFKA_CLIENT_ID',
  'KAFKA_GROUP_ID',
  'KAFKA_GROUP_ID_CATALOG',
  'KAFKA_TOPIC_TRIP_INVITE',
  'KAFKA_TOPIC_PLACE_UPSERT',
  'KAFKA_TOPIC_ITINERARY_GENERATION',
  'KAFKA_TOPIC_PUSH_DELIVERY',
  'RATE_LIMIT_LIMITE',
  'RATE_LIMIT_JANELA_MS',
  'README_API_KEY',
  'REDIS_URL',
  'SIGN_UP_CODE_TTL_MINUTES',
  'SIGN_UP_RATE_LIMIT_PER_MINUTE',
  'UPLOADS_DIR',
  'GCS_KEY_FILE',
  'GCS_BUCKET',
  'GCS_BUCKET_PLACES',
  'GCS_PROJECT_ID',
  'UNSPLASH_API_URL',
  'UNSPLASH_ACCESS_KEY',
  'UNSPLASH_CACHE_TTL_SECONDS',
];

describe('configurações', () => {
  beforeEach(() => {
    for (const chave of CHAVES) delete process.env[chave];
  });
  afterEach(() => {
    process.env = { ...ENV_ORIGINAL };
  });

  it('app: defaults e valores do ambiente', () => {
    expect(appConfig()).toEqual({ port: 3000, environment: 'development' });
    process.env.PORT = '4000';
    process.env.NODE_ENV = 'production';
    expect(appConfig()).toEqual({ port: 4000, environment: 'production' });
  });

  it('auth: defaults e valores do ambiente', () => {
    expect(authConfig()).toEqual({
      jwtAccessSecret: undefined,
      jwtAccessTtlSeconds: 900,
      refreshTtlComManterConectadoSegundos: 30 * 24 * 60 * 60,
      refreshTtlSemManterConectadoSegundos: 24 * 60 * 60,
      handoffTtlSegundos: 60,
    });
    process.env.JWT_ACCESS_SECRET = 'segredo';
    process.env.JWT_ACCESS_TTL_SECONDS = '60';
    process.env.REFRESH_TTL_MANTER_CONECTADO_SEGUNDOS = '10';
    process.env.REFRESH_TTL_SEM_MANTER_CONECTADO_SEGUNDOS = '5';
    process.env.HANDOFF_TTL_SEGUNDOS = '3';
    expect(authConfig()).toEqual({
      jwtAccessSecret: 'segredo',
      jwtAccessTtlSeconds: 60,
      refreshTtlComManterConectadoSegundos: 10,
      refreshTtlSemManterConectadoSegundos: 5,
      handoffTtlSegundos: 3,
    });
  });

  it('database: porta padrão 5432 e demais campos do ambiente', () => {
    expect(databaseConfig().port).toBe(5432);
    expect(databaseConfig().poolSize).toBe(15);
    Object.assign(process.env, {
      DB_HOST: 'h',
      DB_PORT: '6543',
      DB_USERNAME: 'u',
      DB_PASSWORD: 'p',
      DB_NAME: 'n',
      DB_POOL_SIZE: '20',
    });
    expect(databaseConfig()).toEqual({
      host: 'h',
      port: 6543,
      username: 'u',
      password: 'p',
      database: 'n',
      poolSize: 20,
    });
  });

  describe('email', () => {
    it('sem nada configurado cai no Gmail e no remetente padrão', () => {
      expect(emailConfig()).toEqual({
        host: 'smtp.gmail.com',
        port: 587,
        user: '',
        password: '',
        from: 'MayahTrip <no-reply@mayahtrip.com>',
        publicAppUrl: '',
      });
    });

    it('usa o fallback MAIL_* e tira aspas simples e duplas do usuário e da senha', () => {
      Object.assign(process.env, {
        MAIL_HOST: 'mail.exemplo',
        MAIL_PORT: '2525',
        MAIL_USERNAME: "'usuario'",
        MAIL_PASSWORD: '"senha"',
        MAIL_FROM_ADDRESS: 'oi@exemplo.com',
        APP_PUBLIC_URL: 'https://app',
      });
      expect(emailConfig()).toEqual({
        host: 'mail.exemplo',
        port: 2525,
        user: 'usuario',
        password: 'senha',
        from: 'MayahTrip <oi@exemplo.com>',
        publicAppUrl: 'https://app',
      });
    });

    it('SMTP_* vence MAIL_*; aspas desencontradas ficam; nome do remetente troca ${APP_NAME}', () => {
      Object.assign(process.env, {
        SMTP_HOST: 'smtp.x',
        MAIL_HOST: 'ignorado',
        SMTP_PORT: '465',
        SMTP_USER: "'aberta",
        SMTP_PASSWORD: ' pura ',
        MAIL_FROM_ADDRESS: 'oi@exemplo.com',
        MAIL_FROM_NAME: '${APP_NAME} Time',
      });
      expect(emailConfig()).toMatchObject({ host: 'smtp.x', port: 465, user: "'aberta", password: 'pura', from: 'MayahTrip Time <oi@exemplo.com>' });
    });

    it('SMTP_FROM tem prioridade sobre o remetente montado', () => {
      process.env.MAIL_FROM_ADDRESS = 'oi@exemplo.com';
      process.env.SMTP_FROM = 'Outro <outro@exemplo.com>';
      expect(emailConfig().from).toBe('Outro <outro@exemplo.com>');
    });
  });

  describe('google places', () => {
    it('defaults', () => {
      expect(googlePlacesConfig()).toEqual({
        apiKey: '',
        apiUrl: 'https://places.googleapis.com/v1',
        language: 'pt-BR',
        nearbyRadiusM: 5000,
        textRadiusM: 50000,
        cacheTtlSegundos: GOOGLE_PLACES_CACHE_TTL_PADRAO_SEGUNDOS,
      });
    });

    it('valores do ambiente, com chave de Maps como fallback e barra final removida', () => {
      Object.assign(process.env, {
        GOOGLE_MAPS_API_KEY: ' maps ',
        GOOGLE_PLACES_API_URL: 'https://x.test/v1/',
        GOOGLE_PLACES_LANGUAGE: ' en ',
        GOOGLE_PLACES_NEARBY_RADIUS_M: '100',
        GOOGLE_PLACES_TEXT_RADIUS_M: '200',
        GOOGLE_PLACES_CACHE_TTL_SECONDS: '30',
      });
      expect(googlePlacesConfig()).toEqual({ apiKey: 'maps', apiUrl: 'https://x.test/v1', language: 'en', nearbyRadiusM: 100, textRadiusM: 200, cacheTtlSegundos: 30 });
      process.env.GOOGLE_PLACES_API_KEY = 'places';
      expect(googlePlacesConfig().apiKey).toBe('places');
    });
  });

  it('kafka: defaults e valores do ambiente', () => {
    expect(kafkaConfig()).toEqual({
      brokers: [],
      clientId: 'mayahtrip-api',
      groupId: 'mayahtrip-notification',
      groupIdCatalog: 'mayahtrip-catalog',
      topicTripInvite: 'notification.trip_invite',
      topicPlaceUpsert: 'catalog.place_upsert',
      topicItineraryGeneration: 'itinerary.generation_requested',
      topicPushDelivery: 'notification.delivery_push',
    });
    Object.assign(process.env, {
      KAFKA_BROKERS: ' a:9092, ,b:9092 ',
      KAFKA_CLIENT_ID: 'c',
      KAFKA_GROUP_ID: 'g',
      KAFKA_GROUP_ID_CATALOG: 'gc',
      KAFKA_TOPIC_TRIP_INVITE: 't1',
      KAFKA_TOPIC_PLACE_UPSERT: 't2',
      KAFKA_TOPIC_ITINERARY_GENERATION: 't3',
      KAFKA_TOPIC_PUSH_DELIVERY: 't4',
    });
    expect(kafkaConfig()).toEqual({
      brokers: ['a:9092', 'b:9092'],
      clientId: 'c',
      groupId: 'g',
      groupIdCatalog: 'gc',
      topicTripInvite: 't1',
      topicPlaceUpsert: 't2',
      topicItineraryGeneration: 't3',
      topicPushDelivery: 't4',
    });
  });

  it('rate limit, readme, redis e sign-up: defaults e valores do ambiente', () => {
    expect(rateLimitConfig()).toEqual({ limite: 600, janelaMs: 60_000 });
    expect(readmeConfig()).toEqual({ apiKey: '' });
    expect(redisConfig()).toEqual({ url: undefined });
    expect(signUpConfig()).toEqual({ codeTtlMinutes: 10, rateLimitPerMinute: 5 });
    Object.assign(process.env, {
      RATE_LIMIT_LIMITE: '7',
      RATE_LIMIT_JANELA_MS: '1000',
      README_API_KEY: 'rdme',
      REDIS_URL: 'redis://x',
      SIGN_UP_CODE_TTL_MINUTES: '3',
      SIGN_UP_RATE_LIMIT_PER_MINUTE: '9',
    });
    expect(rateLimitConfig()).toEqual({ limite: 7, janelaMs: 1000 });
    expect(readmeConfig()).toEqual({ apiKey: 'rdme' });
    expect(redisConfig()).toEqual({ url: 'redis://x' });
    expect(signUpConfig()).toEqual({ codeTtlMinutes: 3, rateLimitPerMinute: 9 });
  });

  describe('storage', () => {
    it('sem nada configurado devolve tudo vazio', () => {
      expect(storageConfig()).toEqual({ bucket: '', bucketPlaces: '', projectId: '', keyFile: '', uploadsDir: '' });
    });

    it('resolve caminhos e usa um bucket como fallback do outro', () => {
      Object.assign(process.env, { UPLOADS_DIR: ' ./up ', GCS_KEY_FILE: ' chave.json ', GCS_BUCKET: 'b', GCS_PROJECT_ID: ' proj ' });
      expect(storageConfig()).toEqual({
        bucket: 'b',
        bucketPlaces: 'b',
        projectId: 'proj',
        keyFile: resolve('chave.json'),
        uploadsDir: resolve('up'),
      });
      delete process.env.GCS_BUCKET;
      process.env.GCS_BUCKET_PLACES = 'lugares';
      expect(storageConfig()).toMatchObject({ bucket: 'lugares', bucketPlaces: 'lugares' });
    });
  });

  it('unsplash: defaults e valores do ambiente', () => {
    expect(unsplashConfig()).toEqual({ apiUrl: 'https://api.unsplash.com', accessKey: '', cacheTtlSegundos: 86_400 });
    Object.assign(process.env, { UNSPLASH_API_URL: 'https://u.test/', UNSPLASH_ACCESS_KEY: 'k', UNSPLASH_CACHE_TTL_SECONDS: '5' });
    expect(unsplashConfig()).toEqual({ apiUrl: 'https://u.test', accessKey: 'k', cacheTtlSegundos: 5 });
  });

  describe('schema de validação', () => {
    const base = {
      DB_HOST: 'h',
      DB_USERNAME: 'u',
      DB_PASSWORD: 'p',
      DB_NAME: 'n',
      REDIS_URL: 'redis://localhost:6379',
      JWT_ACCESS_SECRET: 'x'.repeat(16),
      SMTP_HOST: 'smtp',
      SMTP_FROM: 'a@b.c',
    };

    it('aceita o mínimo e aplica os defaults', () => {
      const { error, value } = validationSchema.validate(base);
      expect(error).toBeUndefined();
      expect(value).toMatchObject({ PORT: 3000, DB_PORT: 5432, JWT_ACCESS_TTL_SECONDS: 900, RATE_LIMIT_LIMITE: 600 });
    });

    it('recusa segredo JWT curto e obrigatórios ausentes', () => {
      expect(validationSchema.validate({ ...base, JWT_ACCESS_SECRET: 'curto' }).error).toBeDefined();
      expect(validationSchema.validate({ ...base, DB_HOST: undefined }).error).toBeDefined();
    });
  });
});
