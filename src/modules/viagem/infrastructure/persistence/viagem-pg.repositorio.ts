import { createHash, randomBytes } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { podeConvidar, podeRemover, visaoDe } from '../../domain/visao';
import {
  Carteira,
  ConviteAberto,
  ConviteNovo,
  ConviteParaEnviar,
  CriarViagem,
  DestinoLido,
  FiltroDaCarteira,
  IdiomaDoConvite,
  ModoDeComeco,
  Papel,
  PapelDoConvite,
  ParticipanteLido,
  StatusDoCartao,
  TripSummary,
  ViagemLida,
  ViagemPublica,
  ViagemRepositorio,
} from '../../domain/ports/viagem.port';

interface LinhaViagem {
  id: string;
  title: string;
  description: string | null;
  start_date: string | Date | null;
  end_date: string | Date | null;
  duration_days: number | null;
  day_count: number | string;
  status: StatusDoCartao;
  days_until: number | string | null;
  visibility: 'private' | 'public';
  start_mode: ModoDeComeco;
  adult_count: number;
  child_count: number;
  budget_amount: string | null;
  budget_currency: string | null;
  has_cover: boolean;
  destination_count: number | string;
  num_paradas: number | string;
  caller_role: Papel | null;
  expenses_total: string | null;
  expenses_currency: string | null;
  packing_done: string | number;
  packing_total: string | number;
  documents_count: string | number;
}

interface LinhaParticipante {
  id: string;
  trip_id: string;
  user_id: string | null;
  username: string | null;
  display_name: string;
  party_kind: 'adult' | 'child';
  role: Papel | null;
  joined: boolean;
}

interface LinhaDestino {
  id: string;
  trip_id: string;
  city_id: string | null;
  city_name: string | null;
  custom_name: string | null;
  arrival_date: string | Date | null;
  departure_date: string | Date | null;
  sort_order: number;
}

const STATUS = `CASE
  WHEN t.start_date IS NULL THEN 'draft'
  WHEN CURRENT_DATE < t.start_date THEN 'upcoming'
  WHEN CURRENT_DATE > t.end_date THEN 'finished'
  ELSE 'happening'
END`;

const DIAS = `CASE
  WHEN t.start_date IS NOT NULL THEN (t.end_date - t.start_date + 1)
  ELSE t.duration_days
END`;

const ACESSO = `(
  t.owner_user_id = $1
  OR EXISTS (
    SELECT 1 FROM travel.trip_participants acesso
    WHERE acesso.trip_id = t.id AND acesso.user_id = $1 AND acesso.removed_at IS NULL
  )
)`;

@Injectable()
export class ViagemPgRepositorio implements ViagemRepositorio {
  constructor(@Inject(DataSource) private readonly dados: DataSource) {}

  async hoje(): Promise<string> {
    const linhas = await this.dados.query<{ hoje: string }[]>(`SELECT CURRENT_DATE::text AS hoje`);
    return String(linhas[0]?.hoje).slice(0, 10);
  }

  async teto(chave: string): Promise<number | null> {
    const linhas = await this.dados.query<{ setting_value: unknown }[]>(
      `SELECT setting_value FROM platform.system_settings WHERE setting_key = $1`,
      [chave],
    );
    const valor = linhas[0]?.setting_value;
    const numero = typeof valor === 'number' ? valor : typeof valor === 'string' ? Number(valor) : Number.NaN;
    return Number.isInteger(numero) && numero >= 1 ? numero : null;
  }

  async nomesDasCidades(ids: string[]): Promise<Map<string, string> | null> {
    if (ids.length === 0) return new Map();
    const unicos = [...new Set(ids)];
    const linhas = await this.dados.query<{ id: string; name: string }[]>(
      `SELECT id, name FROM geography.cities WHERE id = ANY($1::uuid[])`,
      [unicos],
    );
    if (linhas.length !== unicos.length) return null;
    return new Map(linhas.map((linha) => [linha.id, linha.name]));
  }

  async moedaAtiva(codigo: string): Promise<boolean> {
    const linhas = await this.dados.query<{ code: string }[]>(
      `SELECT code FROM finance.currency_definitions WHERE code = $1 AND is_active`,
      [codigo],
    );
    return linhas.length > 0;
  }

  async moedaDoUsuario(userId: string): Promise<string | null> {
    const linhas = await this.dados.query<{ display_currency: string }[]>(
      `SELECT display_currency FROM identity.user_preferences WHERE user_id = $1`,
      [userId],
    );
    const codigo = linhas[0]?.display_currency?.trim().toUpperCase();
    return codigo || null;
  }

  async criar(entrada: CriarViagem): Promise<{ id: string; convites: ConviteParaEnviar[] } | 'pessoa' | 'duplicado'> {
    try {
      return await this.dados.transaction(async (tx) => {
      // KAN-157: dono + convites preenchem adultCount; provisórios só para vagas restantes.
      // KAN-350: não criar adultos fantasma ("Viajante N") para slots sem convite — só o dono.
      const convitesCount = entrada.invites.length;
      const adultCount = Math.max(entrada.adultCount, 1 + convitesCount);
      const slotsSemConvite = 1; // apenas o dono; demais adultos entram via convite
      const criadas = await tx.query<{ id: string }[]>(
        `INSERT INTO travel.trips (
           owner_user_id, title, description, start_date, end_date, duration_days, visibility, start_mode,
           adult_count, child_count, budget_amount, budget_currency
         ) VALUES ($1, $2, $3, $4, $5, $6, 'private', $7, $8, $9, $10, $11)
         RETURNING id`,
        [
          entrada.ownerId,
          entrada.title,
          entrada.description,
          entrada.startDate,
          entrada.endDate,
          entrada.durationDays,
          entrada.startMode,
          adultCount,
          entrada.childCount,
          entrada.budgetAmount,
          entrada.budgetCurrency,
        ],
      );
      const id = criadas[0].id;
      const perfis = await tx.query<{ display_name: string }[]>(
        `SELECT display_name FROM identity.user_profiles WHERE user_id = $1`,
        [entrada.ownerId],
      );
      const nomeDoDono = perfis[0]?.display_name ?? 'Viajante 1';
      await gravarParticipantes(tx, id, entrada.ownerId, nomeDoDono, slotsSemConvite, entrada.childCount);
      const convites = await gravarConvites(tx, id, entrada.ownerId, nomeDoDono, entrada.title, entrada.invites);
      for (const [ordem, destino] of entrada.destinations.entries()) {
        await tx.query(
          `INSERT INTO travel.trip_destinations (trip_id, city_id, custom_name, arrival_date, departure_date, sort_order)
           VALUES ($1, $2, $3, $4, $5, $6)`,
          [id, destino.cityId, destino.customName, destino.arrivalDate ?? null, destino.departureDate ?? null, ordem],
        );
      }
      return { id, convites };
      });
    } catch (erro) {
      return falhaDeConvite(erro);
    }
  }

