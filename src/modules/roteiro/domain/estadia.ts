import { calendarioNoFuso } from './transporte';

export const TIPOS_HOSPEDAGEM = ['hotel', 'apartment', 'hostel', 'house', 'other'] as const;
export const MOMENTOS_HOSPEDAGEM = ['breakfast', 'break', 'check_in', 'check_out', 'overnight', 'other'] as const;

export type MomentoHospedagem = (typeof MOMENTOS_HOSPEDAGEM)[number];
export type MotivoEstadia = 'datas' | 'ordem' | 'manuaisFora';

export interface DiaDaViagem {
  date: string;
  ultimoHorario: string | null;
}

export interface ItemAutomatico {
  date: string;
  moment: 'check_in' | 'overnight' | 'check_out';
  startTime: string;
  nightIndex: number;
  nightsTotal: number;
}

export interface HospedagemNoItem {
  id: string;
  name: string;
  address: string | null;
  photoUrl: string | null;
  checkInAt: string;
  checkOutAt: string;
  /** Relógio local do check-in e do check-out (`HH:mm`). */
  checkInTime: string;
  checkOutTime: string;
  nightIndex: number;
  nightsTotal: number;
}

export function validarEstadia(
  checkInAt?: string,
  checkOutAt?: string,
): { ok: true; checkIn: Date; checkOut: Date } | { ok: false; motivo: 'datas' | 'ordem' } {
  const checkIn = instante(checkInAt);
  const checkOut = instante(checkOutAt);
  if (!checkIn || !checkOut) return { ok: false, motivo: 'datas' };
  if (checkOut.getTime() <= checkIn.getTime()) return { ok: false, motivo: 'ordem' };
  return { ok: true, checkIn, checkOut };
}

export function itensAutomaticos(checkIn: Date, checkOut: Date, timeZone: string, dias: DiaDaViagem[]): ItemAutomatico[] {
  const fuso = timeZone || 'UTC';
  const entrada = calendarioNoFuso(checkIn, fuso);
  const saida = calendarioNoFuso(checkOut, fuso);
  const noites = datasAte(entrada.date, saida.date);
  const nightsTotal = Math.max(noites.length, 1);
  const porData = new Map(dias.map((dia) => [dia.date.slice(0, 10), dia]));
  const itens: ItemAutomatico[] = [];
  const diaEntrada = porData.get(entrada.date);
  if (diaEntrada) {
    itens.push({ date: entrada.date, moment: 'check_in', startTime: entrada.time, nightIndex: 1, nightsTotal });
  }
  for (const [indice, data] of noites.entries()) {
    if (!porData.has(data)) continue;
    const ultimo = porData.get(data)?.ultimoHorario ?? null;
    itens.push({
      date: data,
      moment: 'overnight',
      startTime: horaPernoite(ultimo),
      nightIndex: indice + 1,
      nightsTotal,
    });
  }
  const diaSaida = porData.get(saida.date);
  if (diaSaida) {
    itens.push({ date: saida.date, moment: 'check_out', startTime: saida.time, nightIndex: nightsTotal, nightsTotal });
  }
  return itens;
}

export function hospedagemNoItem(entrada: {
  id: string;
  name: string;
  address: string | null;
  photoUrl: string | null;
  checkInAt: Date;
  checkOutAt: Date;
  dayDate: string | null;
  timeZone: string;
}): HospedagemNoItem {
  const fuso = entrada.timeZone || 'UTC';
  const checkIn = calendarioNoFuso(entrada.checkInAt, fuso);
  const checkOut = calendarioNoFuso(entrada.checkOutAt, fuso);
  const noites = datasAte(checkIn.date, checkOut.date);
  const nightsTotal = Math.max(noites.length, 1);
  const dia = entrada.dayDate?.slice(0, 10) ?? checkIn.date;
  const indice = noites.indexOf(dia);
  const nightIndex = dia >= checkOut.date || indice < 0 ? nightsTotal : indice + 1;
  return {
    id: entrada.id,
    name: entrada.name,
    address: entrada.address,
    photoUrl: entrada.photoUrl,
    checkInAt: entrada.checkInAt.toISOString(),
    checkOutAt: entrada.checkOutAt.toISOString(),
    checkInTime: checkIn.time,
    checkOutTime: checkOut.time,
    nightIndex,
    nightsTotal,
  };
}

export function mensagemEstadia(locale: string, motivo: MotivoEstadia): string {
  const lingua = locale === 'en' || locale === 'es' ? locale : 'pt-BR';
  const textos: Record<MotivoEstadia, Record<'pt-BR' | 'en' | 'es', string>> = {
    datas: {
      'pt-BR': 'Informe o check-in e o check-out da hospedagem.',
      en: 'Provide the lodging check-in and check-out.',
      es: 'Indica el check-in y el check-out del alojamiento.',
    },
    ordem: {
      'pt-BR': 'O check-out precisa ser depois do check-in.',
      en: 'Check-out must be after check-in.',
      es: 'El check-out tiene que ser después del check-in.',
    },
    manuaisFora: {
      'pt-BR': 'Há momentos manuais desta hospedagem fora da nova estadia.',
      en: 'Manual moments of this lodging fall outside the new stay.',
      es: 'Hay momentos manuales de este alojamiento fuera de la nueva estancia.',
    },
  };
  return textos[motivo][lingua];
}

function horaPernoite(ultimo: string | null): string {
  if (!ultimo || ultimo.slice(0, 5) < '21:00') return '21:00';
  const [hora, minuto] = ultimo.slice(0, 5).split(':').map(Number);
  const total = hora * 60 + minuto + 1;
  return `${String(Math.floor(total / 60) % 24).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

function datasAte(inicio: string, fimExclusive: string): string[] {
  const datas: string[] = [];
  let cursor = inicio;
  while (cursor < fimExclusive && datas.length < 60) {
    datas.push(cursor);
    cursor = diaSeguinte(cursor);
  }
  return datas;
}

function diaSeguinte(iso: string): string {
  const [ano, mes, dia] = iso.split('-').map(Number);
  return new Date(Date.UTC(ano, mes - 1, dia + 1)).toISOString().slice(0, 10);
}

function instante(valor?: string): Date | null {
  if (!valor || !/(Z|[+-]\d{2}:\d{2})$/.test(valor)) return null;
  const data = new Date(valor);
  return Number.isNaN(data.getTime()) ? null : data;
}
