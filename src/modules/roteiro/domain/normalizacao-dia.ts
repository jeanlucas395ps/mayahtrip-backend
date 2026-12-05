import type { AtividadeValida } from './geracao-dia';

/**
 * KAN-189 (retrabalho do QA): pós-processamento determinístico de um dia gerado pela IA.
 * Não depende do prompt. Garante que:
 *  - o dia tem uma cidade coerente: a cidade só muda por uma transição (real ou inserida);
 *  - paradas fora da cidade em que o viajante está naquele horário saem do dia;
 *  - os horários não se sobrepõem (nem no mesmo horário, nem pela duração).
 */

const ALIASES: Record<string, string> = {
  lisbon: 'lisboa',
  oporto: 'porto',
  rome: 'roma',
  florence: 'florenca',
  firenze: 'florenca',
  venice: 'veneza',
  venezia: 'veneza',
  milan: 'milao',
  milano: 'milao',
  naples: 'napoles',
  napoli: 'napoles',
  seville: 'sevilha',
  sevilla: 'sevilha',
  london: 'londres',
};

const INTERVALO_MINIMO_MIN = 30;
const DURACAO_MAXIMA_MIN = 480;

export function chaveCidade(cidade: string | null | undefined): string {
  const base = (cidade ?? '')
    .split(',')[0]
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
  return ALIASES[base] ?? base;
}

export function mesmaCidade(a: string | null | undefined, b: string | null | undefined): boolean {
  const ka = chaveCidade(a);
  const kb = chaveCidade(b);
  if (!ka || !kb) return false;
  return ka === kb || ka.startsWith(`${kb} `) || kb.startsWith(`${ka} `);
}

/** Usa o nome do destino da viagem quando a cidade da IA é o mesmo lugar escrito de outra forma. */
function canonica(cidade: string | null | undefined, destinos: string[]): string | null {
  const c = (cidade ?? '').trim();
  if (!c) return null;
  const destino = destinos.find((d) => mesmaCidade(d, c));
  return destino ?? c;
}