  async atualizar(
    userId: string,
    viagemId: string,
    entrada: {
      title?: string;
      startDate?: string | null;
      endDate?: string | null;
      durationDays?: number | null;
      destinations?: { cityId: string | null; customName: string | null }[];
    },
  ): Promise<'ok' | 'ausente' | 'proibido'> {
    return this.dados.transaction(async (tx) => {
      const papel = await papelDe(tx, viagemId, userId, true);
      if (papel === 'ausente') return 'ausente';
      if (!visaoDe(papel).edit) return 'proibido';

      const sets: string[] = [];
      const vals: unknown[] = [];
      let i = 1;
      if (entrada.title !== undefined) {
        sets.push(`title = $${i++}`);
        vals.push(entrada.title);
      }
      if (entrada.startDate !== undefined || entrada.endDate !== undefined || entrada.durationDays !== undefined) {
        sets.push(`start_date = $${i++}`);
        vals.push(entrada.startDate ?? null);
        sets.push(`end_date = $${i++}`);
        vals.push(entrada.endDate ?? null);
        sets.push(`duration_days = $${i++}`);
        vals.push(entrada.durationDays ?? null);
      }
      if (sets.length > 0) {
        vals.push(viagemId);
        await tx.query(
          `UPDATE travel.trips SET ${sets.join(', ')}, updated_at = clock_timestamp()
           WHERE id = $${i} AND deleted_at IS NULL AND is_active`,
          vals,
        );
      }

      if (entrada.destinations && entrada.destinations.length > 0) {
        // KAN-340 AC-O4: se os cityIds forem idênticos (mesma ordem), preserva os IDs
        // existentes para que itinerary_day_cities não seja desfeito pelo trigger.
        const existentes = await tx.query<{ city_id: string | null }[]>(
          `SELECT city_id FROM travel.trip_destinations WHERE trip_id = $1 ORDER BY sort_order, id`,
          [viagemId],
        );
        const cidadesNovas = entrada.destinations.map((d) => d.cityId ?? null);
        const cidadesAtuais = existentes.map((r) => r.city_id ?? null);
        const listaIgual =
          cidadesAtuais.length === cidadesNovas.length &&
          cidadesNovas.every((id, i) => id === cidadesAtuais[i]);
        if (!listaIgual) {
          // KAN-176: a tabela real é itinerary.trip_itineraries (typo itineraries → 500).
          await tx.query(
            `UPDATE itinerary.itinerary_days d
             SET trip_destination_id = NULL
             FROM itinerary.trip_itineraries i
             WHERE d.itinerary_id = i.id AND i.trip_id = $1`,
            [viagemId],
          );
          await tx.query(`DELETE FROM travel.trip_destinations WHERE trip_id = $1`, [viagemId]);
          for (const [ordem, destino] of entrada.destinations.entries()) {
            await tx.query(
              `INSERT INTO travel.trip_destinations (trip_id, city_id, custom_name, sort_order) VALUES ($1, $2, $3, $4)`,
              [viagemId, destino.cityId, destino.customName, ordem],
            );
          }
        }
      }
      return 'ok';
    });
  }

  async convidar(userId: string, viagemId: string, convites: ConviteNovo[]): Promise<ConviteParaEnviar[] | 'ausente' | 'semConvite' | 'pessoa' | 'duplicado'> {
    const papel = await papelDe(this.dados, viagemId, userId, false);
    if (papel === 'ausente') return 'ausente';
    if (!podeConvidar(papel)) return 'semConvite';
    try {
      return await this.dados.transaction(async (tx) => {
        const viagem = await tx.query<{ title: string }[]>(`SELECT title FROM travel.trips WHERE id = $1 AND deleted_at IS NULL AND is_active`, [viagemId]);
        const perfis = await tx.query<{ display_name: string }[]>(`SELECT display_name FROM identity.user_profiles WHERE user_id = $1`, [userId]);
        return gravarConvites(tx, viagemId, userId, perfis[0]?.display_name ?? 'Viajante 1', viagem[0]?.title ?? '', convites);
      });
    } catch (erro) {
      return falhaDeConvite(erro);
    }
  }

  async abrirConvite(userId: string, token: string): Promise<ConviteAberto | 'convite' | 'alheio' | 'usado'> {
    const aberto = await this.comToken(userId, token, async (tx, convite) => {
      void tx;
      return abertoDe(convite);
    });
    return aberto === 'pessoa' ? 'usado' : aberto;
  }

  async aceitarConvite(userId: string, token: string): Promise<{ tripId: string } | 'convite' | 'alheio' | 'usado' | 'pessoa'> {
    return this.comToken(userId, token, async (tx, convite) => this.efetivarAceite(tx, convite, userId));
  }

  async recusarConvite(userId: string, token: string): Promise<'ok' | 'convite' | 'alheio' | 'usado'> {
    const resultado = await this.comToken(userId, token, async (tx, convite) => this.efetivarRecusa(tx, convite));
    return resultado === 'pessoa' ? 'usado' : resultado;
  }

  async aceitarConvitePorId(userId: string, inviteId: string): Promise<{ tripId: string } | 'convite' | 'alheio' | 'usado' | 'pessoa'> {
    return this.comConviteId(userId, inviteId, async (tx, convite) => this.efetivarAceite(tx, convite, userId));
  }

  async recusarConvitePorId(userId: string, inviteId: string): Promise<'ok' | 'convite' | 'alheio' | 'usado'> {
    const resultado = await this.comConviteId(userId, inviteId, async (tx, convite) => this.efetivarRecusa(tx, convite));
    return resultado === 'pessoa' ? 'usado' : resultado;
  }

  private async efetivarAceite(
    tx: { query: DataSource['query'] },
    convite: LinhaConvite,
    userId: string,
  ): Promise<{ tripId: string }> {
    await tx.query(
      `UPDATE travel.trip_invitations
       SET status = 'accepted', accepted_at = clock_timestamp(), invited_user_id = $2
       WHERE id = $1`,
      [convite.id, userId],
    );
    // KAN-158: após aceite, displayName = nome do perfil (nunca local-part).
    const perfis = await tx.query<{ display_name: string }[]>(
      `SELECT display_name FROM identity.user_profiles WHERE user_id = $1`,
      [userId],
    );
    const base = (perfis[0]?.display_name || '').trim() || 'Viajante';
    const usados = await tx.query<{ display_name: string }[]>(
      `SELECT display_name FROM travel.trip_participants
       WHERE trip_id = $1 AND removed_at IS NULL AND id <> $2`,
      [convite.trip_id, convite.participant_id],
    );
    const set = new Set(usados.map((u) => u.display_name.trim().toLowerCase()));
    let nomePerfil = base;
    if (set.has(nomePerfil.toLowerCase())) {
      let n = 2;
      while (set.has(`${base} ${n}`.toLowerCase())) n += 1;
      nomePerfil = `${base} ${n}`;
    }
    await tx.query(
      `UPDATE travel.trip_participants
       SET user_id = $2, joined_at = clock_timestamp(), display_name = $3
       WHERE id = $1 AND removed_at IS NULL`,
      [convite.participant_id, userId, nomePerfil],
    );
    return { tripId: convite.trip_id };
  }

