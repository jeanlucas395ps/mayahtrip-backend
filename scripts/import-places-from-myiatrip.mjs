#!/usr/bin/env node
/**
 * Importa lugares enriquecidos do MySQL do myiatrip-backend para catalog.places
 * do Postgres mayahtrip, sem alterar schema. Idempotente por google_place_id / slug.
 */
import { createHash, randomUUID } from 'node:crypto';
import mysql from 'mysql2/promise';
import pg from 'pg';

const MYSQL = {
  host: '127.0.0.1',
  port: 3306,
  user: 'root',
  password: 'root',
  database: 'myiatrip',
};

const PG = {
  host: '127.0.0.1',
  port: 5432,
  user: 'mayahtrip',
  password: 'mayahtrip',
  database: 'mayahtrip',
};

const CATEGORIA = '11111111-1111-1111-1111-111111111111';

/** Bounding boxes aproximados → nome canônico da cidade no Postgres. */
const CITY_BOXES = [
  { name: 'Paris', lat: [48.75, 49.0], lng: [2.15, 2.5] },
  { name: 'Versailles', lat: [48.78, 48.83], lng: [2.08, 2.16] },
  { name: 'Rome', lat: [41.75, 42.05], lng: [12.35, 12.65] },
  { name: 'Milan', lat: [45.4, 45.55], lng: [9.05, 9.3] },
  { name: 'Pisa', lat: [43.68, 43.75], lng: [10.35, 10.45] },
  { name: 'Barcelona', lat: [41.3, 41.5], lng: [2.0, 2.3] },
  { name: 'Madrid', lat: [40.3, 40.55], lng: [-3.85, -3.55] },
  { name: 'London', lat: [51.4, 51.6], lng: [-0.3, 0.1] },
  { name: 'New York', lat: [40.55, 40.95], lng: [-74.1, -73.7] },
  { name: 'São Paulo', lat: [-23.75, -23.4], lng: [-46.85, -46.45] },
  { name: 'Berlin', lat: [52.4, 52.65], lng: [13.2, 13.6] },
  { name: 'Budapest', lat: [47.4, 47.6], lng: [18.9, 19.2] },
  { name: 'Vienna', lat: [48.1, 48.35], lng: [16.2, 16.55] },
  { name: 'Prague', lat: [49.95, 50.2], lng: [14.2, 14.6] },
  { name: 'Bratislava', lat: [48.05, 48.25], lng: [16.95, 17.25] },
];

