import { Inject, Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { canaisDe, CategoriaAviso, pushDaCategoriaLigado } from '../../identidade/domain/preferencia-notificacao';
import { EventoDeAviso } from '../domain/modelos';

const CATEGORIA_DO_EVENTO: Partial<Record<EventoDeAviso, CategoriaAviso>> = {
  'itinerary.ready': 'roteiro',
  'trip.invite': 'convites',
  'trip.invite.accepted': 'convites',
  'trip.invite.declined': 'convites',
  'expense.shared': 'atividade',
  'comment.created': 'comentarios',
  'comment.reply': 'comentarios',
  'post.mention': 'comentarios',
  'post.liked': 'curtidas',
  'report.accepted': 'atividade',
  'report.dismissed': 'atividade',
  welcome: 'marketing',
};

export interface AvisoLido {
  id: string;
  eventType: string;
  title: string;
  message: string | null;
  read: boolean;
  createdAt: string;
  payload: Record<string, string>;
}

export interface ListaDeAvisos {
  items: AvisoLido[];
  unreadCount: number;
}

@Injectable()
export class NotificacaoUseCase {
  constructor(@Inject(DataSource) private readonly dados: DataSource) {}

  /**
   * Convite de viagem (worker Kafka). Idempotente por `(userId, inviteId)`.
   */
  async publicarConviteViagem(entrada: {
    userId: string;
    inviteId: string;
    tripId: string;
    nome: string;
    viagem: string;
    username?: string | null;
  }): Promise<void> {
    const existentes = await this.dados.query<{ id: string }[]>(
      `SELECT id FROM notification.notifications
       WHERE user_id = $1 AND event_type = 'trip.invite' AND payload->>'inviteId' = $2
       LIMIT 1`,
      [entrada.userId, entrada.inviteId],
    );
    if (existentes.length > 0) return;
    await this.publicar(
      entrada.userId,
      'trip.invite',
      { nome: entrada.nome, viagem: entrada.viagem },
      {
        inviteId: entrada.inviteId,
        tripId: entrada.tripId,
        tripTitle: entrada.viagem,
        username: entrada.username?.trim() || '',
        ...(await this.resumoDaViagem(entrada.tripId)),
      },
    );
  }

  /** KAN-362: notifica o dono quando alguém aceita um convite. */
  async publicarConviteAceito(entrada: {
    tripId: string;
    nome: string;
    viagem: string;
    inviteeUserId: string;
  }): Promise<void> {
    if (!entrada.tripId) return;
    const donos = await this.dados.query<{ owner_user_id: string }[]>(
      `SELECT owner_user_id FROM travel.trips WHERE id = $1 AND is_active AND deleted_at IS NULL`,
      [entrada.tripId],
    );
    const ownerId = donos[0]?.owner_user_id;
    if (!ownerId || ownerId === entrada.inviteeUserId) return;
    await this.publicar(
      ownerId,
      'trip.invite.accepted',
      { nome: entrada.nome, viagem: entrada.viagem },
      { tripId: entrada.tripId, inviteeUserId: entrada.inviteeUserId, actorUserId: entrada.inviteeUserId, nome: entrada.nome, viagem: entrada.viagem },
    );
  }

  /** KAN-174: datas (YYYY-MM-DD) e nº de participantes ativos para o cartão do convite. */
  private async resumoDaViagem(tripId: string): Promise<Record<string, string>> {
    if (!tripId) return {};
    const linhas = await this.dados.query<{ start_date: string | null; end_date: string | null; participants: string | number }[]>(
      `SELECT to_char(t.start_date, 'YYYY-MM-DD') AS start_date,
              to_char(t.end_date, 'YYYY-MM-DD') AS end_date,
              (SELECT count(*) FROM travel.trip_participants p
                WHERE p.trip_id = t.id AND p.removed_at IS NULL
                AND NOT EXISTS (
                  SELECT 1 FROM travel.trip_invitations i
                  WHERE i.participant_id = p.id AND i.status = 'pending'
                )) AS participants
         FROM travel.trips t
        WHERE t.id = $1`,
      [tripId],
    );
    const linha = linhas[0];
    if (!linha) return {};
    const resumo: Record<string, string> = {};
    if (linha.start_date && linha.end_date) {
      resumo.startDate = String(linha.start_date);
      resumo.endDate = String(linha.end_date);
    }
    const total = Number(linha.participants);
    if (Number.isFinite(total) && total > 0) resumo.participantCount = String(total);
    return resumo;
  }

  async publicar(userId: string, evento: EventoDeAviso, vars: Record<string, string>, payload: Record<string, string> = {}): Promise<void> {
    const payloadEnriquecido = await this.enriquecerPayloadComAtor(payload, vars);
    const locais = await this.dados.query<{ locale: string; notification_channels: unknown }[]>(
      `SELECT locale, notification_channels FROM identity.user_preferences WHERE user_id = $1`,
      [userId],
    );
    const locale = locais[0]?.locale ?? 'pt-BR';
    const pushPermitido = pushDaCategoriaLigado(canaisDe(locais[0]?.notification_channels), CATEGORIA_DO_EVENTO[evento] ?? null);
    const modelos = await this.dados.query<{ title_template: string; body_template: string }[]>(
      `SELECT title_template, body_template
       FROM notification.notification_templates
       WHERE event_type = $1 AND locale = $2 AND channel = 'in_app' AND is_active
       LIMIT 1`,
      [evento, locale],
    );
    const modelo = modelos[0] ?? (await this.modeloPadrao(evento));
    if (!modelo) return;
    const title = preencher(modelo.title_template, vars);
    const message = preencher(modelo.body_template, vars);
    const criadas = await this.dados.query<{ id: string }[]>(
      `INSERT INTO notification.notifications (user_id, event_type, title, message, payload)
       VALUES ($1, $2, $3, $4, $5::jsonb)
       RETURNING id`,
      [userId, evento, title, message, JSON.stringify(payloadEnriquecido)],
    );
    const id = criadas[0].id;
    await this.dados.query(
      `INSERT INTO notification.notification_deliveries (notification_id, channel, status, sent_at)
       VALUES ($1, 'in_app', 'sent', clock_timestamp())`,
      [id],
    );
    const fcmOk = !!(
      (process.env.FCM_PROJECT_ID ?? '').trim() &&
      (process.env.FCM_CLIENT_EMAIL ?? '').trim() &&
      (process.env.FCM_PRIVATE_KEY ?? '').trim()
    );
    if (pushPermitido) {
      await this.dados.query(
        `INSERT INTO notification.notification_deliveries (notification_id, channel, status, error_message)
         VALUES ($1, 'push', 'pending', $2)`,
        [id, fcmOk ? null : 'A credencial do Firebase FCM ainda não está no ambiente.'],
      );
    } else {
      await this.dados.query(
        `INSERT INTO notification.notification_deliveries (notification_id, channel, status, error_message)
         VALUES ($1, 'push', 'skipped', 'opt-out')`,
        [id],
      );
    }
    await this.dados.query(
      `INSERT INTO notification.notification_events (notification_id, event_type, detail)
       VALUES ($1, 'created', $2::jsonb)`,
      [id, JSON.stringify({ locale, channel: 'in_app' })],
    );
  }


  /** KAN-290: inclui username e avatarUrl do ator (comentário, curtida, aceite de convite). */
  private async enriquecerPayloadComAtor(
    payload: Record<string, string>,
    vars: Record<string, string>,
  ): Promise<Record<string, string>> {
    const out: Record<string, string> = { ...payload };
    const atorId = (out.actorUserId || out.inviteeUserId || '').trim();
    if (atorId && !out.nome && vars.nome) out.nome = vars.nome;
    if (!out.username && atorId) {
      try {
        const linhas = await this.dados.query<{ username: string | null; display_name: string | null }[]>(
          "SELECT username, display_name FROM identity.user_profiles WHERE user_id = $1 LIMIT 1",
          [atorId],
        );
        const perfil = linhas?.[0];
        if (perfil?.username) out.username = perfil.username.trim();
        if (!out.nome && perfil?.display_name) out.nome = perfil.display_name.trim();
      } catch {
        // lookup opcional; não derruba a criação da notificação
      }
    }
    if (out.username && !out.avatarUrl) {
      out.avatarUrl = `/v1/profiles/${encodeURIComponent(out.username)}/avatar`;
    }
    return out;
  }

  /** KAN-290: retrocompatibilidade na listagem para notificações antigas com actorUserId/inviteeUserId sem username. */
  private async enriquecerListaComAtores(items: AvisoLido[]): Promise<void> {
    const idsFaltando = new Set<string>();
    for (const item of items) {
      const u = (item.payload.username || '').trim();
      if (u && !item.payload.avatarUrl) {
        item.payload.avatarUrl = `/v1/profiles/${encodeURIComponent(u)}/avatar`;
      }
      if (!u) {
        const atorId = (item.payload.actorUserId || item.payload.inviteeUserId || '').trim();
        if (atorId) idsFaltando.add(atorId);
      }
    }
    if (idsFaltando.size === 0) return;
    try {
      const linhas = await this.dados.query<{ user_id: string; username: string | null; display_name: string | null }[]>(
        "SELECT user_id, username, display_name FROM identity.user_profiles WHERE user_id = ANY($1::uuid[])",
        [[...idsFaltando]],
      );
      const porId = new Map((linhas ?? []).map((l) => [l.user_id, l]));
      for (const item of items) {
        if (item.payload.username) continue;
        const atorId = (item.payload.actorUserId || item.payload.inviteeUserId || '').trim();
        const perfil = atorId ? porId.get(atorId) : undefined;
        if (perfil?.username) {
          item.payload.username = perfil.username.trim();
          item.payload.avatarUrl = `/v1/profiles/${encodeURIComponent(item.payload.username)}/avatar`;
        }
        if (!item.payload.nome && perfil?.display_name) {
          item.payload.nome = perfil.display_name.trim();
        }
      }
    } catch {
      // lookup opcional
    }
  }

  async listar(userId: string): Promise<ListaDeAvisos> {
    const linhas = await this.dados.query<
      {
        id: string;
        event_type: string;
        title: string;
        message: string | null;
        read_at: Date | null;
        created_at: Date;
        payload: Record<string, string> | string | null;
      }[]
    >(
      `SELECT id, event_type, title, message, read_at, created_at, payload
       FROM notification.notifications
       WHERE user_id = $1 AND deleted_at IS NULL
       ORDER BY created_at DESC
       LIMIT 50`,
      [userId],
    );
    const items = linhas.map((linha) => ({
      id: linha.id,
      eventType: linha.event_type,
      title: linha.title,
      message: linha.message,
      read: linha.read_at !== null,
      createdAt: new Date(linha.created_at).toISOString(),
      payload: normalizarPayload(linha.payload),
    }));
    await this.enriquecerListaComAtores(items);
    const unreadCount = items.filter((i) => !i.read).length;
    return { items, unreadCount };
  }

  async marcarLida(userId: string, notificacaoId: string): Promise<'ok' | 'ausente'> {
    const linhas = await this.dados.query<{ id: string }[]>(
      `UPDATE notification.notifications
       SET read_at = clock_timestamp()
       WHERE id = $1 AND user_id = $2 AND read_at IS NULL AND deleted_at IS NULL
       RETURNING id`,
      [notificacaoId, userId],
    );
    const ids = linhasRetornadas<{ id: string }>(linhas);
    if (ids.length === 0) {
      const existe = await this.dados.query<{ id: string }[]>(
        `SELECT id FROM notification.notifications WHERE id = $1 AND user_id = $2 AND deleted_at IS NULL`,
        [notificacaoId, userId],
      );
      return existe.length > 0 ? 'ok' : 'ausente';
    }
    await this.dados.query(
      `INSERT INTO notification.notification_events (notification_id, event_type) VALUES ($1, 'read')`,
      [ids[0].id],
    );
    return 'ok';
  }

  async apagar(userId: string, notificacaoId: string): Promise<'ok' | 'ausente'> {
    const linhas = await this.dados.query<{ id: string }[]>(
      `UPDATE notification.notifications
       SET deleted_at = clock_timestamp()
       WHERE id = $1 AND user_id = $2 AND deleted_at IS NULL
       RETURNING id`,
      [notificacaoId, userId],
    );
    const ids = linhasRetornadas<{ id: string }>(linhas);
    if (ids.length === 0) return 'ausente';
    await this.dados.query(
      `INSERT INTO notification.notification_events (notification_id, event_type) VALUES ($1, 'deleted')`,
      [ids[0].id],
    );
    return 'ok';
  }

  async apagarTodas(userId: string): Promise<void> {
    await this.dados.query(
      `UPDATE notification.notifications SET deleted_at = clock_timestamp()
       WHERE user_id = $1 AND deleted_at IS NULL`,
      [userId],
    );
  }

  /**
   * Após confirmar cadastro: liga convites pendentes do e-mail ao user e
   * enfileira notificação in-app/push via outbox (Kafka).
   */
  async vincularConvitesPendentesDoEmail(userId: string, email: string): Promise<void> {
    const emailNorm = email.trim().toLowerCase();
    const convites = await this.dados.query<
      { id: string; trip_id: string; title: string; inviter_name: string; inviter_username: string | null }[]
    >(
      `UPDATE travel.trip_invitations i
       SET invited_user_id = $1
       FROM travel.trips t,
            identity.user_profiles p
       WHERE lower(i.invited_email) = $2
         AND i.status = 'pending'
         AND (i.invited_user_id IS NULL OR i.invited_user_id = $1)
         AND t.id = i.trip_id
         AND p.user_id = i.invited_by_user_id
       RETURNING i.id, i.trip_id, t.title, coalesce(p.display_name, 'Alguém') AS inviter_name, coalesce(p.username, '') AS inviter_username`,
      [userId, emailNorm],
    );

    for (const convite of convites) {
      await this.dados.query(
        `INSERT INTO platform.outbox_events (aggregate_type, aggregate_id, event_type, payload)
         SELECT 'trip_invitation', $1, 'notification.trip_invite', $2::jsonb
         WHERE NOT EXISTS (
           SELECT 1 FROM platform.outbox_events
           WHERE aggregate_id = $1 AND event_type = 'notification.trip_invite'
         )`,
        [
          convite.id,
          JSON.stringify({
            inviteId: convite.id,
            tripId: convite.trip_id,
            inviteeUserId: userId,
            inviterName: convite.inviter_name,
            inviterUsername: convite.inviter_username ?? '',
            tripTitle: convite.title,
          }),
        ],
      );
      // Também publica direto para o sino aparecer sem esperar o worker.
      await this.publicarConviteViagem({
        userId,
        inviteId: convite.id,
        tripId: convite.trip_id,
        nome: convite.inviter_name,
        viagem: convite.title,
        username: convite.inviter_username,
      });
    }
  }

  async marcarLidas(userId: string): Promise<void> {
    const linhas = await this.dados.query<{ id: string }[] | [{ id: string }[], number]>(
      `UPDATE notification.notifications
       SET read_at = clock_timestamp()
       WHERE user_id = $1 AND read_at IS NULL
       RETURNING id`,
      [userId],
    );
    const ids = linhasRetornadas<{ id: string }>(linhas);
    for (const linha of ids) {
      await this.dados.query(
        `INSERT INTO notification.notification_events (notification_id, event_type) VALUES ($1, 'read')`,
        [linha.id],
      );
    }
  }

  async registrarToken(userId: string, platform: string, pushToken: string, deviceId: string | null): Promise<{ id: string }> {
    const existentes = await this.dados.query<{ id: string }[]>(
      `SELECT id FROM notification.device_push_tokens WHERE user_id = $1 AND push_token = $2`,
      [userId, pushToken],
    );
    if (existentes.length > 0) {
      await this.dados.query(
        `UPDATE notification.device_push_tokens SET is_active = true, last_used_at = clock_timestamp(), platform = $2, device_id = $3 WHERE id = $1`,
        [existentes[0].id, platform, deviceId],
      );
      return { id: existentes[0].id };
    }
    const criados = await this.dados.query<{ id: string }[]>(
      `INSERT INTO notification.device_push_tokens (user_id, device_id, platform, push_token, is_active, last_used_at)
       VALUES ($1, $2, $3, $4, true, clock_timestamp())
       RETURNING id`,
      [userId, deviceId, platform, pushToken],
    );
    return { id: criados[0].id };
  }

  private async modeloPadrao(evento: string): Promise<{ title_template: string; body_template: string } | null> {
    const linhas = await this.dados.query<{ title_template: string; body_template: string }[]>(
      `SELECT title_template, body_template
       FROM notification.notification_templates
       WHERE event_type = $1 AND locale = 'pt-BR' AND channel = 'in_app' AND is_active
       LIMIT 1`,
      [evento],
    );
    return linhas[0] ?? null;
  }
}

function linhasRetornadas<T>(resultado: T[] | [T[], number]): T[] {
  return Array.isArray(resultado[0]) ? (resultado[0] as T[]) : (resultado as T[]);
}

function preencher(modelo: string, vars: Record<string, string>): string {
  return modelo.replace(/\{([a-z]+)\}/g, (_tudo, chave: string) => vars[chave] ?? '');
}

function normalizarPayload(payload: Record<string, string> | string | null | undefined): Record<string, string> {
  if (!payload) return {};
  if (typeof payload === 'string') {
    try {
      const parsed = JSON.parse(payload) as Record<string, unknown>;
      return Object.fromEntries(
        Object.entries(parsed).map(([k, v]) => [k, v == null ? '' : String(v)]),
      );
    } catch {
      return {};
    }
  }
  return Object.fromEntries(
    Object.entries(payload).map(([k, v]) => [k, v == null ? '' : String(v)]),
  );
}
