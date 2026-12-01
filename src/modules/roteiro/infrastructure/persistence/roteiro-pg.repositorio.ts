import { Inject, Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { visaoDe } from '../../../viagem/domain/visao';
import { Papel } from '../../../viagem/domain/ports/viagem.port';
import {
  DeslocamentoLido,
  DeslocamentoNovo,
  DiaLido,
  DiaNovo,
  FalhaRoteiro,
  GeracaoLida,
  ParadaLida,
  ParadaNova,
  PedidoDeGeracao,
  RoteiroLido,
  RoteiroRepositorio,
} from '../../domain/roteiro.port';

interface Acesso {
  role: Papel | null;
}

@Injectable()
export class RoteiroPgRepositorio implements RoteiroRepositorio {
  constructor(@Inject(DataSource) private readonly dados: DataSource) {}

  async ler(userId: string, viagemId: string): Promise<RoteiroLido | 'ausente'> {
    if (!(await this.acesso(viagemId, userId))) return 'ausente';
    return this.montar(viagemId);
  }

  async lerComoAdmin(viagemId: string): Promise<RoteiroLido | 'ausente'> {
    const viagens = await this.dados.query<{ id: string }[]>(`SELECT id FROM travel.trips WHERE id = $1 AND deleted_at IS NULL`, [viagemId]);
    if (viagens.length === 0) return 'ausente';
    return this.montar(viagemId);
  }

  async criarDia(userId: string, viagemId: string, dia: DiaNovo): Promise<RoteiroLido | FalhaRoteiro> {
    const edicao = await this.podeEditar(viagemId, userId);
    if (edicao !== 'ok') return edicao;
    return this.dados.transaction(async (tx) => {
      if (dia.destinationId) {
        const destinos = await tx.query<{ id: string }[]>(
          `SELECT id FROM travel.trip_destinations WHERE id = $1 AND trip_id = $2`,
          [dia.destinationId, viagemId],
        );
        if (destinos.length === 0) return 'destino';
      }
      const roteiroId = await garantirRoteiro(tx, viagemId, userId);
      await tx.query(
        `INSERT INTO itinerary.itinerary_days (itinerary_id, trip_destination_id, day_number, date, title, sort_order)
         VALUES ($1, $2, $3, $4, $5, $3)`,
        [roteiroId, dia.destinationId ?? null, dia.dayNumber, dia.date ?? null, dia.title ?? null],
      );
      return this.montar(viagemId, tx);
    });
  }

  async criarParada(userId: string, viagemId: string, diaId: string, parada: ParadaNova): Promise<RoteiroLido | FalhaRoteiro> {
    const edicao = await this.podeEditar(viagemId, userId);
    if (edicao !== 'ok') return edicao;
    const dias = await this.dados.query<{ id: string }[]>(
      `SELECT d.id FROM itinerary.itinerary_days d
       JOIN itinerary.trip_itineraries i ON i.id = d.itinerary_id
       WHERE d.id = $1 AND i.trip_id = $2`,
      [diaId, viagemId],
    );
    if (dias.length === 0) return 'dia';
    if (parada.placeId) {
      const lugares = await this.dados.query<{ id: string }[]>(
        `SELECT id FROM catalog.places WHERE id = $1 AND status = 'active'`,
        [parada.placeId],
      );
      if (lugares.length === 0) return 'parada';
    }
    await this.dados.query(
      `INSERT INTO itinerary.itinerary_stops (itinerary_day_id, place_id, title, sort_order, start_time, duration_minutes)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [diaId, parada.placeId ?? null, parada.title, parada.sortOrder, parada.startTime ?? null, parada.durationMinutes ?? null],
    );
    return this.montar(viagemId);
  }

  async criarDeslocamento(
    userId: string,
    viagemId: string,
    diaId: string,
    deslocamento: DeslocamentoNovo,
  ): Promise<RoteiroLido | FalhaRoteiro> {
    const edicao = await this.podeEditar(viagemId, userId);
    if (edicao !== 'ok') return edicao;
    const paradas = await this.dados.query<{ id: string }[]>(
      `SELECT id FROM itinerary.itinerary_stops WHERE itinerary_day_id = $1`,
      [diaId],
    );
    const ids = new Set(paradas.map((parada) => parada.id));
    const dia = await this.dados.query<{ id: string }[]>(
      `SELECT d.id FROM itinerary.itinerary_days d
       JOIN itinerary.trip_itineraries i ON i.id = d.itinerary_id
       WHERE d.id = $1 AND i.trip_id = $2`,
      [diaId, viagemId],
    );
    if (dia.length === 0) return 'dia';
    if ((deslocamento.fromStopId && !ids.has(deslocamento.fromStopId)) || (deslocamento.toStopId && !ids.has(deslocamento.toStopId))) {
      return 'parada';
    }
    await this.dados.query(
      `INSERT INTO itinerary.itinerary_transfers (itinerary_day_id, from_stop_id, to_stop_id, transport_type, duration_seconds)
       VALUES ($1, $2, $3, $4, $5)`,
      [diaId, deslocamento.fromStopId ?? null, deslocamento.toStopId ?? null, deslocamento.transportType, deslocamento.durationSeconds ?? null],
    );
    return this.montar(viagemId);
  }

  async marcarFeito(userId: string, viagemId: string, paradaId: string, feito: boolean): Promise<RoteiroLido | FalhaRoteiro> {
    if (!(await this.acesso(viagemId, userId))) return 'ausente';
    const atualizadas = await this.dados.query(
      `UPDATE itinerary.itinerary_stops s
       SET completed_at = CASE WHEN $3 THEN clock_timestamp() ELSE NULL END,
           completed_by_user_id = CASE WHEN $3 THEN $4::uuid ELSE NULL END
       FROM itinerary.itinerary_days d
       JOIN itinerary.trip_itineraries i ON i.id = d.itinerary_id
       WHERE s.id = $1 AND s.itinerary_day_id = d.id AND i.trip_id = $2
       RETURNING s.id`,
      [paradaId, viagemId, feito, userId],
    );
    const linhas = Array.isArray(atualizadas[0]) ? atualizadas[0] : atualizadas;
    if (linhas.length === 0) return 'parada';
    return this.montar(viagemId);
  }

  async removerParada(userId: string, viagemId: string, paradaId: string): Promise<RoteiroLido | FalhaRoteiro> {
    const edicao = await this.podeEditar(viagemId, userId);
    if (edicao !== 'ok') return edicao;
    return this.dados.transaction(async (tx) => {
      const alvo = await tx.query<{ id: string; itinerary_day_id: string }[]>(
        `SELECT s.id, s.itinerary_day_id
         FROM itinerary.itinerary_stops s
         JOIN itinerary.itinerary_days d ON d.id = s.itinerary_day_id
         JOIN itinerary.trip_itineraries i ON i.id = d.itinerary_id
         WHERE s.id = $1 AND i.trip_id = $2`,
        [paradaId, viagemId],
      );
      if (alvo.length === 0) return 'parada';
      await tx.query(`DELETE FROM itinerary.itinerary_transfers WHERE from_stop_id = $1 OR to_stop_id = $1`, [paradaId]);
      await tx.query(`DELETE FROM itinerary.itinerary_stops WHERE id = $1`, [paradaId]);
      await tx.query(
        `WITH ordenadas AS (
           SELECT id, row_number() OVER (ORDER BY sort_order, id) - 1 AS nova
           FROM itinerary.itinerary_stops WHERE itinerary_day_id = $1
         )
         UPDATE itinerary.itinerary_stops s SET sort_order = ordenadas.nova
         FROM ordenadas WHERE s.id = ordenadas.id`,
        [alvo[0].itinerary_day_id],
      );
      return this.montar(viagemId, tx);
    });
  }

  async reordenarParadas(
    userId: string,
    viagemId: string,
    diaId: string,
    stopIds: string[],
  ): Promise<RoteiroLido | FalhaRoteiro> {
    const edicao = await this.podeEditar(viagemId, userId);
    if (edicao !== 'ok') return edicao;
    const dia = await this.dados.query<{ id: string }[]>(
      `SELECT d.id FROM itinerary.itinerary_days d
       JOIN itinerary.trip_itineraries i ON i.id = d.itinerary_id
       WHERE d.id = $1 AND i.trip_id = $2`,
      [diaId, viagemId],
    );
    if (dia.length === 0) return 'dia';
    const atuais = await this.dados.query<{ id: string; start_time: string | null }[]>(
      `SELECT id, start_time::text AS start_time FROM itinerary.itinerary_stops WHERE itinerary_day_id = $1 ORDER BY sort_order, id`,
      [diaId],
    );
    if (atuais.length !== stopIds.length || !atuais.every((p) => stopIds.includes(p.id))) return 'parada';
    const horarios = atuais.map((p) => (p.start_time ? p.start_time.slice(0, 5) : null));
    await this.dados.transaction(async (tx) => {
      for (let i = 0; i < stopIds.length; i += 1) {
        await tx.query(
          `UPDATE itinerary.itinerary_stops SET sort_order = $2, start_time = $3 WHERE id = $1 AND itinerary_day_id = $4`,
          [stopIds[i], i, horarios[i], diaId],
        );
      }
    });
    return this.montar(viagemId);
  }

  async gerar(userId: string, viagemId: string, pedido: PedidoDeGeracao, chave?: string | null): Promise<GeracaoLida | FalhaRoteiro> {
    const edicao = await this.podeEditar(viagemId, userId);
    if (edicao !== 'ok') return edicao;
    const progressivo = !!(process.env.OPENAI_API_KEY ?? '').trim();
    try {
      return await this.dados.transaction(async (tx) => {
        if (chave) {
          const guardadas = await tx.query<{ response_body: GeracaoLida }[]>(
            `SELECT response_body FROM platform.idempotency_keys WHERE idempotency_key = $1 AND scope = 'itinerary.generate'`,
            [chave],
          );
          if (guardadas[0]) return guardadas[0].response_body;
        }
        const viagens = await tx.query<{ dias: number; start_date: string | null }[]>(
          `SELECT CASE WHEN start_date IS NOT NULL THEN (end_date - start_date + 1) ELSE duration_days END AS dias,
                  start_date::text AS start_date
           FROM travel.trips WHERE id = $1 AND deleted_at IS NULL`,
          [viagemId],
        );
        if (viagens.length === 0) return 'ausente';
        if (Number(viagens[0].dias) > 14) return 'longa';
        const entrada = { interests: pedido.interests ?? [], pace: pedido.pace ?? null };
        const statusJob = progressivo ? 'processing' : 'completed';
        const jobs = await tx.query<{ id: string }[]>(
          `INSERT INTO itinerary.itinerary_generation_jobs (trip_id, requested_by_user_id, status, input_data, started_at, finished_at)
           VALUES ($1, $2, $4::itinerary.generation_status, $3::jsonb, clock_timestamp(),
                   CASE WHEN $4 = 'completed' THEN clock_timestamp() ELSE NULL END)
           RETURNING id`,
          [viagemId, userId, JSON.stringify(entrada), statusJob],
        );
        const roteiroId = await garantirDias(tx, viagemId, userId, Number(viagens[0].dias), viagens[0].start_date);
        let preenchimento: { filledBy: 'catalog' | 'none' | 'openai'; stops: number } = {
          filledBy: 'none',
          stops: 0,
        };
        if (!progressivo) {
          preenchimento = await preencherParadasDoCatalogo(tx, viagemId, roteiroId, entrada.interests);
          await tx.query(
            `UPDATE itinerary.itinerary_stops s
             SET enrichment_status = 'ready'
             FROM itinerary.itinerary_days d
             WHERE d.id = s.itinerary_day_id AND d.itinerary_id = $1`,
            [roteiroId],
          );
        } else {
          preenchimento = { filledBy: 'openai', stops: 0 };
        }
        await tx.query(
          `INSERT INTO itinerary.itinerary_generation_results (job_id, itinerary_id, result_data)
           VALUES ($1, $2, $3::jsonb)`,
          [jobs[0].id, roteiroId, JSON.stringify(preenchimento)],
        );
        await tx.query(
          `INSERT INTO platform.outbox_events (aggregate_type, aggregate_id, event_type, payload)
           VALUES ('itinerary_generation_job', $1, 'itinerary_generation_requested', $2::jsonb)`,
          [jobs[0].id, JSON.stringify({ tripId: viagemId, itineraryId: roteiroId, ...preenchimento })],
        );
        const resposta: GeracaoLida = {
          jobId: jobs[0].id,
          status: progressivo ? 'running' : 'completed',
          itineraryId: roteiroId,
        };
        if (chave) {
          await tx.query(
            `INSERT INTO platform.idempotency_keys (idempotency_key, scope, response_status, response_body)
             VALUES ($1, 'itinerary.generate', 202, $2::jsonb)`,
            [chave, JSON.stringify(resposta)],
          );
        }
        return resposta;
      });
    } catch (erro) {
      if (chave && codigoDe(erro) === '23505') {
        const linhas = await this.dados.query<{ response_body: GeracaoLida }[]>(
          `SELECT response_body FROM platform.idempotency_keys WHERE idempotency_key = $1 AND scope = 'itinerary.generate'`,
          [chave],
        );
        if (linhas[0]) return linhas[0].response_body;
      }
      throw erro;
    }
  }

  async otimizar(userId: string, viagemId: string): Promise<RoteiroLido | FalhaRoteiro> {
    const edicao = await this.podeEditar(viagemId, userId);
    if (edicao !== 'ok') return edicao;
    return this.dados.transaction(async (tx) => {
      const roteiros = await tx.query<{ id: string }[]>(
        `SELECT id FROM itinerary.trip_itineraries WHERE trip_id = $1 AND is_active ORDER BY version DESC LIMIT 1`,
        [viagemId],
      );
      if (roteiros.length === 0) return 'roteiro';
      await tx.query(
        `WITH ordenadas AS (
           SELECT s.id,
                  row_number() OVER (
                    PARTITION BY s.itinerary_day_id
                    ORDER BY (s.start_time IS NULL), s.start_time, s.sort_order, s.id
                  ) - 1 AS nova
           FROM itinerary.itinerary_stops s
           JOIN itinerary.itinerary_days d ON d.id = s.itinerary_day_id
           WHERE d.itinerary_id = $1
         )
         UPDATE itinerary.itinerary_stops s
         SET sort_order = ordenadas.nova
         FROM ordenadas
         WHERE s.id = ordenadas.id`,
        [roteiros[0].id],
      );
      await tx.query(
        `INSERT INTO itinerary.itinerary_optimization_runs (itinerary_id, requested_by_user_id, status, completed_at)
         VALUES ($1, $2, 'completed', clock_timestamp())`,
        [roteiros[0].id, userId],
      );
      return this.montar(viagemId, tx);
    });
  }

  private async podeEditar(viagemId: string, userId: string): Promise<'ok' | 'ausente' | 'semEdicao'> {
    const acesso = await this.acesso(viagemId, userId);
    if (!acesso) return 'ausente';
    if (!visaoDe(acesso.role ?? 'owner').edit) return 'semEdicao';
    return 'ok';
  }

  private async acesso(viagemId: string, userId: string): Promise<Acesso | undefined> {
    const linhas = await this.dados.query<Acesso[]>(
      `SELECT p.role::text AS role
       FROM travel.trips t
       LEFT JOIN travel.trip_participants p ON p.trip_id = t.id AND p.user_id = $2 AND p.removed_at IS NULL
       WHERE t.id = $1 AND t.deleted_at IS NULL AND t.is_active AND (t.owner_user_id = $2 OR p.id IS NOT NULL)`,
      [viagemId, userId],
    );
    return linhas[0];
  }

  private async montar(viagemId: string, tx: { query: DataSource['query'] } = this.dados): Promise<RoteiroLido> {
    const roteiros = await tx.query<{ id: string }[]>(
      `SELECT id FROM itinerary.trip_itineraries WHERE trip_id = $1 AND is_active ORDER BY version DESC LIMIT 1`,
      [viagemId],
    );
    if (roteiros.length === 0) return { id: null, days: [] };
    const dias = await tx.query<DiaLinha[]>(
      `SELECT id, day_number, date::text AS date, title, trip_destination_id
       FROM itinerary.itinerary_days WHERE itinerary_id = $1 ORDER BY day_number, sort_order, id`,
      [roteiros[0].id],
    );
    const paradas = await tx.query<ParadaLinha[]>(
      `SELECT s.id, s.itinerary_day_id, s.place_id, s.title, s.sort_order, s.start_time::text AS start_time,
              s.duration_minutes, s.completed_at, s.enrichment_status
       FROM itinerary.itinerary_stops s
       JOIN itinerary.itinerary_days d ON d.id = s.itinerary_day_id
       WHERE d.itinerary_id = $1
       ORDER BY s.sort_order, s.id`,
      [roteiros[0].id],
    );
    const deslocamentos = await tx.query<DeslocamentoLinha[]>(
      `SELECT t.id, t.itinerary_day_id, t.from_stop_id, t.to_stop_id, t.transport_type, t.duration_seconds
       FROM itinerary.itinerary_transfers t
       JOIN itinerary.itinerary_days d ON d.id = t.itinerary_day_id
       WHERE d.itinerary_id = $1
       ORDER BY t.id`,
      [roteiros[0].id],
    );
    const days: DiaLido[] = dias.map((dia) => ({
      id: dia.id,
      dayNumber: dia.day_number,
      date: dia.date,
      title: dia.title,
      destinationId: dia.trip_destination_id,
      stops: paradas.filter((parada) => parada.itinerary_day_id === dia.id).map(paradaDe),
      transfers: deslocamentos.filter((item) => item.itinerary_day_id === dia.id).map(deslocamentoDe),
    }));
    return { id: roteiros[0].id, days };
  }
}

/** Preenche dias vazios com lugares do catálogo da cidade destino (até 4/dia). */
async function preencherParadasDoCatalogo(
  tx: { query: DataSource['query'] },
  viagemId: string,
  roteiroId: string,
  interests: string[],
): Promise<{ filledBy: 'catalog' | 'none'; stops: number }> {
  const dias = await tx.query<{ id: string; day_number: number }[]>(
    `SELECT id, day_number FROM itinerary.itinerary_days WHERE itinerary_id = $1 ORDER BY day_number, sort_order, id`,
    [roteiroId],
  );
  const destinos = await tx.query<{ id: string; city_id: string | null; city_name: string | null }[]>(
    `SELECT d.id, d.city_id, c.name AS city_name
     FROM travel.trip_destinations d
     LEFT JOIN geography.cities c ON c.id = d.city_id
     WHERE d.trip_id = $1
     ORDER BY d.sort_order, d.id`,
    [viagemId],
  );
  if (dias.length === 0 || destinos.length === 0) {
    return { filledBy: 'none', stops: 0 };
  }

  const horarios = ['09:00', '12:30', '15:30', '18:00'];
  const porDia = Math.min(4, Math.max(2, interests.length > 0 ? 3 : 3));
  let total = 0;
  const usados = new Set<string>();

  for (let i = 0; i < dias.length; i += 1) {
    const dia = dias[i];
    const destino = destinos[Math.min(i, destinos.length - 1)] ?? destinos[0];
    if (!destino.city_id) continue;

    const existentes = await tx.query<{ total: string }[]>(
      `SELECT count(*)::text AS total FROM itinerary.itinerary_stops WHERE itinerary_day_id = $1`,
      [dia.id],
    );
    if (Number(existentes[0]?.total ?? 0) > 0) continue;

    await tx.query(`UPDATE itinerary.itinerary_days SET trip_destination_id = $2 WHERE id = $1`, [
      dia.id,
      destino.id,
    ]);

    const candidatos = await tx.query<{ id: string; name: string }[]>(
      `SELECT p.id, p.name
       FROM catalog.places p
       WHERE p.city_id = $1 AND p.status = 'active'
       ORDER BY
         CASE WHEN cardinality($2::text[]) > 0 AND lower(p.name) LIKE ANY (
           SELECT '%' || lower(x) || '%' FROM unnest($2::text[]) AS x
         ) THEN 0 ELSE 1 END,
         p.name
       LIMIT 40`,
      [destino.city_id, interests],
    );

    let ordem = 0;
    for (const lugar of candidatos) {
      if (usados.has(lugar.id)) continue;
      usados.add(lugar.id);
      const hora = horarios[Math.min(ordem, horarios.length - 1)];
      await tx.query(
        `INSERT INTO itinerary.itinerary_stops
           (itinerary_day_id, place_id, title, sort_order, start_time, duration_minutes)
         VALUES ($1, $2, $3, $4, $5::time, 90)`,
        [dia.id, lugar.id, lugar.name, ordem, hora],
      );
      ordem += 1;
      total += 1;
      if (ordem >= porDia) break;
    }
  }

  return { filledBy: total > 0 ? 'catalog' : 'none', stops: total };
}

async function garantirDias(
  tx: { query: DataSource['query'] },
  viagemId: string,
  userId: string,
  dias: number,
  inicio: string | null,
): Promise<string> {
  const roteiroId = await garantirRoteiro(tx, viagemId, userId);
  const existentes = await tx.query<{ total: string }[]>(`SELECT count(*)::text AS total FROM itinerary.itinerary_days WHERE itinerary_id = $1`, [roteiroId]);
  if (Number(existentes[0].total) > 0) return roteiroId;
  for (let dia = 1; dia <= dias; dia += 1) {
    const data = inicio ? somarData(inicio, dia - 1) : null;
    await tx.query(
      `INSERT INTO itinerary.itinerary_days (itinerary_id, day_number, date, title, sort_order) VALUES ($1, $2, $3, $4, $2)`,
      [roteiroId, dia, data, `Dia ${dia}`],
    );
  }
  return roteiroId;
}

function somarData(iso: string, dias: number): string {
  const data = new Date(`${iso.slice(0, 10)}T00:00:00Z`);
  data.setUTCDate(data.getUTCDate() + dias);
  return data.toISOString().slice(0, 10);
}

async function garantirRoteiro(tx: { query: DataSource['query'] }, viagemId: string, userId: string): Promise<string> {
  const atuais = await tx.query<{ id: string }[]>(
    `SELECT id FROM itinerary.trip_itineraries WHERE trip_id = $1 AND is_active ORDER BY version DESC LIMIT 1`,
    [viagemId],
  );
  if (atuais.length > 0) return atuais[0].id;
  const criados = await tx.query<{ id: string }[]>(
    `INSERT INTO itinerary.trip_itineraries (trip_id, version, is_active, created_by_user_id)
     VALUES ($1, 1, true, $2) RETURNING id`,
    [viagemId, userId],
  );
  return criados[0].id;
}

function paradaDe(linha: ParadaLinha): ParadaLida {
  return {
    id: linha.id,
    placeId: linha.place_id,
    title: linha.title,
    sortOrder: linha.sort_order,
    startTime: linha.start_time ? linha.start_time.slice(0, 5) : null,
    durationMinutes: linha.duration_minutes,
    done: linha.completed_at !== null,
    enrichmentStatus: linha.enrichment_status === 'skeleton' ? 'skeleton' : 'ready',
  };
}

function deslocamentoDe(linha: DeslocamentoLinha): DeslocamentoLido {
  return {
    id: linha.id,
    fromStopId: linha.from_stop_id,
    toStopId: linha.to_stop_id,
    transportType: linha.transport_type,
    durationSeconds: linha.duration_seconds,
  };
}

interface DiaLinha {
  id: string;
  day_number: number;
  date: string | null;
  title: string | null;
  trip_destination_id: string | null;
}

interface ParadaLinha {
  id: string;
  itinerary_day_id: string;
  place_id: string | null;
  title: string | null;
  sort_order: number;
  start_time: string | null;
  duration_minutes: number | null;
  completed_at: Date | string | null;
  enrichment_status?: string | null;
}

function codigoDe(erro: unknown): string | undefined {
  if (typeof erro !== 'object' || erro === null) return undefined;
  const direto = 'code' in erro ? (erro as { code?: unknown }).code : undefined;
  if (typeof direto === 'string') return direto;
  const driver = 'driverError' in erro ? (erro as { driverError?: { code?: unknown } }).driverError : undefined;
  return typeof driver?.code === 'string' ? driver.code : undefined;
}

interface DeslocamentoLinha {
  id: string;
  itinerary_day_id: string;
  from_stop_id: string | null;
  to_stop_id: string | null;
  transport_type: string | null;
  duration_seconds: number | null;
}
