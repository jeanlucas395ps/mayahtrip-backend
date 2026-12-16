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
  /** KAN-202: cidade da própria parada (pode diferir do overnight do dia). */
  cityName?: string | null;
}

type ItemFila = { title: string; cityName: string | null; placeId: string | null; durationMinutes?: number };

const HORARIOS = [
  '09:00', '10:30', '12:00', '14:00', '15:30', '17:30',
  '18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00', '21:30',
] as const;
const DURACAO_PADRAO_MIN = 90;

/** Normaliza aliases PT/EN enviados pelo app (pace livre ≤40). Default = equilibrado. */
export function normalizarRitmo(pace?: string | null): Ritmo {
  const v = (pace ?? '').trim().toLowerCase();
  if (!v) return 'equilibrado';
  if (/^(tranquilo|calm[oa]?|leve|relaxed|chill|easy)$/.test(v)) return 'tranquilo';
  if (/^(intenso|intense|packed|cheio|full)$/.test(v)) return 'intenso';
  if (/^(equilibrado|balanced|moderate|moderado|medio|médio|normal|default)$/.test(v)) return 'equilibrado';
  return 'equilibrado';
}

/**
 * Teto por dia (KAN-282).
 * Tranquilo 6, salvo parada que ocupe boa parte do dia.
 * Moderado/equilibrado 10. Intenso 14, quando o dia comportar.
 */
export function tetoParadasPorDia(ritmo: Ritmo): number {
  if (ritmo === 'tranquilo') return 6;
  if (ritmo === 'intenso') return 14;
  return 10;
}

/** Alvo de geração. Igual ao teto; o intenso não é preenchido à força se faltarem lugares. */
export function alvoParadasPorDia(ritmo: Ritmo): number {
  return tetoParadasPorDia(ritmo);
}

/** Parada que ocupa boa parte do dia (meio período ou mais). No tranquilo, o dia fica mais curto. */
export const DURACAO_DIA_LONGO_MIN = 180;

const APELIDOS_CIDADE: Record<string, string> = {
  roma: 'rome',
  rome: 'roma',
  lisboa: 'lisbon',
  lisbon: 'lisboa',
  veneza: 'venice',
  venice: 'veneza',
  florenca: 'florence',
  florence: 'florenca',
  milao: 'milan',
  milan: 'milao',
  napoles: 'naples',
  naples: 'napoles',
  viena: 'vienna',
  vienna: 'viena',
  munique: 'munich',
  munich: 'munique',
  colonia: 'cologne',
  cologne: 'colonia',
  praga: 'prague',
  prague: 'praga',
  atenas: 'athens',
  athens: 'atenas',
  toquio: 'tokyo',
  tokyo: 'toquio',
  pequim: 'beijing',
  beijing: 'pequim',
  moscu: 'moscow',
  moscow: 'moscu',
  'nova york': 'new york',
  'new york': 'nova york',
};

/** Roma/Rome e o nome gravado na viagem contam como a mesma cidade. */
export function mesmaCidade(a: string | null | undefined, b: string | null | undefined): boolean {
  const na = normalizarChaveLugar(a ?? '');
  const nb = normalizarChaveLugar(b ?? '');
  if (!na || !nb) return false;
  if (na === nb) return true;
  return APELIDOS_CIDADE[na] === nb || APELIDOS_CIDADE[nb] === na;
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
    if (cidadeKey && c.cityName && !mesmaCidade(cityName, c.cityName)) continue;
    return c.placeId;
  }
  return null;
}

/**
 * Sugestão de overnight/destino «base» por dia (proporcional).
 * KAN-202: é só uma preferência (overnight opcional), nunca a cidade exclusiva do dia:
 * o planejador do catálogo mistura cidades no dia de troca e a redistribuição respeita o dia pedido pela IA.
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

function hmToMinutos(hm: string): number {
  const [h = 0, m = 0] = hm.split(':').map(Number);
  return h * 60 + m;
}

function minutosParaHm(total: number): string {
  const t = Math.min(total, 23 * 60 + 59);
  const h = Math.floor(t / 60);
  const m = t % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

/**
 * KAN-333: agenda sequencialmente, somando duração real + deslocamento estimado.
 * Substitui o template fixo que ignorava durationMinutes e causava sobreposições.
 */
