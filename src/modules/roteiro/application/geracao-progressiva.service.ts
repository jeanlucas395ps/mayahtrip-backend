import { Inject, Injectable, Logger, Optional } from '@nestjs/common';
import { EventEmitter } from 'node:events';
import { DataSource } from 'typeorm';
import { NotificacaoUseCase } from '../../notificacao/application/notificacao.use-case';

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
           SET place_id = COALESCE($2, place_id), enrichment_status = 'ready'
           WHERE id = $1`,
          [parada.id, lugar],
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

  private async sugerirTitulosComOpenAi(viagemId: string): Promise<{ dayNumber: number; title: string }[]> {
    const key = (process.env.OPENAI_API_KEY ?? '').trim();
    if (!key) return [];
    const viagens = await this.dados.query<{ title: string; destinos: string }[]>(
      `SELECT t.title,
              COALESCE(string_agg(COALESCE(c.name, d.custom_name), ', ' ORDER BY d.sort_order), '') AS destinos
       FROM travel.trips t
       LEFT JOIN travel.trip_destinations d ON d.trip_id = t.id
       LEFT JOIN geography.cities c ON c.id = d.city_id
       WHERE t.id = $1
       GROUP BY t.id, t.title`,
      [viagemId],
    );
    if (!viagens[0]) return [];
    try {
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: process.env.MAYA_ITINERARY_MODEL || 'gpt-4o-mini',
          temperature: 0.4,
          max_tokens: 1200,
          messages: [
            {
              role: 'system',
              content:
                'Você monta roteiros de viagem. Responda só JSON: {"stops":[{"dayNumber":1,"title":"Nome do lugar"}]}. Máx 12 paradas. Títulos curtos de POIs reais.',
            },
            {
              role: 'user',
              content: `Viagem "${viagens[0].title}" em ${viagens[0].destinos || 'destino'}. Sugira paradas.`,
            },
          ],
        }),
        signal: AbortSignal.timeout(45_000),
      });
      if (!res.ok) return [];
      const json = (await res.json()) as { choices?: { message?: { content?: string } }[] };
      const texto = json.choices?.[0]?.message?.content ?? '';
      const match = texto.match(/\{[\s\S]*\}/);
      if (!match) return [];
      const parsed = JSON.parse(match[0]) as { stops?: { dayNumber?: number; title?: string }[] };
      return (parsed.stops ?? [])
        .filter((s) => s.title && Number(s.dayNumber) >= 1)
        .slice(0, 12)
        .map((s) => ({ dayNumber: Number(s.dayNumber), title: String(s.title).slice(0, 120) }));
    } catch {
      return [];
    }
  }

  private async inserirSkeletons(itineraryId: string, stops: { dayNumber: number; title: string }[]): Promise<void> {
    const dias = await this.dados.query<{ id: string; day_number: number }[]>(
      `SELECT id, day_number FROM itinerary.itinerary_days WHERE itinerary_id = $1 ORDER BY day_number`,
      [itineraryId],
    );
    const porDia = new Map(dias.map((d) => [Number(d.day_number), d.id]));
    let ordem = 0;
    for (const stop of stops) {
      const dayId = porDia.get(stop.dayNumber) ?? dias[0]?.id;
      if (!dayId) continue;
      await this.dados.query(
        `INSERT INTO itinerary.itinerary_stops (itinerary_day_id, title, sort_order, enrichment_status)
         VALUES ($1, $2, $3, 'skeleton')`,
        [dayId, stop.title, ordem++],
      );
    }
  }

  private async enriquecerTitulo(viagemId: string, titulo: string): Promise<string | null> {
    if (!titulo.trim()) return null;
    const cidades = await this.dados.query<{ city_id: string }[]>(
      `SELECT city_id FROM travel.trip_destinations WHERE trip_id = $1 AND city_id IS NOT NULL LIMIT 3`,
      [viagemId],
    );
    if (cidades.length === 0) {
      const local = await this.dados.query<{ id: string }[]>(
        `SELECT id FROM catalog.places WHERE status = 'active' AND name ILIKE $1 LIMIT 1`,
        [`%${titulo.slice(0, 40)}%`],
      );
      return local[0]?.id ?? null;
    }
    const local = await this.dados.query<{ id: string }[]>(
      `SELECT id FROM catalog.places
       WHERE status = 'active' AND city_id = ANY($1::uuid[]) AND name ILIKE $2
       LIMIT 1`,
      [cidades.map((c) => c.city_id), `%${titulo.slice(0, 40)}%`],
    );
    return local[0]?.id ?? null;
  }
}
