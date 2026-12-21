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
  'milano mi': 'milao',
  naples: 'napoles',
  napoli: 'napoles',
  seville: 'sevilha',
  sevilla: 'sevilha',
  london: 'londres',
  munich: 'munique',
  munchen: 'munique',
  vienna: 'viena',
  wien: 'viena',
  prague: 'praga',
  praha: 'praga',
  athens: 'atenas',
  brussels: 'bruxelas',
  bruxelles: 'bruxelas',
  geneva: 'genebra',
  geneve: 'genebra',
  turin: 'turim',
  torino: 'turim',
  genoa: 'genova',
  bologna: 'bolonha',
  cologne: 'colonia',
  koln: 'colonia',
  zurique: 'zurich',
};

/** KAN-335 AC-O2: nomes canônicos em pt-BR para cidades que chegam em inglês/local (ex.: GeoNames "Milan" → "Milão"). */
const CIDADE_PT_BR: Record<string, string> = {
  lisbon: 'Lisboa',
  oporto: 'Porto',
  rome: 'Roma',
  florence: 'Florença',
  firenze: 'Florença',
  venice: 'Veneza',
  venezia: 'Veneza',
  milan: 'Milão',
  milano: 'Milão',
  'milano mi': 'Milão',
  milao: 'Milão',
  naples: 'Nápoles',
  napoli: 'Nápoles',
  seville: 'Sevilha',
  sevilla: 'Sevilha',
  london: 'Londres',
  munich: 'Munique',
  munchen: 'Munique',
  vienna: 'Viena',
  wien: 'Viena',
  prague: 'Praga',
  praha: 'Praga',
  athens: 'Atenas',
  brussels: 'Bruxelas',
  bruxelles: 'Bruxelas',
  geneva: 'Genebra',
  geneve: 'Genebra',
  turin: 'Turim',
  torino: 'Turim',
  genoa: 'Gênova',
  bologna: 'Bolonha',
  cologne: 'Colônia',
  koln: 'Colônia',
};

export function normalizarNomeCidadePtBr(cidade: string | null | undefined): string {
  const bruto = (cidade ?? '').trim();
  if (!bruto) return '';
  const principal = bruto.split(',')[0].trim();
  const norm = principal
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
  const mapeada = CIDADE_PT_BR[norm];
  if (mapeada) return mapeada;
  const semSigla = norm.replace(/\s+[a-z]{2}$/, '');
  if (semSigla !== norm && CIDADE_PT_BR[semSigla]) return CIDADE_PT_BR[semSigla];
  return principal;
}

const TRADUCOES_TITULO_PT_BR: [RegExp, string][] = [
  [/\bSempione\s+Park\b/gi, 'Parque Sempione'],
  [/\bZ[uü]rich\s+Lake\b/gi, 'Lago de Zurique'],
  [/\bLake\s+Z[uü]rich\b/gi, 'Lago de Zurique'],
  [/\bSwiss\s+National\s+Museum\b/gi, 'Museu Nacional Suíço'],
  [/\bSchweizerisches\s+Nationalmuseum\b/gi, 'Museu Nacional Suíço'],
  [/\bBotanical\s+Garden\b/gi, 'Jardim Botânico'],
  [/\bMilan\b/g, 'Milão'],
  [/\bMilano\s+MI\b/g, 'Milão'],
];

/** KAN-335 AC-O2: normaliza nomes de cidade e termos estrangeiros vazados nos títulos das paradas para pt-BR. */
export function normalizarTituloPtBr(titulo: string): string {
  let out = (titulo ?? '').trim();
  if (!out) return out;
  for (const [re, sub] of TRADUCOES_TITULO_PT_BR) {
    out = out.replace(re, sub);
  }
  return out;
}

const TITULO_DE_TRANSICAO = /^transi[cç][aã]o\s+(para|de|entre)\b/i;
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

/**
 * KAN-153 (QA 10564): grafias da mesma cidade para procurar em geography.cities, que usa o nome
 * GeoNames (ex.: «Lisbon»), enquanto o modelo escreve «Lisboa». Inclui a forma sem acento e o alias inverso.
 */
