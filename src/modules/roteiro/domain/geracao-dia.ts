import { normalizarNomeCidadePtBr, normalizarTituloPtBr } from './normalizacao-dia';
import { normalizarRitmo, tetoParadasPorDia } from './distribuicao-roteiro';
import { cidadeNoHorario, mesmaCidade } from './normalizacao-dia';

export type AtividadeValida = {
  time: string;
  title: string;
  description: string | null;
  city: string;
  style: string;
  durationMinutes: number;
  estimatedCost: number | null;
  tips: string[];
  locationName: string | null;
  locationAddress: string | null;
  locationLat: number | null;
  locationLng: number | null;
  transition: boolean;
  fromCity: string | null;
  toCity: string | null;
  transportMode: string | null;
  /** KAN-332: campos de cartão de transporte/transfer. */
  kind?: string | null;
  endTime?: string | null;
  originLabel?: string | null;
  destinationLabel?: string | null;
};

export type DiaParseado = {
  city: string | null;
  activities: unknown[];
};

export type ResumoDiaAnterior = { dayNumber: number; titles: string[]; city?: string | null };

export type ContextoDia = {
  trip: {
    title: string;
    description: string | null;
    destinations: string[];
    adultCount: number;
    childCount: number;
    budget: number | null;
    budgetCurrency: string | null;
  };
  day: {
    dayNumber: number;
    date: string | null;
    isFirstDay: boolean;
    isLastDay: boolean;
    /** KAN-189: cidade em que o viajante termina o dia anterior (null no dia 1). */
    startingCity?: string | null;
    /** KAN-282 (QA 11139): cidade planejada do dia (itinerary_days.trip_destination_id). */
    plannedCity?: string | null;
  };
  totalDays: number;
  previousDaysSummary: ResumoDiaAnterior[];
  notes: string;
  pace: string | null;
};

const HORARIO = /^([01]\d|2[0-3]):[0-5]\d$/;
const ESTILOS = new Set(['hospedagem', 'transporte', 'alimentacao', 'atividades', 'compras', 'outros']);

export function parseRespostaDia(texto: string): DiaParseado {
  const json = extrairJson(texto);
  let dados: unknown;
  try {
    dados = JSON.parse(json);
  } catch {
    throw new ErroRespostaDia('json_invalido', 'JSON inválido.');
  }
  if (!dados || typeof dados !== 'object') {
    throw new ErroRespostaDia('json_invalido', 'JSON inválido.');
  }
  const corpo = dados as { city?: unknown; activities?: unknown };
  if (!Array.isArray(corpo.activities)) {
    throw new ErroRespostaDia('json_invalido', 'Campo "activities" não encontrado ou inválido.');
  }
  const city = typeof corpo.city === 'string' && corpo.city.trim() ? corpo.city.trim() : null;
  return { city, activities: corpo.activities };
}

export class ErroRespostaDia extends Error {
  readonly code: string;
  constructor(code: string, message: string) {
    super(message);
    this.name = 'ErroRespostaDia';
    this.code = code;
  }
}

export function validarAtividade(bruta: unknown, cityDoDia: string | null): AtividadeValida | null {
  if (!bruta || typeof bruta !== 'object') return null;
  const item = bruta as Record<string, unknown>;
  const time = normalizarHorario(item.time);
  const title = texto(item.title);
  if (!time || !title) return null;
  const rawCost = item.estimated_cost ?? item.estimatedCost;
  let cost: number | null;
  if (rawCost == null || rawCost === '') {
    cost = null;
  } else {
    const n = typeof rawCost === 'number' ? rawCost : Number(rawCost);
    cost = Number.isFinite(n) ? (n > 0 ? n : n === 0 ? null : n) : null;
  }
  if (cost !== null && cost < 0) return null;
  const coords = coordenadasDe(item.location);
  if (coords === 'invalido') return null;
  const location = item.location && typeof item.location === 'object' ? (item.location as Record<string, unknown>) : {};
  const city =
    texto(item.city) ||
    texto(item.from_city) ||
    cityDoDia ||
    texto(location.city) ||
    '';
  if (!city) return null;
  const styleBruto = (texto(item.style) || (eTransicao(item) ? 'transporte' : 'atividades')).toLowerCase();
  const style = ESTILOS.has(styleBruto) ? styleBruto : 'atividades';
  const fromCity = texto(item.from_city ?? item.fromCity);
  const toCity = texto(item.to_city ?? item.toCity);
  // KAN-194 (retrabalho AC-O2): from_city ≠ to_city já é transição, mesmo sem type/style.
  const transition = eTransicao(item) || eParadaTransicao({ style, from_city: fromCity, to_city: toCity });
  return {
    time,
    title: normalizarTituloPtBr(title).slice(0, 255),
    description: texto(item.description),
    city: normalizarNomeCidadePtBr(city),
    style: transition ? 'transporte' : style,
    durationMinutes: duracaoEmMinutos(item.duration) ?? 90,
    estimatedCost: cost,
    tips: dicasDe(item.tips),
    locationName: texto(location.name),
    locationAddress: texto(location.address),
    locationLat: coords?.lat ?? null,
    locationLng: coords?.lng ?? null,
    transition,
    fromCity: fromCity ? normalizarNomeCidadePtBr(fromCity) : null,
    toCity: toCity ? normalizarNomeCidadePtBr(toCity) : null,
    transportMode: texto(item.mode ?? item.transport_mode ?? item.transportMode),
  };
}

