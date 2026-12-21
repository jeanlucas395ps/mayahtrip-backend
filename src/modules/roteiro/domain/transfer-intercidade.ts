import type { AtividadeValida } from './geracao-dia';
import { atribuirDestinosAosDias, type DestinoViagem } from './distribuicao-roteiro';
import { deMinutos, mesmaCidade, paraMinutos } from './normalizacao-dia';
import type { TipoTransporte } from './transporte';

export interface CoordenadasCidade {
  lat: number;
  lng: number;
}

export interface EstimativaTransfer {
  mode: TipoTransporte;
  durationMinutes: number;
  durationSeconds: number;
  distanceMeters: number | null;
  title: string;
  startTime: string;
  endTime: string;
  originLabel: string;
  destinationLabel: string;
}

export interface DiaComPlanejamento {
  id: string;
  day_number: number;
  date: string | null;
  title: string | null;
  cidade_planejada?: string | null;
  cidade_planejada_id?: string | null;
}

export interface PlanoDiaCidade {
  cidade: string | null;
  cityId: string | null;
  destinationId: string | null;
}

const LIMITE_TREM_KM = 600;
const MARGEM_POS_TRANSFER_MIN = 30;
export const LIMITE_ULTIMO_DIA_MIN = 15 * 60; // 15:00

