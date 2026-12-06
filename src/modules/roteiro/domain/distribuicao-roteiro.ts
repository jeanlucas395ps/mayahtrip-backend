/** Ritmos do assistente (BUSINESS/14 · KAN-153). */
export type Ritmo = 'tranquilo' | 'equilibrado' | 'intenso';

export interface DestinoViagem {
  id: string;
  cityId: string | null;
  cityName: string | null;
}

export interface CandidatoParada {
  /** null quando não há match no catálogo — nunca inventar UUID. */
  placeId: string | null;
  title: string;
  cityId?: string | null;
  cityName?: string | null;
  neighborhood?: string | null;
}

export interface ParadaPlanejada {
  dayNumber: number;
  destinationId: string | null;
  placeId: string | null;
  title: string;
  sortOrder: number;
  startTime: string;
  durationMinutes: number;
}

type ItemFila = { title: string; cityName: string | null; placeId: string | null };

const HORARIOS = ['09:00', '10:30', '12:00', '14:00', '15:30', '17:30'] as const;
const DURACAO_PADRAO_MIN = 90;

/** Normaliza aliases PT/EN enviados pelo app (pace livre ≤40). Default = equilibrado. */
export function normalizarRitmo(pace?: string | null): Ritmo {
  const v = (pace ?? '').trim().toLowerCase();
  if (!v) return 'equilibrado';
  if (/^(tranquilo|calm[oa]?|leve|relaxed|chill|easy)$/.test(v)) return 'tranquilo';
  if (/^(intenso|intense|packed|cheio|full)$/.test(v)) return 'intenso';
  if (/^(equilibrado|balanced|moderate|medio|médio|normal|default)$/.test(v)) return 'equilibrado';
  return 'equilibrado';
}

/**
 * Teto verificável por dia.
 * Tranquilo ≤ 3 (AC-O3). Equilibrado ≤ 6 (AC-O1). Intenso: orientação ~6, sem teto inventado.
 */
export function tetoParadasPorDia(ritmo: Ritmo): number {
  if (ritmo === 'tranquilo') return 3;
  return 6;
}

/** Alvo de geração (~orientação de produto). Equilibrado ~4–5; Intenso ~6; Tranquilo 3. */
export function alvoParadasPorDia(ritmo: Ritmo): number {
  if (ritmo === 'tranquilo') return 3;
  if (ritmo === 'intenso') return 6;
  return 5;
}

/**
 * Normaliza nome/cidade para match de catálogo (NFD → strip acentos → lower → trim).
 * SQL equivalente quando a extensão existir: lower(unaccent(...)).
 */
export function normalizarChaveLugar(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ');
}

/** Resolve placeId por nome (+ cidade quando houver) contra candidatos do catálogo. */
export function casarPlaceIdDoCatalogo(
  title: string,
  cityName: string | null | undefined,
  candidatos: CandidatoParada[],
): string | null {
  const tituloKey = normalizarChaveLugar(title);
  if (!tituloKey) return null;
  const cidadeKey = cityName ? normalizarChaveLugar(cityName) : null;

  for (const c of candidatos) {
    if (!c.placeId) continue;
    if (normalizarChaveLugar(c.title) !== tituloKey) continue;
    if (cidadeKey && c.cityName && normalizarChaveLugar(c.cityName) !== cidadeKey) continue;
    return c.placeId;
  }
  return null;
}

/**
 * 1 destino por dia; nunca mistura cidades no mesmo dia (AC-D1).
 * Distribuição proporcional: sobras vão para os primeiros destinos (cidade principal).
 */
export function atribuirDestinosAosDias<T extends DestinoViagem>(dias: number, destinos: T[]): (T | null)[] {
  if (dias <= 0) return [];
  if (destinos.length === 0) return Array.from({ length: dias }, () => null);
  if (destinos.length >= dias) return destinos.slice(0, dias);

  const base = Math.floor(dias / destinos.length);
  let resto = dias % destinos.length;
  const saida: (T | null)[] = [];
  for (const destino of destinos) {
    const n = base + (resto > 0 ? 1 : 0);
    if (resto > 0) resto -= 1;
    for (let i = 0; i < n; i += 1) saida.push(destino);
  }
  return saida;
}