export function filtrarTitulosRepetidos(
  atividades: AtividadeValida[],
  titulosAnteriores: string[],
): AtividadeValida[] {
  const usados = new Set(titulosAnteriores.map(normalizarTitulo));
  return atividades.filter((a) => !usados.has(normalizarTitulo(a.title)));
}

export function montarDadosDoDia(ctx: ContextoDia): Record<string, unknown> {
  const hint = dicaDisneyland(ctx.notes, ctx.day.dayNumber, ctx.totalDays);
  return {
    trip: {
      title: ctx.trip.title,
      destinations: ctx.trip.destinations,
      quantidade_pessoas: ctx.trip.adultCount + ctx.trip.childCount,
      budget: ctx.trip.budget,
      budget_currency: ctx.trip.budgetCurrency,
    },
    day: {
      day_number: ctx.day.dayNumber,
      date: ctx.day.date,
      is_first_day: ctx.day.isFirstDay,
      is_last_day: ctx.day.isLastDay,
      ...(ctx.day.startingCity ? { starting_city: ctx.day.startingCity } : {}),
      ...(ctx.day.plannedCity ? { city_of_the_day: ctx.day.plannedCity } : {}),
    },
    context: {
      total_days: ctx.totalDays,
      previous_days_summary: ctx.previousDaysSummary.map((d) => ({
        day_number: d.dayNumber,
        ...(d.city ? { city: d.city } : {}),
        titles: d.titles,
      })),
    },
    traveler_preferences: {
      notes: ctx.notes,
      pace: ctx.pace,
    },
    ...(hint ? { generation_hints: { instruction_for_this_day: hint } } : {}),
  };
}

/** KAN-153 (QA 10564): o mesmo raio da regra «cidade longe dos destinos» (DISTANCIA_BATE_VOLTA_MAX_KM). */
export const DISTANCIA_BATE_VOLTA_PROMPT_KM = 150;