/** Lugares icônicos fictícios/curados para as capitais novas (se o MySQL não tiver). */
const FICTICIOS = [
  {
    city: 'Berlin',
    name: 'Portão de Brandemburgo',
    slug: 'portao-de-brandemburgo',
    description: 'Monumento neoclássico e símbolo de Berlim e da reunificação alemã.',
    lat: 52.516275,
    lng: 13.377704,
    website: 'https://www.berlin.de/',
    phone: '+49 30 25002333',
    address: 'Pariser Platz, 10117 Berlin, Alemanha',
    googleId: 'seed-fict-brandenburg-gate',
  },
  {
    city: 'Berlin',
    name: 'Ilha dos Museus',
    slug: 'ilha-dos-museus',
    description: 'Conjunto de museus na Spree, patrimônio da UNESCO.',
    lat: 52.5169,
    lng: 13.3978,
    website: 'https://www.museumsinsel-berlin.de/',
    phone: null,
    address: 'Museumsinsel, 10178 Berlin, Alemanha',
    googleId: 'seed-fict-museum-island',
  },
  {
    city: 'Berlin',
    name: 'East Side Gallery',
    slug: 'east-side-gallery',
    description: 'Trecho preservado do Muro de Berlim com murais ao ar livre.',
    lat: 52.5052,
    lng: 13.4397,
    website: 'https://www.eastsidegallery.com/',
    phone: null,
    address: 'Mühlenstraße, 10243 Berlin, Alemanha',
    googleId: 'seed-fict-east-side-gallery',
  },
  {
    city: 'Budapest',
    name: 'Parlamento Húngaro',
    slug: 'parlamento-hungaro',
    description: 'Sede do Parlamento às margens do Danúbio, com cúpula neogótica.',
    lat: 47.5071,
    lng: 19.0456,
    website: 'https://www.parlament.hu/',
    phone: '+36 1 441 4000',
    address: 'Kossuth Lajos tér 1-3, 1055 Budapest, Hungria',
    googleId: 'seed-fict-hungarian-parliament',
  },
  {
    city: 'Budapest',
    name: 'Castelo de Buda',
    slug: 'castelo-de-buda',
    description: 'Complexo histórico no alto da colina de Buda, com vista do Danúbio.',
    lat: 47.4962,
    lng: 19.0396,
    website: 'https://budacastlebudapest.com/',
    phone: null,
    address: 'Szent György tér, 1014 Budapest, Hungria',
    googleId: 'seed-fict-buda-castle',
  },
  {
    city: 'Budapest',
    name: 'Termas Széchenyi',
    slug: 'termas-szechenyi',
    description: 'Complexo de banhos termais em estilo neobarroco no Parque da Cidade.',
    lat: 47.5186,
    lng: 19.0818,
    website: 'https://www.szechenyibath.hu/',
    phone: '+36 1 363 3210',
    address: 'Állatkerti krt. 9-11, 1146 Budapest, Hungria',
    googleId: 'seed-fict-szechenyi-baths',
  },
  {
    city: 'Vienna',
    name: 'Palácio de Schönbrunn',
    slug: 'palacio-de-schonbrunn',
    description: 'Residência de verão dos Habsburgo, com jardins e zoológico.',
    lat: 48.1845,
    lng: 16.3122,
    website: 'https://www.schoenbrunn.at/',
    phone: '+43 1 81113239',
    address: 'Schönbrunner Schloßstraße 47, 1130 Wien, Áustria',
    googleId: 'seed-fict-schonbrunn',
  },
  {
    city: 'Vienna',
    name: 'Catedral de Santo Estêvão',
    slug: 'catedral-de-santo-estevao',
    description: 'Catedral gótica no centro histórico de Viena.',
    lat: 48.2085,
    lng: 16.3731,
    website: 'https://www.stephanskirche.at/',
    phone: '+43 1 515523526',
    address: 'Stephansplatz 3, 1010 Wien, Áustria',
    googleId: 'seed-fict-stephansdom',
  },
  {
    city: 'Vienna',
    name: 'Palácio Belvedere',
    slug: 'palacio-belvedere',
    description: 'Palácio barroco com museu e a coleção de Klimt.',
    lat: 48.1915,
    lng: 16.3808,
    website: 'https://www.belvedere.at/',
    phone: '+43 1 795570',
    address: 'Prinz Eugen-Straße 27, 1030 Wien, Áustria',
    googleId: 'seed-fict-belvedere',
  },
  {
    city: 'Prague',
    name: 'Ponte Carlos',
    slug: 'ponte-carlos',
    description: 'Ponte histórica sobre o Moldava, com estátuas barrocas.',
    lat: 50.0865,
    lng: 14.4114,
    website: 'https://www.prague.eu/',
    phone: null,
    address: 'Karlův most, 110 00 Praha, República Tcheca',
    googleId: 'seed-fict-charles-bridge',
  },
  {
    city: 'Prague',
    name: 'Castelo de Praga',
    slug: 'castelo-de-praga',
    description: 'Complexo de castelo, catedral e palácios no alto da cidade.',
    lat: 50.0911,
    lng: 14.4016,
    website: 'https://www.hrad.cz/',
    phone: '+420 224 372 423',
    address: 'Hradčany, 119 08 Praha, República Tcheca',
    googleId: 'seed-fict-prague-castle',
  },
  {
    city: 'Prague',
    name: 'Relógio Astronômico',
    slug: 'relogio-astronomico',
    description: 'Relógio medieval na praça da Cidade Velha.',
    lat: 50.087,
    lng: 14.4208,
    website: 'https://www.prague.eu/',
    phone: null,
    address: 'Staroměstské nám., 110 00 Praha, República Tcheca',
    googleId: 'seed-fict-astronomical-clock',
  },
  {
    city: 'Bratislava',
    name: 'Castelo de Bratislava',
    slug: 'castelo-de-bratislava',
    description: 'Castelo no alto da colina, com vista do Danúbio.',
    lat: 48.1421,
    lng: 17.1005,
    website: 'https://www.bratislava-hrad.sk/',
    phone: '+421 2 5441 1444',
    address: 'Bratislavský hrad, 811 01 Bratislava, Eslováquia',
    googleId: 'seed-fict-bratislava-castle',
  },
  {
    city: 'Bratislava',
    name: 'Catedral de São Martinho',
    slug: 'catedral-de-sao-martinho',
    description: 'Catedral gótica onde eram coroados os reis da Hungria.',
    lat: 48.1419,
    lng: 17.1048,
    website: 'https://www.dom.fara.sk/',
    phone: null,
    address: 'Rudnayovo námestie 1, 811 01 Bratislava, Eslováquia',
    googleId: 'seed-fict-st-martin-bratislava',
  },
  {
    city: 'Bratislava',
    name: 'Praça Principal',
    slug: 'praca-principal-bratislava',
    description: 'Praça histórica com a Fonte de Maximiliano e cafés.',
    lat: 48.1435,
    lng: 17.1085,
    website: null,
    phone: null,
    address: 'Hlavné námestie, 811 01 Bratislava, Eslováquia',
    googleId: 'seed-fict-hlavne-namestie',
  },
];

