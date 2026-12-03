import { createHash, randomUUID } from 'node:crypto';
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { AppModule } from '../src/app.module';
import { prepararAplicacao } from '../src/common/http/preparar-aplicacao';
import { ARMAZENAMENTO, ArmazenamentoDeArquivo } from '../src/modules/identidade/domain/ports/armazenamento.port';
import { REMETENTE_DE_EMAIL } from '../src/modules/identidade/domain/ports/remetente-de-email.port';

class MemoriaArmazenamento implements ArmazenamentoDeArquivo {
  readonly objetos = new Map<string, { bytes: Buffer; mime: string }>();

  async guardar(chave: string, bytes: Buffer, mime: string): Promise<void> {
    this.objetos.set(chave, { bytes: Buffer.from(bytes), mime });
  }

  async ler(chave: string): Promise<{ bytes: Buffer; mime: string } | null> {
    return this.objetos.get(chave) ?? null;
  }

  async apagar(chave: string): Promise<void> {
    this.objetos.delete(chave);
  }
}

describe('Viagem (e2e, Postgres real)', () => {
  let app: INestApplication;
  let dados: DataSource;
  const armazenamento = new MemoriaArmazenamento();
  const enviarCodigoDeVerificacao = vi.fn().mockResolvedValue({ entregue: true });
  const enviarConvite = vi.fn().mockResolvedValue(undefined);

  beforeAll(async () => {
    process.env.RATE_LIMIT_LIMITE = '1000';
    const modulo = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(REMETENTE_DE_EMAIL)
      .useValue({ enviarCodigoDeVerificacao, enviarConvite })
      .overrideProvider(ARMAZENAMENTO)
      .useValue(armazenamento)
      .compile();
    app = modulo.createNestApplication();
    prepararAplicacao(app);
    await app.init();
    dados = modulo.get(DataSource);
  });

  afterAll(async () => {
    await app.close();
  });

  it('KAN-155: budgetCurrency segue a preferência do utilizador (EUR / BRL)', async () => {
    const marca = randomUUID().slice(0, 8);
    const paisId = randomUUID();
    const cidadeId = randomUUID();
    await dados.query(`INSERT INTO geography.countries (id, name) VALUES ($1, $2)`, [paisId, `Pais ${marca}`]);
    await dados.query(`INSERT INTO geography.cities (id, country_id, name) VALUES ($1, $2, $3)`, [cidadeId, paisId, `Cidade ${marca}`]);

    const eur = await entrar(app, enviarCodigoDeVerificacao);
    await dados.query(
      `UPDATE identity.user_preferences SET display_currency = 'EUR', follow_device_currency = false WHERE user_id = $1`,
      [eur.userId],
    );
    const viagemEur = await request(app.getHttpServer())
      .post('/v1/trips')
      .set({ Authorization: `Bearer ${eur.access}` })
      .send({
        title: `EUR ${marca}`,
        startMode: 'from_scratch',
        durationDays: 3,
        budgetAmount: 4000,
        budgetCurrency: 'BRL',
        destinations: [{ cityId: cidadeId }],
      });
    expect(viagemEur.status).toBe(201);
    expect(viagemEur.body.budgetCurrency).toBe('EUR');
    expect(viagemEur.body.budgetAmount).toBe(4000);

    const brl = await entrar(app, enviarCodigoDeVerificacao);
    await dados.query(
      `UPDATE identity.user_preferences SET display_currency = 'BRL', follow_device_currency = false WHERE user_id = $1`,
      [brl.userId],
    );
    const viagemBrl = await request(app.getHttpServer())
      .post('/v1/trips')
      .set({ Authorization: `Bearer ${brl.access}` })
      .send({
        title: `BRL ${marca}`,
        startMode: 'from_scratch',
        durationDays: 3,
        budgetAmount: 4000,
        budgetCurrency: 'EUR',
        destinations: [{ cityId: cidadeId }],
      });
    expect(viagemBrl.status).toBe(201);
    expect(viagemBrl.body.budgetCurrency).toBe('BRL');
  });

  it('KAN-157: convidado ocupa vaga de adulto (Casal+1 e 1 adulto+2 e-mails)', async () => {
    const dono = await entrar(app, enviarCodigoDeVerificacao);
    const auth = { Authorization: `Bearer ${dono.access}` };
    const marca = randomUUID().slice(0, 8);
    const paisId = randomUUID();
    const cidadeId = randomUUID();
    await dados.query(`INSERT INTO geography.countries (id, name) VALUES ($1, $2)`, [paisId, `Pais ${marca}`]);
    await dados.query(`INSERT INTO geography.cities (id, country_id, name) VALUES ($1, $2, $3)`, [cidadeId, paisId, `Cidade ${marca}`]);
    const emailCasal = `casal-${marca}@exemplo.com`;
    const emailA = `a-${marca}@exemplo.com`;
    const emailB = `b-${marca}@exemplo.com`;

    const casal = await request(app.getHttpServer())
      .post('/v1/trips')
      .set(auth)
      .send({
        title: `Casal ${marca}`,
        startMode: 'from_scratch',
        durationDays: 3,
        adultCount: 2,
        destinations: [{ cityId: cidadeId }],
        invites: [{ email: emailCasal, role: 'supreme_traveler' }],
      });
    expect(casal.status).toBe(201);
    expect(casal.body.adultCount).toBe(2);
    expect(casal.body.participants).toHaveLength(2);
    // KAN-158: convidado pendente usa Viajante N, nunca a local-part do e-mail.
    expect(casal.body.participants.map((p: { displayName: string; role: string }) => [p.displayName, p.role])).toEqual([
      ['Pessoa E2E', 'owner'],
      ['Viajante 1', 'supreme_traveler'],
    ]);
    const localCasal = emailCasal.slice(0, emailCasal.indexOf('@'));
    expect(casal.body.participants.some((p: { displayName: string }) => p.displayName === localCasal)).toBe(false);
    const convitesCasal = await dados.query(`SELECT 1 FROM travel.trip_invitations WHERE trip_id = $1`, [casal.body.id]);
    expect(convitesCasal).toHaveLength(1);

    const dois = await request(app.getHttpServer())
      .post('/v1/trips')
      .set(auth)
      .send({
        title: `Trio ${marca}`,
        startMode: 'from_scratch',
        durationDays: 2,
        adultCount: 1,
        destinations: [{ cityId: cidadeId }],
        invites: [
          { email: emailA, role: 'supreme_traveler' },
          { email: emailB, role: 'junior_assistant' },
        ],
      });
    expect(dois.status).toBe(201);
    expect(dois.body.adultCount).toBe(3);
    expect(dois.body.participants).toHaveLength(3);
    expect(dois.body.participants.map((p: { role: string | null }) => p.role).sort()).toEqual(
      ['junior_assistant', 'owner', 'supreme_traveler'].sort(),
    );
    // KAN-158: convites pendentes usam Viajante N (não a local-part).
    const locais = [emailA, emailB].map((e) => e.slice(0, e.indexOf('@')));
    expect(dois.body.participants.every((p: { displayName: string }) => !locais.includes(p.displayName))).toBe(true);
    expect(dois.body.participants.filter((p: { displayName: string }) => /^Viajante \d+$/.test(p.displayName))).toHaveLength(2);
  });

  it('KAN-156: destinations[0].cityName no idioma pedido (pt-BR / en / es)', async () => {
    const dono = await entrar(app, enviarCodigoDeVerificacao);
    const auth = { Authorization: `Bearer ${dono.access}` };
    const marca = randomUUID().slice(0, 8);
    const paisId = randomUUID();
    const cidadeId = randomUUID();
    await dados.query(`INSERT INTO geography.countries (id, name) VALUES ($1, $2)`, [paisId, `Portugal ${marca}`]);
    await dados.query(`INSERT INTO geography.cities (id, country_id, name) VALUES ($1, $2, 'Lisbon')`, [cidadeId, paisId]);
    for (const [locale, nome] of [
      ['pt-BR', 'Lisboa'],
      ['en', 'Lisbon'],
      ['es', 'Lisboa'],
    ] as const) {
      await dados.query(
        `INSERT INTO geography.geographic_translations (entity_type, entity_id, locale, translated_name)
         VALUES ('city', $1, $2, $3)
         ON CONFLICT (entity_type, entity_id, locale) DO UPDATE SET translated_name = EXCLUDED.translated_name`,
        [cidadeId, locale, nome],
      );
    }
    const criada = await request(app.getHttpServer())
      .post('/v1/trips')
      .set(auth)
      .send({ startMode: 'from_scratch', durationDays: 3, destinations: [{ cityId: cidadeId }] });
    expect(criada.status).toBe(201);
    const id = criada.body.id as string;

    const pt = await request(app.getHttpServer()).get(`/v1/trips/${id}`).query({ idioma: 'pt-BR' }).set(auth);
    expect(pt.status).toBe(200);
    expect(pt.body.destinations[0].cityName).toBe('Lisboa');
    expect(pt.body.destinations[0].name).toBe('Lisboa');

    const en = await request(app.getHttpServer()).get(`/v1/trips/${id}`).query({ idioma: 'en' }).set(auth);
    expect(en.status).toBe(200);
    expect(en.body.destinations[0].cityName).toBe('Lisbon');

    const es = await request(app.getHttpServer()).get(`/v1/trips/${id}`).query({ idioma: 'es' }).set(auth);
    expect(es.status).toBe(200);
    expect(es.body.destinations[0].cityName).toBe('Lisboa');

    // KAN-156: sem ?idioma=, Accept-Language prevalece (antes do default/perfil).
    const acceptEn = await request(app.getHttpServer()).get(`/v1/trips/${id}`).set(auth).set('Accept-Language', 'en');
    expect(acceptEn.status).toBe(200);
    expect(acceptEn.body.destinations[0].cityName).toBe('Lisbon');
    const listaAccept = await request(app.getHttpServer()).get('/v1/trips').set(auth).set('Accept-Language', 'en');
    expect(listaAccept.status).toBe(200);
    expect(
      (listaAccept.body.trips as { id: string; destinations: { cityName: string }[] }[]).find((t) => t.id === id)?.destinations[0]
        .cityName,
    ).toBe('Lisbon');

    const carteira = await request(app.getHttpServer()).get('/v1/trips').query({ idioma: 'pt-BR' }).set(auth);
    expect(carteira.status).toBe(200);
    const cartao = (carteira.body.trips as { id: string; destinations: { cityName: string }[] }[]).find((t) => t.id === id);
    expect(cartao?.destinations[0].cityName).toBe('Lisboa');
  });

  it('grava a viagem, a carteira, a capa e o orçamento, e calcula o status pelas datas', async () => {
    const dono = await entrar(app, enviarCodigoDeVerificacao);
    const outro = await entrar(app, enviarCodigoDeVerificacao);
    const auth = { Authorization: `Bearer ${dono.access}` };
    const marca = randomUUID().slice(0, 8);
    const paisId = randomUUID();
    const cidadeId = randomUUID();
    const outraCidade = randomUUID();
    await dados.query(`INSERT INTO geography.countries (id, name) VALUES ($1, $2)`, [paisId, `Pais ${marca}`]);
    await dados.query(`INSERT INTO geography.cities (id, country_id, name) VALUES ($1, $2, $3), ($4, $2, $5)`, [
      cidadeId,
      paisId,
      `Lisboa ${marca}`,
      outraCidade,
      `Porto ${marca}`,
    ]);
    const hoje = String((await dados.query<{ hoje: string }[]>(`SELECT CURRENT_DATE::text AS hoje`))[0].hoje).slice(0, 10);
    const teto = Number(
      (await dados.query<{ setting_value: number }[]>(`SELECT setting_value FROM platform.system_settings WHERE setting_key = 'trip_calendar_max_days'`))[0]
        .setting_value,
    );

    const semToken = await request(app.getHttpServer()).get('/v1/trips');
    expect(semToken.status).toBe(401);

    const criada = await request(app.getHttpServer())
      .post('/v1/trips')
      .set(auth)
      .send({
        startDate: somar(hoje, 10),
        endDate: somar(hoje, 14),
        startMode: 'suggested',
        adultCount: 2,
        childCount: 1,
        budgetAmount: 1200,
        budgetCurrency: 'brl',
        destinations: [
          { cityId: cidadeId },
          { cityId: outraCidade },
        ],
      });
    expect(criada.status).toBe(201);
    expect(criada.body).toMatchObject({
      title: `Lisboa ${marca} e Porto ${marca}`,
      status: 'upcoming',
      daysUntil: 10,
      dayCount: 5,
      durationDays: null,
      budgetAmount: 1200,
      budgetCurrency: 'BRL',
      adultCount: 2,
      childCount: 1,
      hasCover: false,
      visibility: 'private',
      destinationCount: 2,
      numParadas: 0,
    });
    expect(JSON.stringify(criada.body)).not.toContain('storage');
    expect(criada.body.destinations.map((item: { name: string; sortOrder: number }) => [item.sortOrder, item.name])).toEqual([
      [0, `Lisboa ${marca}`],
      [1, `Porto ${marca}`],
    ]);
    expect(criada.body.view).toEqual({ itinerary: true, edit: true, expenses: true, documents: true });
    expect(criada.body.participants.map((item: { displayName: string; partyKind: string; role: string | null; userId: string | null; joined: boolean }) => [item.displayName, item.partyKind, item.role, item.userId, item.joined])).toEqual([
      ['Pessoa E2E', 'adult', 'owner', dono.userId, true],
      ['Viajante 1', 'adult', 'supreme_traveler', null, false],
      ['Viajante 2', 'child', null, null, false],
    ]);

    const tarde = await request(app.getHttpServer())
      .post('/v1/trips')
      .set(auth)
      .send({
        title: `Tarde ${marca}`,
        startDate: somar(hoje, 20),
        endDate: somar(hoje, 22),
        startMode: 'from_scratch',
        destinations: [{ cityId: cidadeId }],
      });
    expect(tarde.status).toBe(201);

    const rascunho = await request(app.getHttpServer())
      .post('/v1/trips')
      .set(auth)
      .send({
        durationDays: 4,
        startMode: 'from_scratch',
        destinations: [{ customName: `Praia ${marca}` }],
      });
    expect(rascunho.status).toBe(201);
    expect(rascunho.body).toMatchObject({ title: `Praia ${marca}`, status: 'draft', startDate: null, dayCount: 4 });

    const longa = await request(app.getHttpServer())
      .post('/v1/trips')
      .set(auth)
      .send({
        startDate: somar(hoje, 40),
        endDate: somar(hoje, 54),
        startMode: 'from_scratch',
        destinations: [{ cityId: cidadeId }],
      });
    expect(longa.status).toBe(201);
    expect(longa.body.dayCount).toBe(15);

    expect(
      (await request(app.getHttpServer()).post('/v1/trips').set(auth).send({ durationDays: 15, startMode: 'suggested', destinations: [{ customName: 'Longe' }] })).body.message,
    ).toBe('Viagens com mais de 14 dias começam do zero.');
    expect(
      (
        await request(app.getHttpServer())
          .post('/v1/trips')
          .set(auth)
          .send({ startDate: somar(hoje, 1), endDate: somar(hoje, teto + 1), startMode: 'from_scratch', destinations: [{ cityId: cidadeId }] })
      ).status,
    ).toBe(400);
    expect((await request(app.getHttpServer()).post('/v1/trips').set(auth).send({ startDate: '2000-01-01', endDate: '2000-01-03', startMode: 'from_scratch', destinations: [{ cityId: cidadeId }] })).status).toBe(400);
    // KAN-155: só valor sem moeda usa a preferência do perfil (não 400).
    const soValor = await request(app.getHttpServer())
      .post('/v1/trips')
      .set(auth)
      .send({ startDate: somar(hoje, 2), endDate: somar(hoje, 4), startMode: 'from_scratch', budgetAmount: 10, destinations: [{ cityId: cidadeId }] });
    expect(soValor.status).toBe(201);
    expect(soValor.body.budgetAmount).toBe(10);
    expect(soValor.body.budgetCurrency).toBeTruthy();
    // moeda só sem valor → 400; moeda inventada sem preferência a sobrescrever.
    expect((await request(app.getHttpServer()).post('/v1/trips').set(auth).send({ durationDays: 2, startMode: 'from_scratch', budgetCurrency: 'BRL', destinations: [{ customName: 'Lugar' }] })).body.message).toBe('Informe o valor e a moeda do orçamento.');
    await dados.query(`UPDATE identity.user_preferences SET display_currency = '' WHERE user_id = $1`, [dono.userId]);
    expect((await request(app.getHttpServer()).post('/v1/trips').set(auth).send({ durationDays: 2, startMode: 'from_scratch', budgetAmount: 10, budgetCurrency: 'ZZZ', destinations: [{ customName: 'Lugar' }] })).body.message).toBe('Escolha uma moeda ativa.');
    expect((await request(app.getHttpServer()).post('/v1/trips').set(auth).send({ durationDays: 2, startMode: 'from_scratch', destinations: [] })).body.message).toBe('Escolha ao menos um destino.');
    expect((await request(app.getHttpServer()).post('/v1/trips').set(auth).send({ durationDays: 2, startMode: 'from_scratch', destinations: [{ cityId: randomUUID() }] })).body.message).toBe('Cidade não encontrada.');

    const foto = Buffer.from('bytes-da-capa');
    const capa = await request(app.getHttpServer()).post(`/v1/trips/${criada.body.id}/cover`).set(auth).attach('arquivo', foto, { filename: 'capa.jpg', contentType: 'image/jpeg' });
    expect(capa.status).toBe(201);
    expect(capa.body.hasCover).toBe(true);
    expect(JSON.stringify(capa.body)).not.toContain('viagens/');
    const baixada = await request(app.getHttpServer()).get(`/v1/trips/${criada.body.id}/cover`).set(auth);
    expect(baixada.status).toBe(200);
    expect(baixada.body).toEqual(foto);
    expect((await request(app.getHttpServer()).post(`/v1/trips/${criada.body.id}/cover`).set(auth).attach('arquivo', Buffer.from('x'), { filename: 'a.txt', contentType: 'text/plain' })).status).toBe(400);

    const carteira = await request(app.getHttpServer()).get('/v1/trips').set(auth);
    expect(carteira.body.counts).toEqual({ all: 5, upcoming: 4, drafts: 1 });
    const titulos = (carteira.body.trips as { title: string }[]).map((item) => item.title);
    expect(titulos).toEqual(expect.arrayContaining([
      `Lisboa ${marca} e Porto ${marca}`,
      `Tarde ${marca}`,
      soValor.body.title,
      longa.body.title,
      `Praia ${marca}`,
    ]));
    expect(titulos).toHaveLength(5);
    const proximas = await request(app.getHttpServer()).get('/v1/trips').query({ filtro: 'proximas' }).set(auth);
    expect(proximas.body.trips).toHaveLength(4);
    expect(proximas.body.trips.every((item: { status: string }) => item.status === 'upcoming' || item.status === 'happening')).toBe(true);
    const rascunhos = await request(app.getHttpServer()).get('/v1/trips').query({ filtro: 'rascunhos' }).set(auth);
    expect(rascunhos.body.trips.map((item: { id: string }) => item.id)).toEqual([rascunho.body.id]);
    expect((await request(app.getHttpServer()).get('/v1/trips').query({ filtro: 'concluidas' }).set(auth)).status).toBe(400);

    expect((await request(app.getHttpServer()).get(`/v1/trips/${criada.body.id}`).set('Authorization', `Bearer ${outro.access}`)).status).toBe(404);

    const linhas = await dados.query<{ title: string; budget_amount: string; budget_currency: string; cover_storage_key: string }[]>(
      `SELECT title, budget_amount::text, budget_currency, cover_storage_key FROM travel.trips WHERE id = $1`,
      [criada.body.id],
    );
    expect(linhas[0].title).toBe(`Lisboa ${marca} e Porto ${marca}`);
    expect(Number(linhas[0].budget_amount)).toBe(1200);
    expect(linhas[0].budget_currency.trim()).toBe('BRL');
    expect(linhas[0].cover_storage_key.startsWith(`viagens/${criada.body.id}/`)).toBe(true);
    const destinos = await dados.query<{ sort_order: number; city_id: string }[]>(
      `SELECT sort_order, city_id FROM travel.trip_destinations WHERE trip_id = $1 ORDER BY sort_order`,
      [criada.body.id],
    );
    expect(destinos.map((item) => item.city_id)).toEqual([cidadeId, outraCidade]);

    const visita = await dados.query<{ id: string }[]>(
      `SELECT id FROM identity.user_visited_countries WHERE user_id = $1 AND country_id = $2`,
      [dono.userId, paisId],
    );
    expect(visita).toEqual([]);
    const mapa = await request(app.getHttpServer()).get('/v1/me/visits').set(auth);
    expect(mapa.body.paisesPlanejados).toBe(1);
  });

  it('grava Viajante N, devolve a visão de cada papel e esconde quem saiu', async () => {
    const dono = await entrar(app, enviarCodigoDeVerificacao);
    const supremo = await entrar(app, enviarCodigoDeVerificacao);
    const experiente = await entrar(app, enviarCodigoDeVerificacao);
    const junior = await entrar(app, enviarCodigoDeVerificacao);
    const fora = await entrar(app, enviarCodigoDeVerificacao);
    const auth = { Authorization: `Bearer ${dono.access}` };
    const marca = randomUUID().slice(0, 8);
    const paisId = randomUUID();
    const cidadeId = randomUUID();
    await dados.query(`INSERT INTO geography.countries (id, name) VALUES ($1, $2)`, [paisId, `Pais ${marca}`]);
    await dados.query(`INSERT INTO geography.cities (id, country_id, name) VALUES ($1, $2, $3)`, [cidadeId, paisId, `Cidade ${marca}`]);
    const hoje = String((await dados.query<{ hoje: string }[]>(`SELECT CURRENT_DATE::text AS hoje`))[0].hoje).slice(0, 10);

    const criada = await request(app.getHttpServer())
      .post('/v1/trips')
      .set(auth)
      .send({
        title: `Grupo ${marca}`,
        startDate: somar(hoje, 3),
        endDate: somar(hoje, 5),
        startMode: 'from_scratch',
        adultCount: 2,
        childCount: 1,
        destinations: [{ cityId: cidadeId }],
      });
    expect(criada.status).toBe(201);
    const linhas = await dados.query<{ display_name: string; party_kind: string; role: string | null; user_id: string | null; joined_at: Date | null }[]>(
      `SELECT display_name, party_kind::text, role::text, user_id, joined_at
       FROM travel.trip_participants WHERE trip_id = $1 ORDER BY created_at`,
      [criada.body.id],
    );
    expect(linhas).toEqual([
      expect.objectContaining({ display_name: 'Pessoa E2E', party_kind: 'adult', role: 'owner', user_id: dono.userId }),
      expect.objectContaining({ display_name: 'Viajante 1', party_kind: 'adult', role: 'supreme_traveler', user_id: null, joined_at: null }),
      expect.objectContaining({ display_name: 'Viajante 2', party_kind: 'child', role: null, user_id: null, joined_at: null }),
    ]);
    expect(linhas[0].joined_at).not.toBeNull();

    const viajante = criada.body.participants.find((item: { displayName: string }) => item.displayName === 'Viajante 1');
    const renomeado = await request(app.getHttpServer()).patch(`/v1/trips/${criada.body.id}/participants/${viajante.id}`).set(auth).send({ displayName: 'Ana' });
    expect(renomeado.status).toBe(200);
    expect(renomeado.body.participants.map((item: { displayName: string }) => item.displayName)).toContain('Ana');
    expect((await request(app.getHttpServer()).patch(`/v1/trips/${criada.body.id}/participants/${viajante.id}`).set(auth).send({ displayName: 'pessoa e2e' })).status).toBe(409);
    expect((await request(app.getHttpServer()).patch(`/v1/trips/${criada.body.id}/participants/${viajante.id}`).set(auth).send({ displayName: '   ' })).status).toBe(400);

    await dados.query(
      `INSERT INTO travel.trip_participants (trip_id, user_id, display_name, party_kind, role, joined_at)
       VALUES ($1, $2, 'Supremo', 'adult'::travel.party_kind, 'supreme_traveler'::travel.participant_role, now()),
              ($1, $3, 'Experiente', 'adult'::travel.party_kind, 'experienced_traveler'::travel.participant_role, now()),
              ($1, $4, 'Junior', 'adult'::travel.party_kind, 'junior_assistant'::travel.participant_role, now())`,
      [criada.body.id, supremo.userId, experiente.userId, junior.userId],
    );

    const vistaSupremo = await request(app.getHttpServer()).get(`/v1/trips/${criada.body.id}`).set('Authorization', `Bearer ${supremo.access}`);
    expect(vistaSupremo.status).toBe(200);
    expect(vistaSupremo.body.view).toEqual({ itinerary: true, edit: true, expenses: true, documents: true });

    const vistaExperiente = await request(app.getHttpServer()).get(`/v1/trips/${criada.body.id}`).set('Authorization', `Bearer ${experiente.access}`);
    expect(vistaExperiente.status).toBe(200);
    expect(vistaExperiente.body.view).toEqual({ itinerary: true, edit: true, expenses: true, documents: true });
    const carteiraExperiente = await request(app.getHttpServer()).get('/v1/trips').set('Authorization', `Bearer ${experiente.access}`);
    expect(carteiraExperiente.body.trips.map((item: { id: string }) => item.id)).toContain(criada.body.id);
    expect(carteiraExperiente.body.counts.all).toBe(1);

    const vistaJunior = await request(app.getHttpServer()).get(`/v1/trips/${criada.body.id}`).set('Authorization', `Bearer ${junior.access}`);
    expect(vistaJunior.body.view).toEqual({ itinerary: true, edit: false, expenses: false, documents: true });
    const foto = Buffer.from('capa-do-junior');
    const capaJunior = await request(app.getHttpServer())
      .post(`/v1/trips/${criada.body.id}/cover`)
      .set('Authorization', `Bearer ${junior.access}`)
      .attach('arquivo', foto, { filename: 'capa.jpg', contentType: 'image/jpeg' });
    expect(capaJunior.status).toBe(403);
    expect(capaJunior.body.message).toBe('Você não pode editar esta viagem.');
    expect((await request(app.getHttpServer()).patch(`/v1/trips/${criada.body.id}/participants/${viajante.id}`).set('Authorization', `Bearer ${junior.access}`).send({ displayName: 'Outro' })).status).toBe(403);

    await dados.query(`UPDATE travel.trip_participants SET removed_at = now() WHERE trip_id = $1 AND user_id = $2`, [criada.body.id, junior.userId]);
    expect((await request(app.getHttpServer()).get(`/v1/trips/${criada.body.id}`).set('Authorization', `Bearer ${junior.access}`)).status).toBe(404);
    const carteiraJunior = await request(app.getHttpServer()).get('/v1/trips').set('Authorization', `Bearer ${junior.access}`);
    expect(carteiraJunior.body.trips).toEqual([]);
    expect(carteiraJunior.body.counts).toEqual({ all: 0, upcoming: 0, drafts: 0 });
    expect((await request(app.getHttpServer()).get(`/v1/trips/${criada.body.id}`).set('Authorization', `Bearer ${fora.access}`)).status).toBe(404);
    expect((await request(app.getHttpServer()).get(`/v1/trips/${criada.body.id}`).set(auth)).status).toBe(200);
  });

  it('envia o convite no e-mail de quem entra, aceita uma vez e recusa o outro', async () => {
    const dono = await entrar(app, enviarCodigoDeVerificacao);
    const convidado = await entrar(app, enviarCodigoDeVerificacao);
    const fora = await entrar(app, enviarCodigoDeVerificacao);
    const auth = { Authorization: `Bearer ${dono.access}` };
    await dados.query(`UPDATE identity.user_preferences SET locale = 'es', follow_device_locale = false WHERE user_id = $1`, [dono.userId]);
    await dados.query(`UPDATE identity.user_preferences SET locale = 'en', follow_device_locale = false WHERE user_id = $1`, [convidado.userId]);
    const marca = randomUUID().slice(0, 8);
    const emailNovo = `novo-${marca}@exemplo.com`;
    const paisId = randomUUID();
    const cidadeId = randomUUID();
    await dados.query(`INSERT INTO geography.countries (id, name) VALUES ($1, $2)`, [paisId, `Pais ${marca}`]);
    await dados.query(`INSERT INTO geography.cities (id, country_id, name) VALUES ($1, $2, $3)`, [cidadeId, paisId, `Cidade ${marca}`]);
    const hoje = String((await dados.query<{ hoje: string }[]>(`SELECT CURRENT_DATE::text AS hoje`))[0].hoje).slice(0, 10);
    const chamadas = enviarConvite.mock.calls.length;

    const criada = await request(app.getHttpServer())
      .post('/v1/trips')
      .set(auth)
      .send({
        title: `Convite ${marca}`,
        startDate: somar(hoje, 4),
        endDate: somar(hoje, 6),
        startMode: 'from_scratch',
        destinations: [{ cityId: cidadeId }],
        invites: [
          { email: convidado.email, role: 'experienced_traveler' },
          { email: emailNovo, role: 'junior_assistant' },
        ],
      });
    expect(criada.status).toBe(201);
    const envios = enviarConvite.mock.calls.slice(chamadas).map((chamada) => chamada[0] as { paraEmail: string; token: string; idioma: { valor: string } });
    expect(envios.map((item) => [item.paraEmail, item.idioma.valor])).toEqual([
      [convidado.email, 'en'],
      [emailNovo, 'es'],
    ]);
    expect(JSON.stringify(criada.body)).not.toContain(envios[0].token);
    const localConvidado = convidado.email.slice(0, convidado.email.indexOf('@'));
    const localNovo = `novo-${marca}`;
    expect(criada.body.participants.map((item: { displayName: string }) => item.displayName)).not.toEqual(
      expect.arrayContaining([localConvidado, localNovo]),
    );
    expect(criada.body.participants.map((item: { displayName: string; role: string | null; joined: boolean }) => [item.displayName, item.role, item.joined])).toEqual(
      expect.arrayContaining([
        ['Pessoa E2E', 'owner', true],
        ['Viajante 1', 'experienced_traveler', false],
        ['Viajante 2', 'junior_assistant', false],
      ]),
    );

    const linhas = await dados.query<{ invited_email: string; role: string; status: string; invited_user_id: string | null; token_hash: string; opened_at: Date | null; channel: string }[]>(
      `SELECT i.invited_email, i.role::text, i.status::text, i.invited_user_id, i.channel::text, tok.token_hash, tok.opened_at
       FROM travel.trip_invitations i
       JOIN travel.trip_invitation_tokens tok ON tok.invitation_id = i.id
       WHERE i.trip_id = $1
       ORDER BY i.invited_email`,
      [criada.body.id],
    );
    const doConvidado = envios.find((item) => item.paraEmail === convidado.email);
    const doNovo = envios.find((item) => item.paraEmail === emailNovo);
    expect(linhas).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          invited_email: convidado.email,
          role: 'experienced_traveler',
          status: 'pending',
          invited_user_id: convidado.userId,
          channel: 'email',
          token_hash: createHash('sha256').update(doConvidado?.token ?? '').digest('hex'),
          opened_at: null,
        }),
        expect.objectContaining({
          invited_email: emailNovo,
          role: 'junior_assistant',
          status: 'pending',
          invited_user_id: null,
          channel: 'email',
          token_hash: createHash('sha256').update(doNovo?.token ?? '').digest('hex'),
          opened_at: null,
        }),
      ]),
    );
    expect(linhas).toHaveLength(2);

    expect((await request(app.getHttpServer()).post('/v1/invitations/open').set('Authorization', `Bearer ${fora.access}`).send({ token: doConvidado?.token })).body.message).toBe('Este convite é de outra pessoa.');
    const aberto = await request(app.getHttpServer()).post('/v1/invitations/open').set('Authorization', `Bearer ${convidado.access}`).send({ token: doConvidado?.token });
    expect(aberto.body).toEqual({ tripId: criada.body.id, tripTitle: `Convite ${marca}`, role: 'experienced_traveler', status: 'pending' });
    const depois = await dados.query<{ opened_at: Date | null }[]>(
      `SELECT opened_at FROM travel.trip_invitation_tokens WHERE token_hash = $1`,
      [createHash('sha256').update(doConvidado?.token ?? '').digest('hex')],
    );
    expect(depois[0].opened_at).not.toBeNull();
    expect((await request(app.getHttpServer()).post('/v1/invitations/open').set('Authorization', `Bearer ${fora.access}`).send({ token: doConvidado?.token })).status).toBe(403);

    const aceita = await request(app.getHttpServer()).post('/v1/invitations/accept').set('Authorization', `Bearer ${convidado.access}`).send({ token: doConvidado?.token });
    expect(aceita.status).toBe(201);
    expect(aceita.body.view).toEqual({ itinerary: true, edit: true, expenses: true, documents: true });
    // KAN-158: após accept, displayName = nome do perfil (sufixo se colidir com o dono).
    const aceito = aceita.body.participants.find((p: { userId: string | null }) => p.userId === convidado.userId);
    expect(aceito?.displayName).toMatch(/^Pessoa E2E( \d+)?$/);
    expect(aceito?.displayName).not.toBe(localConvidado);
    expect(aceito?.joined).toBe(true);
    expect((await request(app.getHttpServer()).post('/v1/invitations/accept').set('Authorization', `Bearer ${convidado.access}`).send({ token: doConvidado?.token })).body.message).toBe('Este convite já foi usado.');

    const novo = await entrar(app, enviarCodigoDeVerificacao, emailNovo);
    const recusa = await request(app.getHttpServer()).post('/v1/invitations/decline').set('Authorization', `Bearer ${novo.access}`).send({ token: doNovo?.token });
    expect(recusa.body).toEqual({ status: 'declined' });
    expect((await request(app.getHttpServer()).get(`/v1/trips/${criada.body.id}`).set('Authorization', `Bearer ${novo.access}`)).status).toBe(404);
    const recusada = await dados.query<{ status: string; removed_at: Date | null }[]>(
      `SELECT i.status::text, p.removed_at
       FROM travel.trip_invitations i
       JOIN travel.trip_participants p ON p.id = i.participant_id
       WHERE i.trip_id = $1 AND i.invited_email = $2`,
      [criada.body.id, emailNovo],
    );
    expect(recusada[0].status).toBe('declined');
    expect(recusada[0].removed_at).not.toBeNull();

    const emailJunior = `junior-${marca}@exemplo.com`;
    const conviteJunior = await request(app.getHttpServer()).post(`/v1/trips/${criada.body.id}/invitations`).set('Authorization', `Bearer ${convidado.access}`).send({ email: emailJunior, role: 'junior_assistant' });
    expect(conviteJunior.status).toBe(201);
    const tokenJunior = enviarConvite.mock.calls.at(-1)?.[0].token as string;
    const junior = await entrar(app, enviarCodigoDeVerificacao, emailJunior);
    expect((await request(app.getHttpServer()).post('/v1/invitations/accept').set('Authorization', `Bearer ${junior.access}`).send({ token: tokenJunior })).status).toBe(201);
    expect((await request(app.getHttpServer()).post(`/v1/trips/${criada.body.id}/invitations`).set('Authorization', `Bearer ${junior.access}`).send({ email: `outro-${marca}@exemplo.com`, role: 'experienced_traveler' })).body.message).toBe('Você não pode convidar para esta viagem.');
    expect((await request(app.getHttpServer()).post('/v1/trips').set(auth).send({ durationDays: 2, startMode: 'from_scratch', destinations: [{ customName: 'Lugar' }], invites: [{ email: 'sem-arroba', role: 'experienced_traveler' }] })).body.message).toBe('Digite um e-mail válido.');
  });

  it('só o dono muda papel e passa a posse; dono e supremo removem', async () => {
    const dono = await entrar(app, enviarCodigoDeVerificacao);
    const experiente = await entrar(app, enviarCodigoDeVerificacao);
    const supremo = await entrar(app, enviarCodigoDeVerificacao);
    const auth = { Authorization: `Bearer ${dono.access}` };
    const marca = randomUUID().slice(0, 8);
    const paisId = randomUUID();
    const cidadeId = randomUUID();
    await dados.query(`INSERT INTO geography.countries (id, name) VALUES ($1, $2)`, [paisId, `Pais ${marca}`]);
    await dados.query(`INSERT INTO geography.cities (id, country_id, name) VALUES ($1, $2, $3)`, [cidadeId, paisId, `Cidade ${marca}`]);
    const hoje = String((await dados.query<{ hoje: string }[]>(`SELECT CURRENT_DATE::text AS hoje`))[0].hoje).slice(0, 10);
    const criada = await request(app.getHttpServer())
      .post('/v1/trips')
      .set(auth)
      .send({ title: `Posse ${marca}`, startDate: somar(hoje, 2), endDate: somar(hoje, 4), startMode: 'from_scratch', childCount: 1, destinations: [{ cityId: cidadeId }], invites: [{ email: experiente.email, role: 'experienced_traveler' }, { email: supremo.email, role: 'supreme_traveler' }] });
    expect(criada.status).toBe(201);
    const tokens = enviarConvite.mock.calls.slice(-2).map((chamada) => chamada[0] as { paraEmail: string; token: string });
    for (const pessoa of [experiente, supremo]) {
      const token = tokens.find((item) => item.paraEmail === pessoa.email)?.token;
      expect((await request(app.getHttpServer()).post('/v1/invitations/accept').set('Authorization', `Bearer ${pessoa.access}`).send({ token })).status).toBe(201);
    }
    const ficha = await request(app.getHttpServer()).get(`/v1/trips/${criada.body.id}`).set(auth);
    const crianca = ficha.body.participants.find((item: { partyKind: string }) => item.partyKind === 'child');
    const linhaExperiente = ficha.body.participants.find((item: { userId: string | null }) => item.userId === experiente.userId);
    const linhaSupremo = ficha.body.participants.find((item: { userId: string | null }) => item.userId === supremo.userId);
    expect((await request(app.getHttpServer()).patch(`/v1/trips/${criada.body.id}/participants/${crianca.id}/role`).set(auth).send({ role: 'junior_assistant' })).body.message).toBe('O papel da criança sem conta não foi nomeado.');
    expect((await request(app.getHttpServer()).patch(`/v1/trips/${criada.body.id}/participants/${linhaSupremo.id}/role`).set('Authorization', `Bearer ${experiente.access}`).send({ role: 'junior_assistant' })).body.message).toBe('Só o dono altera o papel.');
    expect((await request(app.getHttpServer()).post(`/v1/trips/${criada.body.id}/ownership`).set('Authorization', `Bearer ${experiente.access}`).send({ participantId: linhaSupremo.id })).body.message).toBe('Só o dono passa a posse.');
    const rebaixado = await request(app.getHttpServer()).patch(`/v1/trips/${criada.body.id}/participants/${linhaExperiente.id}/role`).set(auth).send({ role: 'junior_assistant' });
    expect(rebaixado.status).toBe(200);
    const vista = await request(app.getHttpServer()).get(`/v1/trips/${criada.body.id}`).set('Authorization', `Bearer ${experiente.access}`);
    expect(vista.body.view).toEqual({ itinerary: true, edit: false, expenses: false, documents: true });
    expect((await request(app.getHttpServer()).patch(`/v1/trips/${criada.body.id}/participants/${linhaExperiente.id}/role`).set(auth).send({ role: 'experienced_traveler' })).status).toBe(200);
    expect((await request(app.getHttpServer()).delete(`/v1/trips/${criada.body.id}/participants/${linhaSupremo.id}`).set('Authorization', `Bearer ${experiente.access}`)).body.message).toBe('Você não pode remover esta pessoa.');
    expect((await request(app.getHttpServer()).delete(`/v1/trips/${criada.body.id}/participants/${linhaExperiente.id}`).set('Authorization', `Bearer ${supremo.access}`)).status).toBe(200);
    expect((await request(app.getHttpServer()).get(`/v1/trips/${criada.body.id}`).set('Authorization', `Bearer ${experiente.access}`)).status).toBe(404);
    expect((await request(app.getHttpServer()).post(`/v1/trips/${criada.body.id}/leave`).set(auth)).body.message).toBe('O dono não sai da viagem. Passe a posse antes.');
    const posse = await request(app.getHttpServer()).post(`/v1/trips/${criada.body.id}/ownership`).set(auth).send({ participantId: linhaSupremo.id });
    expect(posse.status).toBe(201);
    expect(posse.body.participants.find((item: { userId: string }) => item.userId === dono.userId).role).toBe('supreme_traveler');
    expect(posse.body.participants.find((item: { userId: string }) => item.userId === supremo.userId).role).toBe('owner');
    const transferencia = await dados.query<{ from_user_id: string; to_user_id: string; owner_user_id: string }[]>(
      `SELECT t.from_user_id, t.to_user_id, v.owner_user_id
       FROM travel.trip_ownership_transfers t
       JOIN travel.trips v ON v.id = t.trip_id
       WHERE t.trip_id = $1`,
      [criada.body.id],
    );
    expect(transferencia).toEqual([expect.objectContaining({ from_user_id: dono.userId, to_user_id: supremo.userId, owner_user_id: supremo.userId })]);
    expect((await request(app.getHttpServer()).post(`/v1/trips/${criada.body.id}/leave`).set(auth)).body).toEqual({ status: 'left' });
    expect((await request(app.getHttpServer()).get(`/v1/trips/${criada.body.id}`).set(auth)).status).toBe(404);
    expect((await request(app.getHttpServer()).post(`/v1/trips/${criada.body.id}/leave`).set('Authorization', `Bearer ${supremo.access}`)).body.message).toBe('O dono não sai da viagem. Passe a posse antes.');
  });

  it('clona a viagem pública com o roteiro e sem gasto nem documento', async () => {
    const dono = await entrar(app, enviarCodigoDeVerificacao);
    const outro = await entrar(app, enviarCodigoDeVerificacao);
    const auth = { Authorization: `Bearer ${dono.access}` };
    const marca = randomUUID().slice(0, 8);
    const paisId = randomUUID();
    const cidadeId = randomUUID();
    await dados.query(`INSERT INTO geography.countries (id, name) VALUES ($1, $2)`, [paisId, `Pais ${marca}`]);
    await dados.query(`INSERT INTO geography.cities (id, country_id, name) VALUES ($1, $2, $3)`, [cidadeId, paisId, `Cidade ${marca}`]);
    const hoje = String((await dados.query<{ hoje: string }[]>(`SELECT CURRENT_DATE::text AS hoje`))[0].hoje).slice(0, 10);
    const criada = await request(app.getHttpServer())
      .post('/v1/trips')
      .set(auth)
      .send({ title: `Publica ${marca}`, startDate: somar(hoje, 6), endDate: somar(hoje, 8), startMode: 'from_scratch', budgetAmount: 80, budgetCurrency: 'BRL', destinations: [{ cityId: cidadeId }] });
    expect((await request(app.getHttpServer()).post(`/v1/trips/${criada.body.id}/clone`).set('Authorization', `Bearer ${outro.access}`)).body.message).toBe('Esta viagem é privada.');
    await dados.query(
      `INSERT INTO travel.trip_participants (trip_id, user_id, display_name, party_kind, role, joined_at)
       VALUES ($1, $2, 'Outro', 'adult'::travel.party_kind, 'experienced_traveler'::travel.participant_role, now())`,
      [criada.body.id, outro.userId],
    );
    expect((await request(app.getHttpServer()).patch(`/v1/trips/${criada.body.id}/visibility`).set('Authorization', `Bearer ${outro.access}`).send({ visibility: 'public' })).body.message).toBe('Só o dono publica a viagem.');
    expect((await request(app.getHttpServer()).patch(`/v1/trips/${criada.body.id}/visibility`).set(auth).send({ visibility: 'public' })).body.visibility).toBe('public');
    const roteiro = await dados.query<{ id: string }[]>(
      `INSERT INTO itinerary.trip_itineraries (trip_id, title, is_active, created_by_user_id) VALUES ($1, 'Roteiro', true, $2) RETURNING id`,
      [criada.body.id, dono.userId],
    );
    const destino = await dados.query<{ id: string }[]>(`SELECT id FROM travel.trip_destinations WHERE trip_id = $1`, [criada.body.id]);
    const dia = await dados.query<{ id: string }[]>(
      `INSERT INTO itinerary.itinerary_days (itinerary_id, trip_destination_id, day_number, title) VALUES ($1, $2, 1, 'Dia 1') RETURNING id`,
      [roteiro[0].id, destino[0].id],
    );
    const parada = await dados.query<{ id: string }[]>(
      `INSERT INTO itinerary.itinerary_stops (itinerary_day_id, title, sort_order, start_time, duration_minutes) VALUES ($1, 'Miradouro', 0, '09:00', 60) RETURNING id`,
      [dia[0].id],
    );
    await dados.query(
      `INSERT INTO itinerary.itinerary_stops (itinerary_day_id, title, sort_order) VALUES ($1, 'Almoço', 1)`,
      [dia[0].id],
    );
    await dados.query(
      `INSERT INTO itinerary.itinerary_transfers (itinerary_day_id, from_stop_id, to_stop_id, transport_type, duration_seconds) VALUES ($1, $2, (SELECT id FROM itinerary.itinerary_stops WHERE itinerary_day_id = $1 AND sort_order = 1), 'walk', 600)`,
      [dia[0].id, parada[0].id],
    );
    const fichaComParadas = await request(app.getHttpServer()).get(`/v1/trips/${criada.body.id}`).set(auth);
    expect(fichaComParadas.status).toBe(200);
    expect(fichaComParadas.body.numParadas).toBe(2);
    const carteiraComParadas = await request(app.getHttpServer()).get('/v1/trips').set(auth);
    expect(carteiraComParadas.status).toBe(200);
    expect((carteiraComParadas.body.trips as { id: string; numParadas: number }[]).find((t) => t.id === criada.body.id)?.numParadas).toBe(2);
    const categoria = await dados.query<{ id: string }[]>(`SELECT id FROM finance.expense_categories WHERE slug = 'alimentacao'`);
    const participante = await dados.query<{ id: string }[]>(`SELECT id FROM travel.trip_participants WHERE trip_id = $1 AND role = 'owner'`, [criada.body.id]);
    await dados.query(
      `INSERT INTO finance.expenses (trip_id, created_by_user_id, paid_by_participant_id, category_id, title, amount_original, currency_original, fx_rate_date, context)
       VALUES ($1, $2, $3, $4, 'Jantar', 40, 'BRL', $5, 'on_trip')`,
      [criada.body.id, dono.userId, participante[0].id, categoria[0].id, hoje],
    );
    await dados.query(
      `INSERT INTO organization.trip_documents (trip_id, uploaded_by_user_id, name, storage_key) VALUES ($1, $2, 'Passagem', $3)`,
      [criada.body.id, dono.userId, `viagens/${criada.body.id}/doc`],
    );
    const clone = await request(app.getHttpServer()).post(`/v1/trips/${criada.body.id}/clone`).set('Authorization', `Bearer ${outro.access}`);
    expect(clone.status).toBe(201);
    expect(clone.body.visibility).toBe('private');
    expect(clone.body.title).toBe(`Publica ${marca}`);
    expect(clone.body.numParadas).toBe(2);
    const copia = await dados.query<{ original_trip_id: string; stop_title: string; transport_type: string; gastos: string; documentos: string }[]>(
      `SELECT c.original_trip_id,
              (SELECT s.title FROM itinerary.itinerary_stops s
                JOIN itinerary.itinerary_days d ON d.id = s.itinerary_day_id
                JOIN itinerary.trip_itineraries i ON i.id = d.itinerary_id
                WHERE i.trip_id = c.cloned_trip_id AND s.sort_order = 0) AS stop_title,
              (SELECT t.transport_type FROM itinerary.itinerary_transfers t
                JOIN itinerary.itinerary_days d ON d.id = t.itinerary_day_id
                JOIN itinerary.trip_itineraries i ON i.id = d.itinerary_id
                WHERE i.trip_id = c.cloned_trip_id) AS transport_type,
              (SELECT count(*)::text FROM finance.expenses e WHERE e.trip_id = c.cloned_trip_id) AS gastos,
              (SELECT count(*)::text FROM organization.trip_documents doc WHERE doc.trip_id = c.cloned_trip_id) AS documentos
       FROM travel.trip_clones c WHERE c.cloned_trip_id = $1`,
      [clone.body.id],
    );
    expect(copia[0]).toMatchObject({ original_trip_id: criada.body.id, stop_title: 'Miradouro', transport_type: 'walk', gastos: '0', documentos: '0' });
    expect((await dados.query<{ id: string }[]>(`SELECT id FROM finance.expenses WHERE trip_id = $1`, [criada.body.id])).length).toBe(1);
  });
});

