import { randomUUID } from 'node:crypto';
import { Test } from '@nestjs/testing';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { emailAnonimizado } from './exclusao-conta.sql';
import { ExclusaoContaTypeOrmRepositorio } from './exclusao-conta-typeorm.repositorio';

describe('ExclusaoContaTypeOrmRepositorio (integração, Postgres real)', () => {
  let repositorio: ExclusaoContaTypeOrmRepositorio;
  let dados: DataSource;

  beforeAll(async () => {
    const modulo = await Test.createTestingModule({
      imports: [
        TypeOrmModule.forRoot({
          type: 'postgres',
          host: process.env.DB_HOST ?? '127.0.0.1',
          port: Number(process.env.DB_PORT ?? 5432),
          username: process.env.DB_USERNAME ?? 'mayahtrip',
          password: process.env.DB_PASSWORD ?? 'mayahtrip',
          database: process.env.DB_NAME ?? 'mayahtrip',
          synchronize: false,
        }),
      ],
      providers: [ExclusaoContaTypeOrmRepositorio],
    }).compile();
    repositorio = modulo.get(ExclusaoContaTypeOrmRepositorio);
    dados = modulo.get(DataSource);
    await dados.query(`
      CREATE TABLE IF NOT EXISTS identity.account_deletion_attempts (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id uuid NOT NULL,
        created_at timestamptz NOT NULL DEFAULT now()
      )
    `);
  });

  afterAll(async () => {
    await dados.destroy();
  });

  it('apaga viagem, post, conversa e documento, anonimiza a conta e libera o e-mail', async () => {
    const id = randomUUID();
    const email = `excluir-${id}@exemplo.com`;
    const username = `ex${id.replace(/-/g, '').slice(0, 12)}`;
    try {
      await dados.query(
        `INSERT INTO identity.users (id, email, password_hash, status, email_verified_at)
         VALUES ($1, $2, 'hash', 'active', now())`,
        [id, email],
      );
      await dados.query(
        `INSERT INTO identity.user_profiles (user_id, display_name, username, bio, avatar_storage_key)
         VALUES ($1, 'Ana', $2, 'bio', 'avatares/ana.jpg')`,
        [id, username],
      );
      await dados.query(
        `INSERT INTO identity.user_sessions (user_id, family_id, refresh_token_hash, expires_at)
         VALUES ($1, $2, $3, now() + interval '1 day')`,
        [id, randomUUID(), `hash-${id}`],
      );
      await dados.query(
        `INSERT INTO identity.user_documents (user_id, document_type, file_name, storage_key, mime_type, byte_size)
         VALUES ($1, 'cpf', 'rg.jpg', $2, 'image/jpeg', 12)`,
        [id, `docs/${id}.jpg`],
      );
      await dados.query(`INSERT INTO community.posts (user_id, content) VALUES ($1, 'olá')`, [id]);
      const conversa = randomUUID();
      await dados.query(`INSERT INTO maya.maya_conversations (id, user_id, title) VALUES ($1, $2, 'Maya')`, [conversa, id]);
      await dados.query(
        `INSERT INTO maya.maya_messages (conversation_id, role, content) VALUES ($1, 'user', 'oi')`,
        [conversa],
      );
      await dados.query(
        `INSERT INTO travel.trips (owner_user_id, title, start_mode, duration_days) VALUES ($1, 'Férias', 'from_scratch', 3)`,
        [id],
      );

      const chaves = await repositorio.apagar(id);

      expect(chaves).toEqual(expect.arrayContaining([`docs/${id}.jpg`, 'avatares/ana.jpg']));
      const conta = await dados.query<{ email: string; status: string; deleted_at: Date | null; password_hash: string | null }[]>(
        `SELECT email, status, deleted_at, password_hash FROM identity.users WHERE id = $1`,
        [id],
      );
      expect(conta[0].email).toBe(emailAnonimizado(id));
      expect(conta[0].status).toBe('inactive');
      expect(conta[0].deleted_at).not.toBeNull();
      expect(conta[0].password_hash).toBeNull();
      const perfil = await dados.query<{ display_name: string; bio: string | null; avatar_storage_key: string | null }[]>(
        `SELECT display_name, bio, avatar_storage_key FROM identity.user_profiles WHERE user_id = $1`,
        [id],
      );
      expect(perfil[0].display_name).toBe('Usuário excluído');
      expect(perfil[0].bio).toBeNull();
      expect(perfil[0].avatar_storage_key).toBeNull();
      for (const tabela of [
        'identity.user_sessions',
        'identity.user_documents',
        'community.posts',
        'maya.maya_conversations',
        'travel.trips',
      ]) {
        const coluna = tabela === 'travel.trips' ? 'owner_user_id' : 'user_id';
        const restante = await dados.query<{ total: string }[]>(
          `SELECT count(*)::text AS total FROM ${tabela} WHERE ${coluna} = $1`,
          [id],
        );
        expect(Number(restante[0].total)).toBe(0);
      }

      const novo = randomUUID();
      await dados.query(
        `INSERT INTO identity.users (id, email, password_hash, status) VALUES ($1, $2, 'hash', 'active')`,
        [novo, email],
      );
      const reuso = await dados.query<{ id: string }[]>(`SELECT id FROM identity.users WHERE lower(email) = lower($1)`, [email]);
      expect(reuso.map((linha) => linha.id)).toEqual([novo]);
      await dados.query(`DELETE FROM identity.users WHERE id = $1`, [novo]);
    } finally {
      await dados.query(`DELETE FROM maya.maya_messages WHERE conversation_id IN (SELECT id FROM maya.maya_conversations WHERE user_id = $1)`, [id]);
      await dados.query(`DELETE FROM maya.maya_conversations WHERE user_id = $1`, [id]);
      await dados.query(`DELETE FROM community.posts WHERE user_id = $1`, [id]);
      await dados.query(`DELETE FROM identity.user_documents WHERE user_id = $1`, [id]);
      await dados.query(`DELETE FROM identity.user_sessions WHERE user_id = $1`, [id]);
      await dados.query(`DELETE FROM travel.trips WHERE owner_user_id = $1`, [id]);
      await dados.query(`DELETE FROM identity.user_profiles WHERE user_id = $1`, [id]);
      await dados.query(`DELETE FROM identity.account_deletion_attempts WHERE user_id = $1`, [id]);
      await dados.query(`DELETE FROM identity.users WHERE id = $1`, [id]);
    }
  });
});