function slugify(valor) {
  return (valor ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 160) || `lugar-${randomUUID().slice(0, 8)}`;
}

function uuidFrom(seed) {
  const h = createHash('sha1').update(seed).digest('hex');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-5${h.slice(13, 16)}-${((parseInt(h.slice(16, 18), 16) & 0x3f) | 0x80).toString(16)}${h.slice(18, 20)}-${h.slice(20, 32)}`;
}

function cityFor(lat, lng, address) {
  const a = (address ?? '').toLowerCase();
  for (const box of CITY_BOXES) {
    if (lat >= box.lat[0] && lat <= box.lat[1] && lng >= box.lng[0] && lng <= box.lng[1]) return box.name;
  }
  const byAddr = [
    ['paris', 'Paris'],
    ['versailles', 'Versailles'],
    ['roma', 'Rome'],
    ['rome', 'Rome'],
    ['milano', 'Milan'],
    ['milan', 'Milan'],
    ['pisa', 'Pisa'],
    ['barcelona', 'Barcelona'],
    ['madrid', 'Madrid'],
    ['london', 'London'],
    ['londres', 'London'],
    ['new york', 'New York'],
    ['são paulo', 'São Paulo'],
    ['sao paulo', 'São Paulo'],
    ['berlin', 'Berlin'],
    ['berlim', 'Berlin'],
    ['budapest', 'Budapest'],
    ['budapeste', 'Budapest'],
    ['vienna', 'Vienna'],
    ['wien', 'Vienna'],
    ['viena', 'Vienna'],
    ['prague', 'Prague'],
    ['praha', 'Prague'],
    ['praga', 'Prague'],
    ['bratislava', 'Bratislava'],
  ];
  for (const [needle, city] of byAddr) {
    if (a.includes(needle)) return city;
  }
  return null;
}

function displayName(row) {
  const loc = (row.location_name || '').trim();
  if (loc && loc.length >= 3 && !/^visita|^passeio|^almoço|^chegada|^caminhada|^exploração/i.test(loc)) return loc;
  return (row.location_name || row.activity_title || 'Lugar').trim();
}

async function main() {
  const mysqlConn = await mysql.createConnection(MYSQL);
  const pgClient = new pg.Client(PG);
  await pgClient.connect();

  const [rows] = await mysqlConn.execute(`
    SELECT
      ANY_VALUE(a.title) AS activity_title,
      ANY_VALUE(a.location_name) AS location_name,
      ANY_VALUE(a.location_address) AS location_address,
      ANY_VALUE(a.location_lat) AS lat,
      ANY_VALUE(a.location_lng) AS lng,
      a.google_place_id AS google_place_id,
      ANY_VALUE(a.phone) AS phone,
      ANY_VALUE(COALESCE(a.google_description, a.description)) AS description,
      ANY_VALUE(a.website) AS website,
      ANY_VALUE(a.rating_google) AS rating,
      MAX(a.reviews_count) AS reviews,
      ANY_VALUE(a.price_level) AS price_level,
      ANY_VALUE(a.duration) AS duration
    FROM travel_roteiros_activities a
    WHERE a.is_enriched = 1
      AND a.google_place_id IS NOT NULL
      AND a.location_lat IS NOT NULL
      AND TRIM(COALESCE(a.location_name, a.title)) <> ''
    GROUP BY a.google_place_id
    ORDER BY reviews DESC
    LIMIT 150
  `);

  const cities = await pgClient.query(`SELECT c.id, c.name FROM geography.cities c`);
  const cityByName = new Map(cities.rows.map((r) => [r.name, r.id]));

  const existentes = await pgClient.query(
    `SELECT external_id FROM catalog.place_external_references WHERE provider = 'google-places'`,
  );
  const idsJa = new Set(existentes.rows.map((r) => r.external_id));
  const slugsJa = new Set(
    (await pgClient.query(`SELECT slug FROM catalog.places`)).rows.map((r) => r.slug),
  );

  let importados = 0;
  let pulados = 0;
  let semCidade = 0;

  await pgClient.query('BEGIN');
  try {
    for (const row of rows) {
      const gpid = row.google_place_id;
      if (!gpid || idsJa.has(gpid)) {
        pulados += 1;
        continue;
      }
      const lat = Number(row.lat);
      const lng = Number(row.lng);
      const cityName = cityFor(lat, lng, row.location_address);
      if (!cityName || !cityByName.has(cityName)) {
        semCidade += 1;
        continue;
      }
      const name = displayName(row).slice(0, 255);
      let slug = slugify(name);
      if (slugsJa.has(slug)) slug = `${slug}-${gpid.slice(-6).toLowerCase()}`;
      const placeId = uuidFrom(`place:${gpid}`);
      const cityId = cityByName.get(cityName);
      const description = (row.description || `Ponto turístico em ${cityName}.`).toString().slice(0, 4000);
      const website = row.website && String(row.website).startsWith('http') ? String(row.website).slice(0, 500) : null;
      const phone = row.phone ? String(row.phone).slice(0, 50) : null;
      const rating = row.rating != null ? Number(row.rating) : null;
      const reviews = row.reviews != null ? Number(row.reviews) : 0;

      await pgClient.query(
        `INSERT INTO catalog.places (id, city_id, slug, name, description, latitude, longitude, website_url, phone, status)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,'active')
         ON CONFLICT (slug) DO NOTHING`,
        [placeId, cityId, slug, name, description, lat, lng, website, phone],
      );
      const existe = await pgClient.query(`SELECT id FROM catalog.places WHERE id = $1 OR slug = $2`, [placeId, slug]);
      const id = existe.rows[0]?.id;
      if (!id) {
        pulados += 1;
        continue;
      }

      await pgClient.query(
        `INSERT INTO catalog.place_translations (place_id, locale, name, description)
         VALUES ($1,'pt-BR',$2,$3)
         ON CONFLICT (place_id, locale) DO UPDATE SET name = EXCLUDED.name, description = EXCLUDED.description`,
        [id, name, description],
      );
      await pgClient.query(
        `INSERT INTO catalog.place_category_relations (place_id, category_id)
         VALUES ($1,$2) ON CONFLICT DO NOTHING`,
        [id, CATEGORIA],
      );
      if (row.location_address) {
        await pgClient.query(
          `INSERT INTO catalog.place_addresses (place_id, line1, neighborhood, postal_code, city_id)
           SELECT $1, $2, NULL, NULL, $3
           WHERE NOT EXISTS (SELECT 1 FROM catalog.place_addresses WHERE place_id = $1)`,
          [id, String(row.location_address).slice(0, 255), cityId],
        );
      }
      if (row.duration) {
        const mins = parseDuration(row.duration);
        if (mins) {
          await pgClient.query(
            `INSERT INTO catalog.place_visit_information (place_id, recommended_duration_minutes, best_time_to_visit, accessibility_information)
             SELECT $1, $2, NULL, NULL
             WHERE NOT EXISTS (SELECT 1 FROM catalog.place_visit_information WHERE place_id = $1)`,
            [id, mins],
          );
        }
      }
      const priceLevel = parsePrice(row.price_level);
      if (priceLevel != null) {
        await pgClient.query(
          `INSERT INTO catalog.place_price_information (place_id, currency, price_level, minimum_price, maximum_price)
           SELECT $1, 'EUR', $2, NULL, NULL
           WHERE NOT EXISTS (SELECT 1 FROM catalog.place_price_information WHERE place_id = $1)`,
          [id, priceLevel],
        );
      }
      await pgClient.query(
        `INSERT INTO catalog.place_external_references (place_id, provider, external_id, external_url, provider_metadata, last_synced_at)
         VALUES ($1,'google-places',$2,$3,$4::jsonb, now())
         ON CONFLICT (provider, external_id) DO NOTHING`,
        [
          id,
          gpid,
          website,
          JSON.stringify({ fonte: 'myiatrip-backend', rating, reviews }),
        ],
      );
      if (rating != null) {
        await pgClient.query(
          `INSERT INTO catalog.place_ratings_summary (place_id, average_rating, total_reviews)
           VALUES ($1,$2,$3)
           ON CONFLICT (place_id) DO UPDATE SET average_rating = EXCLUDED.average_rating, total_reviews = EXCLUDED.total_reviews`,
          [id, rating, reviews || 0],
        );
      }

      idsJa.add(gpid);
      slugsJa.add(slug);
      importados += 1;
    }

    // Fictícios / curados para CE
    let ficticios = 0;
    for (const item of FICTICIOS) {
      if (idsJa.has(item.googleId) || slugsJa.has(item.slug)) continue;
      const cityId = cityByName.get(item.city);
      if (!cityId) continue;
      const placeId = uuidFrom(`place:${item.googleId}`);
      await pgClient.query(
        `INSERT INTO catalog.places (id, city_id, slug, name, description, latitude, longitude, website_url, phone, status)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,'active')
         ON CONFLICT (slug) DO NOTHING`,
        [placeId, cityId, item.slug, item.name, item.description, item.lat, item.lng, item.website, item.phone],
      );
      const existe = await pgClient.query(`SELECT id FROM catalog.places WHERE slug = $1`, [item.slug]);
      const id = existe.rows[0]?.id;
      if (!id) continue;
      await pgClient.query(
        `INSERT INTO catalog.place_translations (place_id, locale, name, description)
         VALUES ($1,'pt-BR',$2,$3) ON CONFLICT (place_id, locale) DO UPDATE SET name = EXCLUDED.name`,
        [id, item.name, item.description],
      );
      await pgClient.query(
        `INSERT INTO catalog.place_category_relations (place_id, category_id) VALUES ($1,$2) ON CONFLICT DO NOTHING`,
        [id, CATEGORIA],
      );
      await pgClient.query(
        `INSERT INTO catalog.place_addresses (place_id, line1, neighborhood, postal_code, city_id)
         SELECT $1,$2,NULL,NULL,$3 WHERE NOT EXISTS (SELECT 1 FROM catalog.place_addresses WHERE place_id=$1)`,
        [id, item.address, cityId],
      );
      await pgClient.query(
        `INSERT INTO catalog.place_external_references (place_id, provider, external_id, external_url, provider_metadata, last_synced_at)
         VALUES ($1,'google-places',$2,$3,$4::jsonb, now())
         ON CONFLICT (provider, external_id) DO NOTHING`,
        [id, item.googleId, item.website, JSON.stringify({ fonte: 'ficticio-ce' })],
      );
      await pgClient.query(
        `INSERT INTO catalog.place_ratings_summary (place_id, average_rating, total_reviews)
         VALUES ($1, 4.6, 12000)
         ON CONFLICT (place_id) DO NOTHING`,
        [id],
      );
      idsJa.add(item.googleId);
      slugsJa.add(item.slug);
      ficticios += 1;
    }

    await pgClient.query('COMMIT');

    const total = await pgClient.query(
      `SELECT count(*)::int AS n FROM catalog.places WHERE status='active' AND name NOT LIKE 'Lugar %'`,
    );
    console.log(
      JSON.stringify(
        {
          importadosDoMysql: importados,
          ficticiosCe: ficticios,
          puladosJaExistiam: pulados,
          semCidadeMapeada: semCidade,
          lugaresAtivosReais: total.rows[0].n,
        },
        null,
        2,
      ),
    );
  } catch (erro) {
    await pgClient.query('ROLLBACK');
    throw erro;
  } finally {
    await mysqlConn.end();
    await pgClient.end();
  }
}

function parseDuration(valor) {
  const t = String(valor || '').trim().toLowerCase();
  const h = t.match(/(\d+)\s*h/);
  const m = t.match(/(\d+)\s*m/);
  let mins = 0;
  if (h) mins += Number(h[1]) * 60;
  if (m) mins += Number(m[1]);
  if (!mins && /^\d+$/.test(t)) mins = Number(t);
  return mins > 0 && mins < 24 * 60 ? mins : null;
}

function parsePrice(valor) {
  if (valor == null || valor === 'NULL') return null;
  const n = Number(String(valor).replace(/[^0-9]/g, ''));
  if (!Number.isFinite(n) || n < 0 || n > 4) return null;
  return n;
}

main().catch((erro) => {
  console.error(erro);
  process.exit(1);
});
