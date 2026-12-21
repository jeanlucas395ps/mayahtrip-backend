import { Inject, Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { visaoDe } from '../../../viagem/domain/visao';
import { Papel } from '../../../viagem/domain/ports/viagem.port';
import { hospedagemNoItem } from '../../domain/estadia';
import { apresentarTransporte, ehTransporte, validarTransporte } from '../../domain/transporte';
import {
  CandidatoParada,
  idDestinoDoDia,
  normalizarRitmo,
  planejarParadasDoCatalogo,
} from '../../domain/distribuicao-roteiro';
import { validarCidadesDoDia } from '../../domain/cidades-do-dia';
import { eParadaTransicao } from '../../domain/geracao-dia';
import {
  DeslocamentoLido,
  DeslocamentoNovo,
  DiaLido,
  DiaNovo,
  EdicaoDeParada,
  FalhaRoteiro,
  FalhaTransporte,
  GeracaoLida,
  ParadaLida,
  ParadaNova,
  PedidoDeGeracao,
  ResultadoCidades,
  ResultadoParada,
  RoteiroLido,
  RoteiroRepositorio,
} from '../../domain/roteiro.port';

interface Acesso {
  role: Papel | null;
}

@Injectable()
export class RoteiroPgRepositorio implements RoteiroRepositorio {
  constructor(@Inject(DataSource) private readonly dados: DataSource) {}

  async ler(userId: string, viagemId: string, dia?: number): Promise<RoteiroLido | 'ausente'> {
    if (!(await this.acesso(viagemId, userId))) return 'ausente';
    return this.montar(viagemId, this.dados, dia);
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
      const criados = await tx.query<{ id: string }[]>(
        `INSERT INTO itinerary.itinerary_days (itinerary_id, trip_destination_id, day_number, date, title, sort_order)
         VALUES ($1, $2, $3, $4, $5, $3)
         RETURNING id`,
        [roteiroId, dia.destinationId ?? null, dia.dayNumber, dia.date ?? null, dia.title ?? null],
      );
      if (dia.destinationId && criados[0]) await gravarCidadesDoDia(tx, criados[0].id, [dia.destinationId]);
      return this.montar(viagemId, tx);
    });
  }

  async definirCidadeDoDia(
    userId: string,
    viagemId: string,
    diaId: string,
    cityName: string | null,
  ): Promise<ResultadoCidades> {
    if (cityName === null) return this.definirCidadesDoDia(userId, viagemId, diaId, []);
    const nome = cityName.trim();
    if (!nome) return 'destino';
    const edicao = await this.podeEditar(viagemId, userId);
    if (edicao !== 'ok') return edicao;
    const destinos = await this.dados.query<{ id: string; nome: string | null }[]>(
      `SELECT d.id, COALESCE(c.name, d.custom_name) AS nome
       FROM travel.trip_destinations d
       LEFT JOIN geography.cities c ON c.id = d.city_id
       WHERE d.trip_id = $1`,
      [viagemId],
    );
    const alvo = destinos.find((d) => (d.nome ?? '').trim().toLowerCase() === nome.toLowerCase());
    if (!alvo) return 'destino';
    return this.definirCidadesDoDia(userId, viagemId, diaId, [alvo.id]);
  }

  async definirCidadesDoDia(
    userId: string,
    viagemId: string,
    diaId: string,
    destinationIds: string[],
  ): Promise<ResultadoCidades> {
    const edicao = await this.podeEditar(viagemId, userId);
    if (edicao !== 'ok') return edicao;
    const dias = await this.dados.query<{ id: string }[]>(
      `SELECT d.id
       FROM itinerary.itinerary_days d
       JOIN itinerary.trip_itineraries i ON i.id = d.itinerary_id
       WHERE d.id = $1 AND i.trip_id = $2`,
      [diaId, viagemId],
    );
    if (dias.length === 0) return 'dia';
    const destinos = await this.dados.query<{ id: string; nome: string | null; country_code: string | null }[]>(
      `SELECT d.id, COALESCE(c.name, d.custom_name) AS nome, p.iso2 AS country_code
       FROM travel.trip_destinations d
       LEFT JOIN geography.cities c ON c.id = d.city_id
       LEFT JOIN geography.countries p ON p.id = c.country_id
       WHERE d.trip_id = $1
       ORDER BY d.sort_order, d.id`,
      [viagemId],
    );
    const validado = validarCidadesDoDia(
      destinationIds,
      destinos.map((destino) => ({
        id: destino.id,
        name: destino.nome ?? '',
        countryCode: destino.country_code,
      })),
    );
    if (!validado.ok) {
      if (validado.motivo === 'repetida') return { falha: 'cidadeRepetida', id: validado.id };
      if (validado.motivo === 'fora') return { falha: 'cidadeFora', id: validado.id };
      return { falha: 'cidadesExcesso' };
    }
    await this.dados.transaction(async (tx) => {
      await gravarCidadesDoDia(tx, diaId, destinationIds);
    });
    return this.montar(viagemId);
  }

  async criarParada(userId: string, viagemId: string, diaId: string, parada: ParadaNova): Promise<ResultadoParada> {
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
    const transporte = await this.prepararTransporte(viagemId, diaId, parada);
    if (transporte && 'falha' in transporte) return transporte;
    if (parada.lodgingId) {
      const hospedagens = await this.dados.query<{ id: string }[]>(
        `SELECT id FROM itinerary.trip_lodgings WHERE id = $1 AND trip_id = $2`,
        [parada.lodgingId, viagemId],
      );
      if (hospedagens.length === 0) return { falha: 'hospedagem' };
    }
    await this.dados.query(
      `INSERT INTO itinerary.itinerary_stops (
         itinerary_day_id, place_id, title, sort_order, start_time, end_time, duration_minutes,
         kind, carrier, service_number, origin_label, destination_label, description,
         departure_at, arrival_at, seat, booking_reference, attachment_doc_id, lodging_id, lodging_moment, lodging_auto)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21)`,
      [
        diaId,
        parada.placeId ?? null,
        parada.title,
        parada.sortOrder,
        transporte?.startTime ?? parada.startTime ?? null,
        transporte?.endTime ?? parada.endTime ?? null,
        transporte?.durationMinutes ?? parada.durationMinutes ?? null,
        parada.kind ?? 'place',
        parada.carrier ?? null,
        parada.serviceNumber ?? null,
        parada.originLabel ?? null,
        parada.destinationLabel ?? null,
        parada.description ?? null,
        transporte?.departureAt ?? null,
        transporte?.arrivalAt ?? null,
        parada.seat ?? null,
        parada.bookingReference ?? null,
        parada.attachmentDocId ?? null,
        parada.lodgingId ?? null,
        parada.lodgingMoment ?? null,
        false,
      ],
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
      `SELECT id FROM itinerary.itinerary_stops WHERE itinerary_day_id = $1 AND deleted_at IS NULL`,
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

  async removerParada(
    userId: string,
    viagemId: string,
    paradaId: string,
    alcance: 'stop' | 'stay' = 'stop',
  ): Promise<RoteiroLido | FalhaRoteiro> {
    const edicao = await this.podeEditar(viagemId, userId);
    if (edicao !== 'ok') return edicao;
    return this.dados.transaction(async (tx) => {
      const alvo = await tx.query<{ id: string; itinerary_day_id: string; lodging_id: string | null; deleted_at: Date | null }[]>(
        `SELECT s.id, s.itinerary_day_id, s.lodging_id, s.deleted_at
         FROM itinerary.itinerary_stops s
         JOIN itinerary.itinerary_days d ON d.id = s.itinerary_day_id
         JOIN itinerary.trip_itineraries i ON i.id = d.itinerary_id
         WHERE s.id = $1 AND i.trip_id = $2`,
        [paradaId, viagemId],
      );
      if (alvo.length === 0) return 'parada';
      if (alvo[0].deleted_at) return this.montar(viagemId, tx);
      const lodgingId = alvo[0].lodging_id;
      if (alcance === 'stay' && lodgingId) {
        await tx.query(
          `UPDATE itinerary.itinerary_stops
           SET deleted_at = clock_timestamp(), deleted_by_user_id = $2::uuid
           WHERE lodging_id = $1 AND deleted_at IS NULL`,
          [lodgingId, userId],
        );
        await tx.query(
          `UPDATE itinerary.trip_lodgings
           SET deleted_at = clock_timestamp(), deleted_by_user_id = $3::uuid
           WHERE id = $1 AND trip_id = $2 AND deleted_at IS NULL`,
          [lodgingId, viagemId, userId],
        );
        const dias = await tx.query<{ itinerary_day_id: string }[]>(
          `SELECT DISTINCT itinerary_day_id FROM itinerary.itinerary_stops WHERE lodging_id = $1`,
          [lodgingId],
        );
        for (const dia of dias) await renumerarParadasVivas(tx, dia.itinerary_day_id);
      } else {
        await tx.query(
          `UPDATE itinerary.itinerary_stops
           SET deleted_at = clock_timestamp(), deleted_by_user_id = $2::uuid
           WHERE id = $1 AND deleted_at IS NULL`,
          [paradaId, userId],
        );
        await renumerarParadasVivas(tx, alvo[0].itinerary_day_id);
      }
      return this.montar(viagemId, tx);
    });
  }

  async restaurarParada(userId: string, viagemId: string, paradaId: string, sortOrder?: number): Promise<RoteiroLido | FalhaRoteiro> {
    const edicao = await this.podeEditar(viagemId, userId);
    if (edicao !== 'ok') return edicao;
    return this.dados.transaction(async (tx) => {
      const alvo = await tx.query<{ id: string; itinerary_day_id: string; lodging_id: string | null; deleted_at: Date | null }[]>(
        `SELECT s.id, s.itinerary_day_id, s.lodging_id, s.deleted_at
         FROM itinerary.itinerary_stops s
         JOIN itinerary.itinerary_days d ON d.id = s.itinerary_day_id
         JOIN itinerary.trip_itineraries i ON i.id = d.itinerary_id
         WHERE s.id = $1 AND i.trip_id = $2`,
        [paradaId, viagemId],
      );
      if (alvo.length === 0) return 'parada';
      if (!alvo[0].deleted_at) return this.montar(viagemId, tx);
      const posicao = sortOrder ?? 0;
      await tx.query(
        `UPDATE itinerary.itinerary_stops
         SET sort_order = sort_order + 1
         WHERE itinerary_day_id = $1 AND deleted_at IS NULL AND sort_order >= $2`,
        [alvo[0].itinerary_day_id, posicao],
      );
      await tx.query(
        `UPDATE itinerary.itinerary_stops
         SET deleted_at = NULL, deleted_by_user_id = NULL, sort_order = $2
         WHERE id = $1`,
        [paradaId, posicao],
      );
      if (alvo[0].lodging_id) {
        await tx.query(
          `UPDATE itinerary.trip_lodgings
           SET deleted_at = NULL, deleted_by_user_id = NULL
           WHERE id = $1 AND trip_id = $2`,
          [alvo[0].lodging_id, viagemId],
        );
      }
      return this.montar(viagemId, tx);
    });
  }

  async atualizarPlanejamento(
    userId: string,
    viagemId: string,
    paradaId: string,
    campos: EdicaoDeParada,
  ): Promise<RoteiroLido | FalhaRoteiro> {
    const edicao = await this.podeEditar(viagemId, userId);
    if (edicao !== 'ok') return edicao;
    const alvo = await this.dados.query<{ id: string; itinerary_day_id: string }[]>(
      `SELECT s.id, s.itinerary_day_id
       FROM itinerary.itinerary_stops s
       JOIN itinerary.itinerary_days d ON d.id = s.itinerary_day_id
       JOIN itinerary.trip_itineraries i ON i.id = d.itinerary_id
       WHERE s.id = $1 AND i.trip_id = $2 AND s.deleted_at IS NULL`,
      [paradaId, viagemId],
    );
    if (alvo.length === 0) return 'parada';
    await this.dados.query(
      `UPDATE itinerary.itinerary_stops
       SET estimated_cost = $2, ticket_url = $3, planning_status = $4, notes = $5
       WHERE id = $1`,
      [paradaId, campos.estimatedCost ?? null, campos.ticketUrl ?? null, campos.planningStatus ?? null, campos.notes ?? null],
    );
    const diaAtual = alvo[0].itinerary_day_id;
    let diaFinal = diaAtual;
    if (campos.dayId && campos.dayId !== diaAtual) {
      const dia = await this.dados.query<{ id: string }[]>(
        `SELECT d.id FROM itinerary.itinerary_days d
         JOIN itinerary.trip_itineraries i ON i.id = d.itinerary_id
         WHERE d.id = $1 AND i.trip_id = $2`,
        [campos.dayId, viagemId],
      );
      if (dia.length === 0) return 'dia';
      await this.dados.query(
        `UPDATE itinerary.itinerary_stops SET itinerary_day_id = $2, sort_order = 999 WHERE id = $1`,
        [paradaId, campos.dayId],
      );
      diaFinal = campos.dayId;
    }
    const sets: string[] = [];
    const params: unknown[] = [paradaId];
    if (campos.startTime !== undefined) {
      params.push(campos.startTime);
      sets.push(`start_time = $${params.length}::time`);
    }
    if (campos.durationMinutes !== undefined) {
      params.push(campos.durationMinutes);
      sets.push(`duration_minutes = $${params.length}`);
    }
    if (campos.title !== undefined) {
      params.push(campos.title);
      sets.push(`title = $${params.length}`);
    }
    if (campos.description !== undefined) {
      params.push(campos.description);
      sets.push(`description = $${params.length}`);
    }
    if (campos.bookingReference !== undefined) {
      params.push(campos.bookingReference ?? null);
      sets.push(`booking_reference = $${params.length}`);
    }
    if (sets.length > 0) {
      await this.dados.query(
        `UPDATE itinerary.itinerary_stops SET ${sets.join(', ')} WHERE id = $1`,
        params,
      );
    }
    if (campos.startTime !== undefined || (campos.dayId != null && campos.dayId !== diaAtual)) {
      await ordenarParadasPorHorario(this.dados, diaFinal);
      if (diaFinal !== diaAtual) await ordenarParadasPorHorario(this.dados, diaAtual);
    }
    return this.montar(viagemId);
  }

  async definirAlternativa(
    userId: string,
    viagemId: string,
    paradaId: string,
    alternativa: boolean,
  ): Promise<RoteiroLido | FalhaRoteiro> {
    const edicao = await this.podeEditar(viagemId, userId);
    if (edicao !== 'ok') return edicao;
    const alvo = await this.dados.query<{ id: string }[]>(
      `SELECT s.id
       FROM itinerary.itinerary_stops s
       JOIN itinerary.itinerary_days d ON d.id = s.itinerary_day_id
       JOIN itinerary.trip_itineraries i ON i.id = d.itinerary_id
       WHERE s.id = $1 AND i.trip_id = $2 AND s.deleted_at IS NULL`,
      [paradaId, viagemId],
    );
    if (alvo.length === 0) return 'parada';
    await this.dados.query(`UPDATE itinerary.itinerary_stops SET is_alternative = $2 WHERE id = $1`, [paradaId, alternativa]);
    return this.montar(viagemId);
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
      `SELECT id, start_time::text AS start_time FROM itinerary.itinerary_stops WHERE itinerary_day_id = $1 AND deleted_at IS NULL ORDER BY sort_order, id`,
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
    const temOpenAi = !!(process.env.OPENAI_API_KEY ?? '').trim();
    // KAN-153 (retrabalho 10455): duas gerações simultâneas da mesma viagem não podem dar 500.
    // O lock serializa por viagem; a 2ª transação já vê o job da 1ª e devolve o mesmo jobId.
    // Se ainda assim houver violação de unicidade (23505) sem chave de idempotência, tenta de novo.
    for (let tentativa = 1; ; tentativa += 1) {
      try {
        return await this.gerarNaTransacao(userId, viagemId, pedido, chave, temOpenAi);
      } catch (erro) {
        if (codigoDe(erro) !== '23505') throw erro;
        if (chave) {
          const linhas = await this.dados.query<{ response_body: GeracaoLida }[]>(
            `SELECT response_body FROM platform.idempotency_keys WHERE idempotency_key = $1 AND scope = 'itinerary.generate'`,
            [chave],
          );
          if (linhas[0]) return linhas[0].response_body;
        }
        if (tentativa >= 3) throw erro;
      }
    }
  }

  private async gerarNaTransacao(
    userId: string,
    viagemId: string,
    pedido: PedidoDeGeracao,
    chave: string | null | undefined,
    temOpenAi: boolean,
  ): Promise<GeracaoLida | FalhaRoteiro> {
    return await this.dados.transaction(async (tx) => {
      await tx.query(`SELECT pg_advisory_xact_lock(hashtextextended($1, 0))`, [`itinerary.generate:${viagemId}`]);
      const ePro = await utilizadorEPro(tx, userId);
      if (chave) {
        const guardadas = await tx.query<{ response_body: GeracaoLida }[]>(
          `SELECT response_body FROM platform.idempotency_keys WHERE idempotency_key = $1 AND scope = 'itinerary.generate'`,
          [chave],
        );
        if (guardadas[0]) return { ...guardadas[0].response_body, reaproveitado: true };
      }
      const viagens = await tx.query<{ dias: number; start_date: string | null; encerrada: boolean }[]>(
        `SELECT CASE WHEN start_date IS NOT NULL THEN (end_date - start_date + 1) ELSE duration_days END AS dias,
                start_date::text AS start_date,
                (end_date IS NOT NULL AND end_date < CURRENT_DATE) AS encerrada
         FROM travel.trips WHERE id = $1 AND deleted_at IS NULL`,
        [viagemId],
      );
      if (viagens.length === 0) return 'ausente';
      if (viagens[0].encerrada) return 'passado';
      if (Number(viagens[0].dias) > 14) return 'longa';
      const entrada = { interests: pedido.interests ?? [], pace: pedido.pace ?? null };
      const roteiroId = await garantirDias(tx, viagemId, userId, Number(viagens[0].dias), viagens[0].start_date);
      await alinharDiasCorridos(tx, roteiroId, Number(viagens[0].dias), viagens[0].start_date);

      // Um job activo por viagem: pending/processing → devolve o existente (KAN-153 retrabalho).
      const activos = await tx.query<{ id: string; status: string }[]>(
        `SELECT id, status::text AS status
         FROM itinerary.itinerary_generation_jobs
         WHERE trip_id = $1 AND status IN ('pending', 'processing')
         ORDER BY created_at DESC
         LIMIT 1`,
        [viagemId],
      );
      if (activos[0]) {
        const respostaActiva: GeracaoLida = {
          jobId: activos[0].id,
          status: 'running',
          itineraryId: roteiroId,
        };
        if (chave) {
          await tx.query(
            `INSERT INTO platform.idempotency_keys (idempotency_key, scope, response_status, response_body)
             VALUES ($1, 'itinerary.generate', 202, $2::jsonb)
             ON CONFLICT DO NOTHING`,
            [chave, JSON.stringify(respostaActiva)],
          );
        }
        return { ...respostaActiva, reaproveitado: true };
      }

      // Nova geração substitui paradas sugeridas anteriores (não acumula).
      // PRO com chave: job assíncrono dia a dia (KAN-191). Free/sem chave: catálogo (KAN-153).
      let preenchimento: { filledBy: 'catalog' | 'none' | 'openai'; stops: number };
      const precisaOpenAi = ePro && temOpenAi;
      if (precisaOpenAi) {
        const agente = await tx.query(
          `SELECT 1 FROM maya.maya_model_configs
           WHERE is_active AND configuration->>'conversationType' = 'itinerary_day'
           LIMIT 1`,
        );
        if (agente.length === 0) return 'agenteAusente';
        await limparParadasDoRoteiro(tx, roteiroId);
        await tx.query(
          `UPDATE itinerary.itinerary_days SET generation_error = NULL WHERE itinerary_id = $1`,
          [roteiroId],
        );
        preenchimento = { filledBy: 'openai', stops: 0 };
      } else {
        preenchimento = await preencherParadasDoCatalogo(tx, viagemId, roteiroId, entrada.interests, entrada.pace);
        if (preenchimento.stops > 0) {
          await tx.query(
            `UPDATE itinerary.itinerary_stops s
             SET enrichment_status = 'ready'
             FROM itinerary.itinerary_days d
             WHERE d.id = s.itinerary_day_id AND d.itinerary_id = $1`,
            [roteiroId],
          );
        }
      }
      // KAN-336: catálogo sem paradas (cityId null, sem POIs) → AI fallback em background,
      // nunca roteiro vazio silencioso.
      const catalogoVazio = !precisaOpenAi && preenchimento.stops === 0;
      const statusJob = precisaOpenAi || catalogoVazio ? 'processing' : 'completed';
      const jobs = await tx.query<{ id: string }[]>(
        `INSERT INTO itinerary.itinerary_generation_jobs (trip_id, requested_by_user_id, status, input_data, started_at, finished_at)
         VALUES ($1, $2, $4::itinerary.generation_status, $3::jsonb, clock_timestamp(),
                 CASE WHEN $4 = 'completed' THEN clock_timestamp() ELSE NULL END)
         RETURNING id`,
        [viagemId, userId, JSON.stringify(entrada), statusJob],
      );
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
        status: precisaOpenAi || catalogoVazio ? 'running' : 'completed',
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
           WHERE d.itinerary_id = $1 AND s.deleted_at IS NULL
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

  private async prepararTransporte(
    viagemId: string,
    diaId: string,
    parada: ParadaNova,
  ): Promise<{ startTime: string; endTime: string; departureAt: string; arrivalAt: string; durationMinutes: number } | FalhaTransporte | null> {
    if (!ehTransporte(parada.kind)) return null;
    const ctx = await this.dados.query<{ date: string | null; fuso: string }[]>(
      `SELECT d.date::text AS date,
              COALESCE((
                SELECT c.timezone
                FROM itinerary.itinerary_day_cities dc
                JOIN travel.trip_destinations td ON td.id = dc.trip_destination_id
                JOIN geography.cities c ON c.id = td.city_id
                WHERE dc.day_id = d.id AND c.timezone IS NOT NULL
                ORDER BY dc."position"
                LIMIT 1
              ), 'UTC') AS fuso
       FROM itinerary.itinerary_days d
       JOIN itinerary.trip_itineraries i ON i.id = d.itinerary_id
       WHERE d.id = $1 AND i.trip_id = $2`,
      [diaId, viagemId],
    );
    const contexto = ctx[0];
    const explicito = !!(parada.departureAt || parada.arrivalAt);
    const horarioAntigo = !!(parada.startTime && parada.endTime && contexto?.date);
    if (!explicito && !horarioAntigo) return null;
    const validado = validarTransporte({
      kind: parada.kind,
      departureAt: parada.departureAt,
      arrivalAt: parada.arrivalAt,
      startTime: parada.startTime,
      endTime: parada.endTime,
      dayDate: contexto?.date ?? null,
      timeZone: contexto?.fuso || 'UTC',
    });
    if (!validado.ok) {
      if (validado.motivo === 'chegada') return { falha: 'transporteChegada' };
      if (validado.motivo === 'dia') return { falha: 'transporteDia' };
      return { falha: 'transporteDatas' };
    }
    if (parada.attachmentDocId) {
      const docs = await this.dados.query<{ id: string }[]>(
        `SELECT id FROM organization.trip_documents
         WHERE id = $1 AND trip_id = $2 AND deleted_at IS NULL`,
        [parada.attachmentDocId, viagemId],
      );
      if (docs.length === 0) return { falha: 'anexo' };
    }
    return {
      startTime: validado.startTime,
      endTime: validado.endTime,
      departureAt: validado.departureAt.toISOString(),
      arrivalAt: validado.arrivalAt.toISOString(),
      durationMinutes: parada.durationMinutes ?? Math.round((validado.arrivalAt.getTime() - validado.departureAt.getTime()) / 60_000),
    };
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

  private async montar(
    viagemId: string,
    tx: { query: DataSource['query'] } = this.dados,
    dia?: number,
  ): Promise<RoteiroLido> {
    const roteiros = await tx.query<{ id: string }[]>(
      `SELECT id FROM itinerary.trip_itineraries WHERE trip_id = $1 AND is_active ORDER BY version DESC LIMIT 1`,
      [viagemId],
    );
    if (roteiros.length === 0) return { id: null, days: [] };
    const paramsDia = dia == null ? [roteiros[0].id] : [roteiros[0].id, dia];
    const filtroDia = dia == null ? '' : ' AND d.day_number = $2';
    // KAN-301: os cartões de todos os dias precisam da contagem. O miolo
    // (paradas, fotos, cidades) continua só no dia pedido.
    const dias = await tx.query<DiaLinha[]>(
`SELECT d.id, d.day_number, d.date::text AS date, d.title, d.trip_destination_id, d.generation_error,
              COALESCE(c.name, td.custom_name) AS city_name,
              (SELECT COUNT(*)::int FROM itinerary.itinerary_stops contagem
                WHERE contagem.itinerary_day_id = d.id AND contagem.deleted_at IS NULL
                  AND contagem.is_alternative IS NOT TRUE) AS stop_count
       FROM itinerary.itinerary_days d
       LEFT JOIN travel.trip_destinations td ON td.id = d.trip_destination_id
       LEFT JOIN geography.cities c ON c.id = td.city_id
       WHERE d.itinerary_id = $1
       ORDER BY d.day_number, d.sort_order, d.id`,
      [roteiros[0].id],
    );
    const paradas = await tx.query<ParadaLinha[]>(
      `SELECT s.id, s.itinerary_day_id, s.place_id, s.title, s.sort_order, s.start_time::text AS start_time,
              s.end_time::text AS end_time, s.duration_minutes, s.completed_at, s.enrichment_status, s.description,
              s.city, s.style, s.from_city, s.to_city,
              s.kind, s.carrier, s.service_number, s.origin_label, s.destination_label,
              s.estimated_cost, s.ticket_url, s.planning_status, s.notes, s.is_alternative,
              s.departure_at, s.arrival_at, s.seat, s.booking_reference, s.attachment_doc_id, doc.name AS attachment_name,
              s.lodging_moment,
              COALESCE(s.location_lat, p.latitude)  AS location_lat,
              COALESCE(s.location_lng, p.longitude) AS location_lng,
              COALESCE(
                (SELECT ppi.currency FROM catalog.place_price_information ppi
                 WHERE ppi.place_id = s.place_id LIMIT 1),
                CASE pco.iso2
                  WHEN 'CH' THEN 'CHF' WHEN 'JP' THEN 'JPY' WHEN 'GB' THEN 'GBP'
                  WHEN 'US' THEN 'USD' WHEN 'CA' THEN 'CAD' WHEN 'AU' THEN 'AUD'
                  WHEN 'NZ' THEN 'NZD' WHEN 'NO' THEN 'NOK' WHEN 'SE' THEN 'SEK'
                  WHEN 'DK' THEN 'DKK' WHEN 'CZ' THEN 'CZK' WHEN 'HU' THEN 'HUF'
                  WHEN 'PL' THEN 'PLN' WHEN 'TR' THEN 'TRY' WHEN 'MX' THEN 'MXN'
                  WHEN 'BR' THEN 'BRL' WHEN 'AR' THEN 'ARS' WHEN 'CN' THEN 'CNY'
                  WHEN 'SG' THEN 'SGD' WHEN 'TH' THEN 'THB' WHEN 'IN' THEN 'INR'
                  WHEN 'AE' THEN 'AED' WHEN 'IL' THEN 'ILS' WHEN 'RU' THEN 'RUB'
                  WHEN 'ZA' THEN 'ZAR' WHEN 'HK' THEN 'HKD'
                  ELSE NULL
                END
              ) AS cost_currency,
              (SELECT COUNT(*)::int FROM catalog.place_community_tips
               WHERE place_id = s.place_id) AS tips_count,
              (SELECT cat.slug FROM catalog.place_category_relations r
               JOIN catalog.place_categories cat ON cat.id = r.category_id
               WHERE r.place_id = s.place_id LIMIT 1) AS place_category,
              (SELECT (ARRAY_AGG(id ORDER BY sort_order NULLS LAST, id))[1]
               FROM catalog.place_media
               WHERE place_id = s.place_id
                 AND (storage_key IS NOT NULL OR external_url IS NOT NULL)) AS place_cover_media_id,
              COALESCE((
                SELECT c.timezone
                FROM itinerary.itinerary_day_cities dc
                JOIN travel.trip_destinations td ON td.id = dc.trip_destination_id
                JOIN geography.cities c ON c.id = td.city_id
                WHERE dc.day_id = d.id AND c.timezone IS NOT NULL
                ORDER BY dc."position"
                LIMIT 1
              ), 'UTC') AS fuso
       FROM itinerary.itinerary_stops s
       JOIN itinerary.itinerary_days d ON d.id = s.itinerary_day_id
       LEFT JOIN organization.trip_documents doc ON doc.id = s.attachment_doc_id AND doc.deleted_at IS NULL
       LEFT JOIN catalog.places p ON p.id = s.place_id
       LEFT JOIN geography.cities pc ON pc.id = p.city_id
       LEFT JOIN geography.countries pco ON pco.id = pc.country_id
       WHERE d.itinerary_id = $1 AND s.deleted_at IS NULL${filtroDia}
       ORDER BY s.sort_order, s.id`,
      paramsDia,
    );
    const deslocamentos = await tx.query<DeslocamentoLinha[]>(
      `SELECT t.id, t.itinerary_day_id, t.from_stop_id, t.to_stop_id, t.transport_type, t.duration_seconds
       FROM itinerary.itinerary_transfers t
       JOIN itinerary.itinerary_days d ON d.id = t.itinerary_day_id
       WHERE d.itinerary_id = $1${filtroDia}
         AND (t.from_stop_id IS NULL OR NOT EXISTS (
           SELECT 1 FROM itinerary.itinerary_stops fs WHERE fs.id = t.from_stop_id AND fs.deleted_at IS NOT NULL))
         AND (t.to_stop_id IS NULL OR NOT EXISTS (
           SELECT 1 FROM itinerary.itinerary_stops ts WHERE ts.id = t.to_stop_id AND ts.deleted_at IS NOT NULL))
       ORDER BY t.id`,
      paramsDia,
    );
    const cidades = await tx.query<CidadeLinha[]>(
      `SELECT c.day_id, c.trip_destination_id, c."position" AS posicao,
              COALESCE(ci.name, td.custom_name) AS nome, co.iso2 AS country_code
       FROM itinerary.itinerary_day_cities c
       JOIN itinerary.itinerary_days dia ON dia.id = c.day_id
       JOIN travel.trip_destinations td ON td.id = c.trip_destination_id
       LEFT JOIN geography.cities ci ON ci.id = td.city_id
       LEFT JOIN geography.countries co ON co.id = ci.country_id
       WHERE dia.itinerary_id = $1${dia == null ? '' : ' AND dia.day_number = $2'}
       ORDER BY c.day_id, c."position", c.created_at`,
      paramsDia,
    );
    const cidadesPorDia = new Map<string, DiaLido['cities']>();
    for (const cidade of cidades) {
      const lista = cidadesPorDia.get(cidade.day_id) ?? [];
      lista.push({
        destinationId: cidade.trip_destination_id,
        name: cidade.nome ?? '',
        countryCode: cidade.country_code,
        position: Number(cidade.posicao),
      });
      cidadesPorDia.set(cidade.day_id, lista);
    }
    const hospedagens = await tx.query<HospedagemLinha[]>(
      `SELECT s.id AS stop_id, d.date::text AS day_date, l.id AS lodging_id, l.name, l.address, l.photo_url,
              l.check_in_at, l.check_out_at, COALESCE(c.timezone, 'UTC') AS fuso
       FROM itinerary.itinerary_stops s
       JOIN itinerary.itinerary_days d ON d.id = s.itinerary_day_id
       JOIN itinerary.trip_lodgings l ON l.id = s.lodging_id
       LEFT JOIN travel.trip_destinations td ON td.trip_id = l.trip_id
       LEFT JOIN geography.cities c ON c.id = td.city_id
       WHERE d.itinerary_id = $1 AND s.lodging_id IS NOT NULL
         AND s.deleted_at IS NULL AND l.deleted_at IS NULL${filtroDia}
       ORDER BY s.id, td.sort_order NULLS LAST`,
      paramsDia,
    );
    const hospedagemPorParada = new Map<string, DiaLido['stops'][number]['lodging']>();
    for (const linha of hospedagens) {
      if (!linha.lodging_id || hospedagemPorParada.has(linha.stop_id)) continue;
      hospedagemPorParada.set(
        linha.stop_id,
        hospedagemNoItem({
          id: linha.lodging_id,
          name: linha.name,
          address: linha.address,
          photoUrl: linha.photo_url,
          checkInAt: new Date(linha.check_in_at),
          checkOutAt: new Date(linha.check_out_at),
          dayDate: linha.day_date,
          timeZone: linha.fuso || 'UTC',
        }),
      );
    }
    const placeIds = [...new Set(paradas.map((p) => p.place_id).filter((id): id is string => !!id))];
    const horariosPorLugar = new Map<string, { weekday: number; open: string | null; close: string | null; closed: boolean }[]>();
    if (placeIds.length > 0) {
      const linhasHorario = await tx
        .query<{ place_id: string; weekday: number; opening_time: string | null; closing_time: string | null; is_closed: boolean }[]>(
          'SELECT place_id, weekday, opening_time::text AS opening_time, closing_time::text AS closing_time, is_closed FROM catalog.place_opening_hours WHERE place_id = ANY($1::uuid[]) ORDER BY place_id, weekday, id',
          [placeIds],
        )
        .catch(() => []);
      for (const h of linhasHorario ?? []) {
        const lista = horariosPorLugar.get(h.place_id) ?? [];
        lista.push({
          weekday: Number(h.weekday),
          open: h.opening_time ? String(h.opening_time).slice(0, 5) : null,
          close: h.closing_time ? String(h.closing_time).slice(0, 5) : null,
          closed: Boolean(h.is_closed),
        });
        horariosPorLugar.set(h.place_id, lista);
      }
    }
    const days: DiaLido[] = dias.map((dia) => ({
      id: dia.id,
      dayNumber: dia.day_number,
      date: dia.date,
      title: dia.title,
      destinationId: dia.trip_destination_id,
      generationError: dia.generation_error ?? null,
      cityName: dia.city_name,
      cities: cidadesPorDia.get(dia.id) ?? [],
      stopCount: Number(dia.stop_count ?? 0),
      stops: paradas
        .filter((parada) => parada.itinerary_day_id === dia.id)
        .map((parada) => {
          const lida = paradaDe(parada);
          const lodging = hospedagemPorParada.get(parada.id);
          if (lodging) lida.lodging = lodging;
          if (parada.place_id) {
            const oh = horariosPorLugar.get(parada.place_id);
            if (oh && oh.length > 0) lida.openingHours = oh;
          }
          return lida;
        }),
      transfers: deslocamentos.filter((item) => item.itinerary_day_id === dia.id).map(deslocamentoDe),
    }));
    // KAN-170 (retrabalho 10401): expõe o job activo para o app mostrar «Gerando…».
    const activos = await tx.query<{ id: string }[]>(
      `SELECT id FROM itinerary.itinerary_generation_jobs
       WHERE trip_id = $1 AND status IN ('pending', 'processing')
         AND COALESCE(started_at, created_at) > now() - interval '20 minutes'
       ORDER BY created_at DESC
       LIMIT 1`,
      [viagemId],
    );
    if (activos?.[0]) {
      return { id: roteiros[0].id, days, generation: { jobId: activos[0].id, status: 'running' as const } };
    }
    // KAN-194 (QA 10538): sem job em curso e sem nenhuma parada, se o último job falhou o app precisa
    // do código para mostrar o erro com «Tentar de novo» (e não um roteiro vazio sem explicação).
    const semParadas = paradas.length === 0;
    let generation: RoteiroLido['generation'] = null;
    if (semParadas) {
      const ultimos = await tx.query<{ id: string; status: string; error_code: string | null; error_message: string | null }[]>(
        `SELECT id, status::text AS status, error_code, error_message
         FROM itinerary.itinerary_generation_jobs
         WHERE trip_id = $1
         ORDER BY created_at DESC
         LIMIT 1`,
        [viagemId],
      );
      const ultimo = ultimos?.[0];
      if (ultimo && ultimo.status === 'failed') {
        generation = {
          jobId: ultimo.id,
          status: 'failed',
          code: ultimo.error_code ?? 'invalid_ai_response',
          message: ultimo.error_message ?? 'Não foi possível gerar o roteiro.',
        };
      }
    }
    return { id: roteiros[0].id, days, generation };
  }
}

/**
 * Substitui paradas sugeridas pelo plano do catálogo (KAN-153 retrabalho).
 * Apaga stops/transfers existentes do itinerário e volta a preencher — regenerar não acumula.
 */
async function preencherParadasDoCatalogo(
  tx: { query: DataSource['query'] },
  viagemId: string,
  roteiroId: string,
  interests: string[],
  pace?: string | null,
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

  // Regeneração: limpa paradas sugeridas anteriores (e transfers ligados) antes de repor.
  await tx.query(
    `DELETE FROM itinerary.itinerary_transfers t
     USING itinerary.itinerary_days d
     WHERE t.itinerary_day_id = d.id AND d.itinerary_id = $1`,
    [roteiroId],
  );
  await tx.query(
    `DELETE FROM itinerary.itinerary_stops s
     USING itinerary.itinerary_days d
     WHERE s.itinerary_day_id = d.id AND d.itinerary_id = $1`,
    [roteiroId],
  );

  const ritmo = normalizarRitmo(pace);
  const destinosDominio = destinos.map((d) => ({
    id: d.id,
    cityId: d.city_id,
    cityName: d.city_name,
  }));
  const cityIds = [...new Set(destinos.map((d) => d.city_id).filter((id): id is string => !!id))];
  const candidatosPorCidade = new Map<string, CandidatoParada[]>();

  for (const cityId of cityIds) {
    const candidatos = await tx.query<{ id: string; name: string; neighborhood: string | null }[]>(
      `SELECT p.id, p.name, (
         SELECT a.neighborhood FROM catalog.place_addresses a
         WHERE a.place_id = p.id AND a.neighborhood IS NOT NULL
         ORDER BY a.id LIMIT 1
       ) AS neighborhood
       FROM catalog.places p
       WHERE p.city_id = $1 AND p.status = 'active'
       ORDER BY
         CASE WHEN cardinality($2::text[]) > 0 AND lower(p.name) LIKE ANY (
           SELECT '%' || lower(x) || '%' FROM unnest($2::text[]) AS x
         ) THEN 0 ELSE 1 END,
         p.name
       LIMIT 80`,
      [cityId, interests],
    );
    candidatosPorCidade.set(
      cityId,
      candidatos.map((c) => ({
        placeId: c.id,
        title: c.name,
        cityId,
        neighborhood: c.neighborhood,
      })),
    );
  }

  const plano = planejarParadasDoCatalogo({
    dias: dias.length,
    ritmo,
    destinos: destinosDominio,
    candidatosPorCidade,
  });
  if (plano.length === 0) return { filledBy: 'none', stops: 0 };

  const diaPorNumero = new Map(dias.map((d) => [Number(d.day_number), d.id]));
  const destinoPorDia = new Map<number, string | null>();
  for (const parada of plano) {
    if (!destinoPorDia.has(parada.dayNumber)) destinoPorDia.set(parada.dayNumber, parada.destinationId);
  }
  for (const [dayNumber, destinationId] of destinoPorDia) {
    const dayId = diaPorNumero.get(dayNumber);
    if (!dayId || !destinationId) continue;
    await gravarCidadesDoDia(tx, dayId, [destinationId]);
  }

  for (const parada of plano) {
    const dayId = diaPorNumero.get(parada.dayNumber);
    if (!dayId) continue;
    await tx.query(
      `INSERT INTO itinerary.itinerary_stops
         (itinerary_day_id, place_id, title, sort_order, start_time, duration_minutes, enrichment_status)
       VALUES ($1, $2, $3, $4, $5::time, $6, 'ready')`,
      [dayId, parada.placeId, parada.title, parada.sortOrder, parada.startTime, parada.durationMinutes],
    );
  }

  return { filledBy: 'catalog', stops: plano.length };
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
  await carimbarCidadesDosDias(tx, viagemId, roteiroId, dias);
  return roteiroId;
}

async function alinharDiasCorridos(
  tx: { query: DataSource['query'] },
  roteiroId: string,
  dias: number,
  inicio: string | null,
): Promise<void> {
  const existentes = await tx.query<{ id: string; day_number: number }[]>(
    `SELECT id, day_number FROM itinerary.itinerary_days WHERE itinerary_id = $1 ORDER BY day_number, id`,
    [roteiroId],
  );
  const porNumero = new Map(existentes.map((d) => [Number(d.day_number), d]));
  for (let dia = 1; dia <= dias; dia += 1) {
    const data = inicio ? somarData(inicio, dia - 1) : null;
    const atual = porNumero.get(dia);
    if (atual) {
      await tx.query(`UPDATE itinerary.itinerary_days SET date = $2, title = COALESCE(title, $3) WHERE id = $1`, [
        atual.id,
        data,
        `Dia ${dia}`,
      ]);
    } else {
      await tx.query(
        `INSERT INTO itinerary.itinerary_days (itinerary_id, day_number, date, title, sort_order) VALUES ($1, $2, $3, $4, $2)`,
        [roteiroId, dia, data, `Dia ${dia}`],
      );
    }
  }
}

async function limparParadasDoRoteiro(tx: { query: DataSource['query'] }, roteiroId: string): Promise<void> {
  await tx.query(
    `DELETE FROM itinerary.itinerary_transfers t
     USING itinerary.itinerary_days d
     WHERE t.itinerary_day_id = d.id AND d.itinerary_id = $1`,
    [roteiroId],
  );
  await tx.query(
    `DELETE FROM itinerary.itinerary_stops s
     USING itinerary.itinerary_days d
     WHERE s.itinerary_day_id = d.id AND d.itinerary_id = $1`,
    [roteiroId],
  );
}

async function utilizadorEPro(tx: { query: DataSource['query'] }, userId: string): Promise<boolean> {
  const linhas = await tx.query(
    `SELECT 1
     WHERE EXISTS (
       SELECT 1 FROM subscription.user_subscriptions
       WHERE user_id = $1 AND status = 'active' AND (current_period_end IS NULL OR current_period_end > clock_timestamp())
     )
     OR EXISTS (
       SELECT 1 FROM subscription.promo_grants
       WHERE user_id = $1 AND revoked_at IS NULL AND ends_at > clock_timestamp()
     )`,
    [userId],
  );
  return linhas.length > 0;
}

/** KAN-207: cada dia nasce no bloco da cidade (datas do destino, senão fatia contígua). */
async function carimbarCidadesDosDias(
  tx: { query: DataSource['query'] },
  viagemId: string,
  roteiroId: string,
  totalDias: number,
): Promise<void> {
  const destinos = await tx.query<{ id: string; arrival_date: string | null; departure_date: string | null }[]>(
    `SELECT id, arrival_date::text AS arrival_date, departure_date::text AS departure_date
     FROM travel.trip_destinations WHERE trip_id = $1 ORDER BY sort_order, id`,
    [viagemId],
  );
  if (destinos.length === 0) return;
  const diasLinha = await tx.query<{ id: string; day_number: number; date: string | null }[]>(
    `SELECT id, day_number, date::text AS date FROM itinerary.itinerary_days WHERE itinerary_id = $1 ORDER BY day_number`,
    [roteiroId],
  );
  for (const dia of diasLinha) {
    const destinoId = idDestinoDoDia(
      dia.day_number - 1,
      dia.date,
      totalDias,
      destinos.map((d) => ({ id: d.id, arrivalDate: d.arrival_date, departureDate: d.departure_date })),
    );
    if (!destinoId) continue;
    await tx.query(
      `INSERT INTO itinerary.itinerary_day_cities (day_id, trip_destination_id, "position")
       SELECT $1::uuid, $2::uuid, 0
       WHERE NOT EXISTS (SELECT 1 FROM itinerary.itinerary_day_cities existentes WHERE existentes.day_id = $1)
       ON CONFLICT (day_id, trip_destination_id) DO NOTHING`,
      [dia.id, destinoId],
    );
    await tx.query(`UPDATE itinerary.itinerary_days SET trip_destination_id = COALESCE(trip_destination_id, $2) WHERE id = $1`, [
      dia.id,
      destinoId,
    ]);
  }
}

async function gravarCidadesDoDia(
  tx: { query: DataSource['query'] },
  dayId: string,
  destinationIds: string[],
): Promise<void> {
  await tx.query(`DELETE FROM itinerary.itinerary_day_cities WHERE day_id = $1`, [dayId]);
  for (let position = 0; position < destinationIds.length; position += 1) {
    await tx.query(
      `INSERT INTO itinerary.itinerary_day_cities (day_id, trip_destination_id, "position")
       VALUES ($1, $2, $3)`,
      [dayId, destinationIds[position], position],
    );
  }
  await tx.query(`UPDATE itinerary.itinerary_days SET trip_destination_id = $2 WHERE id = $1`, [dayId, destinationIds[0] ?? null]);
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
  // KAN-153: concorrência — se outra transação criou a versão 1 primeiro, usa a dela (sem 23505).
  const criados = await tx.query<{ id: string }[]>(
    `INSERT INTO itinerary.trip_itineraries (trip_id, version, is_active, created_by_user_id)
     VALUES ($1, 1, true, $2)
     ON CONFLICT DO NOTHING
     RETURNING id`,
    [viagemId, userId],
  );
  if (criados[0]) return criados[0].id;
  const existente = await tx.query<{ id: string }[]>(
    `SELECT id FROM itinerary.trip_itineraries WHERE trip_id = $1 ORDER BY is_active DESC, version DESC LIMIT 1`,
    [viagemId],
  );
  return existente[0].id;
}

async function renumerarParadasVivas(dados: { query: DataSource['query'] }, diaId: string): Promise<void> {
  await dados.query(
    `WITH ordenadas AS (
       SELECT id, row_number() OVER (ORDER BY sort_order, id) - 1 AS nova
       FROM itinerary.itinerary_stops
       WHERE itinerary_day_id = $1 AND deleted_at IS NULL
     )
     UPDATE itinerary.itinerary_stops s SET sort_order = ordenadas.nova
     FROM ordenadas WHERE s.id = ordenadas.id`,
    [diaId],
  );
}

async function ordenarParadasPorHorario(dados: { query: DataSource['query'] }, diaId: string): Promise<void> {
  await dados.query(
    `WITH ordenadas AS (
       SELECT id, row_number() OVER (ORDER BY (start_time IS NULL), start_time, sort_order, id) - 1 AS nova
       FROM itinerary.itinerary_stops WHERE itinerary_day_id = $1 AND deleted_at IS NULL
     )
     UPDATE itinerary.itinerary_stops s SET sort_order = ordenadas.nova
     FROM ordenadas WHERE s.id = ordenadas.id`,
    [diaId],
  );
}

function paradaDe(linha: ParadaLinha): ParadaLida {
  const style = linha.style ?? null;
  const fromCity = linha.from_city ?? null;
  const toCity = linha.to_city ?? null;
  const base: ParadaLida = {
    id: linha.id,
    placeId: linha.place_id,
    title: linha.title,
    sortOrder: linha.sort_order,
    startTime: linha.start_time ? linha.start_time.slice(0, 5) : null,
    endTime: linha.end_time ? linha.end_time.slice(0, 5) : null,
    durationMinutes: linha.duration_minutes,
    done: linha.completed_at !== null,
    enrichmentStatus: linha.enrichment_status === 'skeleton' || linha.enrichment_status === 'not_found' ? linha.enrichment_status : 'ready',
    city: linha.city ?? null,
    style,
    description: linha.description ?? null,
    transition: eParadaTransicao({ style, from_city: fromCity, to_city: toCity }),
    fromCity,
    toCity,
    kind: linha.kind ?? 'place',
    carrier: linha.carrier ?? null,
    serviceNumber: linha.service_number ?? null,
    originLabel: linha.origin_label ?? null,
    destinationLabel: linha.destination_label ?? null,
    estimatedCost: linha.estimated_cost == null ? null : Number(linha.estimated_cost),
    ticketUrl: linha.ticket_url ?? null,
    planningStatus: linha.planning_status ?? null,
    notes: linha.notes ?? null,
    isAlternative: linha.is_alternative === true,
    lodgingMoment: linha.lodging_moment ?? null,
    locationLat: linha.location_lat == null ? null : Number(linha.location_lat),
    locationLng: linha.location_lng == null ? null : Number(linha.location_lng),
    costCurrency: linha.cost_currency ?? null,
    tipsCount: linha.tips_count ?? 0,
    bookingReference: linha.booking_reference ?? null,
    placeCategory: linha.place_category ?? null,
    placeCoverMediaId: linha.place_cover_media_id ?? null,
  };
  if (!linha.departure_at && !linha.arrival_at) return base;
  const fuso = linha.fuso || 'UTC';
  const partida = linha.departure_at ? new Date(linha.departure_at) : null;
  const chegada = linha.arrival_at ? new Date(linha.arrival_at) : null;
  if (partida && chegada) {
    const apresentado = apresentarTransporte(partida, chegada, fuso);
    base.departureAt = apresentado.departureAt;
    base.arrivalAt = apresentado.arrivalAt;
    base.arrivesNextDay = apresentado.arrivesNextDay;
    base.startTime = apresentado.startTime;
    base.endTime = apresentado.endTime;
  } else {
    base.departureAt = null;
    base.arrivalAt = null;
    base.arrivesNextDay = false;
  }
  base.seat = linha.seat ?? null;
  base.attachment = linha.attachment_doc_id ? { id: linha.attachment_doc_id, name: linha.attachment_name ?? '' } : null;
  return base;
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
  generation_error?: string | null;
  city_name: string | null;
  stop_count?: number | string;
}

interface CidadeLinha {
  day_id: string;
  trip_destination_id: string;
  posicao: number;
  nome: string | null;
  country_code: string | null;
}

interface ParadaLinha {
  id: string;
  itinerary_day_id: string;
  place_id: string | null;
  title: string | null;
  sort_order: number;
  start_time: string | null;
  end_time?: string | null;
  duration_minutes: number | null;
  completed_at: Date | string | null;
  enrichment_status?: string | null;
  description?: string | null;
  city?: string | null;
  style?: string | null;
  from_city?: string | null;
  to_city?: string | null;
  kind?: string | null;
  carrier?: string | null;
  service_number?: string | null;
  origin_label?: string | null;
  destination_label?: string | null;
  estimated_cost?: string | number | null;
  ticket_url?: string | null;
  planning_status?: string | null;
  notes?: string | null;
  is_alternative?: boolean | null;
  departure_at?: Date | string | null;
  arrival_at?: Date | string | null;
  seat?: string | null;
  booking_reference?: string | null;
  attachment_doc_id?: string | null;
  attachment_name?: string | null;
  fuso?: string | null;
  lodging_moment?: string | null;
  location_lat?: string | number | null;
  location_lng?: string | number | null;
  cost_currency?: string | null;
  tips_count?: number | null;
  place_category?: string | null;
  place_cover_media_id?: string | null;
}

function codigoDe(erro: unknown): string | undefined {
  if (typeof erro !== 'object' || erro === null) return undefined;
  const direto = 'code' in erro ? (erro as { code?: unknown }).code : undefined;
  if (typeof direto === 'string') return direto;
  const driver = 'driverError' in erro ? (erro as { driverError?: { code?: unknown } }).driverError : undefined;
  return typeof driver?.code === 'string' ? driver.code : undefined;
}

interface HospedagemLinha {
  stop_id: string;
  day_date: string | null;
  lodging_id?: string | null;
  name: string;
  address: string | null;
  photo_url: string | null;
  check_in_at: Date | string;
  check_out_at: Date | string;
  fuso?: string | null;
}

interface DeslocamentoLinha {
  id: string;
  itinerary_day_id: string;
  from_stop_id: string | null;
  to_stop_id: string | null;
  transport_type: string | null;
  duration_seconds: number | null;
}