  private async efetivarRecusa(
    tx: { query: DataSource['query'] },
    convite: LinhaConvite,
  ): Promise<'ok'> {
    await tx.query(`UPDATE travel.trip_invitations SET status = 'declined', declined_at = clock_timestamp() WHERE id = $1`, [convite.id]);
    await tx.query(`UPDATE travel.trip_participants SET removed_at = clock_timestamp() WHERE id = $1 AND removed_at IS NULL`, [convite.participant_id]);
    return 'ok';
  }

  async alterarPapel(userId: string, viagemId: string, participanteId: string, papel: PapelDoConvite): Promise<'ok' | 'ausente' | 'papel' | 'crianca' | 'sumido'> {
    return this.dados.transaction(async (tx) => {
      const papelDeQuem = await papelDe(tx, viagemId, userId, true);
      if (papelDeQuem === 'ausente') return 'ausente';
      if (papelDeQuem !== 'owner') return 'papel';
      const alvo = await participanteAtivo(tx, viagemId, participanteId);
      if (!alvo) return 'sumido';
      if (alvo.party_kind === 'child') return 'crianca';
      if (alvo.role === 'owner') return 'papel';
      await tx.query(`UPDATE travel.trip_participants SET role = $2::travel.participant_role WHERE id = $1`, [participanteId, papel]);
      return 'ok';
    });
  }

  async remover(userId: string, viagemId: string, participanteId: string): Promise<'ok' | 'ausente' | 'remover' | 'saida' | 'saldo' | 'sumido'> {
    return this.dados.transaction(async (tx) => {
      const papelDeQuem = await papelDe(tx, viagemId, userId, true);
      if (papelDeQuem === 'ausente') return 'ausente';
      if (!podeRemover(papelDeQuem)) return 'remover';
      const alvo = await participanteAtivo(tx, viagemId, participanteId);
      if (!alvo) return 'sumido';
      if (alvo.role === 'owner') return 'saida';
      const [deuda] = await tx.query<{ tem: boolean }[]>(
        `SELECT EXISTS (
           SELECT 1 FROM finance.expenses e
           WHERE e.trip_id = $1 AND e.deleted_at IS NULL AND e.is_estimate = false
             AND (e.paid_by_participant_id = $2
                  OR EXISTS (SELECT 1 FROM finance.expense_participants ep WHERE ep.expense_id = e.id AND ep.participant_id = $2))
         ) AS tem`,
        [viagemId, participanteId],
      );
      if (deuda?.tem) return 'saldo';
      await tx.query(`UPDATE travel.trip_participants SET removed_at = clock_timestamp() WHERE id = $1`, [participanteId]);
      // KAN-203: guest/pendente também cancela o convite ligado.
      await tx.query(
        `UPDATE travel.trip_invitations
         SET status = 'declined'::travel.invitation_status, declined_at = clock_timestamp()
         WHERE trip_id = $1 AND participant_id = $2 AND status = 'pending'::travel.invitation_status`,
        [viagemId, participanteId],
      );
      return 'ok';
    });
  }

  /** Soft-delete da viagem — só o dono (KAN-203). */
  async excluir(userId: string, viagemId: string): Promise<'ok' | 'ausente' | 'proibido'> {
    const papelDeQuem = await papelDe(this.dados, viagemId, userId, false);
    if (papelDeQuem === 'ausente') return 'ausente';
    if (papelDeQuem !== 'owner') return 'proibido';
    const linhas = await this.dados.query<{ id: string }[]>(
      `UPDATE travel.trips
       SET deleted_at = now(), is_active = false, updated_at = now()
       WHERE id = $1 AND deleted_at IS NULL
       RETURNING id`,
      [viagemId],
    );
    return linhas.length === 0 ? 'ausente' : 'ok';
  }

  async sair(userId: string, viagemId: string): Promise<'ok' | 'ausente' | 'saida'> {
    return this.dados.transaction(async (tx) => {
      const papelDeQuem = await papelDe(tx, viagemId, userId, true);
      if (papelDeQuem === 'ausente') return 'ausente';
      if (papelDeQuem === 'owner') return 'saida';
      await tx.query(
        `UPDATE travel.trip_participants SET removed_at = clock_timestamp()
         WHERE trip_id = $1 AND user_id = $2 AND removed_at IS NULL`,
        [viagemId, userId],
      );
      return 'ok';
    });
  }

  async publicar(userId: string, viagemId: string, visibility: 'private' | 'public'): Promise<'ok' | 'ausente' | 'publicar'> {
    const papelDeQuem = await papelDe(this.dados, viagemId, userId, false);
    if (papelDeQuem === 'ausente') return 'ausente';
    if (papelDeQuem !== 'owner') return 'publicar';
    await this.dados.query(`UPDATE travel.trips SET visibility = $2::travel.trip_visibility, updated_at = now() WHERE id = $1`, [viagemId, visibility]);
    return 'ok';
  }

  async clonar(userId: string, viagemId: string): Promise<string | 'ausente' | 'privada'> {
    return this.dados.transaction(async (tx) => {
      const origens = await tx.query<{ id: string; visibility: string }[]>(
        `SELECT id, visibility::text FROM travel.trips WHERE id = $1 AND deleted_at IS NULL AND is_active`,
        [viagemId],
      );
      if (origens.length === 0) return 'ausente';
      if (origens[0].visibility !== 'public') return 'privada';
      const criadas = await tx.query<{ id: string }[]>(
        `INSERT INTO travel.trips (
           owner_user_id, title, description, start_date, end_date, duration_days, visibility, start_mode,
           adult_count, child_count, budget_amount, budget_currency
         )
         SELECT $2, title, description, start_date, end_date, duration_days, 'private', start_mode,
                adult_count, child_count, budget_amount, budget_currency
         FROM travel.trips WHERE id = $1
         RETURNING id`,
        [viagemId, userId],
      );
      const novoId = criadas[0].id;
      const perfis = await tx.query<{ display_name: string }[]>(`SELECT display_name FROM identity.user_profiles WHERE user_id = $1`, [userId]);
      const origem = await tx.query<{ adult_count: number; child_count: number }[]>(`SELECT adult_count, child_count FROM travel.trips WHERE id = $1`, [novoId]);
      await gravarParticipantes(tx, novoId, userId, perfis[0]?.display_name ?? 'Viajante 1', origem[0].adult_count, origem[0].child_count);
      await tx.query(
        `INSERT INTO travel.trip_destinations (trip_id, city_id, custom_name, arrival_date, departure_date, sort_order)
         SELECT $2, city_id, custom_name, arrival_date, departure_date, sort_order
         FROM travel.trip_destinations WHERE trip_id = $1
         ORDER BY sort_order, id`,
        [viagemId, novoId],
      );
      await copiarRoteiro(tx, viagemId, novoId, userId);
      await tx.query(
        `INSERT INTO travel.trip_clones (original_trip_id, cloned_trip_id, cloned_by_user_id) VALUES ($1, $2, $3)`,
        [viagemId, novoId, userId],
      );
      return novoId;
    });
  }

