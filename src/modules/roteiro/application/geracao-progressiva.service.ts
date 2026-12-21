import { Inject, Injectable, Logger, Optional } from '@nestjs/common';
import { EventEmitter } from 'node:events';
import { DataSource } from 'typeorm';
import { OpenAiCliente } from '../../maya/infrastructure/openai/openai.cliente';
import { ResolucaoLugarService } from './resolucao-lugar.service';
import { ChaveAusenteError } from '../../maya/domain/openai.erros';
import { NotificacaoUseCase } from '../../notificacao/application/notificacao.use-case';
import { comOrigem, origemChamada } from '../../../common/logging/log-chamadas-externas';
import {
  CandidatoParada,
  DestinoViagem,
  atribuirDestinosAosDias,
  casarPlaceIdDoCatalogo,
  normalizarChaveLugar,
  normalizarRitmo,
  redistribuirParadasSugeridas,
  tetoParadasPorDia,
  instrucaoTitulosSugeridos,
} from '../domain/distribuicao-roteiro';
import {
  AtividadeValida,
  ContextoDia,
  ResumoDiaAnterior,
  fallbackDiaLivre,
  eParadaTransicao,
  filtrarTitulosRepetidos,
  MIN_ATIVIDADES_POR_DIA,
  completarAteMinimo,
  contarAtividadesReais,
  juntarAtividades,
  mensagemDeComplemento,
  montarMensagensDoDia,
  parseRespostaDia,
  payloadTemDistribuicaoFixa,
  validarAtividade,
} from '../domain/geracao-dia';
import {
  EventoGeracao,
  StatsGeracao,
  TIMEOUT_DIA_MS,
  codigoDeErroGeracao,
  custoEstimadoUsd,
  eventoDuplicado,
  mensagemDeErroGeracao,
  orcamentoTotalMs,
} from '../domain/progresso-geracao';
import {
  ajustarHorarios,
  chaveCidade,
  cidadeFinalDoDia,
  destinoFinalDoDia,
  ehCidadeDoDestino,
  garantirBateVoltas,
  garantirTransicoes,
  mesmaCidade,
  normalizarNomeCidadePtBr,
  normalizarDia,
  variantesDeCidade,
} from '../domain/normalizacao-dia';
import { cidadeLongeDosDestinos, comTimeout } from '../domain/resolucao-lugar';
import { completarComCatalogoDaCidade, restringirACidadeDoDia, type LugarDoCatalogo } from '../domain/cidade-planejada-dia';
import { agendarAtividadesDoDia } from '../domain/agendador-dia';
import { chaveCanonicaLugar, garantirRefeicoesDoDia, idsDeParadasDuplicadas } from '../domain/refeicoes-e-deduplicacao';
import {
  aplicarRegraUltimoDia,
  aplicarTransferDeTrocaNoDia,
  planejarCidadesDosDias,
  removerTransicoesDoDia,
  type EstimativaTransfer,
} from '../domain/transfer-intercidade';

export type { EventoGeracao, StatsGeracao } from '../domain/progresso-geracao';

