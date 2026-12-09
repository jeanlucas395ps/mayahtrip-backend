import Joi from 'joi';

export const validationSchema = Joi.object({
  NODE_ENV: Joi.string().valid('development', 'production', 'test').default('development'),
  PORT: Joi.number().default(3000),

  DB_HOST: Joi.string().required(),
  DB_PORT: Joi.number().default(5432),
  DB_USERNAME: Joi.string().required(),
  DB_PASSWORD: Joi.string().required(),
  DB_NAME: Joi.string().required(),
  DB_POOL_SIZE: Joi.number().integer().min(1).max(100).default(15),

  REDIS_URL: Joi.string().uri().required(),

  JWT_ACCESS_SECRET: Joi.string().min(16).required(),
  JWT_ACCESS_TTL_SECONDS: Joi.number().default(900),

  SMTP_HOST: Joi.string().required(),
  SMTP_PORT: Joi.number().default(587),
  SMTP_USER: Joi.string().allow('').default(''),
  SMTP_PASSWORD: Joi.string().allow('').default(''),
  SMTP_FROM: Joi.string().required(),

  SIGN_UP_CODE_TTL_MINUTES: Joi.number().default(10),
  SIGN_UP_RATE_LIMIT_PER_MINUTE: Joi.number().default(5),

  // Teto do guard único. O número de produto continua em aberto.
  // 600/min: roteiro carrega várias imagens em paralelo.
  RATE_LIMIT_LIMITE: Joi.number().default(600),
  RATE_LIMIT_JANELA_MS: Joi.number().default(60_000),

  REFRESH_TTL_MANTER_CONECTADO_SEGUNDOS: Joi.number().default(30 * 24 * 60 * 60),
  REFRESH_TTL_SEM_MANTER_CONECTADO_SEGUNDOS: Joi.number().default(24 * 60 * 60),
  HANDOFF_TTL_SEGUNDOS: Joi.number().default(60),

  // Nome usado pela documentação do ReadMe. Vazio não publica.
  README_API_KEY: Joi.string().allow('').optional(),

  GCS_BUCKET: Joi.string().allow('').default(''),
  GCS_BUCKET_PLACES: Joi.string().allow('').default(''),

  // Opcional: sem brokers o outbox de convite fica no Postgres até configurar.
  KAFKA_BROKERS: Joi.string().allow('').default(''),
  KAFKA_CLIENT_ID: Joi.string().allow('').default('mayahtrip-api'),
  KAFKA_GROUP_ID: Joi.string().allow('').default('mayahtrip-notification'),
  KAFKA_GROUP_ID_CATALOG: Joi.string().allow('').default('mayahtrip-catalog'),
  KAFKA_TOPIC_TRIP_INVITE: Joi.string().allow('').default('notification.trip_invite'),
  KAFKA_TOPIC_PLACE_UPSERT: Joi.string().allow('').default('catalog.place_upsert'),
  KAFKA_TOPIC_ITINERARY_GENERATION: Joi.string().allow('').default('itinerary.generation_requested'),
  KAFKA_TOPIC_PUSH_DELIVERY: Joi.string().allow('').default('notification.delivery_push'),
  FCM_PROJECT_ID: Joi.string().allow('').optional(),
  FCM_CLIENT_EMAIL: Joi.string().allow('').optional(),
  FCM_PRIVATE_KEY: Joi.string().allow('').optional(),
  FCM_WEB_PUSH_VAPID_KEY: Joi.string().allow('').optional(),
  METRICS_TOKEN: Joi.string().allow('').optional(),

  UNSPLASH_ACCESS_KEY: Joi.string().allow('').optional(),
  UNSPLASH_API_URL: Joi.string().uri().allow('').optional(),
  UNSPLASH_CACHE_TTL_SECONDS: Joi.number().optional(),

  GOOGLE_PLACES_API_KEY: Joi.string().allow('').optional(),
  GOOGLE_MAPS_API_KEY: Joi.string().allow('').optional(),
  GOOGLE_PLACES_API_URL: Joi.string().uri().allow('').optional(),
  GOOGLE_PLACES_LANGUAGE: Joi.string().allow('').optional(),
  GOOGLE_PLACES_NEARBY_RADIUS_M: Joi.number().optional(),
  GOOGLE_PLACES_TEXT_RADIUS_M: Joi.number().optional(),
  GOOGLE_PLACES_CACHE_TTL_SECONDS: Joi.number().optional(),
});