export function variantesDeCidade(cidade: string | null | undefined): string[] {
  const bruto = (cidade ?? '').split(',')[0].toLowerCase().replace(/\s+/g, ' ').trim();
  if (!bruto) return [];
  const chave = chaveCidade(cidade);
  const inversos = Object.entries(ALIASES).filter(([, v]) => v === chave).map(([k]) => k);
  return [...new Set([bruto, chave, ...inversos].filter(Boolean))];
}

export function mesmaCidade(a: string | null | undefined, b: string | null | undefined): boolean {
  const ka = chaveCidade(a);
  const kb = chaveCidade(b);
  if (!ka || !kb) return false;
  return ka === kb || ka.startsWith(`${kb} `) || kb.startsWith(`${ka} `);
}

/** Usa o nome do destino da viagem quando a cidade da IA é o mesmo lugar escrito de outra forma. */
function canonica(cidade: string | null | undefined, destinos: string[]): string | null {
  const c = normalizarNomeCidadePtBr(cidade);
  if (!c) return null;
  const destino = destinos.find((d) => mesmaCidade(d, c));
  return destino ? normalizarNomeCidadePtBr(destino) : c;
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

/**
 * KAN-153 (QA 10564): destino da viagem em que o viajante dorme ao fim do dia. Bate-volta (ex.: Cascais
 * a partir de Sintra) não conta: a última parada ou chegada num DESTINO é que vale.
 */
export function destinoFinalDoDia(atividades: AtividadeValida[], destinos: string[], padrao: string | null): string | null {
  const ordenadas = ordenar(atividades);
  for (let i = ordenadas.length - 1; i >= 0; i -= 1) {
    const a = ordenadas[i];
    if (mudaDeCidade(a) && ehCidadeDoDestino(a.toCity, destinos)) return a.toCity;
    if (mudaDeCidade(a) && ehCidadeDoDestino(a.fromCity, destinos)) return a.fromCity; // saiu para um bate-volta
    if (!a.transition && a.city && ehCidadeDoDestino(a.city, destinos)) return a.city;
  }
  return padrao;
}

export type OpcoesNormalizacao = {
  /** Cidade em que o viajante termina o dia anterior (null no dia 1). */
  cidadeInicial: string | null;
  /** Cidade declarada pela IA para o dia (campo `city` da resposta). */
  cidadeDoDia: string | null;
  destinos: string[];
  /** KAN-153: teto de paradas (que não são transição) por dia, conforme o ritmo. */
  teto?: number;
  /**
   * KAN-192 (QA 10545): cidades fora dos destinos que ficam longe demais deles para serem um bate-volta
   * (ex.: Lisboa numa viagem só do Porto). Paradas e transições nelas saem do dia.
   */
  cidadesLonge?: string[];
  /**
   * KAN-153 (QA 10564): cidades fora dos destinos, conhecidas e perto deles (bate-volta, ex.: Sintra).
   * Uma parada numa delas sem transição antes ganha uma transição sintética (a transição não conta no teto).
   */
  cidadesBateVolta?: string[];
  /**
   * KAN-153 (QA 10564): de quais destinos cada bate-volta fica perto. Um bate-volta só vale a partir de um
   * destino perto dele (Lisboa numa viagem Porto + Sintra só a partir de Sintra, nunca saindo do Porto).
   * Cidade sem entrada (ou lista vazia) não é restringida.
   */
  bateVoltaPertoDe?: Record<string, string[]>;
};

export type DiaNormalizado = {
  atividades: AtividadeValida[];
  cidadeFinal: string | null;
  removidas: string[];
  transicaoInserida: boolean;
};

/** A cidade é um dos destinos da viagem (Lisboa, Porto…), não um bairro ou passeio de um dia. */
export function ehCidadeDoDestino(cidade: string | null | undefined, destinos: string[]): boolean {
  return destinos.some((d) => mesmaCidade(d, cidade));
}

/**
 * Teto por ritmo (KAN-153): fica com as paradas de lugar nomeado primeiro e, entre elas, as mais cedo.
 * Transições não contam como parada.
 */
export function limitarParadas(atividades: AtividadeValida[], teto: number): { atividades: AtividadeValida[]; removidas: string[] } {
  const reais = atividades.filter((a) => !a.transition);
  if (reais.length <= teto) return { atividades, removidas: [] };
  const ranking = reais
    .map((a, i) => ({ a, i }))
    .sort((x, y) => Number(!!y.a.locationName) - Number(!!x.a.locationName) || x.i - y.i);
  const manter = new Set(ranking.slice(0, teto).map((r) => r.a));
  return {
    atividades: atividades.filter((a) => a.transition || manter.has(a)),
    removidas: reais.filter((a) => !manter.has(a)).map((a) => a.title),
  };
}

export function normalizarDia(brutasTodas: AtividadeValida[], opcoes: OpcoesNormalizacao): DiaNormalizado {
  const { destinos } = opcoes;
  const removidas: string[] = [];
  const longe = (cidade: string | null | undefined) =>
    !!cidade && !ehCidadeDoDestino(cidade, destinos) && (opcoes.cidadesLonge ?? []).some((c) => mesmaCidade(c, cidade));
  const brutas = brutasTodas.filter((a) => {
    const cidades = a.transition ? [a.fromCity, a.toCity] : [a.city];
    if (!cidades.some(longe)) return true;
    removidas.push(a.title);
    return false;
  });
  const lista = ordenar(brutas).map((a) => ({
    ...a,
    city: canonica(a.city, destinos) ?? a.city,
    fromCity: canonica(a.fromCity, destinos),
    toCity: canonica(a.toCity, destinos),
  }));
  const inicial = canonica(opcoes.cidadeInicial, destinos);
  const declarada = longe(opcoes.cidadeDoDia) ? null : canonica(opcoes.cidadeDoDia, destinos);
  const reais = lista.filter((a) => !a.transition);
  // Troca de cidade que o roteiro respeita: entre destinos da viagem. Bate-volta (Sintra) e bairros não contam.
  const trocaDeDestino = (a: AtividadeValida) =>
    mudaDeCidade(a) && ehCidadeDoDestino(a.toCity, destinos) && ehCidadeDoDestino(a.fromCity, destinos);
  const temTransicao = lista.some(trocaDeDestino);

  let cidade: string | null;
  let inserir: string | null = null;
  if (temTransicao) {
    cidade = inicial ?? lista.find(trocaDeDestino)!.fromCity;
  } else {
    cidade = cidadeDoDiaSemTransicao(reais, inicial, declarada, destinos);
    if (
      inicial &&
      cidade &&
      !mesmaCidade(inicial, cidade) &&
      ehCidadeDoDestino(inicial, destinos) &&
      ehCidadeDoDestino(cidade, destinos)
    ) {
      inserir = cidade;
    }
  }

  const resultado: AtividadeValida[] = [];
  let atual = inserir ? inicial : cidade;
  if (inserir && inicial) {
    resultado.push(transicaoSintetica(inicial, inserir, lista));
    atual = inserir;
  }
  const bateVolta = (c: string | null | undefined) =>
    !!c && !ehCidadeDoDestino(c, destinos) && (opcoes.cidadesBateVolta ?? []).some((x) => mesmaCidade(x, c));
  // Onde o viajante está naquele momento do dia (um bate-volta muda isto sem mudar `atual`).
  let posicao: string | null = atual;
  const foraDoAlcance = (c: string | null | undefined) => {
    if (!c || !atual || ehCidadeDoDestino(c, destinos)) return false;
    const entrada = Object.entries(opcoes.bateVoltaPertoDe ?? {}).find(([k]) => mesmaCidade(k, c));
    if (!entrada || entrada[1].length === 0) return false;
    const origem = atual;
    return !entrada[1].some((d) => mesmaCidade(d, origem));
  };
  for (const a of lista) {
    if (!a.transition && TITULO_DE_TRANSICAO.test(a.title) && !a.locationName) {
      // «Transição para X» sem lugar e sem troca de cidade é só deslocamento dentro da cidade.
      removidas.push(a.title);
      continue;
    }
    if (a.transition) {
      if (trocaDeDestino(a)) {
        const de = atual ?? a.fromCity!;
        if (!mesmaCidade(de, a.toCity)) {
          resultado.push({ ...a, fromCity: de });
          atual = a.toCity;
        } else {
          // KAN-153 (QA 10551): já estamos no destino (ex.: a chegada passou para o início do dia).
          // Uma «Transição para X» estando em X não leva a lugar nenhum: sai do dia.
          removidas.push(a.title);
        }
        continue;
      }
      // «Transição para X» dentro da mesma cidade (from = to ou sem origem/destino) não é transição.
      if (!mudaDeCidade(a)) {
        removidas.push(a.title);
        continue;
      }
      // Bate-volta para fora dos destinos (ex.: Sintra): só existe se o dia tem paradas no destino
      // depois dela (KAN-153, QA 10523). Transição solta, sem nada depois, não leva a lugar nenhum.
      const temParadaNoDestino = lista.some(
        (p) => !p.transition && p.time > a.time && mesmaCidade(p.city, a.toCity),
      );
      if (!temParadaNoDestino || foraDoAlcance(a.toCity)) {
        removidas.push(a.title);
        continue;
      }
      // KAN-153 (QA 10564): o bate-volta sai de onde o viajante está (não da origem que o modelo escreveu).
      const origem = posicao ?? atual;
      if (origem && mesmaCidade(origem, a.toCity)) {
        removidas.push(a.title); // já está no bate-volta: a transição não leva a lugar nenhum
        continue;
      }
      resultado.push(origem ? { ...a, fromCity: origem, city: origem } : a);
      posicao = a.toCity;
      continue;
    }
    if (!atual || mesmaCidade(a.city, atual)) {
      resultado.push({ ...a, city: atual ?? a.city });
      posicao = atual; // volta do bate-volta é implícita (KAN-189)
    } else if (!ehCidadeDoDestino(a.city, destinos) && foraDoAlcance(a.city)) {
      removidas.push(a.title); // KAN-153 (QA 10564): bate-volta longe de onde o viajante está
    } else if (!ehCidadeDoDestino(a.city, destinos)) {
      // A transição de um bate-volta sem transição é inserida em garantirBateVoltas (passada final).
      if (bateVolta(a.city)) posicao = a.city;
      resultado.push(a); // bairro/passeio fora dos destinos: não é outra cidade da viagem
    } else {
      removidas.push(a.title);
    }
  }

  let finais = resultado;
  if (opcoes.teto && opcoes.teto > 0) {
    const limitado = limitarParadas(resultado, opcoes.teto);
    finais = limitado.atividades;
    removidas.push(...limitado.removidas);
  }
  // KAN-153 (QA 10551): o teto e o ajuste de horários tiram paradas depois da normalização; a regra
  // das transições roda por último, sobre o dia que vai de facto ser gravado.
  finais = garantirBateVoltas(finais, {
    destinos,
    cidadesBateVolta: opcoes.cidadesBateVolta,
    cidadeInicial: inserir ?? inicial ?? cidade,
  }).atividades;
  const invariante = garantirTransicoes(ajustarHorarios(finais));
  removidas.push(...invariante.removidas);
  const ajustadas = invariante.atividades;
  return {
    atividades: ajustadas,
    // Sem nada que mude de cidade no dia final, o viajante continua onde começou (não onde a IA queria ir).
    cidadeFinal: cidadeFinalDoDia(ajustadas, inicial ?? cidade),
    removidas,
    transicaoInserida: !!inserir,
  };
}

/**
 * KAN-153 (QA 10564): passada final dos bate-voltas. Percorre o dia em ordem e, antes de cada parada num
 * bate-volta (cidade fora dos destinos, perto deles) em que o viajante ainda não está, insere uma
 * «Transição para X» entre a parada anterior e ela (hora = parada − 60 min, ou o meio do intervalo).
 * A transição não conta no teto. Roda depois de juntar/reordenar (complemento), por isso não se perde.
 */
export function garantirBateVoltas(
  atividades: AtividadeValida[],
  opcoes: { destinos: string[]; cidadesBateVolta?: string[]; cidadeInicial?: string | null },
): { atividades: AtividadeValida[]; inseridas: number } {
  const { destinos } = opcoes;
  const bateVolta = (c: string | null | undefined) =>
    !!c && !ehCidadeDoDestino(c, destinos) && (opcoes.cidadesBateVolta ?? []).some((x) => mesmaCidade(x, c));
  const ordenadas = ordenar(atividades);
  if (!ordenadas.some((a) => !a.transition && bateVolta(a.city))) return { atividades: ordenadas, inseridas: 0 };
  const primeiroDestino =
    ordenadas.find((a) => !a.transition && ehCidadeDoDestino(a.city, destinos))?.city ??
    ordenadas.find((a) => a.transition && ehCidadeDoDestino(a.fromCity, destinos))?.fromCity ??
    destinos[0] ??
    null;
  let posicao: string | null = opcoes.cidadeInicial ?? primeiroDestino;
  const saida: AtividadeValida[] = [];
  let inseridas = 0;
  for (const a of ordenadas) {
    if (a.transition) {
      saida.push(a);
      if (mudaDeCidade(a)) posicao = a.toCity;
      continue;
    }
    if (bateVolta(a.city) && posicao && !mesmaCidade(posicao, a.city)) {
      const anterior = saida[saida.length - 1];
      const s = paraMinutos(a.time);
      const p = anterior ? paraMinutos(anterior.time) : null;
      let t: number;
      let parada = a;
      if (p == null || s - 60 > p) t = Math.max(0, s - 60);
      else if (s - p >= 2) t = p + Math.floor((s - p) / 2);
      else {
        t = p + 1;
        parada = { ...a, time: deMinutos(p + 2) };
      }
      saida.push({ ...transicaoSintetica(posicao, a.city, []), time: deMinutos(t), durationMinutes: 60 });
      saida.push(parada);
      inseridas += 1;
      posicao = a.city;
      continue;
    }
    saida.push(a);
    if (a.city && (ehCidadeDoDestino(a.city, destinos) || bateVolta(a.city))) posicao = a.city;
  }
  return { atividades: saida, inseridas };
}

/**
 * KAN-153 (QA 10551): invariante das transições, aplicado no último passo antes de gravar um dia.
 *  1) a transição nunca é a última parada do dia;
 *  2) troca de destino sem paradas no destino neste dia sai daqui: o viajante dorme na origem e a
 *     transição vai para o início do dia seguinte (a normalização desse dia insere-a, se ele for no destino);
 *  3) bate-volta (cidade fora dos destinos) só fica se houver paradas no destino depois dela.
 * Na prática: toda transição precisa de pelo menos uma parada (não transição) depois dela na cidade de
 * chegada, ou de uma transição seguinte, mantida, que parta dessa cidade. Idempotente; não mexe em horários.
 */
export function garantirTransicoes(atividades: AtividadeValida[]): { atividades: AtividadeValida[]; removidas: string[] } {
  const ordenadas = ordenar(atividades);
  const manter = ordenadas.map(() => true);
  for (let i = ordenadas.length - 1; i >= 0; i -= 1) {
    const t = ordenadas[i];
    if (!t.transition) continue;
    // KAN-153 (QA 10564): o item seguinte (mantido) decide — uma parada em X, ou uma transição que sai de X.
    // Uma parada em outra cidade logo depois significa que a chegada a X nunca aconteceu.
    let ok = false;
    for (let j = i + 1; j < ordenadas.length; j += 1) {
      const p = ordenadas[j];
      if (!manter[j]) continue;
      ok = p.transition ? mesmaCidade(p.fromCity, t.toCity) : mesmaCidade(p.city, t.toCity);
      break;
    }
    manter[i] = ok;
  }
  return {
    atividades: ordenadas.filter((_, i) => manter[i]),
    removidas: ordenadas.filter((_, i) => !manter[i]).map((a) => a.title),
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
  // KAN-153 (QA 10564): só destinos da viagem podem ser «a cidade do dia»; um dia só com paradas em
  // Cascais (bate-volta) continua sendo um dia no destino — senão as paradas passariam sem transição.
  const candidatas = destinos.length > 0 ? reais.filter((a) => ehCidadeDoDestino(a.city, destinos)) : reais;
  for (const a of candidatas) {
    const chave = chaveCidade(a.city);
    if (!chave) continue;
    const atual = contagem.get(chave) ?? { cidade: a.city, n: 0 };
    atual.n += 1;
    contagem.set(chave, atual);
  }
  if (contagem.size === 0) {
    const declaradaValida = declarada && (destinos.length === 0 || ehCidadeDoDestino(declarada, destinos)) ? declarada : null;
    return inicial ?? declaradaValida ?? destinos[0] ?? reais[0]?.city ?? null;
  }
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
    title: `Transição para ${normalizarNomeCidadePtBr(para)}`,
    description: `Deslocamento de ${de} para ${para}.`,
    city: de,
    style: 'transporte',
    durationMinutes: duracao,
    estimatedCost: null,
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
