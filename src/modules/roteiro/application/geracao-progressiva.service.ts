import { Inject, Injectable, Logger, Optional } from '@nestjs/common';
import { EventEmitter } from 'node:events';
import { DataSource } from 'typeorm';
import { OpenAiCliente } from '../../maya/infrastructure/openai/openai.cliente';
import { ResolucaoLugarService } from './resolucao-lugar.service';
import { ChaveAusenteError } from '../../maya/domain/openai.erros';
import { NotificacaoUseCase } from '../../notificacao/application/notificacao.use-case';
import {
  CandidatoParada,
  DestinoViagem,
  casarPlaceIdDoCatalogo,
  normalizarChaveLugar,
  normalizarRitmo,
  redistribuirParadasSugeridas,
} from '../domain/distribuicao-roteiro';
import {
  AtividadeValida,
  ContextoDia,
  ErroRespostaDia,
  ResumoDiaAnterior,
  fallbackDiaLivre,
  filtrarTitulosRepetidos,
  montarMensagensDoDia,
  parseRespostaDia,
  payloadTemDistribuicaoFixa,
  validarAtividade,
} from '../domain/geracao-dia';

export type EventoGeracao =
  | { type: 'titles'; jobId: string; stops: { id: string; title: string; dayNumber: number }[] }
  | { type: 'stop_ready'; jobId: string; stopId: string; placeId: string | null; title: string }
  | { type: 'done'; jobId: string; status: 'completed' | 'done_partial' }
  | { type: 'error'; jobId: string; message: string };

/**
 * Grill 0003: ChatGPT monta títulos → enriquecimento item a item.
 * Eventos para SSE. Timeout global 90s → done_partial.
 */
@Injectable()
export class GeracaoProgressivaService {
  private readonly log = new Logger(GeracaoProgressivaService.name);
  private readonly bus = new EventEmitter();
  /** Replay para clientes SSE que conectam depois do início. */
  private readonly buffer = new Map<string, EventoGeracao[]>();

  constructor(
    @Inject(DataSource) private readonly dados: DataSource,
    @Optional() @Inject(NotificacaoUseCase) private readonly avisos?: NotificacaoUseCase,
    @Optional() @Inject(OpenAiCliente) private readonly openai?: OpenAiCliente,
    @Optional() private readonly resolucao?: ResolucaoLugarService,
  ) {
    this.bus.setMaxListeners(50);
  }

  on(jobId: string, listener: (evento: EventoGeracao) => void): () => void {
    const canal = `job:${jobId}`;
    for (const passado of this.buffer.get(jobId) ?? []) listener(passado);
    this.bus.on(canal, listener);
    return () => this.bus.off(canal, listener);
  }

  private emitir(jobId: string, evento: EventoGeracao): void {
    const lista = this.buffer.get(jobId) ?? [];
    lista.push(evento);
    this.buffer.set(jobId, lista);
    this.bus.emit(`job:${jobId}`, evento);
    if (evento.type === 'done' || evento.type === 'error') {
      setTimeout(() => this.buffer.delete(jobId), 120_000);
    }
  }

