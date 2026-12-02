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
  const alvo = alvoParadasPorDia(ritmo);
  const teto = tetoParadasPorDia(ritmo);
  const porDiaFinal = Math.min(alvo, teto);
  const usados = new Set<string>();
  const plano: ParadaPlanejada[] = [];

  for (let i = 0; i < porDia.length; i += 1) {
    const destino = porDia[i];
    const dayNumber = i + 1;
    if (!destino?.cityId) continue;

    const ordenados = ordenarPorBairro(candidatosPorCidade.get(destino.cityId) ?? []);
    const escolhidas: CandidatoParada[] = [];
    for (const c of ordenados) {
      if (escolhidas.length >= porDiaFinal) break;
      if (c.placeId && usados.has(c.placeId)) continue;
      if (c.placeId) usados.add(c.placeId);
      escolhidas.push(c);
    }

    const horarios = horariosDoDia(escolhidas.length);
    escolhidas.forEach((c, ordem) => {
      plano.push({
        dayNumber,
        destinationId: destino.id,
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
 */
export function redistribuirParadasSugeridas(entrada: {
  dias: number;
  ritmo: Ritmo;
  destinos: DestinoViagem[];
  stops: { dayNumber?: number; title: string; cityName?: string | null }[];
}): ParadaPlanejada[] {
  const { dias, ritmo, destinos, stops } = entrada;
  if (dias <= 0 || stops.length === 0) return [];

  const teto = tetoParadasPorDia(ritmo);
  const porDia = atribuirDestinosAosDias(dias, destinos);
  const destinosPorNome = new Map(
    destinos
      .filter((d) => d.cityName)
      .map((d) => [d.cityName!.trim().toLowerCase(), d] as const),
  );

  const filas = new Map<number, { title: string; cityName: string | null }[]>();
  for (let d = 1; d <= dias; d += 1) filas.set(d, []);

  const sobras: { title: string; cityName: string | null }[] = [];

  for (const stop of stops) {
    const title = stop.title.trim();
    if (!title) continue;
    const cityName = stop.cityName?.trim() || null;
    const cityKey = cityName?.toLowerCase() ?? null;
    const destinoMatch = cityKey ? destinosPorNome.get(cityKey) : undefined;

    if (destinoMatch) {
      const colocado = colocarEmDiaDaCidade(filas, porDia, destinoMatch.id, teto, { title, cityName });
      if (!colocado) sobras.push({ title, cityName });
      continue;
    }

    if (cityName) {
      // Passeio de dia inteiro: primeiro dia ainda sem paradas ou com a mesma cidade.
      const diaPasseio = escolherDiaPasseio(filas, porDia, cityName, teto);
      if (diaPasseio != null) {
        filas.get(diaPasseio)!.push({ title, cityName });
      } else {
        sobras.push({ title, cityName });
      }
      continue;
    }

    // Sem cidade: respeita dayNumber se couber; senão round-robin.
    const pedido = Number(stop.dayNumber);
    if (Number.isFinite(pedido) && pedido >= 1 && pedido <= dias && (filas.get(pedido)?.length ?? 0) < teto) {
      filas.get(pedido)!.push({ title, cityName: null });
    } else {
      sobras.push({ title, cityName: null });
    }
  }

  for (const item of sobras) {
    const dia = proximoDiaComVaga(filas, dias, teto);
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
        placeId: null,
        title: item.title.slice(0, 120),
        sortOrder: ordem,
        startTime: horarios[ordem],
        durationMinutes: DURACAO_PADRAO_MIN,
      });
    });
  }
  return plano;
}

function colocarEmDiaDaCidade(
  filas: Map<number, { title: string; cityName: string | null }[]>,
  porDia: (DestinoViagem | null)[],
  destinationId: string,
  teto: number,
  item: { title: string; cityName: string | null },
): boolean {
  for (let i = 0; i < porDia.length; i += 1) {
    if (porDia[i]?.id !== destinationId) continue;
    const dayNumber = i + 1;
    const fila = filas.get(dayNumber)!;
    if (fila.length >= teto) continue;
    // Não misturar outra cidade no mesmo dia.
    if (fila.some((p) => p.cityName && item.cityName && p.cityName.toLowerCase() !== item.cityName.toLowerCase())) {
      continue;
    }
    fila.push(item);
    return true;
  }
  return false;
}

function escolherDiaPasseio(
  filas: Map<number, { title: string; cityName: string | null }[]>,
  porDia: (DestinoViagem | null)[],
  cityName: string,
  teto: number,
): number | null {
  const key = cityName.toLowerCase();
  // Preferir dia que já seja «passeio» dessa cidade.
  for (let i = 0; i < porDia.length; i += 1) {
    const dayNumber = i + 1;
    const fila = filas.get(dayNumber)!;
    if (fila.length === 0) continue;
    if (fila.every((p) => p.cityName?.toLowerCase() === key) && fila.length < teto) return dayNumber;
  }
  // Senão, dia ainda vazio (dia próprio / dia inteiro).
  for (let i = 0; i < porDia.length; i += 1) {
    const dayNumber = i + 1;
    if ((filas.get(dayNumber)?.length ?? 0) === 0) return dayNumber;
  }
  return null;
}

function proximoDiaComVaga(
  filas: Map<number, { title: string; cityName: string | null }[]>,
  dias: number,
  teto: number,
): number | null {
  let melhor: number | null = null;
  let menor = Number.POSITIVE_INFINITY;
  for (let d = 1; d <= dias; d += 1) {
    const n = filas.get(d)?.length ?? 0;
    if (n >= teto) continue;
    if (n < menor) {
      menor = n;
      melhor = d;
    }
  }
  return melhor;
}