  async passarPosse(userId: string, viagemId: string, participanteId: string): Promise<'ok' | 'ausente' | 'posse' | 'entrada' | 'sumido'> {
    return this.dados.transaction(async (tx) => {
      const papelDeQuem = await papelDe(tx, viagemId, userId, true);
      if (papelDeQuem === 'ausente') return 'ausente';
      if (papelDeQuem !== 'owner') return 'posse';
      const alvo = await participanteAtivo(tx, viagemId, participanteId);
      if (!alvo) return 'sumido';
      if (!alvo.user_id || alvo.user_id === userId) return 'entrada';
      const dono = await tx.query<{ id: string }[]>(
        `SELECT id FROM travel.trip_participants
         WHERE trip_id = $1 AND user_id = $2 AND role = 'owner' AND removed_at IS NULL`,
        [viagemId, userId],
      );
      if (dono.length === 0) return 'posse';
      await tx.query(
        `INSERT INTO travel.trip_ownership_transfers (trip_id, from_user_id, to_user_id) VALUES ($1, $2, $3)`,
        [viagemId, userId, alvo.user_id],
      );
      await tx.query(`UPDATE travel.trips SET owner_user_id = $2, updated_at = now() WHERE id = $1`, [viagemId, alvo.user_id]);
      await tx.query(`UPDATE travel.trip_participants SET role = 'supreme_traveler'::travel.participant_role WHERE id = $1`, [dono[0].id]);
      await tx.query(`UPDATE travel.trip_participants SET role = 'owner'::travel.participant_role WHERE id = $1`, [participanteId]);
      return 'ok';
    });
  }

  async carteira(donoId: string, filtro: FiltroDaCarteira, idioma = 'pt-BR'): Promise<Carteira> {
    const viagens = await this.listar(donoId, filtro, undefined, idioma);
    const totais = await this.dados.query<{ todas: string; proximas: string; rascunhos: string }[]>(
      `SELECT
         count(*)::text AS todas,
         count(*) FILTER (WHERE ${STATUS} IN ('upcoming', 'happening'))::text AS proximas,
         count(*) FILTER (WHERE ${STATUS} = 'draft')::text AS rascunhos
       FROM travel.trips t
       WHERE t.deleted_at IS NULL AND t.is_active AND ${ACESSO}`,
      [donoId],
    );
    return {
      counts: {
        all: Number(totais[0]?.todas ?? 0),
        upcoming: Number(totais[0]?.proximas ?? 0),
        drafts: Number(totais[0]?.rascunhos ?? 0),
      },
      trips: viagens,
    };
  }

  async ficha(donoId: string, viagemId: string, idioma = 'pt-BR'): Promise<ViagemLida | null> {
    const viagens = await this.listar(donoId, 'todas', viagemId, idioma);
    return viagens[0] ?? null;
  }

  async guardarCapa(donoId: string, viagemId: string, chave: string): Promise<string | null | 'ausente' | 'proibido'> {
    return this.dados.transaction(async (tx) => {
      const papel = await papelDe(tx, viagemId, donoId, true);
      if (papel === 'ausente') return 'ausente';
      if (!visaoDe(papel).edit) return 'proibido';
      const atuais = await tx.query<{ cover_storage_key: string | null }[]>(
        `SELECT cover_storage_key FROM travel.trips WHERE id = $1`,
        [viagemId],
      );
      await tx.query(`UPDATE travel.trips SET cover_storage_key = $2, updated_at = now() WHERE id = $1`, [viagemId, chave]);
      return atuais[0]?.cover_storage_key ?? null;
    });
  }

  async chaveDaCapa(donoId: string, viagemId: string): Promise<string | null | 'ausente'> {
    const papel = await papelDe(this.dados, viagemId, donoId, false);
    if (papel === 'ausente') return 'ausente';
    const linhas = await this.dados.query<{ cover_storage_key: string | null }[]>(
      `SELECT cover_storage_key FROM travel.trips WHERE id = $1 AND deleted_at IS NULL AND is_active`,
      [viagemId],
    );
    return linhas[0]?.cover_storage_key ?? null;
  }

  async renomear(userId: string, viagemId: string, participanteId: string, nome: string): Promise<'ok' | 'ausente' | 'proibido' | 'duplicado'> {
    const papel = await papelDe(this.dados, viagemId, userId, false);
    if (papel === 'ausente') return 'ausente';
    if (!visaoDe(papel).edit) return 'proibido';
    try {
      const linhas = linhasDe(
        await this.dados.query<{ id: string }[] | [{ id: string }[], number]>(
          `UPDATE travel.trip_participants
           SET display_name = $3
           WHERE id = $1 AND trip_id = $2 AND removed_at IS NULL
             AND NOT EXISTS (
               SELECT 1 FROM travel.trip_participants outro
               WHERE outro.trip_id = $2 AND outro.removed_at IS NULL AND outro.id <> $1
                 AND lower(outro.display_name) = lower($3)
             )
           RETURNING id`,
          [participanteId, viagemId, nome],
        ),
      );
      return linhas.length === 0 ? await this.motivoDoNome(viagemId, participanteId) : 'ok';
    } catch (erro) {
      if (codigoDe(erro) === '23505') return 'duplicado';
      throw erro;
    }
  }

  private async comToken<T>(
    userId: string,
    token: string,
    efeito: (tx: { query: DataSource['query'] }, convite: LinhaConvite) => Promise<T>,
  ): Promise<T | 'convite' | 'alheio' | 'usado' | 'pessoa'> {
    try {
      return await this.dados.transaction(async (tx) => {
        const linhas = await tx.query<LinhaConvite[]>(
          `SELECT i.id, i.trip_id, i.participant_id, i.status::text AS status, i.invited_email,
                  i.invited_user_id, i.role::text AS role, tr.title, lower(caller.email) AS caller_email
           FROM travel.trip_invitation_tokens tok
           JOIN travel.trip_invitations i ON i.id = tok.invitation_id
           JOIN travel.trips tr ON tr.id = i.trip_id AND tr.deleted_at IS NULL AND tr.is_active
           JOIN identity.users caller ON caller.id = $2 AND caller.deleted_at IS NULL
           WHERE tok.token_hash = $1
           FOR UPDATE OF tok`,
          [hashDe(token), userId],
        );
        const convite = linhas[0];
        if (!convite) return 'convite';
        if (convite.caller_email !== convite.invited_email.toLowerCase()) return 'alheio';
        if (convite.status !== 'pending') return 'usado';
        await tx.query(
          `UPDATE travel.trip_invitation_tokens SET opened_at = COALESCE(opened_at, clock_timestamp()) WHERE invitation_id = $1`,
          [convite.id],
        );
        return efeito(tx, convite);
      });
    } catch (erro) {
      if (codigoDe(erro) === '23505') return 'pessoa';
      throw erro;
    }
  }