export function agendarHorarios(
  paradas: { durationMinutes?: number | null }[],
  primeiroHorario = '09:00',
  deslocamentoMin = 15,
): string[] {
  if (paradas.length === 0) return [];
  const result: string[] = [];
  let cursor = hmToMinutos(primeiroHorario);
  for (const p of paradas) {
    result.push(minutosParaHm(cursor));
    const dur = Number(p.durationMinutes);
    cursor += (Number.isFinite(dur) && dur > 0 ? dur : DURACAO_PADRAO_MIN) + deslocamentoMin;
  }
  return result;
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
 * Planeja paradas a partir do catálogo: N dias, ritmo, placeId real ou null.
 * KAN-202: o overnight é preferência; no dia de troca de cidade a manhã fica na cidade de partida.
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

  const poolDaCidade = (cityId: string | null | undefined): CandidatoParada[] =>
    cityId ? ordenarPorBairro(candidatosPorCidade.get(cityId) ?? []) : [];
  const poolDoDia = (i: number): CandidatoParada[] => poolDaCidade(porDia[i]?.cityId);
  /** KAN-202: cidade de partida quando o dia é de troca (overnight anterior ≠ overnight do dia). */
  const cidadePartida = (i: number): string | null => {
    if (i <= 0) return null;
    const antes = porDia[i - 1]?.cityId ?? null;
    const agora = porDia[i]?.cityId ?? null;
    return antes && agora && antes !== agora ? antes : null;
  };

  const pegarNovo = (dayIdx: number): CandidatoParada | null => {
    const partida = cidadePartida(dayIdx);
    const temManhaNaPartida = partida != null && slots[dayIdx].some((s) => s.cityId === partida);
    const pool = partida && !temManhaNaPartida ? [...poolDaCidade(partida), ...poolDoDia(dayIdx)] : poolDoDia(dayIdx);
    for (const c of pool) {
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
    const horarios = agendarHorarios(escolhidas.map(() => ({ durationMinutes: DURACAO_PADRAO_MIN })));
    escolhidas.forEach((c, ordem) => {
      plano.push({
        dayNumber,
        destinationId: destino?.id ?? null,
        placeId: c.placeId,
        title: c.title,
        sortOrder: ordem,
        startTime: horarios[ordem],
        durationMinutes: DURACAO_PADRAO_MIN,
        cityName: c.cityName ?? destino?.cityName ?? null,
      });
    });
  }

  return plano;
}

/**
 * Redistribui sugestões (ex. OpenAI) pelos dias respeitando ritmo.
 * Prefere dias cujo overnight coincide com a cidade da parada; KAN-202 permite misturar cidades no mesmo dia.
 * Espalha pelo alvo (dias vazios primeiro); não despeja tudo no primeiro dia até o teto.
 * Com `candidatosCatalogo`, tenta anexar placeId por nome+cidade normalizados.
 */
export function redistribuirParadasSugeridas(entrada: {
  dias: number;
  ritmo: Ritmo;
  destinos: DestinoViagem[];
  stops: { dayNumber?: number; title: string; cityName?: string | null; placeId?: string | null; durationMinutes?: number | null }[];
  candidatosCatalogo?: CandidatoParada[];
}): ParadaPlanejada[] {
  const { dias, ritmo, destinos, stops, candidatosCatalogo = [] } = entrada;
  if (dias <= 0 || stops.length === 0) return [];

  const teto = tetoParadasPorDia(ritmo);
  const alvo = Math.min(alvoParadasPorDia(ritmo), teto);
  const porDia = atribuirDestinosAosDias(dias, destinos);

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
    const duracao = Number(stop.durationMinutes);
    const item: ItemFila = {
      title,
      cityName,
      placeId,
      durationMinutes: Number.isFinite(duracao) && duracao > 0 ? duracao : undefined,
    };
    const destinoMatch = cityName ? destinos.find((d) => mesmaCidade(cityName, d.cityName)) : undefined;
    const pedido = Number(stop.dayNumber);
    const pedidoValido = Number.isFinite(pedido) && pedido >= 1 && pedido <= dias;

    // KAN-202 (QA 11056): o dia pedido pela IA vale mesmo que a cidade não seja o overnight do dia,
    // quando é a cidade vizinha na viagem (dia de troca: manhã em Budapeste, tarde em Viena).
    // Paradas da própria cidade continuam espalhadas pelos dias dela (KAN-153/282).
    const overnightPedido = pedidoValido ? porDia[pedido - 1] : null;
    const cidadeVizinha =
      !!destinoMatch &&
      !!overnightPedido &&
      overnightPedido.id !== destinoMatch.id &&
      (porDia[pedido - 2]?.id === destinoMatch.id || porDia[pedido]?.id === destinoMatch.id);
    if (cidadeVizinha && (filas.get(pedido)?.length ?? 0) < alvo) {
      filas.get(pedido)!.push(item);
      continue;
    }

    if (destinoMatch) {
      // KAN-282 (QA 11123): sem vaga nos dias da própria cidade, a parada sai; nunca vai para o dia de outra cidade.
      colocarEmDiaDaCidade(filas, porDia, destinoMatch.id, alvo, teto, item);
      continue;
    }

    if (cityName) {
      const diaPasseio = escolherDiaPasseio(filas, porDia, cityName, alvo, teto);
      if (diaPasseio != null) filas.get(diaPasseio)!.push(item);
      continue;
    }

    if (pedidoValido && (filas.get(pedido)?.length ?? 0) < teto) {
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

  completarComCatalogoDaCidade(filas, porDia, alvo, candidatosCatalogo);

  if (ritmo === 'tranquilo') encurtarDiaComParadaLonga(filas);

  // KAN-334: deduplica placeId e título normalizado entre dias antes de emitir o plano
  const usadosPlaceId = new Set<string>();
  const usadosTitulo = new Set<string>();
  for (const [dayNumber, lista] of filas) {
    filas.set(
      dayNumber,
      lista.filter((item) => {
        if (item.placeId && usadosPlaceId.has(item.placeId)) return false;
        const chave = normalizarChaveLugar(item.title);
        if (usadosTitulo.has(chave)) return false;
        if (item.placeId) usadosPlaceId.add(item.placeId);
        usadosTitulo.add(chave);
        return true;
      }),
    );
  }

  const plano: ParadaPlanejada[] = [];
  for (let dayNumber = 1; dayNumber <= dias; dayNumber += 1) {
    const lista = filas.get(dayNumber) ?? [];
    const destino = porDia[dayNumber - 1];
    const horarios = agendarHorarios(lista);
    lista.forEach((item, ordem) => {
      plano.push({
        dayNumber,
        destinationId: destino?.id ?? null,
        placeId: item.placeId,
        title: item.title.slice(0, 120),
        sortOrder: ordem,
        startTime: horarios[ordem],
        durationMinutes: item.durationMinutes ?? DURACAO_PADRAO_MIN,
        cityName: item.cityName,
      });
    });
  }
  return plano;
}

/** Tranquilo fica em menos paradas quando uma delas ocupa boa parte do dia. */
function encurtarDiaComParadaLonga(filas: Map<number, ItemFila[]>): void {
  for (const [dia, lista] of filas) {
    if (!lista.some((item) => (item.durationMinutes ?? 0) >= DURACAO_DIA_LONGO_MIN)) continue;
    const longas = lista.filter((item) => (item.durationMinutes ?? 0) >= DURACAO_DIA_LONGO_MIN);
    const curtas = lista.filter((item) => (item.durationMinutes ?? 0) < DURACAO_DIA_LONGO_MIN);
    filas.set(dia, [...longas, ...curtas].slice(0, Math.max(longas.length, 3)));
  }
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

  // Preferir overnight da cidade; misturar cidades no dia é permitido (KAN-202).
  for (const dayNumber of diasCidade) {
    const fila = filas.get(dayNumber)!;
    if (fila.length >= alvo) continue;
    fila.push(item);
    return true;
  }
  for (const dayNumber of diasCidade) {
    const fila = filas.get(dayNumber)!;
    if (fila.length >= teto) continue;
    fila.push(item);
    return true;
  }
  return false;
}

function escolherDiaPasseio(
  filas: Map<number, ItemFila[]>,
  porDia: (DestinoViagem | null)[],
  _cityName: string,
  alvo: number,
  teto: number,
): number | null {
  // Espalha: o dia mais vazio, sem encher o primeiro até o alvo.
  const candidato = (limite: number): number | null => {
    let melhor: number | null = null;
    let menor = Number.POSITIVE_INFINITY;
    for (let i = 0; i < porDia.length; i += 1) {
      const n = filas.get(i + 1)?.length ?? 0;
      if (n < limite && n < menor) {
        menor = n;
        melhor = i + 1;
      }
    }
    return melhor;
  };
  return candidato(alvo) ?? candidato(teto);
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

/**
 * KAN-282 (QA 11123): dia abaixo do alvo completa com lugares do catálogo da cidade daquele dia
 * (ex.: a IA não sugeriu nada de Paris, mas os dias 6 e 7 são de Paris). Nunca usa lugar de outra cidade.
 */
function completarComCatalogoDaCidade(
  filas: Map<number, ItemFila[]>,
  porDia: (DestinoViagem | null)[],
  alvo: number,
  candidatosCatalogo: CandidatoParada[],
): void {
  if (candidatosCatalogo.length === 0) return;
  const usadosPlaceId = new Set<string>();
  const usadosTitulo = new Set<string>();
  for (const lista of filas.values()) {
    for (const item of lista) {
      if (item.placeId) usadosPlaceId.add(item.placeId);
      usadosTitulo.add(normalizarChaveLugar(item.title));
    }
  }
  for (const [dia, lista] of filas) {
    const destino = porDia[dia - 1];
    if (!destino) continue;
    for (const candidato of candidatosCatalogo) {
      if (lista.length >= alvo) break;
      if (!candidato.placeId) continue;
      const daCidade =
        (!!destino.cityId && candidato.cityId === destino.cityId) ||
        (!!destino.cityName && mesmaCidade(candidato.cityName, destino.cityName));
      if (!daCidade) continue;
      const chave = normalizarChaveLugar(candidato.title);
      if (usadosPlaceId.has(candidato.placeId) || usadosTitulo.has(chave)) continue;
      usadosPlaceId.add(candidato.placeId);
      usadosTitulo.add(chave);
      lista.push({ title: candidato.title, cityName: candidato.cityName ?? destino.cityName ?? null, placeId: candidato.placeId });
    }
  }
}

/**
 * KAN-282 (QA 11123): instrução do prompt de títulos. O teto vem de tetoParadasPorDia (sem número fixo)
 * e cada dia leva a cidade em que o viajante está. Transição entre cidades não conta no teto (Jean, 05/12).
 */
export function instrucaoTitulosSugeridos(entrada: { dias: number; ritmo: Ritmo; cidadesPorDia: (string | null)[] }): string {
  const { dias, ritmo, cidadesPorDia } = entrada;
  const teto = tetoParadasPorDia(ritmo);
  const plano = cidadesPorDia
    .map((cidade, i) => (cidade ? 'Dia ' + (i + 1) + ': ' + cidade : null))
    .filter((linha): linha is string => !!linha);
  return (
    'Distribua pelos ' + dias + ' dias (cada dia 1..' + dias + ' com paradas). ' +
    'Ritmo ' + ritmo + ': no máximo ' + teto + ' paradas por dia (mire perto disso); a transição entre cidades não conta nesse limite. ' +
    (plano.length > 0
      ? 'Cidade de cada dia: ' + plano.join('; ') + '. As paradas de cada dia são da cidade daquele dia, inclusive a última cidade da viagem. '
      : '')
  );
}