  /**
   * Dispara enriquecimento em background após o job ter dias/paradas skeleton
   * ou catálogo. Idempotente o suficiente para um job.
   */
  async rodar(jobId: string, viagemId: string, itineraryId: string): Promise<void> {
    const iniciado = Date.now();
    const TIMEOUT_MS = 90_000;
    if (this.openai) {
      await this.gerarDiasCorridos(jobId, viagemId, itineraryId);
      return;
    }
    try {
      const paradas = await this.dados.query<{ id: string; title: string | null; place_id: string | null; day_number: number }[]>(
        `SELECT s.id, s.title, s.place_id, d.day_number
         FROM itinerary.itinerary_stops s
         JOIN itinerary.itinerary_days d ON d.id = s.itinerary_day_id
         WHERE d.itinerary_id = $1
         ORDER BY d.day_number, s.sort_order, s.id`,
        [itineraryId],
      );

      if (paradas.length === 0) {
        const geradas = await this.sugerirTitulosComOpenAi(viagemId);
        if (geradas.length > 0) {
          await this.inserirSkeletons(itineraryId, geradas);
        } else {
          // Sem OpenAI: marca job completo com o que já houver (catálogo síncrono).
          await this.finalizarJob(jobId, 'completed');
          this.emitir(jobId, { type: 'done', jobId, status: 'completed' });
          return;
        }
      }

      const atuais = await this.dados.query<{ id: string; title: string | null; place_id: string | null; day_number: number; enrichment_status: string }[]>(
        `SELECT s.id, s.title, s.place_id, d.day_number, s.enrichment_status
         FROM itinerary.itinerary_stops s
         JOIN itinerary.itinerary_days d ON d.id = s.itinerary_day_id
         WHERE d.itinerary_id = $1
         ORDER BY d.day_number, s.sort_order, s.id`,
        [itineraryId],
      );

      this.emitir(jobId, {
        type: 'titles',
        jobId,
        stops: atuais.map((p) => ({ id: p.id, title: p.title ?? 'Parada', dayNumber: Number(p.day_number) })),
      });

      let parciais = false;
      for (const parada of atuais) {
        if (Date.now() - iniciado > TIMEOUT_MS) {
          parciais = true;
          break;
        }
        if (parada.enrichment_status === 'ready' && parada.place_id) {
          this.emitir(jobId, {
            type: 'stop_ready',
            jobId,
            stopId: parada.id,
            placeId: parada.place_id,
            title: parada.title ?? 'Parada',
          });
          continue;
        }
        const lugar = await this.enriquecerTitulo(viagemId, parada.title ?? '');
        await this.dados.query(
          `UPDATE itinerary.itinerary_stops
           SET place_id = COALESCE($2, place_id),
               enrichment_status = 'ready',
               start_time = COALESCE(start_time, $3::time),
               duration_minutes = COALESCE(duration_minutes, 90)
           WHERE id = $1`,
          [parada.id, lugar, '09:00'],
        );
        this.emitir(jobId, {
          type: 'stop_ready',
          jobId,
          stopId: parada.id,
          placeId: lugar,
          title: parada.title ?? 'Parada',
        });
      }

      const status = parciais ? 'done_partial' : 'completed';
      await this.finalizarJob(jobId, 'completed');
      this.emitir(jobId, { type: 'done', jobId, status });
      await this.avisarRoteiroPronto(viagemId, jobId);
    } catch (erro) {
      const msg = erro instanceof Error ? erro.message : String(erro);
      this.log.warn(`Geração ${jobId}: ${msg}`);
      await this.finalizarJob(jobId, 'failed');
      this.emitir(jobId, { type: 'error', jobId, message: msg });
    }
  }

  /** Fallback sem OpenAI: emite stops já prontos do catálogo e conclui. */
  async emitirCatalogoPronto(jobId: string, itineraryId: string): Promise<void> {
    const atuais = await this.dados.query<{ id: string; title: string | null; place_id: string | null; day_number: number }[]>(
      `SELECT s.id, s.title, s.place_id, d.day_number
       FROM itinerary.itinerary_stops s
       JOIN itinerary.itinerary_days d ON d.id = s.itinerary_day_id
       WHERE d.itinerary_id = $1
       ORDER BY d.day_number, s.sort_order, s.id`,
      [itineraryId],
    );
    this.emitir(jobId, {
      type: 'titles',
      jobId,
      stops: atuais.map((p) => ({ id: p.id, title: p.title ?? 'Parada', dayNumber: Number(p.day_number) })),
    });
    for (const p of atuais) {
      this.emitir(jobId, {
        type: 'stop_ready',
        jobId,
        stopId: p.id,
        placeId: p.place_id,
        title: p.title ?? 'Parada',
      });
    }
    this.emitir(jobId, { type: 'done', jobId, status: 'completed' });
  }

  private async finalizarJob(jobId: string, status: 'completed' | 'failed'): Promise<void> {
    await this.dados.query(
      `UPDATE itinerary.itinerary_generation_jobs
       SET status = $2::itinerary.generation_status, finished_at = clock_timestamp()
       WHERE id = $1`,
      [jobId, status],
    );
  }