/** Distância haversine em km entre duas coordenadas. */
export function distanciaKm(a: CoordenadasCidade, b: CoordenadasCidade): number {
  const R = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h = sinLat * sinLat + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sinLng * sinLng;
  return 2 * R * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

function arredondar15(minutos: number): number {
  return Math.max(30, Math.round(minutos / 15) * 15);
}

/**
 * KAN-332: estima modo (≤ 600 km trem; > 600 km voo), duração e janela do transfer entre duas cidades.
 */
export function estimarTransferEntreCidades(
  origem: string,
  destino: string,
  coordsOrigem?: CoordenadasCidade | null,
  coordsDestino?: CoordenadasCidade | null,
  inicioMin = 9 * 60,
): EstimativaTransfer {
  let km: number | null = null;
  if (coordsOrigem && coordsDestino) {
    km = distanciaKm(coordsOrigem, coordsDestino);
  }

  let mode: TipoTransporte = 'train';
  let durationMinutes = 180;

  if (km != null) {
    if (km > LIMITE_TREM_KM) {
      mode = 'flight';
      // voo ~750 km/h + 120 min (aeroporto, embarque, saída)
      durationMinutes = arredondar15((km / 750) * 60 + 120);
      durationMinutes = Math.max(150, Math.min(480, durationMinutes));
    } else {
      mode = 'train';
      // fator 1.3 para trajeto terrestre/ferroviário a ~100 km/h + 30 min embarque
      const kmTerrestre = km * 1.3;
      durationMinutes = arredondar15((kmTerrestre / 100) * 60 + 30);
      durationMinutes = Math.max(60, Math.min(360, durationMinutes));
    }
  }

  const endMin = Math.min(23 * 60 + 45, inicioMin + durationMinutes);
  return {
    mode,
    durationMinutes,
    durationSeconds: durationMinutes * 60,
    distanceMeters: km != null ? Math.round(km * 1000) : null,
    title: `${origem} → ${destino}`,
    startTime: deMinutos(inicioMin),
    endTime: deMinutos(endMin),
    originLabel: origem,
    destinationLabel: destino,
  };
}

/**
 * KAN-332: garante atribuição contígua de cidades por dia (evita vaivém D1 A→B, D2 B→A).
 * Respeita cidade_planejada já gravada no dia; só preenche os dias sem cidade planejada.
 */
export function planejarCidadesDosDias(
  dias: DiaComPlanejamento[],
  destinos: DestinoViagem[],
): PlanoDiaCidade[] {
  const temAlgumaPlanejada = dias.some((d) => !!(d.cidade_planejada ?? '').trim());
  if (destinos.length === 0) {
    return dias.map((d) => ({
      cidade: (d.cidade_planejada ?? '').trim() || null,
      cityId: d.cidade_planejada_id ?? null,
      destinationId: null,
    }));
  }
  const distribuido = atribuirDestinosAosDias(dias.length, destinos);
  return dias.map((d, i) => {
    const planejada = (d.cidade_planejada ?? '').trim();
    if (temAlgumaPlanejada && planejada) {
      const dest = destinos.find((x) => mesmaCidade(x.cityName, planejada));
      return {
        cidade: planejada,
        cityId: d.cidade_planejada_id ?? dest?.cityId ?? null,
        destinationId: dest?.id ?? null,
      };
    }
    const alvo = distribuido[i] ?? destinos[destinos.length - 1];
    return {
      cidade: (alvo?.cityName ?? '').trim() || null,
      cityId: alvo?.cityId ?? null,
      destinationId: alvo?.id ?? null,
    };
  });
}

/**
 * KAN-332 AC-O1/AC-O2: insere o cartão de transporte no início do dia de troca e garante que
 * nenhuma parada se sobreponha ao transfer (todas começam após endTime + 30 min).
 */
export function aplicarTransferDeTrocaNoDia(
  atividades: AtividadeValida[],
  opcoes: {
    origem: string;
    destino: string;
    coordsOrigem?: CoordenadasCidade | null;
    coordsDestino?: CoordenadasCidade | null;
  },
): { atividades: AtividadeValida[]; transfer: EstimativaTransfer } {
  const transfer = estimarTransferEntreCidades(
    opcoes.origem,
    opcoes.destino,
    opcoes.coordsOrigem,
    opcoes.coordsDestino,
  );
  const transferStop: AtividadeValida = {
    time: transfer.startTime,
    endTime: transfer.endTime,
    title: transfer.title,
    description: `Deslocamento de ${opcoes.origem} para ${opcoes.destino} (${transfer.mode === 'flight' ? 'voo' : 'trem'}).`,
    city: opcoes.origem,
    style: 'transporte',
    durationMinutes: transfer.durationMinutes,
    estimatedCost: null,
    tips: [],
    locationName: null,
    locationAddress: null,
    locationLat: null,
    locationLng: null,
    transition: true,
    fromCity: opcoes.origem,
    toCity: opcoes.destino,
    transportMode: transfer.mode,
    kind: transfer.mode,
    originLabel: transfer.originLabel,
    destinationLabel: transfer.destinationLabel,
  };

  // Remove transições sintéticas anteriores
  const reais = atividades.filter((a) => !a.transition);
  const fimTransfer = paraMinutos(transfer.endTime);
  const inicioDisponivel = fimTransfer + MARGEM_POS_TRANSFER_MIN;
  const janelaDisponivel = Math.max(60, 23 * 60 + 30 - inicioDisponivel);
  const somaDuracoes = reais.reduce((acc, p) => acc + Math.max(15, p.durationMinutes || 60), 0);
  const precisaComprimir = reais.length > 0 && somaDuracoes + (reais.length - 1) * 15 > janelaDisponivel;
  const durMaxComprimida = precisaComprimir
    ? Math.max(30, Math.floor((janelaDisponivel - (reais.length - 1) * 10) / reais.length))
    : null;
  let cursor = inicioDisponivel;
  const ajustadas: AtividadeValida[] = [];
  for (const parada of reais) {
    const inicioDesejado = paraMinutos(parada.time);
    const inicio = Math.max(cursor, inicioDesejado);
    const durBase = Math.max(15, parada.durationMinutes || 60);
    const dur = durMaxComprimida != null ? Math.min(durBase, durMaxComprimida) : durBase;
    if (inicio + dur > 23 * 60 + 45) break;
    ajustadas.push({ ...parada, time: deMinutos(inicio), durationMinutes: dur });
    cursor = inicio + dur + (precisaComprimir ? 10 : 15);
  }

  return {
    atividades: [transferStop, ...ajustadas],
    transfer,
  };
}

/**
 * KAN-332 AC-O4: viagem de 1 cidade (ou dia sem troca) não tem transfer inter-cidades.
 */
export function removerTransicoesDoDia(atividades: AtividadeValida[]): AtividadeValida[] {
  return atividades.filter((a) => !a.transition);
}

/**
 * KAN-332 AC-O3: no último dia (sem horário de volta informado), limita paradas para terminar até 15:00
 * e adiciona o cartão "Volta para casa" (kind: train/transport) às 15:00.
 */
export function aplicarRegraUltimoDia(
  atividades: AtividadeValida[],
  opcoes: { cidadeDoDia: string; limiteMinutos?: number },
): AtividadeValida[] {
  const limite = opcoes.limiteMinutos ?? LIMITE_ULTIMO_DIA_MIN;
  const mantidas: AtividadeValida[] = [];

  for (const a of atividades) {
    if (a.title.toLowerCase().includes('volta para casa')) continue;
    const inicio = paraMinutos(a.time);
    const dur = Math.max(15, a.durationMinutes || 60);
    if (inicio >= limite) continue;
    if (inicio + dur <= limite) {
      mantidas.push(a);
    } else if (limite - inicio >= 30) {
      // Encurta levemente a última parada antes da volta para caber exatamente até o limite
      mantidas.push({ ...a, durationMinutes: limite - inicio });
    }
  }

  const cartaoVolta: AtividadeValida = {
    time: deMinutos(limite),
    endTime: deMinutos(Math.min(23 * 60 + 45, limite + 60)),
    title: 'Volta para casa',
    description: `Retorno a partir de ${opcoes.cidadeDoDia}.`,
    city: opcoes.cidadeDoDia,
    style: 'transporte',
    durationMinutes: 60,
    estimatedCost: null,
    tips: [],
    locationName: null,
    locationAddress: null,
    locationLat: null,
    locationLng: null,
    transition: true,
    fromCity: opcoes.cidadeDoDia,
    toCity: null,
    transportMode: 'train',
    kind: 'train',
    originLabel: opcoes.cidadeDoDia,
    destinationLabel: 'Volta para casa',
  };

  return [...mantidas, cartaoVolta];
}

