import { Inject, Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { visaoDe } from '../../../viagem/domain/visao';
import { Papel } from '../../../viagem/domain/ports/viagem.port';
import { hospedagemNoItem, itensAutomaticos, validarEstadia } from '../../domain/estadia';
import { calendarioNoFuso } from '../../domain/transporte';
import {
  HospedagemLida,
  HospedagemNova,
  HospedagemPatch,
  HospedagemRepositorio,
  ResultadoHospedagem,
} from '../../domain/hospedagem.port';

interface Acesso {
  role: Papel | null;
}

interface LinhaHospedagem {
  id: string;
  name: string;
  address: string | null;
  lodging_type: string;
  source: string;
  google_place_id: string | null;
  lat: number | null;
  lng: number | null;
  photo_url: string | null;
  check_in_at: Date | string;
  check_out_at: Date | string;
  notes: string | null;
}

@Injectable()
export class HospedagemPgRepositorio implements HospedagemRepositorio {
  constructor(@Inject(DataSource) private readonly dados: DataSource) {}

  async listar(userId: string, viagemId: string): Promise<HospedagemLida[] | 'ausente'> {
    if (!(await this.acesso(viagemId, userId))) return 'ausente';
    const fuso = await this.fuso(viagemId);
    const linhas = await this.dados.query<LinhaHospedagem[]>(
      `SELECT id, name, address, lodging_type, source, google_place_id, lat, lng, photo_url,
              check_in_at, check_out_at, notes
       FROM itinerary.trip_lodgings WHERE trip_id = $1 AND deleted_at IS NULL ORDER BY check_in_at, id`,
      [viagemId],
    );
    return linhas.map((linha) => this.lida(linha, fuso));
  }

  async criar(userId: string, viagemId: string, pedido: HospedagemNova): Promise<ResultadoHospedagem> {
    const edicao = await this.podeEditar(viagemId, userId);
    if (edicao !== 'ok') return edicao;
    const estadia = validarEstadia(pedido.checkInAt, pedido.checkOutAt);
    if (!estadia.ok) return { falha: estadia.motivo === 'ordem' ? 'estadiaOrdem' : 'estadiaDatas' };
    const fuso = await this.fuso(viagemId);
    const criadas = await this.dados.query<{ id: string }[]>(
      `INSERT INTO itinerary.trip_lodgings
         (trip_id, name, address, lodging_type, source, google_place_id, lat, lng, photo_url,
          check_in_at, check_out_at, notes, created_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
       RETURNING id`,
      [
        viagemId,
        pedido.name.trim(),
        pedido.address?.trim() || null,
        pedido.lodgingType,
        pedido.source,
        pedido.googlePlaceId ?? null,
        pedido.lat ?? null,
        pedido.lng ?? null,
        pedido.photoUrl ?? null,
        estadia.checkIn.toISOString(),
        estadia.checkOut.toISOString(),
        pedido.notes?.trim() || null,
        userId,
      ],
    );
    const id = criadas[0].id;
    if (pedido.autoItems !== false) await this.reporAutomaticos(viagemId, id, pedido.name.trim(), estadia.checkIn, estadia.checkOut, fuso);
    return this.uma(id, fuso);
  }

  async atualizar(userId: string, viagemId: string, hospedagemId: string, pedido: HospedagemPatch): Promise<ResultadoHospedagem> {
    const edicao = await this.podeEditar(viagemId, userId);
    if (edicao !== 'ok') return edicao;
    const atual = await this.dados.query<LinhaHospedagem[]>(
      `SELECT id, name, address, lodging_type, source, google_place_id, lat, lng, photo_url,
              check_in_at, check_out_at, notes
       FROM itinerary.trip_lodgings WHERE id = $1 AND trip_id = $2`,
      [hospedagemId, viagemId],
    );
    if (!atual[0]) return 'hospedagem';
    const checkInAt = pedido.checkInAt ?? new Date(atual[0].check_in_at).toISOString();
    const checkOutAt = pedido.checkOutAt ?? new Date(atual[0].check_out_at).toISOString();
    const estadia = validarEstadia(checkInAt, checkOutAt);
    if (!estadia.ok) return { falha: estadia.motivo === 'ordem' ? 'estadiaOrdem' : 'estadiaDatas' };
    const nome = (pedido.name ?? atual[0].name).trim();
    await this.dados.query(
      `UPDATE itinerary.trip_lodgings
       SET name = $3, address = $4, lodging_type = $5, notes = $6, check_in_at = $7, check_out_at = $8, updated_at = now()
       WHERE id = $1 AND trip_id = $2`,
      [
        hospedagemId,
        viagemId,
        nome,
        pedido.address !== undefined ? pedido.address?.trim() || null : atual[0].address,
        pedido.lodgingType ?? atual[0].lodging_type,
        pedido.notes !== undefined ? pedido.notes?.trim() || null : atual[0].notes,
        estadia.checkIn.toISOString(),
        estadia.checkOut.toISOString(),
      ],
    );
    const fuso = await this.fuso(viagemId);
    const datasMudaram = pedido.checkInAt !== undefined || pedido.checkOutAt !== undefined;
    if (datasMudaram) await this.reporAutomaticos(viagemId, hospedagemId, nome, estadia.checkIn, estadia.checkOut, fuso);
    const avisos = datasMudaram ? await this.manuaisFora(hospedagemId, estadia.checkIn, estadia.checkOut, fuso) : [];
    const lida = await this.uma(hospedagemId, fuso);
    if (typeof lida === 'string') return lida;
    return avisos.length > 0 ? { ...lida, warnings: avisos } : lida;
  }

  async remover(userId: string, viagemId: string, hospedagemId: string): Promise<'ok' | 'ausente' | 'semEdicao' | 'hospedagem'> {
    const edicao = await this.podeEditar(viagemId, userId);
    if (edicao !== 'ok') return edicao;
    const atual = await this.dados.query<{ id: string; deleted_at: Date | null }[]>(
      `SELECT id, deleted_at FROM itinerary.trip_lodgings WHERE id = $1 AND trip_id = $2`,
      [hospedagemId, viagemId],
    );
    if (!atual[0]) return 'hospedagem';
    if (atual[0].deleted_at) return 'ok';
    await this.dados.query(
      `UPDATE itinerary.itinerary_stops
       SET deleted_at = clock_timestamp(), deleted_by_user_id = $2::uuid
       WHERE lodging_id = $1 AND deleted_at IS NULL`,
      [hospedagemId, userId],
    );
    const dias = await this.dados.query<{ id: string }[]>(
      `SELECT DISTINCT itinerary_day_id AS id FROM itinerary.itinerary_stops WHERE lodging_id = $1`,
      [hospedagemId],
    );
    for (const dia of dias) {
      await this.dados.query(
        `WITH ordenadas AS (
           SELECT id, row_number() OVER (ORDER BY sort_order, id) - 1 AS nova
           FROM itinerary.itinerary_stops
           WHERE itinerary_day_id = $1 AND deleted_at IS NULL
         )
         UPDATE itinerary.itinerary_stops s SET sort_order = ordenadas.nova
         FROM ordenadas WHERE s.id = ordenadas.id`,
        [dia.id],
      );
    }
    await this.dados.query(
      `UPDATE itinerary.trip_lodgings
       SET deleted_at = clock_timestamp(), deleted_by_user_id = $3::uuid
       WHERE id = $1 AND trip_id = $2 AND deleted_at IS NULL`,
      [hospedagemId, viagemId, userId],
    );
    return 'ok';
  }

  private async reporAutomaticos(viagemId: string, hospedagemId: string, nome: string, checkIn: Date, checkOut: Date, fuso: string): Promise<void> {
    const dias = await this.dados.query<{ id: string; date: string; ultimo: string | null }[]>(
      `SELECT d.id, d.date::text AS date,
              (SELECT max(s.start_time)::text FROM itinerary.itinerary_stops s WHERE s.itinerary_day_id = d.id AND s.lodging_auto IS NOT TRUE AND s.deleted_at IS NULL) AS ultimo
       FROM itinerary.itinerary_days d
       JOIN itinerary.trip_itineraries i ON i.id = d.itinerary_id
       WHERE i.trip_id = $1 AND i.is_active AND d.date IS NOT NULL`,
      [viagemId],
    );
    await this.dados.query(`DELETE FROM itinerary.itinerary_stops WHERE lodging_id = $1 AND lodging_auto`, [hospedagemId]);
    const itens = itensAutomaticos(
      checkIn,
      checkOut,
      fuso,
      dias.map((dia) => ({ date: dia.date.slice(0, 10), ultimoHorario: dia.ultimo })),
    );
    for (const item of itens) {
      const dia = dias.find((candidato) => candidato.date.slice(0, 10) === item.date);
      if (!dia) continue;
      const ordem = await this.ordemDoHorario(dia.id, item.startTime);
      await this.dados.query(
        `INSERT INTO itinerary.itinerary_stops
           (itinerary_day_id, title, sort_order, start_time, kind, lodging_id, lodging_moment, lodging_auto)
         VALUES ($1, $2, $3, $4, 'lodging', $5, $6, true)`,
        [dia.id, nome, ordem, item.startTime, hospedagemId, item.moment],
      );
    }
  }

  private async ordemDoHorario(diaId: string, hora: string): Promise<number> {
    const posteriores = await this.dados.query<{ sort_order: number }[]>(
      `SELECT sort_order FROM itinerary.itinerary_stops
       WHERE itinerary_day_id = $1 AND deleted_at IS NULL AND start_time IS NOT NULL AND start_time > $2::time
       ORDER BY sort_order LIMIT 1`,
      [diaId, hora],
    );
    if (posteriores[0]) {
      await this.dados.query(
        `UPDATE itinerary.itinerary_stops SET sort_order = sort_order + 1
         WHERE itinerary_day_id = $1 AND deleted_at IS NULL AND sort_order >= $2`,
        [diaId, posteriores[0].sort_order],
      );
      return posteriores[0].sort_order;
    }
    const maximo = await this.dados.query<{ proxima: number }[]>(
      `SELECT COALESCE(max(sort_order) + 1, 0)::int AS proxima FROM itinerary.itinerary_stops WHERE itinerary_day_id = $1 AND deleted_at IS NULL`,
      [diaId],
    );
    return maximo[0]?.proxima ?? 0;
  }

  private async manuaisFora(hospedagemId: string, checkIn: Date, checkOut: Date, fuso: string): Promise<string[]> {
    const manuais = await this.dados.query<{ date: string | null }[]>(
      `SELECT d.date::text AS date
       FROM itinerary.itinerary_stops s
       JOIN itinerary.itinerary_days d ON d.id = s.itinerary_day_id
       WHERE s.lodging_id = $1 AND s.lodging_auto IS NOT TRUE AND s.deleted_at IS NULL`,
      [hospedagemId],
    );
    const diaEntrada = calendarioNoFuso(checkIn, fuso).date;
    const diaSaida = calendarioNoFuso(checkOut, fuso).date;
    const fora = manuais.some((item) => item.date && (item.date.slice(0, 10) < diaEntrada || item.date.slice(0, 10) > diaSaida));
    return fora ? ['manuaisFora'] : [];
  }

  private async uma(id: string, fuso: string): Promise<HospedagemLida | 'hospedagem'> {
    const linhas = await this.dados.query<LinhaHospedagem[]>(
      `SELECT id, name, address, lodging_type, source, google_place_id, lat, lng, photo_url,
              check_in_at, check_out_at, notes
       FROM itinerary.trip_lodgings WHERE id = $1`,
      [id],
    );
    return linhas[0] ? this.lida(linhas[0], fuso) : 'hospedagem';
  }

  private lida(linha: LinhaHospedagem, fuso: string, warnings?: string[]): HospedagemLida {
    const checkIn = new Date(linha.check_in_at);
    const checkOut = new Date(linha.check_out_at);
    const resumo = hospedagemNoItem({
      id: linha.id,
      name: linha.name,
      address: linha.address,
      photoUrl: linha.photo_url,
      checkInAt: checkIn,
      checkOutAt: checkOut,
      dayDate: null,
      timeZone: fuso,
    });
    return {
      id: linha.id,
      name: linha.name,
      address: linha.address,
      lodgingType: linha.lodging_type,
      source: linha.source,
      googlePlaceId: linha.google_place_id,
      lat: linha.lat == null ? null : Number(linha.lat),
      lng: linha.lng == null ? null : Number(linha.lng),
      photoUrl: linha.photo_url,
      checkInAt: checkIn.toISOString(),
      checkOutAt: checkOut.toISOString(),
      notes: linha.notes,
      nightsTotal: resumo.nightsTotal,
      ...(warnings && warnings.length > 0 ? { warnings } : {}),
    };
  }

  private async fuso(viagemId: string): Promise<string> {
    const linhas = await this.dados.query<{ fuso: string }[]>(
      `SELECT c.timezone AS fuso
       FROM travel.trip_destinations td
       JOIN geography.cities c ON c.id = td.city_id
       WHERE td.trip_id = $1 AND c.timezone IS NOT NULL
       ORDER BY td.sort_order
       LIMIT 1`,
      [viagemId],
    );
    return linhas[0]?.fuso || 'UTC';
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
}