  private async avisarRoteiroPronto(viagemId: string, jobId: string): Promise<void> {
    if (!this.avisos) return;
    try {
      const linhas = await this.dados.query<{ owner_user_id: string; title: string; dias: string }[]>(
        `SELECT t.owner_user_id, t.title,
                COALESCE(
                  (SELECT count(*)::text FROM itinerary.itinerary_days d
                   JOIN itinerary.trip_itineraries i ON i.id = d.itinerary_id
                   WHERE i.trip_id = t.id AND i.is_active),
                  '0'
                ) AS dias
         FROM travel.trips t WHERE t.id = $1`,
        [viagemId],
      );
      const v = linhas[0];
      if (!v) return;
      await this.avisos.publicar(
        v.owner_user_id,
        'itinerary.ready',
        { viagem: v.title, dias: v.dias },
        { tripId: viagemId, jobId },
      );
    } catch (erro) {
      this.log.warn(`Aviso roteiro pronto: ${erro instanceof Error ? erro.message : String(erro)}`);
    }
  }

  private async sugerirTitulosComOpenAi(
    viagemId: string,
  ): Promise<{ dayNumber: number; title: string; cityName?: string | null }[]> {
    const key = (process.env.OPENAI_API_KEY ?? '').trim();
    if (!key) {
      if (this.openai) throw new ChaveAusenteError();
      return [];
    }
    const viagens = await this.dados.query<{ title: string; destinos: string; dias: string; pace: string | null }[]>(
      `SELECT t.title,
              COALESCE(string_agg(COALESCE(c.name, d.custom_name), ', ' ORDER BY d.sort_order), '') AS destinos,
              COALESCE(
                CASE WHEN t.start_date IS NOT NULL THEN (t.end_date - t.start_date + 1) ELSE t.duration_days END,
                1
              )::text AS dias,
              (
                SELECT j.input_data->>'pace'
                FROM itinerary.itinerary_generation_jobs j
                WHERE j.trip_id = t.id
                ORDER BY j.created_at DESC
                LIMIT 1
              ) AS pace
       FROM travel.trips t
       LEFT JOIN travel.trip_destinations d ON d.trip_id = t.id
       LEFT JOIN geography.cities c ON c.id = d.city_id
       WHERE t.id = $1
       GROUP BY t.id, t.title`,
      [viagemId],
    );
    if (!viagens[0]) return [];
    const dias = Math.max(1, Number(viagens[0].dias) || 1);
    const ritmo = normalizarRitmo(viagens[0].pace);
    const teto = ritmo === 'tranquilo' ? 3 : 6;
    const mensagens = [
      {
        role: 'system' as const,
        content:
          'Você monta roteiros de viagem. Responda só JSON: {"stops":[{"dayNumber":1,"title":"Nome do lugar","cityName":"Cidade"}]}. ' +
          `Distribua pelos ${dias} dias (cada dia 1..${dias} com paradas). Ritmo ${ritmo}: no máximo ${teto} paradas por dia. ` +
          'Não misture cidades diferentes no mesmo dia. Títulos curtos de POIs reais.',
      },
      {
        role: 'user' as const,
        content: `Viagem "${viagens[0].title}" em ${viagens[0].destinos || 'destino'} (${dias} dias). Sugira paradas.`,
      },
    ];
    try {
      let texto = '';
      if (this.openai) {
        const resposta = await this.openai.completar({
          tipoAgente: 'itinerary_day',
          mensagens,
          responseFormat: 'json_object',
          maxTokens: 1600,
          timeoutMs: 45_000,
        });
        texto = resposta.conteudo;
      } else {
        const res = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model: process.env.MAYA_ITINERARY_MODEL || 'gpt-4o-mini',
            temperature: 0.4,
            max_tokens: 1600,
            messages: mensagens,
          }),
          signal: AbortSignal.timeout(45_000),
        });
        if (!res.ok) return [];
        const json = (await res.json()) as { choices?: { message?: { content?: string } }[] };
        texto = json.choices?.[0]?.message?.content ?? '';
      }
      const match = texto.match(/\{[\s\S]*\}/);
      if (!match) return [];
      const parsed = JSON.parse(match[0]) as {
        stops?: { dayNumber?: number; title?: string; cityName?: string }[];
      };
      return (parsed.stops ?? [])
        .filter((s) => !!s.title)
        .slice(0, dias * teto)
        .map((s) => ({
          dayNumber: Number(s.dayNumber) || 1,
          title: String(s.title).slice(0, 120),
          cityName: s.cityName ? String(s.cityName).slice(0, 80) : null,
        }));
    } catch (erro) {
      if (erro instanceof ChaveAusenteError || erro instanceof Error && erro.name === 'ChaveAusente') {
        throw erro;
      }
      return [];
    }
  }

  private async inserirSkeletons(
    itineraryId: string,
    stops: { dayNumber: number; title: string; cityName?: string | null }[],
  ): Promise<void> {
    const dias = await this.dados.query<{ id: string; day_number: number }[]>(
      `SELECT id, day_number FROM itinerary.itinerary_days WHERE itinerary_id = $1 ORDER BY day_number`,
      [itineraryId],
    );
    if (dias.length === 0) return;

    const meta = await this.dados.query<{ pace: string | null; trip_id: string }[]>(
      `SELECT i.trip_id::text AS trip_id,
              (
                SELECT j.input_data->>'pace'
                FROM itinerary.itinerary_generation_jobs j
                WHERE j.trip_id = i.trip_id
                ORDER BY j.created_at DESC
                LIMIT 1
              ) AS pace
       FROM itinerary.trip_itineraries i
       WHERE i.id = $1`,
      [itineraryId],
    );
    const tripId = meta[0]?.trip_id;
    const ritmo = normalizarRitmo(meta[0]?.pace);
    let destinos: DestinoViagem[] = [];
    let candidatosCatalogo: CandidatoParada[] = [];
    if (tripId) {
      const linhas = await this.dados.query<{ id: string; city_id: string | null; city_name: string | null }[]>(
        `SELECT d.id, d.city_id, c.name AS city_name
         FROM travel.trip_destinations d
         LEFT JOIN geography.cities c ON c.id = d.city_id
         WHERE d.trip_id = $1
         ORDER BY d.sort_order, d.id`,
        [tripId],
      );
      destinos = linhas.map((d) => ({ id: d.id, cityId: d.city_id, cityName: d.city_name }));
      const cityIds = [...new Set(destinos.map((d) => d.cityId).filter((id): id is string => !!id))];
      if (cityIds.length > 0) {
        const lugares = await this.dados.query<{ id: string; name: string; city_id: string; city_name: string | null }[]>(
          `SELECT p.id, p.name, p.city_id, c.name AS city_name
           FROM catalog.places p
           LEFT JOIN geography.cities c ON c.id = p.city_id
           WHERE p.status = 'active' AND p.city_id = ANY($1::uuid[])
           ORDER BY p.name
           LIMIT 200`,
          [cityIds],
        );
        candidatosCatalogo = lugares.map((l) => ({
          placeId: l.id,
          title: l.name,
          cityId: l.city_id,
          cityName: l.city_name,
        }));
      }
    }

    const plano = redistribuirParadasSugeridas({
      dias: dias.length,
      ritmo,
      destinos,
      stops,
      candidatosCatalogo,
    });
    const porDia = new Map(dias.map((d) => [Number(d.day_number), d.id]));

    for (const stop of plano) {
      const dayId = porDia.get(stop.dayNumber);
      if (!dayId) continue;
      if (stop.destinationId) {
        await this.dados.query(`UPDATE itinerary.itinerary_days SET trip_destination_id = COALESCE(trip_destination_id, $2) WHERE id = $1`, [
          dayId,
          stop.destinationId,
        ]);
      }
      await this.dados.query(
        `INSERT INTO itinerary.itinerary_stops
           (itinerary_day_id, place_id, title, sort_order, start_time, duration_minutes, enrichment_status)
         VALUES ($1, $2, $3, $4, $5::time, $6, 'skeleton')`,
        [dayId, stop.placeId, stop.title, stop.sortOrder, stop.startTime, stop.durationMinutes],
      );
    }
  }


  /** KAN-191: um pedido OpenAI por dia corrido, com fallback para o dia não ficar vazio. */
  private async gerarDiasCorridos(jobId: string, viagemId: string, itineraryId: string): Promise<void> {
    try {
      const dias = await this.dados.query<{ id: string; day_number: number; date: string | null; title: string | null }[]>(
        `SELECT id, day_number, date::text AS date, title
         FROM itinerary.itinerary_days
         WHERE itinerary_id = $1
         ORDER BY day_number, sort_order, id`,
        [itineraryId],
      );
      if (dias.length === 0) {
        await this.finalizarJob(jobId, 'failed');
        this.emitir(jobId, { type: 'error', jobId, message: 'A viagem não tem dias de roteiro.' });
        return;
      }

      const contexto = await this.carregarContextoViagem(viagemId, jobId);
      const previous: ResumoDiaAnterior[] = [];
      const titulosAnteriores: string[] = [];
      const paradasEmitidas: { id: string; title: string; dayNumber: number }[] = [];

      for (const dia of dias) {
        const dayNumber = Number(dia.day_number);
        const cityFallback = contexto.trip.destinations[0] || 'o destino';
        let atividades: AtividadeValida[] = [];
        let erroDoDia: string | null = null;
        try {
          const mensagens = montarMensagensDoDia({
            ...contexto,
            day: {
              dayNumber,
              date: dia.date,
              isFirstDay: dayNumber === 1,
              isLastDay: dayNumber === dias.length,
            },
            totalDays: dias.length,
            previousDaysSummary: previous,
          });
          const textoPrompt = mensagens.map((m) => m.content).join('\n');
          this.log.log(
            JSON.stringify({
              jobId,
              dia: dayNumber,
              tamanhoPrompt: textoPrompt.length,
              temDayDistributionHint: payloadTemDistribuicaoFixa(textoPrompt),
            }),
          );
          const resposta = await this.openai!.completar({
            tipoAgente: 'itinerary_day',
            mensagens,
            responseFormat: 'json_object',
          });
          const lido = parseRespostaDia(resposta.conteudo);
          atividades = lido.activities
            .map((item) => validarAtividade(item, lido.city || cityFallback))
            .filter((item): item is AtividadeValida => !!item);
          atividades = filtrarTitulosRepetidos(atividades, titulosAnteriores);
          if (atividades.length === 0) {
            erroDoDia = 'Sem atividades válidas.';
            atividades = fallbackDiaLivre(lido.city || cityFallback, cityFallback);
          }
        } catch (erro) {
          if (erro instanceof ChaveAusenteError || (erro instanceof Error && erro.name === 'ChaveAusente')) {
            throw erro;
          }
          erroDoDia = erro instanceof ErroRespostaDia || erro instanceof Error ? erro.message : String(erro);
          this.log.warn(`Geração ${jobId} dia ${dayNumber}: ${erroDoDia}`);
          atividades = fallbackDiaLivre(cityFallback, cityFallback);
        }

        await this.dados.query(`DELETE FROM itinerary.itinerary_transfers WHERE itinerary_day_id = $1`, [dia.id]);
        await this.dados.query(`DELETE FROM itinerary.itinerary_stops WHERE itinerary_day_id = $1`, [dia.id]);
        await this.dados.query(`UPDATE itinerary.itinerary_days SET generation_error = $2 WHERE id = $1`, [
          dia.id,
          erroDoDia,
        ]);
        const gravadas = await this.inserirAtividadesDoDia(dia.id, atividades);
        paradasEmitidas.push(
          ...gravadas.map((g) => ({ id: g.id, title: g.title, dayNumber })),
        );
        const titulos = atividades.map((a) => a.title);
        previous.push({ dayNumber, titles: titulos });
        titulosAnteriores.push(...titulos);
      }

      if (this.resolucao) {
        try {
          await this.resolucao.resolverDoRoteiro(itineraryId);
        } catch (erro) {
          this.log.warn(`Resolução de lugares ${jobId}: ${erro instanceof Error ? erro.message : String(erro)}`);
        }
      }
      const resolvidas = this.resolucao
        ? await this.dados.query<{ id: string; title: string | null; place_id: string | null; day_number: number }[]>(
            `SELECT s.id, s.title, s.place_id, d.day_number
             FROM itinerary.itinerary_stops s
             JOIN itinerary.itinerary_days d ON d.id = s.itinerary_day_id
             WHERE d.itinerary_id = $1
             ORDER BY d.day_number, s.sort_order, s.id`,
            [itineraryId],
          )
        : [];
      const paraEmitir =
        resolvidas.length > 0
          ? resolvidas.map((s) => ({ id: s.id, title: s.title ?? 'Parada', dayNumber: Number(s.day_number), placeId: s.place_id }))
          : paradasEmitidas.map((s) => ({ ...s, placeId: null as string | null }));
      this.emitir(jobId, { type: 'titles', jobId, stops: paraEmitir.map(({ placeId: _p, ...resto }) => resto) });
      for (const parada of paraEmitir) {
        this.emitir(jobId, {
          type: 'stop_ready',
          jobId,
          stopId: parada.id,
          placeId: parada.placeId,
          title: parada.title,
        });
      }
      await this.finalizarJob(jobId, 'completed');
      this.emitir(jobId, { type: 'done', jobId, status: 'completed' });
      await this.avisarRoteiroPronto(viagemId, jobId);
    } catch (erro) {
      const msg = erro instanceof Error ? erro.message : String(erro);
      this.log.warn(`Geração ${jobId}: ${msg}`);
      await this.finalizarJob(jobId, 'failed');
      this.emitir(jobId, { type: 'error', jobId, message: msg });
    }
  }

  private async carregarContextoViagem(viagemId: string, jobId: string): Promise<Omit<ContextoDia, 'day' | 'totalDays' | 'previousDaysSummary'>> {
    const viagens = await this.dados.query<{
      title: string;
      description: string | null;
      adult_count: number;
      child_count: number;
      budget: string | null;
      budget_currency: string | null;
    }[]>(
      `SELECT title, description, adult_count, child_count,
              budget_amount::text AS budget, budget_currency
       FROM travel.trips WHERE id = $1`,
      [viagemId],
    );
    const trip = viagens[0] ?? {
      title: 'Viagem',
      description: null,
      adult_count: 1,
      child_count: 0,
      budget: null,
      budget_currency: null,
    };
    const destinos = await this.dados.query<{ nome: string }[]>(
      `SELECT COALESCE(c.name, d.custom_name, 'Destino') AS nome
       FROM travel.trip_destinations d
       LEFT JOIN geography.cities c ON c.id = d.city_id
       WHERE d.trip_id = $1
       ORDER BY d.sort_order, d.id`,
      [viagemId],
    );
    const jobs = await this.dados.query<{ pace: string | null; notes: string | null }[]>(
      `SELECT input_data->>'pace' AS pace, input_data->>'notes' AS notes
       FROM itinerary.itinerary_generation_jobs WHERE id = $1`,
      [jobId],
    );
    const notes = (jobs[0]?.notes || trip.description || '').trim();
    return {
      trip: {
        title: trip.title,
        description: trip.description,
        destinations: destinos.map((d) => d.nome),
        adultCount: Number(trip.adult_count) || 1,
        childCount: Number(trip.child_count) || 0,
        budget: trip.budget != null ? Number(trip.budget) : null,
        budgetCurrency: trip.budget_currency,
      },
      notes,
      pace: jobs[0]?.pace ?? null,
    };
  }

  private async inserirAtividadesDoDia(diaId: string, atividades: AtividadeValida[]): Promise<{ id: string; title: string }[]> {
    const gravadas: { id: string; title: string }[] = [];
    for (let i = 0; i < atividades.length; i += 1) {
      const a = atividades[i];
      const linhas = await this.dados.query<{ id: string }[]>(
        `INSERT INTO itinerary.itinerary_stops (
           itinerary_day_id, title, description, start_time, duration_minutes,
           estimated_cost, sort_order, enrichment_status, city, style, tips,
           location_name, location_address, location_lat, location_lng,
           from_city, to_city, transport_mode
         ) VALUES (
           $1, $2, $3, $4::time, $5, $6, $7, 'skeleton', $8, $9, $10::jsonb,
           $11, $12, $13, $14, $15, $16, $17
         ) RETURNING id`,
        [
          diaId,
          a.title,
          a.description,
          a.time,
          a.durationMinutes,
          a.estimatedCost,
          i,
          a.city,
          a.style,
          JSON.stringify(a.tips),
          a.locationName,
          a.locationAddress,
          a.locationLat,
          a.locationLng,
          a.fromCity,
          a.toCity,
          a.transportMode,
        ],
      );
      if (linhas[0]) gravadas.push({ id: linhas[0].id, title: a.title });
    }
    return gravadas;
  }

  /**
   * Match por nome+cidade normalizados (NFD/unaccent).
   * Com extensão unaccent: lower(unaccent(name)); senão normalização em JS.
   * Só fecha 100% com títulos reais da OpenAI alinhados ao catálogo.
   */
  private async enriquecerTitulo(viagemId: string, titulo: string): Promise<string | null> {
    if (!titulo.trim()) return null;
    const chaveTitulo = normalizarChaveLugar(titulo);
    if (!chaveTitulo) return null;

    const cidades = await this.dados.query<{ city_id: string; city_name: string | null }[]>(
      `SELECT d.city_id, c.name AS city_name
       FROM travel.trip_destinations d
       LEFT JOIN geography.cities c ON c.id = d.city_id
       WHERE d.trip_id = $1 AND d.city_id IS NOT NULL
       LIMIT 5`,
      [viagemId],
    );
    const cityIds = cidades.map((c) => c.city_id);

    // Preferência: lower(unaccent(...)) quando a extensão estiver instalada.
    if (cityIds.length > 0) {
      try {
        const porUnaccent = await this.dados.query<{ id: string }[]>(
          `SELECT id FROM catalog.places
           WHERE status = 'active' AND city_id = ANY($1::uuid[])
             AND lower(unaccent(name)) = lower(unaccent($2))
           LIMIT 1`,
          [cityIds, titulo.slice(0, 120)],
        );
        if (porUnaccent[0]?.id) return porUnaccent[0].id;
      } catch {
        // extensão unaccent indisponível — cai no match JS abaixo
      }
    }

    const locais = await this.dados.query<{ id: string; name: string; city_name: string | null }[]>(
      cityIds.length === 0
        ? `SELECT p.id, p.name, c.name AS city_name
           FROM catalog.places p
           LEFT JOIN geography.cities c ON c.id = p.city_id
           WHERE p.status = 'active'
           ORDER BY p.name
           LIMIT 200`
        : `SELECT p.id, p.name, c.name AS city_name
           FROM catalog.places p
           LEFT JOIN geography.cities c ON c.id = p.city_id
           WHERE p.status = 'active' AND p.city_id = ANY($1::uuid[])
           ORDER BY p.name
           LIMIT 200`,
      cityIds.length === 0 ? [] : [cityIds],
    );

    const candidatos: CandidatoParada[] = locais.map((l) => ({
      placeId: l.id,
      title: l.name,
      cityName: l.city_name,
    }));
    const exacto = casarPlaceIdDoCatalogo(titulo, null, candidatos);
    if (exacto) return exacto;

    // Fallback suave: ILIKE parcial (comportamento anterior).
    const trecho = `%${titulo.slice(0, 40)}%`;
    if (cityIds.length === 0) {
      const local = await this.dados.query<{ id: string }[]>(
        `SELECT id FROM catalog.places WHERE status = 'active' AND name ILIKE $1 LIMIT 1`,
        [trecho],
      );
      return local[0]?.id ?? null;
    }
    const local = await this.dados.query<{ id: string }[]>(
      `SELECT id FROM catalog.places
       WHERE status = 'active' AND city_id = ANY($1::uuid[]) AND name ILIKE $2
       LIMIT 1`,
      [cityIds, trecho],
    );
    return local[0]?.id ?? null;
  }
}