/**
 * KAN-207: cidade do dia em bloco contíguo.
 * Se o destino tiver chegada e saída, a data do dia manda.
 * Senão, reparte os dias em fatias seguidas (nunca round-robin).
 */
export function idDestinoDoDia(
  indiceZero: number,
  data: string | null,
  totalDias: number,
  destinos: { id: string; arrivalDate?: string | null; departureDate?: string | null }[],
): string | null {
  if (totalDias <= 0 || destinos.length === 0 || indiceZero < 0 || indiceZero >= totalDias) return null;
  if (data) {
    const porData = destinos.find((d) => {
      const chegada = d.arrivalDate ?? null;
      const saida = d.departureDate ?? null;
      return !!chegada && !!saida && data >= chegada && data <= saida;
    });
    if (porData) return porData.id;
  }
  const blocos = atribuirDestinosAosDias(
    totalDias,
    destinos.map((d) => ({ id: d.id, cityId: null, cityName: null })),
  );
  return blocos[indiceZero]?.id ?? null;
}

export function horariosDoDia(quantidade: number): string[] {
  const n = Math.max(0, quantidade);
  return Array.from({ length: n }, (_, i) => HORARIOS[Math.min(i, HORARIOS.length - 1)]);
}

/** Ordena candidatos agrupando por bairro (quando existir) e depois pelo nome. */
export function ordenarPorBairro(candidatos: CandidatoParada[]): CandidatoParada[] {
  return [...candidatos].sort((a, b) => {
    const ba = (a.neighborhood ?? '').localeCompare(b.neighborhood ?? '', 'pt');
    if (ba !== 0) return ba;
    return a.title.localeCompare(b.title, 'pt');
  });
}

/**
 * Planeja paradas a partir do catálogo: N dias, ritmo, 1 cidade/dia, placeId real ou null.
 *
 * Distribuição:
 * 1) ≥1 parada/dia quando houver candidatos;
 * 2) preenche até o alvo em round-robin (dias mais vazios primeiro);
 * 3) reutiliza lugares só como último recurso para evitar dia vazio;
 * 4) nunca ultrapassa o teto do ritmo; total ≤ dias×teto.
 */
export function planejarParadasDoCatalogo(entrada: {
  dias: number;
  ritmo: Ritmo;
  destinos: DestinoViagem[];
  /** cityId → candidatos activos do catálogo. */
  candidatosPorCidade: Map<string, CandidatoParada[]>;
}): ParadaPlanejada[] {
  const { dias, ritmo, destinos, candidatosPorCidade } = entrada;
  if (dias <= 0) return [];

  const porDia = atribuirDestinosAosDias(dias, destinos);
  const alvo = Math.min(alvoParadasPorDia(ritmo), tetoParadasPorDia(ritmo));
  const usados = new Set<string>();
  const slots: CandidatoParada[][] = Array.from({ length: dias }, () => []);

  const poolDoDia = (i: number): CandidatoParada[] => {
    const destino = porDia[i];
    if (!destino?.cityId) return [];
    return ordenarPorBairro(candidatosPorCidade.get(destino.cityId) ?? []);
  };

  const pegarNovo = (dayIdx: number): CandidatoParada | null => {
    for (const c of poolDoDia(dayIdx)) {
      if (c.placeId && usados.has(c.placeId)) continue;
      if (c.placeId) usados.add(c.placeId);
      return c;
    }
    return null;
  };

  const pegarReuso = (dayIdx: number): CandidatoParada | null => {
    const pool = poolDoDia(dayIdx);
    if (pool.length === 0) return null;
    const noDia = new Set(slots[dayIdx].map((s) => s.placeId).filter((id): id is string => !!id));
    for (const c of pool) {
      if (c.placeId && noDia.has(c.placeId)) continue;
      return c;
    }
    return pool[0] ?? null;
  };

  // Fase 1: garantir ≥1 por dia com lugares ainda não usados.
  for (let i = 0; i < dias; i += 1) {
    if (!porDia[i]?.cityId) continue;
    const c = pegarNovo(i);
    if (c) slots[i].push(c);
  }

  // Fase 2: subir até o alvo, sempre nos dias mais vazios (evita encher o dia 1 e deixar os outros vazios).
  let progresso = true;
  while (progresso) {
    progresso = false;
    const ordem = Array.from({ length: dias }, (_, i) => i).sort((a, b) => slots[a].length - slots[b].length);
    for (const i of ordem) {
      if (!porDia[i]?.cityId) continue;
      if (slots[i].length >= alvo) continue;
      const c = pegarNovo(i);
      if (!c) continue;
      slots[i].push(c);
      progresso = true;
      break;
    }
  }

  // Fase 3: último recurso — reutilizar lugares só para dias ainda vazios.
  for (let i = 0; i < dias; i += 1) {
    if (!porDia[i]?.cityId) continue;
    if (slots[i].length > 0) continue;
    const c = pegarReuso(i);
    if (c) slots[i].push(c);
  }

  const plano: ParadaPlanejada[] = [];
  for (let i = 0; i < dias; i += 1) {
    const destino = porDia[i];
    const escolhidas = slots[i];
    const dayNumber = i + 1;
    const horarios = horariosDoDia(escolhidas.length);
    escolhidas.forEach((c, ordem) => {
      plano.push({
        dayNumber,
        destinationId: destino?.id ?? null,
        placeId: c.placeId,
        title: c.title,
        sortOrder: ordem,
        startTime: horarios[ordem],
        durationMinutes: DURACAO_PADRAO_MIN,
      });
    });
  }

  return plano;
}