  private async comConviteId<T>(
    userId: string,
    inviteId: string,
    efeito: (tx: { query: DataSource['query'] }, convite: LinhaConvite) => Promise<T>,
  ): Promise<T | 'convite' | 'alheio' | 'usado' | 'pessoa'> {
    try {
      return await this.dados.transaction(async (tx) => {
        const linhas = await tx.query<(LinhaConvite & { invited_user_id: string | null })[]>(
          `SELECT i.id, i.trip_id, i.participant_id, i.status::text AS status, i.invited_email,
                  i.invited_user_id, i.role::text AS role, tr.title, lower(caller.email) AS caller_email
           FROM travel.trip_invitations i
           JOIN travel.trips tr ON tr.id = i.trip_id AND tr.deleted_at IS NULL AND tr.is_active
           JOIN identity.users caller ON caller.id = $2 AND caller.deleted_at IS NULL
           WHERE i.id = $1
           FOR UPDATE OF i`,
          [inviteId, userId],
        );
        const convite = linhas[0];
        if (!convite) return 'convite';
        const ehConvidado =
          convite.invited_user_id === userId ||
          convite.caller_email === convite.invited_email.toLowerCase();
        if (!ehConvidado) return 'alheio';
        if (convite.status !== 'pending') return 'usado';
        await tx.query(
          `UPDATE travel.trip_invitation_tokens SET opened_at = COALESCE(opened_at, clock_timestamp()) WHERE invitation_id = $1`,
          [convite.id],
        );
        return efeito(tx, convite);
      });
    } catch (erro) {
      if (codigoDe(erro) === '23505') return 'pessoa';
      throw erro;
    }
  }

  private async motivoDoNome(viagemId: string, participanteId: string): Promise<'ausente' | 'duplicado'> {
    const linhas = await this.dados.query<{ id: string }[]>(
      `SELECT id FROM travel.trip_participants
       WHERE id = $1 AND trip_id = $2 AND removed_at IS NULL`,
      [participanteId, viagemId],
    );
    return linhas.length === 0 ? 'ausente' : 'duplicado';
  }

  private async listar(donoId: string, filtro: FiltroDaCarteira, viagemId?: string, idioma = 'pt-BR'): Promise<ViagemLida[]> {
    const filtroSql =
      filtro === 'proximas' ? `AND ${STATUS} IN ('upcoming', 'happening')` : filtro === 'rascunhos' ? `AND ${STATUS} = 'draft'` : '';
    const linhas = await this.dados.query<LinhaViagem[]>(
      `SELECT t.id, t.title, t.description, t.start_date::text AS start_date, t.end_date::text AS end_date,
              t.duration_days, ${DIAS} AS day_count, ${STATUS} AS status,
              CASE WHEN ${STATUS} = 'upcoming' THEN (t.start_date - CURRENT_DATE) ELSE NULL END AS days_until,
              t.visibility, t.start_mode, t.adult_count, t.child_count, t.budget_amount::text AS budget_amount,
              t.budget_currency, (t.cover_storage_key IS NOT NULL) AS has_cover,
              (SELECT count(*) FROM travel.trip_destinations d WHERE d.trip_id = t.id) AS destination_count,
              (SELECT count(*)
               FROM itinerary.itinerary_stops s
               JOIN itinerary.itinerary_days d ON d.id = s.itinerary_day_id
               JOIN itinerary.trip_itineraries r ON r.id = d.itinerary_id
               WHERE r.trip_id = t.id AND r.is_active AND s.deleted_at IS NULL) AS num_paradas,
              (SELECT p.role::text FROM travel.trip_participants p
               WHERE p.trip_id = t.id AND p.user_id = $1 AND p.removed_at IS NULL
               LIMIT 1) AS caller_role,
              (SELECT COALESCE(SUM(e.amount_original), 0)::text
               FROM finance.expenses e
               WHERE e.trip_id = t.id AND e.deleted_at IS NULL AND e.is_estimate = false
                 AND (t.budget_currency IS NULL OR e.currency_original = t.budget_currency)) AS expenses_total,
              t.budget_currency AS expenses_currency,
              (SELECT COUNT(*) FROM organization.trip_packing_items pi
               WHERE pi.trip_id = t.id AND pi.deleted_at IS NULL AND pi.is_packed = true) AS packing_done,
              (SELECT COUNT(*) FROM organization.trip_packing_items pi
               WHERE pi.trip_id = t.id AND pi.deleted_at IS NULL) AS packing_total,
              (SELECT COUNT(*) FROM organization.trip_documents doc
               WHERE doc.trip_id = t.id AND doc.deleted_at IS NULL) AS documents_count
       FROM travel.trips t
       WHERE t.deleted_at IS NULL AND t.is_active AND ${ACESSO}
         AND ($2::uuid IS NULL OR t.id = $2)
         ${filtroSql}
       ORDER BY t.start_date ASC NULLS LAST, t.id`,
      [donoId, viagemId ?? null],
    );
    if (linhas.length === 0) return [];
    const destinos = await this.dados.query<LinhaDestino[]>(
      `SELECT d.id, d.trip_id, d.city_id, COALESCE(tc.translated_name, c.name) AS city_name, d.custom_name,
              d.arrival_date::text AS arrival_date, d.departure_date::text AS departure_date, d.sort_order
       FROM travel.trip_destinations d
       LEFT JOIN geography.cities c ON c.id = d.city_id
       LEFT JOIN geography.geographic_translations tc
         ON tc.entity_type = 'city' AND tc.entity_id = c.id AND tc.locale = $2
       WHERE d.trip_id = ANY($1::uuid[])
       ORDER BY d.sort_order, d.id`,
      [linhas.map((linha) => linha.id), idioma],
    );
    const porViagem = new Map<string, DestinoLido[]>();
    for (const destino of destinos) {
      const lista = porViagem.get(destino.trip_id) ?? [];
      lista.push({
        id: destino.id,
        cityId: destino.city_id,
        cityName: destino.city_name,
        customName: destino.custom_name,
        name: destino.city_name ?? destino.custom_name ?? '',
        arrivalDate: dataDe(destino.arrival_date),
        departureDate: dataDe(destino.departure_date),
        sortOrder: destino.sort_order,
      });
      porViagem.set(destino.trip_id, lista);
    }
    const participantes = await this.dados.query<LinhaParticipante[]>(
      `SELECT p.id, p.trip_id, p.user_id, up.username, p.display_name, p.party_kind::text AS party_kind, p.role::text AS role,
              (p.joined_at IS NOT NULL) AS joined
       FROM travel.trip_participants p
       LEFT JOIN identity.user_profiles up ON up.user_id = p.user_id
       WHERE p.trip_id = ANY($1::uuid[]) AND p.removed_at IS NULL
       ORDER BY CASE WHEN p.role = 'owner' THEN 0 WHEN p.party_kind = 'child' THEN 2 ELSE 1 END, p.created_at, p.id`,
      [linhas.map((linha) => linha.id)],
    );
    const pessoas = new Map<string, ParticipanteLido[]>();
    for (const pessoa of participantes) {
      const lista = pessoas.get(pessoa.trip_id) ?? [];
      lista.push({
        id: pessoa.id,
        userId: pessoa.user_id,
        username: pessoa.username ?? null,
        displayName: pessoa.display_name,
        partyKind: pessoa.party_kind,
        role: pessoa.role,
        joined: pessoa.joined,
      });
      pessoas.set(pessoa.trip_id, lista);
    }
    return linhas.map((linha) => ({
      id: linha.id,
      title: linha.title,
      description: linha.description,
      startDate: dataDe(linha.start_date),
      endDate: dataDe(linha.end_date),
      durationDays: linha.duration_days,
      dayCount: Number(linha.day_count),
      status: linha.status,
      daysUntil: linha.days_until === null ? null : Number(linha.days_until),
      visibility: linha.visibility,
      startMode: linha.start_mode,
      adultCount: linha.adult_count,
      childCount: linha.child_count,
      budgetAmount: linha.budget_amount === null ? null : Number(linha.budget_amount),
      budgetCurrency: linha.budget_currency?.trim() || null,
      hasCover: linha.has_cover,
      destinationCount: Number(linha.destination_count),
      numParadas: Number(linha.num_paradas),
      destinations: porViagem.get(linha.id) ?? [],
      participants: pessoas.get(linha.id) ?? [],
      view: visaoDe(linha.caller_role ?? 'owner'),
      callerRole: linha.caller_role,
      summary: {
        expensesTotal: Number(linha.expenses_total ?? 0),
        expensesCurrency: linha.expenses_currency?.trim() || null,
        packingDone: Number(linha.packing_done),
        packingTotal: Number(linha.packing_total),
        documentsCount: Number(linha.documents_count),
      } satisfies TripSummary,
    }));
  }