export function paraMinutos(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

export function deMinutos(minutos: number): string {
  const m = Math.max(0, Math.min(minutos, 23 * 60 + 59));
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
}

function ordenar(atividades: AtividadeValida[]): AtividadeValida[] {
  return atividades
    .map((a, i) => ({ a, i }))
    .sort((x, y) => x.a.time.localeCompare(y.a.time) || x.i - y.i)
    .map(({ a }) => a);
}

/** Transição de verdade: muda de cidade (from ≠ to). */
function mudaDeCidade(a: AtividadeValida): boolean {
  return a.transition && !!a.fromCity && !!a.toCity && !mesmaCidade(a.fromCity, a.toCity);
}

/** Cidade em que o viajante está no horário informado (para completar o dia). */
export function cidadeNoHorario(atividades: AtividadeValida[], time: string, padrao: string): string {
  const ordenadas = ordenar(atividades).filter(mudaDeCidade);
  if (ordenadas.length === 0) return padrao;
  let cidade = ordenadas[0].fromCity ?? padrao;
  for (const t of ordenadas) {
    if (t.time <= time) cidade = t.toCity ?? cidade;
  }
  return cidade;
}

/** Cidade em que o viajante termina o dia. */
export function cidadeFinalDoDia(atividades: AtividadeValida[], padrao: string | null): string | null {
  const ordenadas = ordenar(atividades);
  for (let i = ordenadas.length - 1; i >= 0; i -= 1) {
    const a = ordenadas[i];
    if (mudaDeCidade(a)) return a.toCity;
    if (!a.transition && a.city) return a.city;
  }
  return padrao;
}

export type OpcoesNormalizacao = {
  /** Cidade em que o viajante termina o dia anterior (null no dia 1). */
  cidadeInicial: string | null;
  /** Cidade declarada pela IA para o dia (campo `city` da resposta). */
  cidadeDoDia: string | null;
  destinos: string[];
};

export type DiaNormalizado = {
  atividades: AtividadeValida[];
  cidadeFinal: string | null;
  removidas: string[];
  transicaoInserida: boolean;
};

export function normalizarDia(brutas: AtividadeValida[], opcoes: OpcoesNormalizacao): DiaNormalizado {
  const { destinos } = opcoes;
  const removidas: string[] = [];
  const lista = ordenar(brutas).map((a) => ({
    ...a,
    city: canonica(a.city, destinos) ?? a.city,
    fromCity: canonica(a.fromCity, destinos),
    toCity: canonica(a.toCity, destinos),
  }));
  const inicial = canonica(opcoes.cidadeInicial, destinos);
  const declarada = canonica(opcoes.cidadeDoDia, destinos);
  const reais = lista.filter((a) => !a.transition);
  const temTransicao = lista.some(mudaDeCidade);

  let cidade: string | null;
  let inserir: string | null = null;
  if (temTransicao) {
    cidade = inicial ?? lista.find(mudaDeCidade)!.fromCity;
  } else {
    cidade = cidadeDoDiaSemTransicao(reais, inicial, declarada, destinos);
    if (inicial && cidade && !mesmaCidade(inicial, cidade)) inserir = cidade;
  }

  const resultado: AtividadeValida[] = [];
  let atual = inserir ? inicial : cidade;
  if (inserir && inicial) {
    resultado.push(transicaoSintetica(inicial, inserir, lista));
    atual = inserir;
  }
  for (const a of lista) {
    if (mudaDeCidade(a)) {
      const de = atual ?? a.fromCity!;
      if (mesmaCidade(de, a.toCity)) {
        // Já estamos no destino: a transição não muda nada, fica como a IA mandou.
        resultado.push(a);
        continue;
      }
      resultado.push({ ...a, fromCity: de });
      atual = a.toCity;
      continue;
    }
    if (a.transition) {
      resultado.push(a);
      continue;
    }
    if (!atual || mesmaCidade(a.city, atual)) {
      resultado.push({ ...a, city: atual ?? a.city });
    } else {
      removidas.push(a.title);
    }
  }

  const ajustadas = ajustarHorarios(resultado);
  return {
    atividades: ajustadas,
    cidadeFinal: cidadeFinalDoDia(ajustadas, atual),
    removidas,
    transicaoInserida: !!inserir,
  };
}

/** Cidade com mais paradas; empate → continuidade (cidade inicial), depois a declarada, depois a primeira. */
function cidadeDoDiaSemTransicao(
  reais: AtividadeValida[],
  inicial: string | null,
  declarada: string | null,
  destinos: string[],
): string | null {
  const contagem = new Map<string, { cidade: string; n: number }>();
  for (const a of reais) {
    const chave = chaveCidade(a.city);
    if (!chave) continue;
    const atual = contagem.get(chave) ?? { cidade: a.city, n: 0 };
    atual.n += 1;
    contagem.set(chave, atual);
  }
  if (contagem.size === 0) return inicial ?? declarada ?? destinos[0] ?? null;
  const maximo = Math.max(...[...contagem.values()].map((v) => v.n));
  const empatadas = [...contagem.values()].filter((v) => v.n === maximo);
  const preferida =
    (inicial && empatadas.find((v) => mesmaCidade(v.cidade, inicial))) ||
    (declarada && empatadas.find((v) => mesmaCidade(v.cidade, declarada))) ||
    empatadas[0];
  return preferida.cidade;
}

function transicaoSintetica(de: string, para: string, existentes: AtividadeValida[]): AtividadeValida {
  const primeiro = existentes.length ? Math.min(...existentes.map((a) => paraMinutos(a.time))) : 9 * 60;
  const duracao = 120;
  return {
    time: deMinutos(Math.max(5 * 60, primeiro - duracao)),
    title: `Transição para ${para}`,
    description: `Deslocamento de ${de} para ${para}.`,
    city: de,
    style: 'transporte',
    durationMinutes: duracao,
    estimatedCost: 0,
    tips: [],
    locationName: null,
    locationAddress: null,
    locationLat: null,
    locationLng: null,
    transition: true,
    fromCity: de,
    toCity: para,
    transportMode: null,
  };
}

/**
 * Sem paradas no mesmo horário nem sobrepostas: cada parada começa depois do fim da anterior
 * (transição: duração inteira; parada comum: encurta a duração até o início da próxima, mínimo 30 min).
 */
export function ajustarHorarios(atividades: AtividadeValida[]): AtividadeValida[] {
  const ordenadas = ordenar(atividades).map((a) => ({
    ...a,
    durationMinutes: Math.min(Math.max(a.durationMinutes, 15), DURACAO_MAXIMA_MIN),
  }));
  const saida: AtividadeValida[] = [];
  for (const a of ordenadas) {
    const anterior = saida[saida.length - 1];
    let inicio = paraMinutos(a.time);
    if (anterior) {
      const inicioAnterior = paraMinutos(anterior.time);
      if (anterior.transition) {
        inicio = Math.max(inicio, inicioAnterior + anterior.durationMinutes);
      } else {
        inicio = Math.max(inicio, inicioAnterior + INTERVALO_MINIMO_MIN);
      }
      inicio = arredondar5(inicio);
      if (!anterior.transition && inicioAnterior + anterior.durationMinutes > inicio) {
        anterior.durationMinutes = inicio - inicioAnterior;
      }
    }
    if (inicio > 23 * 60 + 30 && !a.transition) continue; // não cabe mais no dia
    if (inicio > 23 * 60 + 59) continue;
    saida.push({ ...a, time: deMinutos(inicio) });
  }
  return saida;
}

function arredondar5(minutos: number): number {
  return Math.ceil(minutos / 5) * 5;
}