async function entrar(app: INestApplication, enviar: ReturnType<typeof vi.fn>, emailInformado?: string): Promise<{ access: string; userId: string; email: string }> {
  const email = emailInformado ?? `viagem-${randomUUID()}@exemplo.com`;
  expect((await request(app.getHttpServer()).post('/v1/auth/sign-up').send({ nome: 'Pessoa E2E', usuario: email.split('@')[0].replace(/[^a-zA-Z0-9._$#&-]+/g, '').slice(0, 60) || 'viajante', email, senha: 'umaSenhaForte123', aceitouTermos: true })).status).toBe(202);
  const codigo = enviar.mock.calls.at(-1)?.[0].codigo as string;
  expect((await request(app.getHttpServer()).post('/v1/auth/confirm').send({ email, codigo })).status).toBe(200);
  const login = await request(app.getHttpServer()).post('/v1/auth/sign-in').send({ email, senha: 'umaSenhaForte123' });
  const dados = app.get(DataSource);
  const usuarios = await dados.query<{ id: string }[]>(`SELECT id FROM identity.users WHERE email = $1`, [email]);
  return { access: login.body.accessToken as string, userId: usuarios[0].id, email };
}

function somar(iso: string, dias: number): string {
  const data = new Date(`${iso}T00:00:00Z`);
  data.setUTCDate(data.getUTCDate() + dias);
  return data.toISOString().slice(0, 10);
}