  async fichaPublica(viagemId: string, _idioma?: string): Promise<ViagemPublica | 'ausente' | 'privada'> {
    const linhas = await this.dados.query<{ id: string; title: string; start_date: string | null; end_date: string | null; duration_days: number | null; has_cover: boolean; visibility: string; num_paradas: number }[]>(
      `SELECT t.id, t.title, t.start_date, t.end_date, t.duration_days, t.has_cover,
              t.visibility,
              COALESCE((
                SELECT COUNT(*) FROM travel.itinerary_stops s
                WHERE s.trip_id = t.id AND s.deleted_at IS NULL
              ), 0)::int AS num_paradas
       FROM travel.trips t
       WHERE t.id = $1 AND t.deleted_at IS NULL`,
      [viagemId],
    );
    if (linhas.length === 0) return 'ausente';
    const trip = linhas[0];
    if (trip.visibility !== 'public') return 'privada';

    const destRows = await this.dados.query<{ city_name: string | null; custom_name: string | null }[]>(
      `SELECT td.city_name, td.custom_name
       FROM travel.trip_destinations td
       WHERE td.trip_id = $1 AND td.deleted_at IS NULL
       ORDER BY td.sort_order ASC`,
      [viagemId],
    );
    const destinations = destRows.map((d) => ({ name: (d.city_name ?? d.custom_name ?? '').trim() })).filter((d) => d.name);

    return {
      id: trip.id,
      title: trip.title,
      startDate: trip.start_date ? String(trip.start_date).substring(0, 10) : null,
      endDate: trip.end_date ? String(trip.end_date).substring(0, 10) : null,
      durationDays: trip.duration_days ? Number(trip.duration_days) : null,
      destinations,
      numParadas: Number(trip.num_paradas),
      hasCover: trip.has_cover,
    };
  }
}

async function gravarParticipantes(
  tx: { query: DataSource['query'] },
  viagemId: string,
  donoId: string,
  nomeDoDono: string,
  adultos: number,
  criancas: number,
): Promise<void> {
  const usados = new Set([nomeDoDono.trim().toLowerCase()]);
  const proximo = (): string => {
    let numero = 1;
    while (usados.has(`viajante ${numero}`)) numero += 1;
    const nome = `Viajante ${numero}`;
    usados.add(nome.toLowerCase());
    return nome;
  };
  await tx.query(
    `INSERT INTO travel.trip_participants (trip_id, user_id, display_name, party_kind, role, joined_at, created_at)
     VALUES ($1, $2, $3, 'adult'::travel.party_kind, 'owner'::travel.participant_role, clock_timestamp(), clock_timestamp())`,
    [viagemId, donoId, nomeDoDono.trim() || proximo()],
  );
  for (let i = 1; i < adultos; i += 1) {
    await tx.query(
      `INSERT INTO travel.trip_participants (trip_id, display_name, party_kind, role, created_at)
       VALUES ($1, $2, 'adult'::travel.party_kind, 'supreme_traveler'::travel.participant_role, clock_timestamp())`,
      [viagemId, proximo()],
    );
  }
  for (let i = 0; i < criancas; i += 1) {
    await tx.query(
      `INSERT INTO travel.trip_participants (trip_id, display_name, party_kind, role, created_at)
       VALUES ($1, $2, 'child'::travel.party_kind, NULL, clock_timestamp())`,
      [viagemId, proximo()],
    );
  }
  await copiarMala(tx, viagemId);
}

async function copiarMala(tx: { query: DataSource['query'] }, viagemId: string, participanteId?: string): Promise<void> {
  await tx.query(
    `INSERT INTO organization.trip_packing_items (trip_id, participant_id, catalog_item_id, category_id, name)
     SELECT pessoa.trip_id, pessoa.id, item.id, item.category_id, item.name
     FROM travel.trip_participants pessoa
     JOIN organization.packing_catalog_items item ON item.is_default
     JOIN organization.packing_categories categoria ON categoria.id = item.category_id AND categoria.is_active
     WHERE pessoa.trip_id = $1
       AND ($2::uuid IS NULL OR pessoa.id = $2::uuid)
       AND NOT EXISTS (
         SELECT 1 FROM organization.trip_packing_items existente
         WHERE existente.participant_id = pessoa.id
           AND existente.catalog_item_id = item.id
           AND existente.deleted_at IS NULL
       )`,
    [viagemId, participanteId ?? null],
  );
}