export function montarMensagensDoDia(ctx: ContextoDia): { role: 'system' | 'user'; content: string }[] {
  const dayData = montarDadosDoDia(ctx);
  const preferencias: string[] = [];
  if (ctx.notes) preferencias.push(`Notes do viajante: ${ctx.notes}`);
  if (ctx.pace) preferencias.push(`Ritmo: ${ctx.pace}`);
  if (ctx.day.isFirstDay) preferencias.push('Este é o primeiro dia: respeite a chegada e não antecipe tours longos.');
  if (ctx.day.isLastDay) preferencias.push('Este é o último dia: encerre a tempo da partida.');
  const user = [
    `Crie atividades para o dia ${ctx.day.dayNumber} de ${ctx.totalDays}.`,
    preferencias.length ? `PREFERÊNCIAS:\n${preferencias.join('\n')}` : '',
    'Destinos da viagem (ordenados; VOCÊ escolhe a cidade de cada parada e quando há transição): ' +
      (ctx.trip.destinations.join(', ') || 'a definir') +
      '.',
    // KAN-153 (QA 10564): cidades permitidas. Fora dos destinos só passeio de um dia perto deles.
    `Cidades permitidas: ${ctx.trip.destinations.join(', ') || 'os destinos da viagem'} e, no máximo, passeios de um dia a cidades a menos de ${DISTANCIA_BATE_VOLTA_PROMPT_KM} km delas. ` +
      'Nunca coloque paradas, nem transições, em outras cidades da viagem que não estejam nessa lista, mesmo famosas ou do mesmo país.',
    'Devolva JSON com activities (time HH:mm, title, city, style, duration, location). ' +
      'Se mudar de cidade neste dia, inclua uma atividade de transição (style transporte ou type transition) com from_city, to_city, mode e duração.',
    // KAN-189 (retrabalho): cidade coerente por dia; a troca de cidade só existe com transição.
    (ctx.day.startingCity
      ? `O viajante começa este dia em ${ctx.day.startingCity}. `
      : '') +
      (ctx.day.plannedCity
        ? // KAN-282 (QA 11139): o dia pertence à cidade planejada; no dia de troca, a transição vem primeiro.
          `A cidade deste dia é ${ctx.day.plannedCity}: todas as paradas ficam em ${ctx.day.plannedCity} (ou num passeio de um dia perto dela), nunca em outro destino da viagem. ` +
          (ctx.day.startingCity && !mesmaCidade(ctx.day.startingCity, ctx.day.plannedCity)
            ? `A primeira atividade é UMA transição de ${ctx.day.startingCity} para ${ctx.day.plannedCity} (from_city, to_city); depois só paradas em ${ctx.day.plannedCity}. `
            : 'Não inclua transição neste dia. ') +
          'Cada location.name é um lugar que existe nessa cidade. '
        : // KAN-202: sem cidade planejada, o dia pode misturar cidades, com a troca marcada por transição.
          'Um dia pode ter paradas em mais de uma cidade (ex.: manhã numa cidade, deslocamento e tarde na seguinte). ' +
          'Cada parada fica na cidade indicada em city e cada location.name é um lugar que existe nessa cidade. ' +
          'Ao mudar de cidade dentro do dia, inclua UMA atividade de transição (from_city, to_city) antes das paradas da nova cidade. ') +
      'Não alterne entre cidades no mesmo dia e não use o mesmo horário para duas atividades; deixe tempo de deslocamento entre elas.',
    // KAN-153 (retrabalho): teto por ritmo, imposto também no pós-processamento.
    `Ritmo ${normalizarRitmo(ctx.pace)}: no máximo ${tetoParadasPorDia(normalizarRitmo(ctx.pace))} atividades por dia que não sejam transição; procure chegar perto desse número. ` +
      'Não crie transição dentro da mesma cidade: transição só existe quando from_city e to_city são cidades diferentes.',
    `Inclua no mínimo ${MIN_ATIVIDADES_POR_DIA} atividades que não sejam transição, distribuídas pelo dia (manhã, tarde e noite), mesmo no último dia.`,
    // KAN-192 (retrabalho AC-O5): sem nome real o Google não acha foto nem coordenadas.
    'Em cada atividade que não seja transição, location.name é o nome próprio e real de um lugar que existe no Google Maps ' +
      // KAN-153 (QA 10564): o exemplo antigo («Cervejaria Ramiro», de Lisboa) era copiado pelo modelo para o Porto.
      'na cidade daquela parada (o nome que aparece no Google Maps), sem verbos nem refeição («Jantar no…»). ' +
      'Não crie atividades genéricas (chegada, check-in no hotel, «restaurante típico», «tempo livre»): escolha um lugar concreto.',
    'Não repita títulos de previous_days_summary. Não inclua place_id.',
    JSON.stringify(dayData),
  ]
    .filter(Boolean)
    .join('\n\n');
  return [{ role: 'user', content: user }];
}

export function payloadTemDistribuicaoFixa(texto: string): boolean {
  return /day_distribution_hint|suggested_primary_destination_for_this_day|suggested_primary_destination/i.test(
    texto,
  );
}

export function dicaDisneyland(notes: string, dayNumber: number, totalDays: number): string | null {
  const notesTrim = notes.trim();
  if (!notesTrim || totalDays < 1) return null;
  if (!/\b(disney|disneyland|parque\s*disney|walt\s*disney)\b/iu.test(notesTrim)) return null;
  if (dayNumber !== diaExcursaoDedicada(totalDays)) return null;
  return (
    'FOCO OBRIGATÓRIO DESTE DIA: o viajante pediu dedicar um dia inteiro à Disneyland Paris (Marne-la-Vallée). ' +
    'Monte o roteiro em torno de deslocamento ida/volta (ex.: RER A até Marne-la-Vallée – Chessy) e permanência no parque com horários e durações realistas. ' +
    'Não substitua este dia por museus ou roteiro só no centro de Paris.'
  );
}