/**
 * Grill 0003: ChatGPT monta títulos → enriquecimento item a item.
 * Eventos para SSE (KAN-193). Timeout por dia 180s; total proporcional a N dias.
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
    // KAN-192 (retrabalho): @Inject explícito. Sem emitDecoratorMetadata (esbuild/tsx)
    // o Nest não resolve pelo tipo e, com @Optional, injetava undefined em silêncio.
    @Optional() @Inject(ResolucaoLugarService) private readonly resolucao?: ResolucaoLugarService,
  ) {
    this.bus.setMaxListeners(50);
  }

  on(jobId: string, listener: (evento: EventoGeracao) => void): () => void {
    const canal = `job:${jobId}`;
    for (const passado of this.buffer.get(jobId) ?? []) listener(passado);
    this.bus.on(canal, listener);
    return () => this.bus.off(canal, listener);
  }

  /** Preenche o buffer a partir do BD quando o replay em memória está vazio (AC-O2). */
  async rehidratar(jobId: string): Promise<void> {
    if ((this.buffer.get(jobId) ?? []).length > 0) return;
    const eventos = await this.eventosDoBd(jobId);
    if (eventos.length > 0) this.buffer.set(jobId, eventos);
  }

  private emitir(jobId: string, evento: EventoGeracao): void {
    const lista = this.buffer.get(jobId) ?? [];
    if (eventoDuplicado(lista, evento)) return;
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
    if (origemChamada.getStore() !== 'roteiro') {
      return comOrigem('roteiro', () => this.rodar(jobId, viagemId, itineraryId));
    }
    // KAN-153 (retrabalho 10400): um único worker por job neste processo.
    if (this.emCurso.has(jobId)) return;
    this.emCurso.add(jobId);
    try {
      await this.rodarJob(jobId, viagemId, itineraryId);
    } catch (erro) {
      // KAN-336: exceção inesperada que escapou de rodarJob → persiste estado failed.
      const code = codigoDeErroGeracao(erro);
      const msg = mensagemDeErroGeracao(code);
      this.log.error(`Geração ${jobId} falhou inesperadamente: ${erro instanceof Error ? (erro.stack ?? erro.message) : String(erro)}`);
      try { await this.finalizarJob(jobId, 'failed', undefined, code, msg); } catch { /* best-effort */ }
      this.emitir(jobId, { type: 'error', jobId, code, message: msg });
    } finally {
      this.emCurso.delete(jobId);
    }
  }

  /** Jobs com worker a correr neste processo. */
  private readonly emCurso = new Set<string>();

  /** `true` enquanto o worker do job corre neste processo (testes e diagnóstico). */
  estaEmCurso(jobId: string): boolean {
    return this.emCurso.has(jobId);
  }

  private async rodarJob(jobId: string, viagemId: string, itineraryId: string): Promise<void> {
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
         WHERE d.itinerary_id = $1 AND s.deleted_at IS NULL
         ORDER BY d.day_number, s.sort_order, s.id`,
        [itineraryId],
      );

      if (paradas.length === 0) {
        const geradas = await this.sugerirTitulosComOpenAi(viagemId);
        if (geradas.length > 0) {
          await this.inserirSkeletons(itineraryId, geradas);
        } else {
          const stats = await this.coletarStats(itineraryId);
          await this.finalizarJob(jobId, 'failed', stats, 'invalid_ai_response', 'A geração não produziu paradas.');
          this.emitir(jobId, {
            type: 'error',
            jobId,
            code: 'invalid_ai_response',
            message: mensagemDeErroGeracao('invalid_ai_response'),
          });
          return;
        }
      }

      const atuais = await this.dados.query<{ id: string; title: string | null; place_id: string | null; day_number: number; enrichment_status: string }[]>(
        `SELECT s.id, s.title, s.place_id, d.day_number, s.enrichment_status
         FROM itinerary.itinerary_stops s
         JOIN itinerary.itinerary_days d ON d.id = s.itinerary_day_id
         WHERE d.itinerary_id = $1 AND s.deleted_at IS NULL
         ORDER BY d.day_number, s.sort_order, s.id`,
        [itineraryId],
      );

      await this.emitirParadasComoProgresso(jobId, atuais);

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
            status: 'ready',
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
          status: lugar ? 'ready' : 'not_found',
        });
      }

      const status = parciais ? 'done_partial' : 'completed';
      const stats = await this.coletarStats(itineraryId, 0, { durationMs: Date.now() - iniciado }, atuais);
      if (stats.stops === 0) {
        await this.finalizarJob(jobId, 'failed', stats, 'invalid_ai_response');
        this.emitir(jobId, {
          type: 'error',
          jobId,
          code: 'invalid_ai_response',
          message: mensagemDeErroGeracao('invalid_ai_response'),
        });
        return;
      }
      await this.finalizarJob(jobId, 'completed', stats);
      this.emitir(jobId, { type: 'done', jobId, status, stats });
      await this.avisarRoteiroPronto(viagemId, jobId);
    } catch (erro) {
      const code = codigoDeErroGeracao(erro);
      const msg = mensagemDeErroGeracao(code);
      this.log.warn(`Geração ${jobId}: ${erro instanceof Error ? erro.message : String(erro)}`);
      await this.finalizarJob(jobId, 'failed', undefined, code, msg);
      this.emitir(jobId, { type: 'error', jobId, code, message: msg });
    }
  }

  /** Fallback sem OpenAI: emite stops já prontos do catálogo e conclui. */
  async emitirCatalogoPronto(jobId: string, itineraryId: string): Promise<void> {
    const atuais = await this.dados.query<{ id: string; title: string | null; place_id: string | null; day_number: number }[]>(
      `SELECT s.id, s.title, s.place_id, d.day_number
       FROM itinerary.itinerary_stops s
       JOIN itinerary.itinerary_days d ON d.id = s.itinerary_day_id
       WHERE d.itinerary_id = $1 AND s.deleted_at IS NULL
       ORDER BY d.day_number, s.sort_order, s.id`,
      [itineraryId],
    );
    await this.emitirParadasComoProgresso(jobId, atuais);
    for (const p of atuais) {
      this.emitir(jobId, {
        type: 'stop_ready',
        jobId,
        stopId: p.id,
        placeId: p.place_id,
        status: p.place_id ? 'ready' : 'not_found',
      });
    }
    const stats = await this.coletarStats(itineraryId, 0, {}, atuais);
    if (stats.stops === 0) {
      await this.finalizarJob(jobId, 'failed', stats, 'invalid_ai_response');
      this.emitir(jobId, {
        type: 'error',
        jobId,
        code: 'invalid_ai_response',
        message: mensagemDeErroGeracao('invalid_ai_response'),
      });
      return;
    }
    this.emitir(jobId, { type: 'done', jobId, status: 'completed', stats });
  }

  private async finalizarJob(
    jobId: string,
    status: 'completed' | 'failed',
    stats?: StatsGeracao,
    errorCode?: string,
    errorMessage?: string,
  ): Promise<void> {
    await this.dados.query(
      `UPDATE itinerary.itinerary_generation_jobs
       SET status = $2::itinerary.generation_status,
           finished_at = clock_timestamp(),
           stats = COALESCE($3::jsonb, stats),
           error_code = COALESCE($4, error_code),
           error_message = COALESCE($5, error_message)
       WHERE id = $1`,
      [jobId, status, stats ? JSON.stringify(stats) : null, errorCode ?? null, errorMessage ?? null],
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
    const teto = tetoParadasPorDia(ritmo);
    // KAN-282 (QA 11123): mesma divisão de dias por cidade que inserirSkeletons usa.
    const nomesDestinos = await this.dados.query<{ nome: string | null }[]>(
      `SELECT COALESCE(c.name, d.custom_name) AS nome
       FROM travel.trip_destinations d
       LEFT JOIN geography.cities c ON c.id = d.city_id
       WHERE d.trip_id = $1
       ORDER BY d.sort_order, d.id`,
      [viagemId],
    );
    const cidadesPorDia = atribuirDestinosAosDias(
      dias,
      nomesDestinos.map((d, i) => ({ id: String(i), cityId: null, cityName: d.nome })),
    ).map((d) => d?.cityName ?? null);
    const mensagens = [
      {
        role: 'system' as const,
        content:
          'Você monta roteiros de viagem. Responda só JSON: {"stops":[{"dayNumber":1,"title":"Nome do lugar","cityName":"Cidade"}]}. ' +
          instrucaoTitulosSugeridos({ dias, ritmo, cidadesPorDia }) +
          // KAN-202: o dia pode misturar cidades; cityName de cada parada é obrigatório.
          'Um mesmo dia pode ter paradas de cidades diferentes (ex.: manhã numa cidade e tarde na seguinte); informe sempre o cityName de cada parada. Títulos curtos de POIs reais. ' +
          'KAN-334: inclua exatamente 1 restaurante para almoço e 1 para jantar por dia (cafés e docerias são lanche). Nunca repita o mesmo lugar em dias diferentes. ' +
          'KAN-335: use sempre os nomes dos lugares e cidades em português do Brasil (ex.: Parque Sempione, Lago de Zurique, Museu Nacional Suíço, Milão, Zurique).',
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
    const countryCodePorDestinoId = new Map<string, string | null>();
    if (tripId) {
      const linhas = await this.dados.query<{ id: string; city_id: string | null; city_name: string | null; country_code: string | null }[]>(
        `SELECT d.id, d.city_id, c.name AS city_name, co.iso2 AS country_code
         FROM travel.trip_destinations d
         LEFT JOIN geography.cities c ON c.id = d.city_id
         LEFT JOIN geography.countries co ON co.id = c.country_id
         WHERE d.trip_id = $1
         ORDER BY d.sort_order, d.id`,
        [tripId],
      );
      destinos = linhas.map((d) => ({ id: d.id, cityId: d.city_id, cityName: d.city_name ? normalizarNomeCidadePtBr(d.city_name) : null }));
      linhas.forEach((d) => countryCodePorDestinoId.set(d.id, d.country_code ?? null));
      const cityIds = [...new Set(destinos.map((d) => d.cityId).filter((id): id is string => !!id))];
      if (cityIds.length > 0) {
        const lugares = await this.dados.query<{ id: string; name: string; city_id: string; city_name: string | null }[]>(
          // KAN-282 (QA 11123): limite por cidade; um teto global por nome deixava a última cidade sem candidatos.
          `SELECT id, name, city_id, city_name FROM (
             SELECT p.id, p.name, p.city_id, c.name AS city_name,
                    row_number() OVER (PARTITION BY p.city_id ORDER BY p.name) AS ordem
             FROM catalog.places p
             LEFT JOIN geography.cities c ON c.id = p.city_id
             WHERE p.status = 'active' AND p.city_id = ANY($1::uuid[])
           ) por_cidade
           WHERE ordem <= 80
           ORDER BY city_name, name`,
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

    // KAN-332: detectar dias de troca de cidade
    const ultimoDia = dias.length;
    const destinosPorDia = atribuirDestinosAosDias(ultimoDia, destinos);
    const diasTransicao = new Set<number>();
    for (let i = 1; i < destinosPorDia.length; i++) {
      const prev = destinosPorDia[i - 1];
      const curr = destinosPorDia[i];
      if (prev && curr && prev.id !== curr.id) diasTransicao.add(i + 1);
    }

    // Nos dias de transição: shift horários para a tarde (chegada após transfer ~12:00)
    const HORARIOS_TARDE = ['13:00', '14:30', '16:00', '17:30', '18:30', '19:30'];
    // KAN-202: paradas da cidade de partida (dia misto) ficam de manhã, antes da troca; o resto vai para a tarde.
    const HORARIOS_MANHA = ['09:00', '10:30'];
    for (const dayNumber of diasTransicao) {
      const partida = destinosPorDia[dayNumber - 2]?.cityName ?? null;
      const paradasDoDia = plano.filter((s) => s.dayNumber === dayNumber);
      const daPartida = paradasDoDia.filter((p) => !!partida && !!p.cityName && mesmaCidade(p.cityName, partida));
      const manha = daPartida.slice(0, HORARIOS_MANHA.length);
      const tarde = paradasDoDia.filter((p) => !manha.includes(p));
      manha.forEach((p, i) => {
        p.startTime = HORARIOS_MANHA[i];
        p.sortOrder = i;
      });
      tarde.forEach((p, i) => {
        p.startTime = HORARIOS_TARDE[Math.min(i, HORARIOS_TARDE.length - 1)];
        p.sortOrder = manha.length + i;
      });
    }

    // Último dia: manter só paradas que começam até 13:00 (90 min → termina 14:30, antes do "Volta" às 15:00)
    for (let i = plano.length - 1; i >= 0; i--) {
      if (plano[i].dayNumber === ultimoDia && plano[i].startTime > '13:00') plano.splice(i, 1);
    }
    plano.filter((s) => s.dayNumber === ultimoDia).forEach((p, i) => { p.sortOrder = i; });

    const porDia = new Map(dias.map((d) => [Number(d.day_number), d.id]));

    for (const stop of plano) {
      const dayId = porDia.get(stop.dayNumber);
      if (!dayId) continue;
      if (stop.destinationId) {
        await this.dados.query(`UPDATE itinerary.itinerary_days SET trip_destination_id = COALESCE(trip_destination_id, $2) WHERE id = $1`, [
          dayId,
          stop.destinationId,
        ]);
        await this.dados.query(
          `INSERT INTO itinerary.itinerary_day_cities (day_id, trip_destination_id, "position")
           SELECT $1::uuid, $2::uuid, 0
           WHERE NOT EXISTS (SELECT 1 FROM itinerary.itinerary_day_cities existentes WHERE existentes.day_id = $1)
           ON CONFLICT (day_id, trip_destination_id) DO NOTHING`,
          [dayId, stop.destinationId],
        );
      }
      await this.dados.query(
        `INSERT INTO itinerary.itinerary_stops
           (itinerary_day_id, place_id, title, sort_order, start_time, duration_minutes, enrichment_status)
         VALUES ($1, $2, $3, $4, $5::time, $6, 'skeleton')`,
        [dayId, stop.placeId, stop.title, stop.sortOrder, stop.startTime, stop.durationMinutes],
      );
    }

    // KAN-332: inserir cartões de transporte nas transições entre cidades
    for (const dayNumber of diasTransicao) {
      const diaIdx = dayNumber - 1;
      const prevDestino = destinosPorDia[diaIdx - 1];
      const currDestino = destinosPorDia[diaIdx];
      if (!prevDestino || !currDestino) continue;
      const dayId = porDia.get(dayNumber);
      if (!dayId) continue;
      const origemNome = prevDestino.cityName ?? 'origem';
      const destinoNome = currDestino.cityName ?? 'destino';
      const origemPais = countryCodePorDestinoId.get(prevDestino.id) ?? null;
      const destinoPais = countryCodePorDestinoId.get(currDestino.id) ?? null;
      const kind = origemPais && destinoPais && origemPais !== destinoPais ? 'flight' : 'train';
      const duracaoMin = kind === 'flight' ? 180 : 240;
      const fimTransfer = kind === 'flight' ? '11:00' : '12:00';
      await this.dados.query(
        `INSERT INTO itinerary.itinerary_stops
           (itinerary_day_id, title, sort_order, start_time, end_time, duration_minutes, kind, origin_label, destination_label, enrichment_status)
         VALUES ($1, $2, $3, '08:00'::time, $4::time, $5, $6, $7, $8, 'ready')`,
        [dayId, `${origemNome} → ${destinoNome}`, -1, fimTransfer, duracaoMin, kind, origemNome, destinoNome],
      );
    }

    // KAN-332: cartão "Volta para casa" no último dia
    const lastDayId = porDia.get(ultimoDia);
    if (lastDayId) {
      const sortOrderVolta = plano.filter((s) => s.dayNumber === ultimoDia).length;
      await this.dados.query(
        `INSERT INTO itinerary.itinerary_stops
           (itinerary_day_id, title, sort_order, start_time, duration_minutes, kind, enrichment_status)
         VALUES ($1, $2, $3, '15:00'::time, 60, 'train', 'ready')`,
        [lastDayId, 'Volta para casa', sortOrderVolta],
      );
    }
  }


  /** KAN-191: um pedido OpenAI por dia corrido, com fallback para o dia não ficar vazio. */
  private async gerarDiasCorridos(jobId: string, viagemId: string, itineraryId: string): Promise<void> {
    const iniciado = Date.now();
    try {
      // KAN-282 (QA 11139): a cidade planejada do dia (trip_destination_id) manda nas paradas do dia.
      const dias = await this.dados.query<
        { id: string; day_number: number; date: string | null; title: string | null; cidade_planejada?: string | null; cidade_planejada_id?: string | null }[]
      >(
        `SELECT dia.id, dia.day_number, dia.date::text AS date, dia.title,
                COALESCE(gc.name, tdd.custom_name) AS cidade_planejada, tdd.city_id AS cidade_planejada_id
         FROM itinerary.itinerary_days dia
         LEFT JOIN travel.trip_destinations tdd ON tdd.id = dia.trip_destination_id
         LEFT JOIN geography.cities gc ON gc.id = tdd.city_id
         WHERE dia.itinerary_id = $1
         ORDER BY dia.day_number, dia.sort_order, dia.id`,
        [itineraryId],
      );
      const catalogoPorCidade = new Map<string, LugarDoCatalogo[]>();
      if (dias.length === 0) {
        const stats = { days: 0, stops: 0, placesResolved: 0, placesNotFound: 0, tokens: 0 };
        await this.finalizarJob(jobId, 'failed', stats, 'invalid_ai_response', 'A viagem não tem dias de roteiro.');
        this.emitir(jobId, {
          type: 'error',
          jobId,
          code: 'invalid_ai_response',
          message: 'A viagem não tem dias de roteiro.',
        });
        return;
      }

      const contexto = await this.carregarContextoViagem(viagemId, jobId);
      // KAN-192 (QA 10545): coordenadas dos destinos para recusar «bate-voltas» longe demais (Lisboa numa viagem só do Porto).
      const coordsDestinos = await this.coordenadasDosDestinos(viagemId);
      // KAN-332: planejamento contíguo de cidades por dia (evita vaivém entre cidades e detecta trocas reais).
      const destinosPlanejamento: DestinoViagem[] = contexto.trip.destinations.map((nome, idx) => ({
        id: `dest-${idx}`,
        cityId: null,
        cityName: nome,
      }));
      const planoCidades = planejarCidadesDosDias(dias, destinosPlanejamento);
      const cacheLonge = new Map<string, EstadoCidade>();
      const previous: ResumoDiaAnterior[] = [];
      const titulosAnteriores: string[] = [];
      const chavesCanonicaUsadas = new Set<string>();
      let tokensEntrada = 0;
      let tokensSaida = 0;
      const diasFalhos: number[] = [];
      // KAN-189: cidade em que o viajante termina o dia anterior (null antes do dia 1).
      let cidadeAtual: string | null = null;
      const criadas: { id: string; title: string | null; place_id: string | null; day_number: number }[] = [];
      let codigoDominante: ReturnType<typeof codigoDeErroGeracao> | null = null;
      const limiteTotal = orcamentoTotalMs(dias.length);

      for (let diaIdx = 0; diaIdx < dias.length; diaIdx += 1) {
        const dia = dias[diaIdx];
        const dayNumber = Number(dia.day_number);
        if (Date.now() - iniciado > limiteTotal) {
          for (const restante of dias.filter((d) => Number(d.day_number) >= dayNumber)) {
            const n = Number(restante.day_number);
            if (!diasFalhos.includes(n)) {
              diasFalhos.push(n);
              await this.dados.query(`UPDATE itinerary.itinerary_days SET generation_error = $2 WHERE id = $1`, [
                restante.id,
                mensagemDeErroGeracao('openai_timeout'),
              ]);
              this.emitir(jobId, { type: 'day_failed', jobId, dayNumber: n, code: 'openai_timeout' });
              const livres = fallbackDiaLivre(contexto.trip.destinations[0] || 'o destino', contexto.trip.destinations[0] || 'o destino');
              await this.dados.query(`DELETE FROM itinerary.itinerary_transfers WHERE itinerary_day_id = $1`, [restante.id]);
              await this.dados.query(`DELETE FROM itinerary.itinerary_stops WHERE itinerary_day_id = $1`, [restante.id]);
              const gravadas = await this.inserirAtividadesDoDia(restante.id, livres);
              this.emitirStopsCriadas(jobId, n, gravadas);
              criadas.push(
                ...gravadas.map((g) => ({ id: g.id, title: g.title, place_id: null, day_number: n })),
              );
            }
          }
          codigoDominante = codigoDominante ?? 'openai_timeout';
          break;
        }

        this.emitir(jobId, { type: 'day_started', jobId, dayNumber, date: dia.date });
        const cityFallback = contexto.trip.destinations[0] || 'o destino';
        const temPlanejamentoExplicito = dias.some((d) => !!(d.cidade_planejada ?? '').trim());
        const planejadaBruta = (dia.cidade_planejada ?? '').trim() || (temPlanejamentoExplicito ? planoCidades[diaIdx]?.cidade ?? null : null);
        const planejada = planejadaBruta ? normalizarNomeCidadePtBr(planejadaBruta) : null;
        const planejadaAnteriorBruta =
          diaIdx > 0
            ? (dias[diaIdx - 1].cidade_planejada ?? '').trim() || (temPlanejamentoExplicito ? planoCidades[diaIdx - 1]?.cidade ?? null : null)
            : null;
        const planejadaAnterior = planejadaAnteriorBruta ? normalizarNomeCidadePtBr(planejadaAnteriorBruta) : null;
        const ehTrocaPlanejada =
          contexto.trip.destinations.length > 1 &&
          !!planejada &&
          !!planejadaAnterior &&
          !mesmaCidade(planejadaAnterior, planejada);
        let atividades: AtividadeValida[] = [];
        let erroDoDia: string | null = null;
        let codigoDoDia: ReturnType<typeof codigoDeErroGeracao> | null = null;
        try {
          const mensagens = montarMensagensDoDia({
            ...contexto,
            day: {
              dayNumber,
              date: dia.date,
              isFirstDay: dayNumber === 1,
              isLastDay: dayNumber === dias.length,
              startingCity: cidadeAtual,
              plannedCity: planejada,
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
          const resposta = await comTimeout(
            this.openai!.completar({
              tipoAgente: 'itinerary_day',
              mensagens,
              responseFormat: 'json_object',
            }),
            TIMEOUT_DIA_MS,
          );
          if (!resposta) {
            throw Object.assign(new Error(mensagemDeErroGeracao('openai_timeout')), {
              name: 'Timeout',
              code: 'openai_timeout',
            });
          }
          tokensEntrada += resposta.tokensEntrada ?? 0;
          tokensSaida += resposta.tokensSaida ?? 0;
          const lido = parseRespostaDia(resposta.conteudo);
          atividades = lido.activities
            .map((item) => validarAtividade(item, planejada || lido.city || cityAtualOuPadrao(cidadeAtual, cityFallback)))
            .filter((item): item is AtividadeValida => !!item);
          atividades = filtrarTitulosRepetidos(atividades, titulosAnteriores);
          atividades = atividades.filter((a) => a.transition || !chavesCanonicaUsadas.has(chaveCanonicaLugar(a.title)));
          const cidadeDoDia = planejada || lido.city || cityAtualOuPadrao(cidadeAtual, cityFallback);
          // KAN-189: cidade coerente, transição só quando a cidade muda, horários sem sobreposição.
          const normalizar = async (listaBruta: AtividadeValida[]) => {
            const fora = [
              ...paradasForaDaCidadeDeclarada(listaBruta, coordsDestinos),
              // KAN-153 (QA 10564): parada sem coordenadas cujo nome só existe no catálogo em outra cidade, longe.
              ...(await this.paradasDeOutraCidadePeloCatalogo(listaBruta, coordsDestinos)),
            ];
            if (fora.length > 0) {
              this.log.log(JSON.stringify({ jobId, dia: dayNumber, foraDaCidadeDeclarada: fora.map((a) => a.title) }));
            }
            const lista = listaBruta.filter((a) => !fora.includes(a));
            const cidades = await this.classificarCidades(lista, contexto.trip.destinations, coordsDestinos, cacheLonge);
            if (cidades.longe.length > 0 || cidades.bateVolta.length > 0) {
              this.log.log(JSON.stringify({ jobId, dia: dayNumber, cidadesLonge: cidades.longe, cidadesBateVolta: cidades.bateVolta }));
            }
            const r = normalizarDia(lista, {
              cidadeInicial: cidadeAtual,
              cidadeDoDia: planejada || lido.city,
              destinos: contexto.trip.destinations,
              teto: tetoParadasPorDia(normalizarRitmo(contexto.pace)),
              cidadesLonge: cidades.longe,
              cidadesBateVolta: cidades.bateVolta,
              bateVoltaPertoDe: cidades.pertoDe,
            });
            if (r.removidas.length > 0 || r.transicaoInserida) {
              this.log.log(
                JSON.stringify({
                  jobId,
                  dia: dayNumber,
                  normalizacao: true,
                  removidas: r.removidas,
                  transicaoInserida: r.transicaoInserida,
                }),
              );
            }
            return r.atividades;
          };
          atividades = await normalizar(atividades);
          // KAN-191 AC-O1: dia abaixo do mínimo → um pedido de complemento ao modelo.
          if (contarAtividadesReais(atividades) < MIN_ATIVIDADES_POR_DIA) {
            try {
              const extra = await comTimeout(
                this.openai!.completar({
                  tipoAgente: 'itinerary_day',
                  mensagens: [
                    ...mensagens,
                    { role: 'assistant', content: resposta.conteudo },
                    { role: 'user', content: mensagemDeComplemento(atividades, titulosAnteriores) },
                  ],
                  responseFormat: 'json_object',
                }),
                TIMEOUT_DIA_MS,
              );
              if (extra) {
                tokensEntrada += extra.tokensEntrada ?? 0;
                tokensSaida += extra.tokensSaida ?? 0;
                const lidoExtra = parseRespostaDia(extra.conteudo);
                const novas = lidoExtra.activities
                  .map((item) => validarAtividade(item, cidadeDoDia))
                  .filter((item): item is AtividadeValida => !!item);
                const juntas = juntarAtividades(atividades, novas, titulosAnteriores);
                atividades = await normalizar(juntas);
              }
            } catch (erroExtra) {
              this.log.warn(
                `Geração ${jobId} dia ${dayNumber}: complemento falhou (${erroExtra instanceof Error ? erroExtra.message : String(erroExtra)})`,
              );
            }
            if (atividades.length > 0) {
              atividades = ajustarHorarios(completarAteMinimo(atividades, cidadeFinalDoDia(atividades, cidadeDoDia) ?? cidadeDoDia));
            }
            this.log.log(
              JSON.stringify({ jobId, dia: dayNumber, complemento: true, atividades: contarAtividadesReais(atividades) }),
            );
          }
          if (atividades.length === 0) {
            codigoDoDia = 'invalid_ai_response';
            erroDoDia = mensagemDeErroGeracao(codigoDoDia);
            // KAN-153 (QA 10551): o «Dia livre» fica onde o viajante dormiu; trocar de destino sem transição violaria a regra 2.
            const cidadeLivre = cityAtualOuPadrao(cidadeAtual, lido.city || cityFallback);
            atividades = fallbackDiaLivre(cidadeLivre, cityFallback);
          }
        } catch (erro) {
          const codigo = codigoDeErroGeracao(erro);
          if (codigo === 'openai_key_missing' || codigo === 'agent_missing') {
            throw erro;
          }
          codigoDoDia = codigo;
          erroDoDia = mensagemDeErroGeracao(codigo);
          this.log.warn(`Geração ${jobId} dia ${dayNumber}: ${erro instanceof Error ? erro.message : String(erro)}`);
          atividades = fallbackDiaLivre(cityAtualOuPadrao(cidadeAtual, cityFallback), cityFallback);
        }
        {
          // KAN-153 (QA 10564): invariante final de região — nenhuma parada (ou transição) numa cidade fora dos
          // destinos que esteja longe deles ou que não se resolva perto deles, venha de onde vier (inclui complemento).
          const cidades = await this.classificarCidades(atividades, contexto.trip.destinations, coordsDestinos, cacheLonge);
          if (cidades.longe.length > 0) {
            const longe = (c: string | null | undefined) => !!c && cidades.longe.some((x) => mesmaCidade(x, c));
            const antes = atividades;
            atividades = atividades.filter((a) => (a.transition ? !longe(a.toCity) && !longe(a.fromCity) : !longe(a.city)));
            const removidas = antes.filter((a) => !atividades.includes(a)).map((a) => a.title);
            if (removidas.length > 0) this.log.log(JSON.stringify({ jobId, dia: dayNumber, foraDaRegiao: removidas }));
            if (contarAtividadesReais(atividades) === 0) {
              atividades = fallbackDiaLivre(cityAtualOuPadrao(cidadeAtual, cityFallback), cityFallback);
            }
          }
          // KAN-282: bate-volta só a partir da cidade onde o dia está. Lisboa perto de Sintra
          // não entra num dia que começa no Porto.
          const aqui = planejada ?? cidadeAtual ?? contexto.trip.destinations[0] ?? '';
          const bateVoltaDaqui = (nome: string | null | undefined) => {
            if (!nome || ehCidadeDoDestino(nome, contexto.trip.destinations)) return true;
            const chave = Object.keys(cidades.pertoDe).find((k) => mesmaCidade(k, nome));
            if (!chave) return true;
            return (cidades.pertoDe[chave] ?? []).some((p) => mesmaCidade(p, aqui));
          };
          atividades = atividades.filter((a) =>
            a.transition ? bateVoltaDaqui(a.toCity) && bateVoltaDaqui(a.fromCity) : bateVoltaDaqui(a.city),
          );
          if (contarAtividadesReais(atividades) === 0) {
            atividades = fallbackDiaLivre(cityAtualOuPadrao(cidadeAtual, cityFallback), cityFallback);
          }
          // KAN-153 (QA 10564): bate-volta sem transição antes (inclui o que entrou pelo complemento).
          const bv = garantirBateVoltas(atividades, {
            destinos: contexto.trip.destinations,
            cidadesBateVolta: cidades.bateVolta,
            cidadeInicial: cidadeAtual,
          });
          if (bv.inseridas > 0) {
            this.log.log(JSON.stringify({ jobId, dia: dayNumber, transicoesBateVolta: bv.inseridas }));
            atividades = ajustarHorarios(bv.atividades);
          }
        }
        if (planejada && !codigoDoDia) {
          // KAN-282 (QA 11139): só paradas da cidade do dia (inclusive no dia de troca, com a transição antes)
          // e o dia completado até o teto do ritmo com o catálogo dessa cidade, nunca de outra.
          const restrito = restringirACidadeDoDia(atividades, {
            cidadeDoDia: planejada,
            cidadeInicial: cidadeAtual,
            destinos: contexto.trip.destinations,
          });
          if (restrito.removidas.length > 0) {
            this.log.log(JSON.stringify({ jobId, dia: dayNumber, cidadeDoDia: planejada, foraDaCidadeDoDia: restrito.removidas }));
          }
          const catalogo = await this.catalogoDaCidade(dia.cidade_planejada_id ?? null, planejada, catalogoPorCidade);
          const completo = completarComCatalogoDaCidade(restrito.atividades, {
            cidadeDoDia: planejada,
            teto: tetoParadasPorDia(normalizarRitmo(contexto.pace)),
            catalogo,
            titulosUsados: titulosAnteriores,
            diasRestantesNaCidade: dias.filter(
              (d) => Number(d.day_number) >= dayNumber && mesmaCidade((d.cidade_planejada ?? '').trim(), planejada),
            ).length,
          });
          if (completo.adicionadas.length > 0) {
            this.log.log(JSON.stringify({ jobId, dia: dayNumber, cidadeDoDia: planejada, doCatalogo: completo.adicionadas.length }));
          }
          atividades = ajustarHorarios(completo.atividades);
          if (contarAtividadesReais(atividades) === 0) {
            atividades = [...atividades.filter((a) => a.transition), ...fallbackDiaLivre(planejada, cityFallback)];
          }
        }
        {
          // KAN-153 (QA 10551): o complemento/mínimo roda depois da normalização; o invariante das
          // transições é sempre o último passo antes de gravar (inclui o caminho do complemento).
          const inv = garantirTransicoes(atividades);
          if (inv.removidas.length > 0) {
            this.log.log(JSON.stringify({ jobId, dia: dayNumber, transicoesSoltas: inv.removidas }));
            atividades = inv.atividades;
          }
          // Parada num destino diferente de onde o dia está, sem transição, não entra no roteiro.
          let posicao = cidadeAtual ?? '';
          atividades = atividades.filter((a) => {
            if (a.transition) {
              if (a.toCity) posicao = a.toCity;
              return true;
            }
            if (posicao && ehCidadeDoDestino(a.city, contexto.trip.destinations) && !mesmaCidade(a.city, posicao)) {
              return false;
            }
            if (ehCidadeDoDestino(a.city, contexto.trip.destinations)) posicao = a.city;
            return true;
          });
        }
        {
          // Só destinos da viagem contam como «cidade onde o viajante está» (bate-volta e bairros não).
          // KAN-153 (QA 10564): um dia que termina num bate-volta (Cascais a partir de Sintra) dorme no destino de saída.
          const fim = destinoFinalDoDia(atividades, contexto.trip.destinations, cidadeAtual);
          if (fim && ehCidadeDoDestino(fim, contexto.trip.destinations)) cidadeAtual = fim;
        }

        let transferDoDia: EstimativaTransfer | null = null;
        if (!codigoDoDia) {
          if (temPlanejamentoExplicito) {
            // KAN-334: 1 almoço + 1 jantar por dia (exceto jantar no último dia até 15:00) e cafés/docerias como lanche
            const cidadeRef = planejada || cidadeAtual || cityFallback;
            const ultimoDiaAte15h = dayNumber === dias.length && dias.length >= 2;
            const tetoDia = tetoParadasPorDia(normalizarRitmo(contexto.pace));
            const comRefeicoes = garantirRefeicoesDoDia(atividades, {
              cidadeDoDia: cidadeRef,
              ultimoDiaAte15h,
              chavesUsadas: chavesCanonicaUsadas,
            });
            // Mantém o teto do ritmo sem perder as refeições garantidas
            const transicoesRef = comRefeicoes.filter((a) => a.transition);
            const reaisRef = comRefeicoes.filter((a) => !a.transition);
            const reaisLimitadas =
              reaisRef.length > tetoDia
                ? [
                    ...reaisRef.filter((a) => a.style === 'alimentacao'),
                    ...reaisRef.filter((a) => a.style !== 'alimentacao'),
                  ].slice(0, tetoDia)
                : reaisRef;
            atividades = [...transicoesRef, ...reaisLimitadas];

            // KAN-333: agendamento sequencial dinâmico com duração realista, deslocamento e luz do dia (pôr do sol)
            const coordDia = planejada ? coordsDestinos.find((c) => mesmaCidade(c.name, planejada)) : null;
            atividades = agendarAtividadesDoDia(atividades, {
              date: dia.date,
              lat: coordDia?.lat ?? null,
            });
          }
          if (contexto.trip.destinations.length <= 1 && temPlanejamentoExplicito) {
            // KAN-332 AC-O4: viagem de 1 cidade com dias planejados não cria nenhum transfer
            atividades = removerTransicoesDoDia(atividades);
          } else if (ehTrocaPlanejada && planejadaAnterior && planejada) {
            // KAN-332 AC-O1/AC-O2: 1 transfer oficial na troca real de cidade, sem sobreposição
            const cOrig = coordsDestinos.find((c) => mesmaCidade(c.name, planejadaAnterior)) ?? null;
            const cDest = coordsDestinos.find((c) => mesmaCidade(c.name, planejada)) ?? null;
            const comTransfer = aplicarTransferDeTrocaNoDia(atividades, {
              origem: planejadaAnterior,
              destino: planejada,
              coordsOrigem: cOrig && cOrig.lat != null && cOrig.lng != null ? { lat: cOrig.lat, lng: cOrig.lng } : null,
              coordsDestino: cDest && cDest.lat != null && cDest.lng != null ? { lat: cDest.lat, lng: cDest.lng } : null,
            });
            atividades = comTransfer.atividades;
            transferDoDia = comTransfer.transfer;
          } else if (temPlanejamentoExplicito && planejada) {
            // Dia sem troca de cidade planejada: não gera transfer inter-cidades em vaivém
            atividades = removerTransicoesDoDia(atividades);
          }

          if (dayNumber === dias.length && dias.length >= 2 && temPlanejamentoExplicito) {
            // KAN-332 AC-O3: último dia termina até 15:00 + cartão "Volta para casa"
            const cidadeUltimoDia = planejada || cidadeAtual || cityFallback;
            atividades = aplicarRegraUltimoDia(atividades, { cidadeDoDia: cidadeUltimoDia });
          }
        }

        await this.dados.query(`DELETE FROM itinerary.itinerary_transfers WHERE itinerary_day_id = $1`, [dia.id]);
        await this.dados.query(`DELETE FROM itinerary.itinerary_stops WHERE itinerary_day_id = $1`, [dia.id]);
        await this.dados.query(`UPDATE itinerary.itinerary_days SET generation_error = $2 WHERE id = $1`, [
          dia.id,
          erroDoDia,
        ]);
        const gravadas = await this.inserirAtividadesDoDia(dia.id, atividades);
        if (transferDoDia && gravadas.length > 0) {
          const transferStop = gravadas.find((g) => g.isTransition) ?? gravadas[0];
          const primeiraParada = gravadas.find((g) => !g.isTransition) ?? null;
          await this.dados.query(
            `INSERT INTO itinerary.itinerary_transfers (itinerary_day_id, from_stop_id, to_stop_id, transport_type, duration_seconds)
             VALUES ($1, $2, $3, $4, $5)`,
            [dia.id, transferStop?.id ?? null, primeiraParada?.id ?? null, transferDoDia.mode, transferDoDia.durationSeconds],
          );
        }
        this.emitirStopsCriadas(jobId, dayNumber, gravadas);
        criadas.push(
          ...gravadas.map((g) => ({ id: g.id, title: g.title, place_id: null, day_number: dayNumber })),
        );
        if (codigoDoDia) {
          diasFalhos.push(dayNumber);
          codigoDominante = codigoDominante ?? codigoDoDia;
          this.emitir(jobId, { type: 'day_failed', jobId, dayNumber, code: codigoDoDia });
        }
        const titulos = atividades.map((a) => a.title);
        previous.push({ dayNumber, titles: titulos, city: cidadeAtual });
        titulosAnteriores.push(...titulos);
        for (const a of atividades) { if (!a.transition) chavesCanonicaUsadas.add(chaveCanonicaLugar(a.title)); }
      }

      // KAN-194 (QA 10538): todos os dias falharam (ex.: OpenAI fora do ar). O «Dia livre» de fallback só serve
      // para um dia isolado dentro de um roteiro parcial; numa falha total o roteiro fica sem paradas, o job
      // falha com o código e o app mostra o erro com «Tentar de novo» (nunca «1 parada · Dia livre» por dia).
      if (diasFalhos.length === dias.length) {
        await this.descartarParadasDeFallback(itineraryId);
        const code = codigoDominante ?? 'invalid_ai_response';
        const stats = await this.coletarStats(
          itineraryId,
          tokensEntrada + tokensSaida,
          {
            estimatedCostUsd: custoEstimadoUsd(tokensEntrada, tokensSaida),
            durationMs: Date.now() - iniciado,
            missingDayNumbers: diasFalhos,
          },
          [],
        );
        await this.finalizarJob(jobId, 'failed', stats, code, mensagemDeErroGeracao(code));
        this.emitir(jobId, { type: 'error', jobId, code, message: mensagemDeErroGeracao(code) });
        return;
      }

      if (!this.resolucao) {
        this.log.error(`Resolução de lugares ${jobId}: ResolucaoLugarService não injetado; paradas ficam skeleton.`);
      } else {
        try {
          await this.resolucao.resolverDoRoteiro(itineraryId);
          await this.deduplicarLugaresDoRoteiro(itineraryId);
        } catch (erro) {
          this.log.warn(`Resolução de lugares ${jobId}: ${erro instanceof Error ? erro.message : String(erro)}`);
        }
      }

      const paradasBd = await this.lerParadasDoRoteiro(itineraryId).catch(() => []);
      const paradas = paradasBd.length > 0 ? paradasBd : criadas;
      for (const parada of paradas) {
        this.emitir(jobId, {
          type: 'stop_ready',
          jobId,
          stopId: parada.id,
          placeId: parada.place_id ?? null,
          status: parada.place_id ? 'ready' : 'not_found',
        });
      }

      const tokens = tokensEntrada + tokensSaida;
      const stats = await this.coletarStats(
        itineraryId,
        tokens,
        {
          estimatedCostUsd: custoEstimadoUsd(tokensEntrada, tokensSaida),
          durationMs: Date.now() - iniciado,
          missingDayNumbers: diasFalhos,
        },
        paradas,
      );
      const falhaTotal = diasFalhos.length === dias.length || stats.stops === 0;
      if (falhaTotal) {
        const code = codigoDominante ?? 'invalid_ai_response';
        await this.finalizarJob(jobId, 'failed', stats, code, mensagemDeErroGeracao(code));
        this.emitir(jobId, { type: 'error', jobId, code, message: mensagemDeErroGeracao(code) });
        return;
      }
      const status = diasFalhos.length > 0 ? 'done_partial' : 'completed';
      await this.finalizarJob(jobId, 'completed', stats);
      this.emitir(jobId, { type: 'done', jobId, status, stats });
      await this.avisarRoteiroPronto(viagemId, jobId);
    } catch (erro) {
      const code = codigoDeErroGeracao(erro);
      const msg = mensagemDeErroGeracao(code);
      this.log.warn(`Geração ${jobId}: ${erro instanceof Error ? erro.message : String(erro)}`);
      const stats = await this.coletarStats(itineraryId, 0, { durationMs: Date.now() - iniciado });
      await this.finalizarJob(jobId, 'failed', stats, code, msg);
      this.emitir(jobId, { type: 'error', jobId, code, message: msg });
    }
  }

  /** KAN-282 (QA 11139): lugares ativos do catálogo da cidade do dia (cache por cidade dentro do job). */
  private async catalogoDaCidade(
    cityId: string | null,
    nome: string,
    cache: Map<string, LugarDoCatalogo[]>,
  ): Promise<LugarDoCatalogo[]> {
    if (!cityId) return [];
    const emCache = cache.get(cityId);
    if (emCache) return emCache;
    const linhas = await this.dados
      .query<{ name: string }[]>(
        `SELECT p.name FROM catalog.places p
         WHERE p.status = 'active' AND p.city_id = $1
         ORDER BY p.name
         LIMIT 120`,
        [cityId],
      )
      .catch(() => [] as { name: string }[]);
    const lista = (Array.isArray(linhas) ? linhas : []).map((l) => ({ title: l.name, cityName: nome }));
    cache.set(cityId, lista);
    return lista;
  }

  /** Coordenadas das cidades dos destinos da viagem (destino sem cidade do catálogo não entra). */
  private async coordenadasDosDestinos(viagemId: string): Promise<CoordDestino[]> {
    try {
      const linhas = await this.dados.query<{ name?: string | null; latitude: string | number | null; longitude: string | number | null }[]>(
        `SELECT c.name, c.latitude, c.longitude
         FROM travel.trip_destinations td
         JOIN geography.cities c ON c.id = td.city_id
         WHERE td.trip_id = $1`,
        [viagemId],
      );
      return (linhas ?? []).map((l) => ({
        name: l.name ?? null,
        lat: l.latitude == null || l.latitude === '' ? null : Number(l.latitude),
        lng: l.longitude == null || l.longitude === '' ? null : Number(l.longitude),
      }));
    } catch {
      return [];
    }
  }

  /**
   * KAN-192 (QA 10545) + KAN-153 (QA 10564): classifica as cidades das atividades que não são destinos.
   * - longe: a mais de DISTANCIA_BATE_VOLTA_MAX_KM de todos os destinos, OU desconhecida (não se resolve em
   *   geography nem tem coordenadas) — não dá para provar que é um bate-volta, então não entra no roteiro;
   * - bateVolta: conhecida e perto de algum destino (ex.: Sintra numa viagem a Lisboa).
   * Procura pelo nome GeoNames, pelas traduções e pelos aliases (o modelo escreve «Lisboa», o catálogo tem
   * «Lisbon»); sem depender da extensão unaccent. Sem coordenadas dos destinos, não há como medir: não age.
   */
  private async classificarCidades(
    atividades: AtividadeValida[],
    destinos: string[],
    coordsDestinos: { lat: number | null; lng: number | null }[],
    cache: Map<string, EstadoCidade>,
  ): Promise<{ longe: string[]; bateVolta: string[]; pertoDe: Record<string, string[]> }> {
    if (!coordsDestinos.some((c) => c.lat != null && c.lng != null)) return { longe: [], bateVolta: [], pertoDe: {} };
    const nomes = new Map<string, string>();
    for (const a of atividades) {
      for (const c of a.transition ? [a.fromCity, a.toCity] : [a.city]) {
        if (!c || ehCidadeDoDestino(c, destinos)) continue;
        nomes.set(chaveCidade(c), c);
      }
    }
    const longe: string[] = [];
    const bateVolta: string[] = [];
    const pertoDe: Record<string, string[]> = {};
    for (const [chave, nome] of nomes) {
      let estado = cache.get(chave);
      if (estado === undefined) {
        estado = await this.estadoDaCidade(nome, atividades, coordsDestinos);
        if (estado.tipo !== 'erro') cache.set(chave, estado);
      }
      if (estado.tipo === 'longe' || estado.tipo === 'desconhecida') longe.push(nome);
      else if (estado.tipo === 'perto') {
        bateVolta.push(nome);
        pertoDe[nome] = estado.pertoDe;
      }
    }
    return { longe, bateVolta, pertoDe };
  }

  private async estadoDaCidade(
    nome: string,
    atividades: AtividadeValida[],
    coordsDestinos: CoordDestino[],
  ): Promise<EstadoCidade> {
    const chaves = [...new Set([...variantesDeCidade(nome), normalizarChaveLugar(nome)].filter(Boolean))];
    if (chaves.length === 0) return { tipo: 'desconhecida', pertoDe: [] };
    // Destinos (com nome) a até DISTANCIA_BATE_VOLTA_MAX_KM de algum dos pontos da cidade.
    const estado = (pontos: { lat: number | null; lng: number | null }[]): EstadoCidade => {
      if (cidadeLongeDosDestinos(pontos, coordsDestinos)) return { tipo: 'longe', pertoDe: [] };
      const pertoDe = coordsDestinos
        .filter((d) => d.name && !cidadeLongeDosDestinos(pontos, [d]))
        .map((d) => d.name as string);
      return { tipo: 'perto', pertoDe };
    };
    type Linha = { name: string; latitude: string | number | null; longitude: string | number | null };
    let linhas: Linha[] | null = null;
    try {
      linhas = await this.dados.query<Linha[]>(
        `SELECT c.name, c.latitude, c.longitude
           FROM geography.cities c
          WHERE lower(c.name) = ANY($1::text[])
             OR c.id IN (SELECT t.entity_id FROM geography.geographic_translations t
                          WHERE t.entity_type = 'city' AND lower(t.translated_name) = ANY($1::text[]))
             OR c.id IN (SELECT al.entity_id FROM geography.geographic_aliases al
                          WHERE al.entity_type = 'city' AND lower(al.alias) = ANY($1::text[]))
          LIMIT 50`,
        [chaves],
      );
    } catch {
      try {
        linhas = await this.dados.query<Linha[]>(
          `SELECT name, latitude, longitude FROM geography.cities WHERE lower(name) = ANY($1::text[]) LIMIT 50`,
          [chaves],
        );
      } catch {
        linhas = null;
      }
    }
    const numero = (v: string | number | null | undefined) => (v == null || v === '' ? null : Number(v));
    const candidatos = (linhas ?? [])
      .map((c) => ({ lat: numero(c.latitude), lng: numero(c.longitude) }))
      .filter((c) => c.lat != null && c.lng != null);
    if (candidatos.length > 0) return estado(candidatos);
    // Fora do catálogo de cidades: as coordenadas que o modelo deu às paradas daquela cidade.
    const daIa = atividades
      .filter((a) => !a.transition && mesmaCidade(a.city, nome) && a.locationLat != null && a.locationLng != null)
      .map((a) => ({ lat: a.locationLat, lng: a.locationLng }));
    if (daIa.length > 0) return estado(daIa);
    // Banco indisponível: não remove nada por falha de infraestrutura.
    if (linhas === null) return { tipo: 'erro', pertoDe: [] };
    return { tipo: 'desconhecida', pertoDe: [] };
  }

  /**
   * KAN-153 (QA 10564): parada sem coordenadas numa cidade-destino (ex.: «Cervejaria Ramiro» com city «Porto»)
   * cujo nome exato só existe no catálogo em lugares longe (> DISTANCIA_BATE_VOLTA_MAX_KM) desse destino.
   * O modelo atribuiu ao destino um lugar de outra cidade: não grava a parada órfã. Na dúvida (nome
   * inexistente no catálogo, homónimo perto, sem coordenadas), mantém e deixa a resolução decidir.
   */
  private async paradasDeOutraCidadePeloCatalogo(
    atividades: AtividadeValida[],
    coordsDestinos: CoordDestino[],
  ): Promise<AtividadeValida[]> {
    const alvo = atividades
      .filter((a) => !a.transition && (a.locationLat == null || a.locationLng == null))
      .map((a) => ({ a, destino: coordsDestinos.find((d) => d.name && d.lat != null && d.lng != null && mesmaCidade(d.name, a.city)) }))
      .filter((x): x is { a: AtividadeValida; destino: CoordDestino } => !!x.destino);
    if (alvo.length === 0) return [];
    const nomeDe = (a: AtividadeValida) => (a.locationName || a.title || '').trim();
    const chaves = [...new Set(alvo.map((x) => nomeDe(x.a).toLowerCase()).filter(Boolean))];
    if (chaves.length === 0) return [];
    type Linha = { name: string; lat: string | number | null; lng: string | number | null };
    let linhas: Linha[] = [];
    try {
      linhas = await this.dados.query<Linha[]>(
        `SELECT p.name, COALESCE(p.latitude, c.latitude) AS lat, COALESCE(p.longitude, c.longitude) AS lng
           FROM catalog.places p
           LEFT JOIN geography.cities c ON c.id = p.city_id
          WHERE lower(p.name) = ANY($1::text[])
          LIMIT 200`,
        [chaves],
      );
    } catch {
      return [];
    }
    const numero = (v: string | number | null | undefined) => (v == null || v === '' ? null : Number(v));
    const fora: AtividadeValida[] = [];
    for (const { a, destino } of alvo) {
      const chave = normalizarChaveLugar(nomeDe(a));
      const iguais = (linhas ?? [])
        .filter((l) => normalizarChaveLugar(l.name) === chave)
        .map((l) => ({ lat: numero(l.lat), lng: numero(l.lng) }))
        .filter((l) => l.lat != null && l.lng != null);
      if (iguais.length > 0 && cidadeLongeDosDestinos(iguais, [destino])) fora.push(a);
    }
    return fora;
  }

  /** KAN-334 AC-O2: remove paradas duplicadas pelo mesmo place_id ou google_place_id após a resolução. */
  private async deduplicarLugaresDoRoteiro(itineraryId: string): Promise<void> {
    try {
      const linhas = await this.dados.query<
        { id: string; place_id: string | null; google_place_id: string | null; title: string | null; kind: string | null }[]
      >(
        'SELECT s.id, s.place_id, p.google_place_id, s.title, s.kind FROM itinerary.itinerary_stops s JOIN itinerary.itinerary_days d ON d.id = s.itinerary_day_id LEFT JOIN catalog.places p ON p.id = s.place_id WHERE d.itinerary_id = $1 AND s.deleted_at IS NULL ORDER BY d.day_number, s.sort_order, s.id',
        [itineraryId],
      );
      const duplicadas = idsDeParadasDuplicadas(linhas ?? []);
      if (duplicadas.length === 0) return;
      await this.dados.query(
        'DELETE FROM itinerary.itinerary_transfers WHERE from_stop_id = ANY($1::uuid[]) OR to_stop_id = ANY($1::uuid[])',
        [duplicadas],
      );
      await this.dados.query('DELETE FROM itinerary.itinerary_stops WHERE id = ANY($1::uuid[])', [duplicadas]);
    } catch (erro) {
      this.log.warn('Deduplicação de lugares ' + itineraryId + ': ' + (erro instanceof Error ? erro.message : String(erro)));
    }
  }

  /** Remove paradas e deslocamentos do roteiro (os dias ficam, com o generation_error de cada um). */
  private async descartarParadasDeFallback(itineraryId: string): Promise<void> {
    await this.dados.query(
      `DELETE FROM itinerary.itinerary_transfers
       WHERE itinerary_day_id IN (SELECT id FROM itinerary.itinerary_days WHERE itinerary_id = $1)`,
      [itineraryId],
    );
    await this.dados.query(
      `DELETE FROM itinerary.itinerary_stops
       WHERE itinerary_day_id IN (SELECT id FROM itinerary.itinerary_days WHERE itinerary_id = $1)`,
      [itineraryId],
    );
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
        destinations: destinos.map((d) => normalizarNomeCidadePtBr(d.nome)),
        adultCount: Number(trip.adult_count) || 1,
        childCount: Number(trip.child_count) || 0,
        budget: trip.budget != null ? Number(trip.budget) : null,
        budgetCurrency: trip.budget_currency,
      },
      notes,
      pace: jobs[0]?.pace ?? null,
    };
  }

  private async inserirAtividadesDoDia(
    diaId: string,
    atividadesDoDia: AtividadeValida[],
  ): Promise<{ id: string; title: string; time: string | null; city: string | null; isTransition: boolean }[]> {
    const gravadas: { id: string; title: string; time: string | null; city: string | null; isTransition: boolean }[] = [];
    // KAN-153 (QA 10551): nenhum caminho grava uma transição solta (exceto cartão de transporte KAN-332).
    const temCartaoTransporte = atividadesDoDia.some((a) => !!a.kind);
    const atividades = temCartaoTransporte ? atividadesDoDia : garantirTransicoes(atividadesDoDia).atividades;
    for (let i = 0; i < atividades.length; i += 1) {
      const a = atividades[i];
      const linhas = a.kind
        ? await this.dados.query<{ id: string }[]>(
            `INSERT INTO itinerary.itinerary_stops (
               itinerary_day_id, title, description, start_time, duration_minutes,
               estimated_cost, sort_order, enrichment_status, city, style, tips,
               location_name, location_address, location_lat, location_lng,
               from_city, to_city, transport_mode, end_time, kind, origin_label, destination_label
             ) VALUES (
               $1, $2, $3, $4::time, $5, $6, $7, 'ready', $8, $9, $10::jsonb,
               $11, $12, $13, $14, $15, $16, $17, $18::time, $19, $20, $21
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
              a.endTime ?? null,
              a.kind,
              a.originLabel ?? null,
              a.destinationLabel ?? null,
            ],
          )
        : await this.dados.query<{ id: string }[]>(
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
      if (linhas[0]) gravadas.push({ id: linhas[0].id, title: a.title, time: a.time, city: a.city, isTransition: a.transition });
    }
    return gravadas;
  }


  private emitirStopsCriadas(
    jobId: string,
    dayNumber: number,
    gravadas: { id: string; title: string; time: string | null; city: string | null; isTransition: boolean }[],
  ): void {
    for (const parada of gravadas) {
      this.emitir(jobId, {
        type: 'stop_created',
        jobId,
        stopId: parada.id,
        dayNumber,
        time: parada.time,
        title: parada.title,
        city: parada.city,
        isTransition: parada.isTransition,
      });
    }
  }

  private async emitirParadasComoProgresso(
    jobId: string,
    paradas: { id: string; title: string | null; place_id?: string | null; day_number: number; start_time?: string | null; city?: string | null; style?: string | null; from_city?: string | null; to_city?: string | null }[],
  ): Promise<void> {
    const vistos = new Set<number>();
    for (const parada of paradas) {
      const dayNumber = Number(parada.day_number);
      if (!vistos.has(dayNumber)) {
        vistos.add(dayNumber);
        this.emitir(jobId, { type: 'day_started', jobId, dayNumber, date: null });
      }
      this.emitir(jobId, {
        type: 'stop_created',
        jobId,
        stopId: parada.id,
        dayNumber,
        time: parada.start_time ? String(parada.start_time).slice(0, 5) : null,
        title: parada.title ?? 'Parada',
        city: parada.city ?? null,
        isTransition: eParadaTransicao(parada),
      });
    }
  }

  private async lerParadasDoRoteiro(itineraryId: string): Promise<
    {
      id: string;
      title: string | null;
      place_id: string | null;
      day_number: number;
      date: string | null;
      start_time: string | null;
      city: string | null;
      style: string | null;
      from_city?: string | null;
      to_city?: string | null;
      enrichment_status: string | null;
      generation_error: string | null;
    }[]
  > {
    return this.dados.query(
      `SELECT s.id, s.title, s.place_id, d.day_number, d.date::text AS date,
              s.start_time::text AS start_time, s.city, s.style, s.from_city, s.to_city, s.enrichment_status,
              d.generation_error
       FROM itinerary.itinerary_stops s
       JOIN itinerary.itinerary_days d ON d.id = s.itinerary_day_id
       WHERE d.itinerary_id = $1
       ORDER BY d.day_number, s.sort_order, s.id`,
      [itineraryId],
    );
  }

  private async coletarStats(
    itineraryId: string,
    tokens = 0,
    extra: Partial<StatsGeracao> = {},
    paradasConhecidas?: { day_number?: number; place_id?: string | null }[],
  ): Promise<StatsGeracao> {
    const paradas =
      paradasConhecidas ??
      (await this.lerParadasDoRoteiro(itineraryId).catch(() => []));
    const dias = await this.dados.query<{ day_number?: number; total?: string }[]>(
      `SELECT day_number FROM itinerary.itinerary_days WHERE itinerary_id = $1 ORDER BY day_number`,
      [itineraryId],
    );
    const daysPorTotal = dias.length === 1 && dias[0]?.total != null && dias[0].day_number == null ? Number(dias[0].total) : null;
    const days = Number.isFinite(daysPorTotal)
      ? Number(daysPorTotal)
      : new Set(
          [...dias.map((d) => d.day_number), ...paradas.map((p) => p.day_number)].filter(
            (n): n is number => n != null && Number.isFinite(Number(n)),
          ),
        ).size;
    return {
      days,
      stops: paradas.length,
      placesResolved: paradas.filter((p) => p.place_id).length,
      placesNotFound: paradas.filter((p) => !p.place_id).length,
      tokens,
      ...extra,
    };
  }

  private async eventosDoBd(jobId: string): Promise<EventoGeracao[]> {
    const jobs = await this.dados.query<{
      status: string;
      error_code: string | null;
      error_message: string | null;
      stats: StatsGeracao | string | null;
      itinerary_id: string | null;
    }[]>(
      `SELECT j.status::text AS status, j.error_code, j.error_message, j.stats,
              r.itinerary_id
       FROM itinerary.itinerary_generation_jobs j
       LEFT JOIN itinerary.itinerary_generation_results r ON r.job_id = j.id
       WHERE j.id = $1
       ORDER BY r.created_at DESC
       LIMIT 1`,
      [jobId],
    );
    const job = jobs[0];
    if (!job?.itinerary_id) return [];
    const dias = await this.dados.query<{ id: string; day_number: number; date: string | null; generation_error: string | null }[]>(
      `SELECT id, day_number, date::text AS date, generation_error
       FROM itinerary.itinerary_days WHERE itinerary_id = $1 ORDER BY day_number, sort_order, id`,
      [job.itinerary_id],
    );
    const paradas = await this.lerParadasDoRoteiro(job.itinerary_id);
    const eventos: EventoGeracao[] = [];
    for (const dia of dias) {
      const dayNumber = Number(dia.day_number);
      eventos.push({ type: 'day_started', jobId, dayNumber, date: dia.date });
      for (const parada of paradas.filter((s) => Number(s.day_number) === dayNumber)) {
        eventos.push({
          type: 'stop_created',
          jobId,
          stopId: parada.id,
          dayNumber,
          time: parada.start_time ? String(parada.start_time).slice(0, 5) : null,
          title: parada.title ?? 'Parada',
          city: parada.city,
          isTransition: eParadaTransicao(parada),
        });
        if (parada.place_id || parada.enrichment_status === 'not_found' || parada.enrichment_status === 'ready') {
          eventos.push({
            type: 'stop_ready',
            jobId,
            stopId: parada.id,
            placeId: parada.place_id,
            status: parada.place_id ? 'ready' : 'not_found',
          });
        }
      }
      if (dia.generation_error) {
        eventos.push({
          type: 'day_failed',
          jobId,
          dayNumber,
          code: codigoDeErroGeracao({ message: dia.generation_error, name: 'ErroRespostaDia' }),
        });
      }
    }
    const stats = parseStats(job.stats) ?? (await this.coletarStats(job.itinerary_id));
    if (job.status === 'failed') {
      const code = job.error_code || 'invalid_ai_response';
      eventos.push({
        type: 'error',
        jobId,
        code,
        message: job.error_message || mensagemDeErroGeracao(code),
      });
    } else if (job.status === 'completed') {
      const status = (stats.missingDayNumbers && stats.missingDayNumbers.length > 0) ? 'done_partial' : 'completed';
      eventos.push({ type: 'done', jobId, status, stats });
    }
    return eventos;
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

function parseStats(valor: StatsGeracao | string | null | undefined): StatsGeracao | null {
  if (!valor) return null;
  if (typeof valor === 'string') {
    try {
      return parseStats(JSON.parse(valor) as StatsGeracao);
    } catch {
      return null;
    }
  }
  if (typeof valor === 'object' && typeof valor.days === 'number') return valor;
  return null;
}


function cityAtualOuPadrao(atual: string | null, padrao: string): string {
  return atual || padrao;
}

type CoordDestino = { name?: string | null; lat: number | null; lng: number | null };

/**
 * KAN-153/192 (QA 10551): parada cuja cidade é um destino da viagem mas cujas coordenadas (vindas da IA)
 * ficam longe demais desse destino — ex.: «Cervejaria Ramiro» (Lisboa) com city «Porto». Não é do Porto:
 * sai do dia em vez de ficar como parada do Porto sem lugar ligado. Sem coordenadas não há como medir.
 */
/** KAN-153 (QA 10564): «erro» = banco indisponível (não remove, não guarda em cache). */
type EstadoCidade = { tipo: 'longe' | 'perto' | 'desconhecida' | 'erro'; pertoDe: string[] };

export function paradasForaDaCidadeDeclarada(atividades: AtividadeValida[], coordsDestinos: CoordDestino[]): AtividadeValida[] {
  return atividades.filter((a) => {
    if (a.transition || a.locationLat == null || a.locationLng == null) return false;
    const destino = coordsDestinos.find((d) => d.name && mesmaCidade(d.name, a.city));
    if (!destino || destino.lat == null || destino.lng == null) return false;
    return cidadeLongeDosDestinos([{ lat: a.locationLat, lng: a.locationLng }], [destino]);
  });
}
