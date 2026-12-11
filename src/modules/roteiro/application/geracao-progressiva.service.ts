import { Inject, Injectable, Logger, Optional } from '@nestjs/common';
import { EventEmitter } from 'node:events';
import { DataSource } from 'typeorm';
import { NotificacaoUseCase } from '../../notificacao/application/notificacao.use-case';
import { CatalogoUseCase } from '../../catalogo/application/catalogo.use-case';
import { comOrigem, origemChamada } from '../../../common/logging/log-chamadas-externas';
import {
  CandidatoParada,
  DestinoViagem,
  atribuirDestinosAosDias,
  casarPlaceIdDoCatalogo,
  mesmaCidade,
  normalizarChaveLugar,
  normalizarRitmo,
  redistribuirParadasSugeridas,
  tetoParadasPorDia,
} from '../domain/distribuicao-roteiro';

export type EventoGeracao =
  | { type: 'titles'; jobId: string; stops: { id: string; title: string; dayNumber: number }[] }
  | { type: 'stop_ready'; jobId: string; stopId: string; placeId: string | null; title: string }
  | { type: 'done'; jobId: string; status: 'completed' | 'done_partial' }
  | { type: 'error'; jobId: string; message: string };

/**
 * Grill 0003: ChatGPT monta títulos → enriquecimento item a item.
 * Eventos para SSE. A chamada da OpenAI espera até 90s. O job segue mais 90s enriquecendo.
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
    @Optional() @Inject(CatalogoUseCase) private readonly catalogo?: CatalogoUseCase,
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
    if (origemChamada.getStore() !== 'roteiro') {
      return comOrigem('roteiro', () => this.rodar(jobId, viagemId, itineraryId));
    }
    const iniciado = Date.now();
    const TIMEOUT_MS = 180_000;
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
          // Sem OpenAI: marca job completo com o que já houver (catálogo síncrono).
          await this.finalizarJob(jobId, 'completed');
          this.emitir(jobId, { type: 'done', jobId, status: 'completed' });
          return;
        }
      }

      const atuais = await this.dados.query<{ id: string; title: string | null; place_id: string | null; day_number: number; enrichment_status: string; city_name: string | null }[]>(
        `SELECT s.id, s.title, s.place_id, d.day_number, s.enrichment_status,
                (
                  SELECT c.name
                  FROM itinerary.itinerary_day_cities dc
                  JOIN travel.trip_destinations td ON td.id = dc.trip_destination_id
                  JOIN geography.cities c ON c.id = td.city_id
                  WHERE dc.day_id = d.id
                  ORDER BY dc."position"
                  LIMIT 1
                ) AS city_name
         FROM itinerary.itinerary_stops s
         JOIN itinerary.itinerary_days d ON d.id = s.itinerary_day_id
         WHERE d.itinerary_id = $1 AND s.deleted_at IS NULL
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
        const lugar = await this.enriquecerTitulo(viagemId, parada.title ?? '', parada.city_name ?? null);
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
       WHERE d.itinerary_id = $1 AND s.deleted_at IS NULL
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
  ): Promise<{ dayNumber: number; title: string; cityName?: string | null; durationMinutes?: number }[]> {
    const key = (process.env.OPENAI_API_KEY ?? '').trim();
    if (!key) return [];
    const viagens = await this.dados.query<{ title: string; destinos: string; dias: string; pace: string | null; interesses: string | null }[]>(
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
              ) AS pace,
              (
                SELECT j.input_data->'interests'
                FROM itinerary.itinerary_generation_jobs j
                WHERE j.trip_id = t.id
                ORDER BY j.created_at DESC
                LIMIT 1
              )::text AS interesses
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
    const nomes = (viagens[0].destinos || '')
      .split(',')
      .map((nome) => nome.trim())
      .filter(Boolean);
    const planoCidades = faixasDeCidade(dias, nomes, teto);
    const interesses = (viagens[0].interesses ?? '').replace(/[\[\]"]/g, '');
    try {
      const primeiras = await this.pedirParadas(key, {
        dias,
        ritmo,
        teto,
        titulo: viagens[0].title,
        planoCidades,
        interesses,
        timeoutMs: 90_000,
      });
      const faltam = nomes.filter(
        (nome) => nomes.length > 1 && !primeiras.some((parada) => parada.cityName && mesmaCidade(parada.cityName, nome)),
      );
      if (faltam.length === 0) return primeiras.slice(0, dias * teto);
      const extras = await this.pedirParadas(key, {
        dias,
        ritmo,
        teto,
        titulo: viagens[0].title,
        planoCidades: faixasDeCidade(dias, faltam, teto),
        interesses,
        timeoutMs: 40_000,
        soCidades: faltam,
      });
      return [...primeiras, ...extras].slice(0, dias * teto);
    } catch {
      return [];
    }
  }

  private async pedirParadas(
    key: string,
    pedido: {
      dias: number;
      ritmo: string;
      teto: number;
      titulo: string;
      planoCidades: string;
      interesses: string;
      timeoutMs: number;
      soCidades?: string[];
    },
  ): Promise<{ dayNumber: number; title: string; cityName?: string | null; durationMinutes?: number }[]> {
    const foco = pedido.soCidades?.length
      ? `Faltaram estas cidades: ${pedido.soCidades.join(', ')}. Devolva paradas só delas.`
      : 'Toda cidade listada precisa de paradas. Não concentre tudo na primeira.';
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: process.env.MAYA_ITINERARY_MODEL || 'gpt-4o-mini',
        temperature: 0.4,
        max_tokens: 4000,
        messages: [
          {
            role: 'system',
            content:
              'Você monta roteiros de viagem. Responda só JSON: {"stops":[{"dayNumber":1,"title":"Nome do lugar","cityName":"Cidade","durationMinutes":90}]}. ' +
              `Ritmo ${pedido.ritmo}: até ${pedido.teto} paradas por dia. No tranquilo, se uma parada ocupar boa parte do dia (meio período ou mais), use durationMinutes alto (180 ou mais) e coloque menos paradas nesse dia. ` +
              'No intenso, chegue perto do teto só quando o dia comportar. Títulos curtos de lugares reais. cityName exatamente como pedido. ' +
              'KAN-334: inclua exatamente 1 restaurante para almoço e 1 para jantar por dia (cafés e docerias são lanche, não substituem o jantar). Nunca repita o mesmo lugar em dias diferentes (nem variações de nome ou idioma).',
          },
          {
            role: 'user',
            content: `Viagem "${pedido.titulo}" (${pedido.dias} dias). ${pedido.interesses ? `Interesses: ${pedido.interesses}. ` : ''}${foco}\n${pedido.planoCidades}`,
          },
        ],
      }),
      signal: AbortSignal.timeout(pedido.timeoutMs),
    });
    if (!res.ok) return [];
    const json = (await res.json()) as { choices?: { message?: { content?: string } }[] };
    const texto = json.choices?.[0]?.message?.content ?? '';
    const match = texto.match(/\{[\s\S]*\}/);
    if (!match) return [];
    const parsed = JSON.parse(match[0]) as {
      stops?: { dayNumber?: number; title?: string; cityName?: string; durationMinutes?: number }[];
    };
    return (parsed.stops ?? [])
      .filter((s) => !!s.title)
      .map((s) => ({
        dayNumber: Number(s.dayNumber) || 1,
        title: String(s.title).slice(0, 120),
        cityName: s.cityName ? String(s.cityName).slice(0, 80) : null,
        durationMinutes: Number(s.durationMinutes) > 0 ? Math.min(480, Number(s.durationMinutes)) : undefined,
      }));
  }

  private async inserirSkeletons(
    itineraryId: string,
    stops: { dayNumber: number; title: string; cityName?: string | null; durationMinutes?: number }[],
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
    // KAN-332: country code por destino para escolha do modo de transporte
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
      destinos = linhas.map((d) => ({ id: d.id, cityId: d.city_id, cityName: d.city_name }));
      linhas.forEach((d) => countryCodePorDestinoId.set(d.id, d.country_code ?? null));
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
    for (const dayNumber of diasTransicao) {
      const paradasDoDia = plano.filter((s) => s.dayNumber === dayNumber);
      paradasDoDia.forEach((p, i) => {
        p.startTime = HORARIOS_TARDE[Math.min(i, HORARIOS_TARDE.length - 1)];
        p.sortOrder = i;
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

  /**
   * Match por nome+cidade normalizados (NFD/unaccent).
   * Com extensão unaccent: lower(unaccent(name)); senão normalização em JS.
   * Só fecha 100% com títulos reais da OpenAI alinhados ao catálogo.
   */
  private async enriquecerTitulo(viagemId: string, titulo: string, cidade: string | null): Promise<string | null> {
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
           WHERE status = 'active'
             AND (city_id = ANY($1::uuid[]) OR city_id IS NULL)
             AND lower(unaccent(name)) = lower(unaccent($2))
           ORDER BY CASE WHEN city_id = ANY($1::uuid[]) THEN 0 ELSE 1 END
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
           WHERE p.status = 'active' AND (p.city_id = ANY($1::uuid[]) OR p.city_id IS NULL)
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
    const local = await this.dados.query<{ id: string }[]>(
      cityIds.length === 0
        ? `SELECT id FROM catalog.places WHERE status = 'active' AND name ILIKE $1 LIMIT 1`
        : `SELECT id FROM catalog.places
           WHERE status = 'active' AND (city_id = ANY($1::uuid[]) OR city_id IS NULL) AND name ILIKE $2
           ORDER BY CASE WHEN city_id = ANY($1::uuid[]) THEN 0 ELSE 1 END
           LIMIT 1`,
      cityIds.length === 0 ? [trecho] : [cityIds, trecho],
    );
    if (local[0]?.id) return local[0].id;
    if (!this.catalogo) return null;
    try {
      return await this.catalogo.ingerirLugarPorNome(titulo.slice(0, 120), cidade);
    } catch {
      return null;
    }
  }
}

function faixasDeCidade(dias: number, nomes: string[], teto: number): string {
  if (nomes.length === 0) return `Dias 1 a ${dias}, até ${teto} paradas por dia.`;
  const linhas: string[] = [];
  const fatia = Math.floor(dias / nomes.length);
  let resto = dias % nomes.length;
  let dia = 1;
  for (const nome of nomes) {
    const n = fatia + (resto > 0 ? 1 : 0);
    if (resto > 0) resto -= 1;
    const fim = Math.min(dias, dia + Math.max(n, 1) - 1);
    linhas.push(`- ${nome}: dias ${dia} a ${fim}, até ${teto} paradas em cada dia, cityName "${nome}"`);
    dia = fim + 1;
    if (dia > dias) break;
  }
  return linhas.join('\n');
}