async function copiarRoteiro(tx: { query: DataSource['query'] }, origemId: string, novoId: string, userId: string): Promise<void> {
  const roteiros = await tx.query<{ id: string; title: string | null; description: string | null }[]>(
    `SELECT id, title, description FROM itinerary.trip_itineraries
     WHERE trip_id = $1 AND is_active ORDER BY version DESC LIMIT 1`,
    [origemId],
  );
  if (roteiros.length === 0) return;
  const novos = await tx.query<{ id: string }[]>(
    `INSERT INTO itinerary.trip_itineraries (trip_id, version, title, description, is_active, created_by_user_id)
     VALUES ($1, 1, $2, $3, true, $4) RETURNING id`,
    [novoId, roteiros[0].title, roteiros[0].description, userId],
  );
  const roteiroNovo = novos[0].id;
  await tx.query(
    `INSERT INTO itinerary.itinerary_days (itinerary_id, trip_destination_id, day_number, date, title, notes, sort_order)
     SELECT $2, destino.id, dia.day_number, dia.date, dia.title, dia.notes, dia.sort_order
     FROM itinerary.itinerary_days dia
     LEFT JOIN travel.trip_destinations origem_destino ON origem_destino.id = dia.trip_destination_id
     LEFT JOIN travel.trip_destinations destino
       ON destino.trip_id = $3 AND destino.sort_order = origem_destino.sort_order
      AND destino.city_id IS NOT DISTINCT FROM origem_destino.city_id
      AND destino.custom_name IS NOT DISTINCT FROM origem_destino.custom_name
     WHERE dia.itinerary_id = $1`,
    [roteiros[0].id, roteiroNovo, novoId],
  );
  await tx.query(
    `INSERT INTO itinerary.itinerary_stops (
       itinerary_day_id, place_id, title, description, start_time, end_time, duration_minutes,
       estimated_cost, estimated_currency, sort_order, notes
     )
     SELECT dia_novo.id, parada.place_id, parada.title, parada.description, parada.start_time, parada.end_time,
            parada.duration_minutes, parada.estimated_cost, parada.estimated_currency, parada.sort_order, parada.notes
     FROM itinerary.itinerary_stops parada
     JOIN itinerary.itinerary_days dia_velho ON dia_velho.id = parada.itinerary_day_id
     JOIN itinerary.itinerary_days dia_novo ON dia_novo.itinerary_id = $2 AND dia_novo.day_number = dia_velho.day_number
     WHERE dia_velho.itinerary_id = $1 AND parada.deleted_at IS NULL`,
    [roteiros[0].id, roteiroNovo],
  );
  await tx.query(
    `INSERT INTO itinerary.itinerary_transfers (
       itinerary_day_id, from_stop_id, to_stop_id, transport_type, duration_seconds, distance_meters, geometry, provider_reference, notes
     )
     SELECT dia_novo.id, de_nova.id, para_nova.id, deslocamento.transport_type, deslocamento.duration_seconds,
            deslocamento.distance_meters, deslocamento.geometry, deslocamento.provider_reference, deslocamento.notes
     FROM itinerary.itinerary_transfers deslocamento
     JOIN itinerary.itinerary_days dia_velho ON dia_velho.id = deslocamento.itinerary_day_id
     JOIN itinerary.itinerary_days dia_novo ON dia_novo.itinerary_id = $2 AND dia_novo.day_number = dia_velho.day_number
     LEFT JOIN itinerary.itinerary_stops de_velha ON de_velha.id = deslocamento.from_stop_id
     LEFT JOIN itinerary.itinerary_stops de_nova ON de_nova.itinerary_day_id = dia_novo.id AND de_nova.sort_order = de_velha.sort_order
     LEFT JOIN itinerary.itinerary_stops para_velha ON para_velha.id = deslocamento.to_stop_id
     LEFT JOIN itinerary.itinerary_stops para_nova ON para_nova.itinerary_day_id = dia_novo.id AND para_nova.sort_order = para_velha.sort_order
     WHERE dia_velho.itinerary_id = $1`,
    [roteiros[0].id, roteiroNovo],
  );
  await tx.query(`UPDATE travel.trips SET source_itinerary_id = $2 WHERE id = $1`, [novoId, roteiroNovo]);
}

async function participanteAtivo(
  tx: { query: DataSource['query'] },
  viagemId: string,
  participanteId: string,
): Promise<{ role: Papel | null; party_kind: 'adult' | 'child'; user_id: string | null } | null> {
  const linhas = await tx.query<{ role: Papel | null; party_kind: 'adult' | 'child'; user_id: string | null }[]>(
    `SELECT role::text AS role, party_kind::text AS party_kind, user_id
     FROM travel.trip_participants
     WHERE id = $1 AND trip_id = $2 AND removed_at IS NULL`,
    [participanteId, viagemId],
  );
  return linhas[0] ?? null;
}

async function papelDe(
  tx: { query: DataSource['query'] },
  viagemId: string,
  userId: string,
  travar: boolean,
): Promise<Papel | 'ausente'> {
  const linhas = await tx.query<{ role: Papel | null }[]>(
    `SELECT p.role::text AS role
     FROM travel.trips t
     LEFT JOIN travel.trip_participants p ON p.trip_id = t.id AND p.user_id = $2 AND p.removed_at IS NULL
     WHERE t.id = $1 AND t.deleted_at IS NULL AND t.is_active
       AND (t.owner_user_id = $2 OR p.id IS NOT NULL)
     ${travar ? 'FOR UPDATE OF t' : ''}`,
    [viagemId, userId],
  );
  if (linhas.length === 0) return 'ausente';
  return linhas[0].role ?? 'owner';
}

function linhasDe<T>(resultado: T[] | [T[], number]): T[] {
  return Array.isArray(resultado[0]) ? resultado[0] : (resultado as T[]);
}

function codigoDe(erro: unknown): string | undefined {
  return typeof erro === 'object' && erro !== null && 'code' in erro ? String((erro as { code: unknown }).code) : undefined;
}

interface LinhaConvite {
  id: string;
  trip_id: string;
  participant_id: string;
  status: string;
  invited_email: string;
  invited_user_id?: string | null;
  role: PapelDoConvite;
  title: string;
  caller_email: string;
}

class FalhaNaViagem extends Error {
  constructor(readonly falha: 'pessoa' | 'duplicado') {
    super(falha);
  }
}