export function diaExcursaoDedicada(totalDays: number): number {
  if (totalDays <= 1) return 1;
  if (totalDays === 2) return 2;
  if (totalDays === 3) return 2;
  return Math.max(2, Math.min(totalDays - 1, Math.round(totalDays / 2)));
}

export function fallbackDiaLivre(city: string, destino: string): AtividadeValida[] {
  const cidade = city || destino || 'o destino';
  return [
    {
      time: '09:00',
      title: `Dia livre`,
      description: `Dia livre para explorar ${cidade}.`,
      city: cidade,
      style: 'outros',
      durationMinutes: 180,
      estimatedCost: null,
      tips: [],
      locationName: null,
      locationAddress: null,
      locationLat: null,
      locationLng: null,
      transition: false,
      fromCity: null,
      toCity: null,
      transportMode: null,
    },
  ];
}

export function duracaoEmMinutos(valor: unknown): number | null {
  if (typeof valor === 'number' && Number.isFinite(valor) && valor > 0) return Math.round(valor);
  const t = texto(valor);
  if (!t) return null;
  const h = t.match(/(\d+)\s*h/i);
  const m = t.match(/(\d+)\s*m/i);
  const soNumero = t.match(/^(\d+)$/);
  const minutos = (h ? Number(h[1]) * 60 : 0) + (m ? Number(m[1]) : soNumero && !h ? Number(soNumero[1]) : 0);
  return minutos > 0 ? minutos : null;
}

export function datasCorridas(startDate: string | null, totalDias: number): (string | null)[] {
  return Array.from({ length: totalDias }, (_, i) => (startDate ? somarData(startDate, i) : null));
}

export function somarData(iso: string, dias: number): string {
  const data = new Date(`${iso.slice(0, 10)}T00:00:00Z`);
  data.setUTCDate(data.getUTCDate() + dias);
  return data.toISOString().slice(0, 10);
}

function extrairJson(texto: string): string {
  const aparado = texto.trim();
  const cercaJson = aparado.match(/```json\s*([\s\S]*?)\s*```/i);
  if (cercaJson) return cercaJson[1].trim();
  const cerca = aparado.match(/```\s*([\s\S]*?)\s*```/);
  if (cerca) return cerca[1].trim();
  const objeto = aparado.match(/\{[\s\S]*\}/);
  return objeto ? objeto[0] : aparado;
}

function eTransicao(item: Record<string, unknown>): boolean {
  const tipo = texto(item.type ?? item.kind)?.toLowerCase();
  return tipo === 'transition' || tipo === 'transicao' || tipo === 'transporte';
}

function normalizarHorario(valor: unknown): string | null {
  const t = texto(valor);
  if (!t) return null;
  const hhmm = t.length >= 5 ? t.slice(0, 5) : t;
  return HORARIO.test(hhmm) ? hhmm : null;
}

function coordenadasDe(
  location: unknown,
): { lat: number; lng: number } | null | 'invalido' {
  if (location == null || typeof location !== 'object') return null;
  const loc = location as Record<string, unknown>;
  const coords = (loc.coordinates && typeof loc.coordinates === 'object' ? loc.coordinates : loc) as Record<
    string,
    unknown
  >;
  const lat = coords.lat ?? coords.latitude;
  const lng = coords.lng ?? coords.lon ?? coords.longitude;
  if (lat == null && lng == null) return null;
  const nLat = typeof lat === 'number' ? lat : typeof lat === 'string' && lat.trim() !== '' ? Number(lat) : NaN;
  const nLng = typeof lng === 'number' ? lng : typeof lng === 'string' && lng.trim() !== '' ? Number(lng) : NaN;
  if (!Number.isFinite(nLat) || !Number.isFinite(nLng)) return 'invalido';
  return { lat: nLat, lng: nLng };
}


function dicasDe(valor: unknown): string[] {
  if (!Array.isArray(valor)) return [];
  return valor.map((d) => texto(d)).filter((d): d is string => !!d).slice(0, 8);
}