/**
 * Redistribui sugestões (ex. OpenAI) pelos dias do período respeitando ritmo e AC-D1.
 * Cidade que é destino da viagem → dia(s) dessa cidade.
 * Cidade extra (passeio) → dia próprio / dia inteiro, sem misturar com a principal.
 * Espalha pelo alvo (dias vazios primeiro); não despeja tudo no primeiro dia até o teto.
 * Com `candidatosCatalogo`, tenta anexar placeId por nome+cidade normalizados.
 */
export function redistribuirParadasSugeridas(entrada: {
  dias: number;
  ritmo: Ritmo;
  destinos: DestinoViagem[];
  stops: { dayNumber?: number; title: string; cityName?: string | null; placeId?: string | null }[];
  candidatosCatalogo?: CandidatoParada[];
}): ParadaPlanejada[] {
  const { dias, ritmo, destinos, stops, candidatosCatalogo = [] } = entrada;
  if (dias <= 0 || stops.length === 0) return [];

  const teto = tetoParadasPorDia(ritmo);
  const alvo = Math.min(alvoParadasPorDia(ritmo), teto);
  const porDia = atribuirDestinosAosDias(dias, destinos);
  const destinosPorNome = new Map(
    destinos
      .filter((d) => d.cityName)
      .map((d) => [normalizarChaveLugar(d.cityName!), d] as const),
  );

  const filas = new Map<number, ItemFila[]>();
  for (let d = 1; d <= dias; d += 1) filas.set(d, []);

  const sobras: ItemFila[] = [];

  for (const stop of stops) {
    const title = stop.title.trim();
    if (!title) continue;
    const cityName = stop.cityName?.trim() || null;
    const placeId =
      stop.placeId ??
      casarPlaceIdDoCatalogo(title, cityName, candidatosCatalogo);
    const item: ItemFila = { title, cityName, placeId };
    const cityKey = cityName ? normalizarChaveLugar(cityName) : null;
    const destinoMatch = cityKey ? destinosPorNome.get(cityKey) : undefined;

    if (destinoMatch) {
      const colocado = colocarEmDiaDaCidade(filas, porDia, destinoMatch.id, alvo, teto, item);
      if (!colocado) sobras.push(item);
      continue;
    }

    if (cityName) {
      const diaPasseio = escolherDiaPasseio(filas, porDia, cityName, alvo, teto);
      if (diaPasseio != null) {
        filas.get(diaPasseio)!.push(item);
      } else {
        sobras.push(item);
      }
      continue;
    }

    const pedido = Number(stop.dayNumber);
    if (Number.isFinite(pedido) && pedido >= 1 && pedido <= dias && (filas.get(pedido)?.length ?? 0) < teto) {
      filas.get(pedido)!.push(item);
    } else {
      sobras.push(item);
    }
  }

  for (const item of sobras) {
    const dia = proximoDiaComVaga(filas, dias, alvo, teto);
    if (dia == null) break;
    filas.get(dia)!.push(item);
  }

  const plano: ParadaPlanejada[] = [];
  for (let dayNumber = 1; dayNumber <= dias; dayNumber += 1) {
    const lista = filas.get(dayNumber) ?? [];
    const destino = porDia[dayNumber - 1];
    const horarios = horariosDoDia(lista.length);
    lista.forEach((item, ordem) => {
      plano.push({
        dayNumber,
        destinationId: destino?.id ?? null,
        placeId: item.placeId,
        title: item.title.slice(0, 120),
        sortOrder: ordem,
        startTime: horarios[ordem],
        durationMinutes: DURACAO_PADRAO_MIN,
      });
    });
  }
  return plano;
}