async function gravarConvites(
  tx: { query: DataSource['query'] },
  viagemId: string,
  convidadoPor: string,
  nomeDeQuemConvida: string,
  titulo: string,
  convites: ConviteNovo[],
): Promise<ConviteParaEnviar[]> {
  const enviados: ConviteParaEnviar[] = [];
  const idiomaDeQuemConvida = await idiomaDe(tx, convidadoPor);
  const contexto = await contextoDoConvite(tx, viagemId);
  const perfis = await tx.query<{ username: string | null }[]>(
    `SELECT username FROM identity.user_profiles WHERE user_id = $1`,
    [convidadoPor],
  );
  const usernameDeQuemConvida = perfis[0]?.username?.trim() || '';
  // KAN-158: nome provisório genérico (Viajante N), nunca a local-part do e-mail.
  const nomes = await tx.query<{ display_name: string }[]>(
    `SELECT display_name FROM travel.trip_participants WHERE trip_id = $1 AND removed_at IS NULL`,
    [viagemId],
  );
  const usados = new Set(nomes.map((n) => n.display_name.trim().toLowerCase()));
  const proximoViajante = (): string => {
    let numero = 1;
    while (usados.has(`viajante ${numero}`)) numero += 1;
    const nome = `Viajante ${numero}`;
    usados.add(nome.toLowerCase());
    return nome;
  };
  for (const convite of convites) {
    const email = convite.email.trim().toLowerCase();
    const nome = proximoViajante();
    const pendente = await tx.query<{ id: string }[]>(
      `SELECT id FROM travel.trip_invitations
       WHERE trip_id = $1 AND lower(invited_email) = $2 AND status = 'pending'`,
      [viagemId, email],
    );
    if (pendente.length > 0) throw new FalhaNaViagem('pessoa');
    const contas = await tx.query<{ id: string; locale: IdiomaDoConvite }[]>(
      `SELECT u.id,
              CASE WHEN pref.locale IN ('pt-BR', 'en', 'es') THEN pref.locale ELSE 'pt-BR' END AS locale
       FROM identity.users u
       LEFT JOIN identity.user_preferences pref ON pref.user_id = u.id
       WHERE lower(u.email) = $1 AND u.deleted_at IS NULL`,
      [email],
    );
    const conta = contas[0];
    if (conta) {
      const jaEsta = await tx.query<{ id: string }[]>(
        `SELECT id FROM travel.trip_participants WHERE trip_id = $1 AND user_id = $2 AND removed_at IS NULL`,
        [viagemId, conta.id],
      );
      if (jaEsta.length > 0) throw new FalhaNaViagem('pessoa');
    }
    const pessoas = await tx.query<{ id: string }[]>(
      `INSERT INTO travel.trip_participants (trip_id, display_name, party_kind, role, created_at)
       VALUES ($1, $2, 'adult'::travel.party_kind, $3::travel.participant_role, clock_timestamp())
       RETURNING id`,
      [viagemId, nome, convite.role],
    );
    await copiarMala(tx, viagemId, pessoas[0].id);
    const convitesGravados = await tx.query<{ id: string }[]>(
      `INSERT INTO travel.trip_invitations (
         trip_id, participant_id, invited_by_user_id, invited_email, invited_user_id, channel, role
       ) VALUES (
         $1, $2, $3, $4, $5, 'email'::travel.invitation_channel, $6::travel.participant_role
       )
       RETURNING id`,
      [viagemId, pessoas[0].id, convidadoPor, email, conta?.id ?? null, convite.role],
    );
    const token = randomBytes(32).toString('base64url');
    await tx.query(`INSERT INTO travel.trip_invitation_tokens (invitation_id, token_hash) VALUES ($1, $2)`, [convitesGravados[0].id, hashDe(token)]);
    const inviteId = convitesGravados[0].id;
    if (conta) {
      await tx.query(
        `INSERT INTO platform.outbox_events (aggregate_type, aggregate_id, event_type, payload)
         VALUES ('trip_invitation', $1, 'notification.trip_invite', $2::jsonb)`,
        [
          inviteId,
          JSON.stringify({
            inviteId,
            tripId: viagemId,
            inviteeUserId: conta.id,
            inviterName: nomeDeQuemConvida,
            inviterUsername: usernameDeQuemConvida,
            tripTitle: titulo,
          }),
        ],
      );
    }
    enviados.push({
      email,
      token,
      idioma: conta ? conta.locale : idiomaDeQuemConvida,
      nomeDeQuemConvida,
      titulo,
      inviteId,
      tripId: viagemId,
      inviteeUserId: conta?.id ?? null,
      inicio: contexto.inicio,
      fim: contexto.fim,
      dias: contexto.dias,
      cidades: contexto.cidades,
      participantes: contexto.participantes,
    });
  }
  return enviados;
}

async function contextoDoConvite(
  tx: { query: DataSource['query'] },
  viagemId: string,
): Promise<{ inicio: string | null; fim: string | null; dias: number | null; cidades: string[]; participantes: number }> {
  const linhas = await tx.query<{ start_date: string | Date | null; end_date: string | Date | null; duration_days: number | null; pessoas: string }[]>(
    `SELECT t.start_date, t.end_date, t.duration_days,
            (SELECT count(*)::text FROM travel.trip_participants p
              WHERE p.trip_id = t.id AND p.removed_at IS NULL AND p.user_id IS NOT NULL) AS pessoas
     FROM travel.trips t WHERE t.id = $1`,
    [viagemId],
  );
  const cidades = await tx.query<{ nome: string | null }[]>(
    `SELECT COALESCE(c.name, d.custom_name) AS nome
     FROM travel.trip_destinations d
     LEFT JOIN geography.cities c ON c.id = d.city_id
     WHERE d.trip_id = $1
     ORDER BY d.sort_order, d.id`,
    [viagemId],
  );
  const linha = linhas[0];
  const dias = linha?.duration_days;
  return {
    inicio: dataDe(linha?.start_date ?? null),
    fim: dataDe(linha?.end_date ?? null),
    dias: typeof dias === 'number' && dias > 0 ? dias : null,
    cidades: cidades.map((cidade) => cidade.nome?.trim() ?? '').filter(Boolean),
    participantes: Number(linha?.pessoas ?? 0) || 0,
  };
}

async function idiomaDe(tx: { query: DataSource['query'] }, userId: string): Promise<IdiomaDoConvite> {
  const linhas = await tx.query<{ locale: string }[]>(`SELECT locale FROM identity.user_preferences WHERE user_id = $1`, [userId]);
  const locale = linhas[0]?.locale;
  if (locale === 'pt-BR' || locale === 'en' || locale === 'es') return locale;
  return 'pt-BR';
}

function hashDe(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

function abertoDe(convite: LinhaConvite): ConviteAberto {
  return { tripId: convite.trip_id, tripTitle: convite.title, role: convite.role, status: 'pending' };
}

function falhaDeConvite(erro: unknown): 'pessoa' | 'duplicado' {
  if (erro instanceof FalhaNaViagem) return erro.falha;
  if (codigoDe(erro) === '23505') return 'pessoa';
  throw erro;
}

function dataDe(valor: string | Date | null): string | null {
  if (!valor) return null;
  if (valor instanceof Date) return valor.toISOString().slice(0, 10);
  return String(valor).slice(0, 10);
}