function texto(valor: unknown): string | null {
  if (typeof valor !== 'string') return null;
  const t = valor.trim();
  return t ? t : null;
}

function normalizarTitulo(titulo: string): string {
  return titulo
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

/** KAN-191 AC-O1: mínimo de paradas (não-transição) por dia. */
export const MIN_ATIVIDADES_POR_DIA = 3;

export function contarAtividadesReais(atividades: AtividadeValida[]): number {
  return atividades.filter((a) => !a.transition).length;
}

/** Pedido de complemento quando o dia veio abaixo do mínimo (retry único). */
export function mensagemDeComplemento(
  atuais: AtividadeValida[],
  titulosProibidos: string[],
  minimo = MIN_ATIVIDADES_POR_DIA,
): string {
  const faltam = Math.max(1, minimo - contarAtividadesReais(atuais));
  const usados = [...new Set([...titulosProibidos, ...atuais.map((a) => a.title)])];
  return [
    `O dia ficou com menos de ${minimo} atividades válidas. Devolva JSON com activities contendo pelo menos ${faltam} atividade(s) NOVA(S), não transição, na mesma cidade, com horários livres neste dia.`,
    `Títulos proibidos (já usados): ${usados.join(' | ') || 'nenhum'}.`,
  ].join('\n');
}

/** Junta atividades sem repetir títulos (nem os anteriores) e ordena por horário. */
export function juntarAtividades(
  atuais: AtividadeValida[],
  novas: AtividadeValida[],
  titulosAnteriores: string[],
): AtividadeValida[] {
  const usados = new Set([...titulosAnteriores, ...atuais.map((a) => a.title)].map(normalizarTitulo));
  const extra: AtividadeValida[] = [];
  for (const a of novas) {
    const chave = normalizarTitulo(a.title);
    if (usados.has(chave)) continue;
    usados.add(chave);
    extra.push(a);
  }
  return [...atuais, ...extra].sort((a, b) => a.time.localeCompare(b.time));
}

const HORARIOS_COMPLEMENTO = ['10:00', '15:00', '19:30', '12:30', '17:00'];

/**
 * Último recurso: completa o dia até o mínimo com blocos livres na cidade do dia,
 * em horários ainda não usados. Não substitui atividades da IA.
 */
export function completarAteMinimo(
  atividades: AtividadeValida[],
  city: string,
  minimo = MIN_ATIVIDADES_POR_DIA,
): AtividadeValida[] {
  const cidade = city || 'o destino';
  const resultado = [...atividades];
  const horas = new Set(resultado.map((a) => a.time));
  const rotulos = ['manhã', 'tarde', 'noite', 'fim da manhã', 'fim da tarde'];
  let i = 0;
  while (contarAtividadesReais(resultado) < minimo && i < HORARIOS_COMPLEMENTO.length) {
    const time = HORARIOS_COMPLEMENTO[i];
    const rotulo = rotulos[i];
    i += 1;
    if (horas.has(time)) continue;
    horas.add(time);
    // KAN-189: o bloco livre fica na cidade em que o viajante está naquele horário.
    const cidadeDoBloco = normalizarNomeCidadePtBr(cidadeNoHorario(resultado, time, cidade));
    resultado.push({
      ...fallbackDiaLivre(cidadeDoBloco, cidadeDoBloco)[0],
      time,
      title: `Tempo livre em ${cidadeDoBloco} (${rotulo})`,
      description: `Tempo livre para explorar ${cidadeDoBloco} ao seu ritmo.`,
      durationMinutes: 90,
    });
  }
  return resultado.sort((a, b) => a.time.localeCompare(b.time));
}

/**
 * KAN-194 (retrabalho AC-O2): uma parada é transição quando tem style transporte
 * com origem e destino, ou quando liga duas cidades diferentes (from_city ≠ to_city).
 * Usado na validação, no GET, no SSE e para não «resolver» a transição como lugar.
 */
export function eParadaTransicao(parada: {
  style?: string | null;
  from_city?: string | null;
  to_city?: string | null;
}): boolean {
  const de = (parada.from_city ?? '').trim();
  const para = (parada.to_city ?? '').trim();
  if (!de || !para) return false;
  if ((parada.style ?? '').trim().toLowerCase() === 'transporte') return true;
  const norma = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  return norma(de) !== norma(para);
}
