export const TIPOS_TRANSPORTE = ['flight', 'train', 'bus', 'car', 'boat'] as const;

export type TipoTransporte = (typeof TIPOS_TRANSPORTE)[number];

export type MotivoTransporte = 'datas' | 'chegada' | 'dia' | 'anexo';

export function ehTransporte(kind?: string): kind is TipoTransporte {
  return !!kind && (TIPOS_TRANSPORTE as readonly string[]).includes(kind);
}

export interface TransportePedido {
  kind: string;
  departureAt?: string;
  arrivalAt?: string;
  startTime?: string;
  endTime?: string;
  dayDate?: string | null;
  timeZone: string;
}

export type TransporteValidado =
  | {
      ok: true;
      departureAt: Date;
      arrivalAt: Date;
      startTime: string;
      endTime: string;
      arrivesNextDay: boolean;
      departureAtIso: string;
      arrivalAtIso: string;
    }
  | { ok: false; motivo: Exclude<MotivoTransporte, 'anexo'> };

export function validarTransporte(pedido: TransportePedido): TransporteValidado {
  const fuso = pedido.timeZone || 'UTC';
  const instantes = resolverInstantes(pedido, fuso);
  if (!instantes) return { ok: false, motivo: 'datas' };
  if (instantes.arrival.getTime() <= instantes.departure.getTime()) return { ok: false, motivo: 'chegada' };
  const diaPartida = dataLocal(instantes.departure, fuso);
  if (pedido.dayDate && diaPartida !== pedido.dayDate.slice(0, 10)) return { ok: false, motivo: 'dia' };
  return {
    ok: true,
    departureAt: instantes.departure,
    arrivalAt: instantes.arrival,
    startTime: horaLocal(instantes.departure, fuso),
    endTime: horaLocal(instantes.arrival, fuso),
    arrivesNextDay: dataLocal(instantes.arrival, fuso) > diaPartida,
    departureAtIso: isoComFuso(instantes.departure, fuso),
    arrivalAtIso: isoComFuso(instantes.arrival, fuso),
  };
}

export function calendarioNoFuso(data: Date, timeZone: string): { date: string; time: string } {
  const fuso = timeZone || 'UTC';
  return { date: dataLocal(data, fuso), time: horaLocal(data, fuso) };
}

export function apresentarTransporte(
  departure: Date,
  arrival: Date,
  timeZone: string,
): { departureAt: string; arrivalAt: string; arrivesNextDay: boolean; startTime: string; endTime: string } {
  const fuso = timeZone || 'UTC';
  return {
    departureAt: isoComFuso(departure, fuso),
    arrivalAt: isoComFuso(arrival, fuso),
    arrivesNextDay: dataLocal(arrival, fuso) > dataLocal(departure, fuso),
    startTime: horaLocal(departure, fuso),
    endTime: horaLocal(arrival, fuso),
  };
}

export function mensagemTransporte(locale: string, motivo: MotivoTransporte): string {
  const lingua = locale === 'en' || locale === 'es' ? locale : 'pt-BR';
  const textos: Record<MotivoTransporte, Record<'pt-BR' | 'en' | 'es', string>> = {
    datas: {
      'pt-BR': 'Informe a partida e a chegada do transporte.',
      en: 'Provide the transport departure and arrival.',
      es: 'Indica la salida y la llegada del transporte.',
    },
    chegada: {
      'pt-BR': 'A chegada precisa ser depois da partida.',
      en: 'Arrival must be after departure.',
      es: 'La llegada tiene que ser después de la salida.',
    },
    dia: {
      'pt-BR': 'O transporte pertence ao dia da partida.',
      en: 'The transport belongs to the departure day.',
      es: 'El transporte pertenece al día de la salida.',
    },
    anexo: {
      'pt-BR': 'O anexo não pertence a esta viagem.',
      en: 'The attachment does not belong to this trip.',
      es: 'El adjunto no pertenece a este viaje.',
    },
  };
  return textos[motivo][lingua];
}

function resolverInstantes(pedido: TransportePedido, fuso: string): { departure: Date; arrival: Date } | null {
  if (pedido.departureAt || pedido.arrivalAt) {
    const departure = instanteAbsoluto(pedido.departureAt);
    const arrival = instanteAbsoluto(pedido.arrivalAt);
    if (!departure || !arrival) return null;
    return { departure, arrival };
  }
  if (!pedido.dayDate || !hora(pedido.startTime) || !hora(pedido.endTime)) return null;
  const dia = pedido.dayDate.slice(0, 10);
  const departure = paredeParaUtc(`${dia}T${pedido.startTime}:00`, fuso);
  let arrival = paredeParaUtc(`${dia}T${pedido.endTime}:00`, fuso);
  if (arrival.getTime() <= departure.getTime()) arrival = paredeParaUtc(`${diaSeguinte(dia)}T${pedido.endTime}:00`, fuso);
  return { departure, arrival };
}

function instanteAbsoluto(valor?: string): Date | null {
  if (!valor || !/(Z|[+-]\d{2}:\d{2})$/.test(valor)) return null;
  const data = new Date(valor);
  return Number.isNaN(data.getTime()) ? null : data;
}

function hora(valor?: string): boolean {
  return !!valor && /^\d{2}:\d{2}$/.test(valor);
}

function diaSeguinte(iso: string): string {
  const [ano, mes, dia] = iso.split('-').map(Number);
  return new Date(Date.UTC(ano, mes - 1, dia + 1)).toISOString().slice(0, 10);
}

function paredeParaUtc(local: string, timeZone: string): Date {
  const encontrado = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})$/.exec(local);
  if (!encontrado) return new Date(NaN);
  const alvo = Date.UTC(+encontrado[1], +encontrado[2] - 1, +encontrado[3], +encontrado[4], +encontrado[5], +encontrado[6]);
  let palpite = alvo;
  for (let i = 0; i < 3; i += 1) palpite = alvo - offsetMinutos(new Date(palpite), timeZone) * 60_000;
  return new Date(palpite);
}

function offsetMinutos(data: Date, timeZone: string): number {
  const p = partes(data, timeZone);
  const comoUtc = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second);
  return Math.round((comoUtc - data.getTime()) / 60_000);
}

function dataLocal(data: Date, timeZone: string): string {
  const p = partes(data, timeZone);
  return `${p.year}-${p.month}-${p.day}`;
}

function horaLocal(data: Date, timeZone: string): string {
  const p = partes(data, timeZone);
  return `${p.hour}:${p.minute}`;
}

function isoComFuso(data: Date, timeZone: string): string {
  const p = partes(data, timeZone);
  const off = offsetMinutos(data, timeZone);
  const sinal = off >= 0 ? '+' : '-';
  const abs = Math.abs(off);
  const horas = String(Math.floor(abs / 60)).padStart(2, '0');
  const minutos = String(abs % 60).padStart(2, '0');
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:${p.second}${sinal}${horas}:${minutos}`;
}

function partes(data: Date, timeZone: string): { year: string; month: string; day: string; hour: string; minute: string; second: string } {
  const mapa: Record<string, string> = {};
  for (const parte of new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).formatToParts(data)) {
    if (parte.type !== 'literal') mapa[parte.type] = parte.value;
  }
  if (mapa.hour === '24') mapa.hour = '00';
  return {
    year: mapa.year,
    month: mapa.month,
    day: mapa.day,
    hour: mapa.hour,
    minute: mapa.minute,
    second: mapa.second,
  };
}