function misturaCidade(fila: ItemFila[], item: ItemFila): boolean {
  return fila.some(
    (p) =>
      p.cityName &&
      item.cityName &&
      normalizarChaveLugar(p.cityName) !== normalizarChaveLugar(item.cityName),
  );
}

function colocarEmDiaDaCidade(
  filas: Map<number, ItemFila[]>,
  porDia: (DestinoViagem | null)[],
  destinationId: string,
  alvo: number,
  teto: number,
  item: ItemFila,
): boolean {
  const diasCidade: number[] = [];
  for (let i = 0; i < porDia.length; i += 1) {
    if (porDia[i]?.id !== destinationId) continue;
    diasCidade.push(i + 1);
  }
  diasCidade.sort((a, b) => (filas.get(a)?.length ?? 0) - (filas.get(b)?.length ?? 0));

  // Preferir dias vazios / abaixo do alvo antes de usar a folga até o teto.
  for (const dayNumber of diasCidade) {
    const fila = filas.get(dayNumber)!;
    if (fila.length >= alvo) continue;
    if (misturaCidade(fila, item)) continue;
    fila.push(item);
    return true;
  }
  for (const dayNumber of diasCidade) {
    const fila = filas.get(dayNumber)!;
    if (fila.length >= teto) continue;
    if (misturaCidade(fila, item)) continue;
    fila.push(item);
    return true;
  }
  return false;
}

function escolherDiaPasseio(
  filas: Map<number, ItemFila[]>,
  porDia: (DestinoViagem | null)[],
  cityName: string,
  alvo: number,
  teto: number,
): number | null {
  const key = normalizarChaveLugar(cityName);
  // Preferir dia que já seja «passeio» dessa cidade (ainda sob o alvo).
  for (let i = 0; i < porDia.length; i += 1) {
    const dayNumber = i + 1;
    const fila = filas.get(dayNumber)!;
    if (fila.length === 0) continue;
    if (fila.every((p) => p.cityName && normalizarChaveLugar(p.cityName) === key) && fila.length < alvo) {
      return dayNumber;
    }
  }
  for (let i = 0; i < porDia.length; i += 1) {
    const dayNumber = i + 1;
    const fila = filas.get(dayNumber)!;
    if (fila.length === 0) continue;
    if (fila.every((p) => p.cityName && normalizarChaveLugar(p.cityName) === key) && fila.length < teto) {
      return dayNumber;
    }
  }
  // Senão, dia ainda vazio (dia próprio / dia inteiro).
  for (let i = 0; i < porDia.length; i += 1) {
    const dayNumber = i + 1;
    if ((filas.get(dayNumber)?.length ?? 0) === 0) return dayNumber;
  }
  return null;
}

function proximoDiaComVaga(
  filas: Map<number, ItemFila[]>,
  dias: number,
  alvo: number,
  teto: number,
): number | null {
  let melhorAlvo: number | null = null;
  let menorAlvo = Number.POSITIVE_INFINITY;
  let melhorTeto: number | null = null;
  let menorTeto = Number.POSITIVE_INFINITY;

  for (let d = 1; d <= dias; d += 1) {
    const n = filas.get(d)?.length ?? 0;
    if (n < alvo && n < menorAlvo) {
      menorAlvo = n;
      melhorAlvo = d;
    }
    if (n < teto && n < menorTeto) {
      menorTeto = n;
      melhorTeto = d;
    }
  }
  return melhorAlvo ?? melhorTeto;
}
