import { createHash } from 'node:crypto';
import { normalizarChaveLugar } from './distribuicao-roteiro';

/** v3 (KAN-192 retrabalho 10456): relevância do nome + proximidade da cidade — descarta os casamentos errados da v2. */
export const PREFIXO_CACHE_LUGAR = 'roteiro:place:v3:';
/** Distância máxima entre o lugar e o centro da cidade do dia (cobre bate-voltas como Sintra; exclui Belém do Pará). */
export const DISTANCIA_CIDADE_MAX_M = 50_000;
/** Máximo de textSearch por parada (nome do lugar, núcleo + cidade, título). */
export const MAX_BUSCAS_TEXTO = 3;
export const TTL_CACHE_NEGATIVO_SEGUNDOS = 24 * 60 * 60;
export const RAIO_NEARBY_M = 200;
export const DISTANCIA_BD_MAX_M = 300;
export const CONCORRENCIA_RESOLUCAO = 4;
/** KAN-192 (QA 10545): cidade fora dos destinos a mais de N km de todos eles não é bate-volta (Lisboa numa viagem só do Porto). */
export const DISTANCIA_BATE_VOLTA_MAX_KM = 150;
export const TIMEOUT_BUSCA_MS = 10_000;

export type CacheLugarPositivo = { placeId: string; googlePlaceId: string | null };
export type CacheLugarNegativo = { notFound: true };
export type CacheLugarValor = CacheLugarPositivo | CacheLugarNegativo;

export function ehCacheNegativo(valor: CacheLugarValor): valor is CacheLugarNegativo {
  return 'notFound' in valor && valor.notFound === true;
}

export function chaveCacheRoteiroLugar(entrada: {
  nome: string;
  cityId: string | null;
  lat: number | null;
  lng: number | null;
  idioma: string;
}): string {
  const nome = normalizarChaveLugar(entrada.nome);
  const city = (entrada.cityId ?? '').trim();
  const lat = arredondarCoord(entrada.lat);
  const lng = arredondarCoord(entrada.lng);
  const idioma = (entrada.idioma || 'pt-BR').trim().toLowerCase();
  const digest = createHash('sha1').update(`${nome}|${city}|${lat}|${lng}|${idioma}`).digest('hex');
  return `${PREFIXO_CACHE_LUGAR}${digest}`;
}

export function arredondarCoord(valor: number | null | undefined): string {
  if (valor == null || !Number.isFinite(Number(valor))) return '';
  return Number(valor).toFixed(3);
}

/** Paridade com PHP similar_text (nº de caracteres em comum). */
export function similarText(primeiro: string, segundo: string): number {
  if (!primeiro || !segundo) return 0;
  const [pos1, pos2, len] = maiorSubstring(primeiro, segundo);
  if (len === 0) return 0;
  let soma = len;
  if (pos1 > 0 && pos2 > 0) soma += similarText(primeiro.slice(0, pos1), segundo.slice(0, pos2));
  if (pos1 + len < primeiro.length && pos2 + len < segundo.length) {
    soma += similarText(primeiro.slice(pos1 + len), segundo.slice(pos2 + len));
  }
  return soma;
}

/** Percentual PHP (3.º argumento de similar_text): 200 * matches / (len1+len2). */
export function similaridadePercentual(a: string, b: string): number {
  if (!a && !b) return 100;
  if (!a || !b) return 0;
  return (200 * similarText(a, b)) / (a.length + b.length);
}

/**
 * KAN-192 (retrabalho 10456): o lugar só casa se o NOME for relevante — pelo menos um token
 * distintivo em comum e a maior parte dos tokens distintivos da parada presentes no lugar
 * (2/3; com 1 ou 2 tokens, todos). Sem similaridade solta de caracteres («Café Progresso» ≠ «Casa Guedes
 * Oliveiras»; «Palácio da Bolsa» ≠ «Restaurante O Comercial - Palácio…»). Na dúvida, não casa.
 */
export function lugarERelevante(nomeAtividade: string, nomeLugar: string, cidade?: string | null): boolean {
  if (relevantePorTexto(nomeAtividade, nomeLugar, cidade)) return true;
  // «Jantar no Restaurante Ramiro» → núcleo «Restaurante Ramiro».
  const nucleo = nucleoDoLugar(nomeAtividade);
  if (nucleo && nucleo !== nomeAtividade.trim() && relevantePorTexto(nucleo, nomeLugar, cidade)) return true;
  return false;
}

/** KAN-335 AC-O1: rejeita prefixos tipo "[LA] ..." e barracas/stands específicos ("banco di ..."). */
const PADRAO_LUGAR_RUIDOSO = /^\s*\[[^\]]+\]|\bbanco\s+di\b|\bbarraca\s+d[eao]s?\b|\bstand\s+\d+/i;

const TIPOS_ESTABELECIMENTO = new Set([
  'taberna', 'tasca', 'restaurante', 'restaurant', 'osteria', 'trattoria', 'pizzeria', 'marina',
  'hotel', 'hostel', 'pousada', 'loja', 'shop', 'store', 'boutique', 'bar', 'pub', 'cervejaria',
  'padaria', 'pastelaria', 'gelateria', 'sorveteria', 'quiosque', 'barraca', 'cafe', 'cafeteria',
]);

const TIPOS_AREA_OU_MERCADO = new Set([
  'bairro', 'parque', 'park', 'parco', 'mercado', 'market', 'mercato', 'markt',
  'jardim', 'garden', 'giardino', 'garten', 'lago', 'lake', 'see',
  'praca', 'square', 'piazza', 'platz', 'plaza', 'distrito', 'district', 'zona', 'area',
]);

const TOKENS_MERCADO = new Set(['mercado', 'market', 'mercato', 'markt']);
const TOKENS_PRACA = new Set(['praca', 'square', 'piazza', 'platz', 'plaza']);

const SINONIMOS_LUGAR: string[][] = [
  ['duomo', 'catedral', 'cathedral', 'dom'],
  ['museu', 'museum', 'museo', 'kunsthaus'],
  ['parque', 'park', 'parco'],
  ['lago', 'lake', 'see'],
  ['castelo', 'castle', 'castello', 'schloss'],
  ['palacio', 'palace', 'palazzo'],
  ['igreja', 'church', 'chiesa', 'kirche'],
  ['jardim', 'garden', 'giardino', 'garten'],
  ['praca', 'square', 'piazza', 'platz', 'plaza'],
  ['ponte', 'bridge', 'brucke'],
  ['mercado', 'market', 'mercato', 'markt'],
  ['torre', 'tower', 'turm'],
  ['basilica', 'basilika'],
  ['teatro', 'theater', 'theatre'],
  ['milao', 'milan', 'milano'],
  ['zurique', 'zurich', 'zuerich'],
  ['lisboa', 'lisbon'],
  ['roma', 'rome'],
  ['florenca', 'florence', 'firenze'],
  ['veneza', 'venice', 'venezia'],
];

const MAPA_SINONIMO = new Map<string, number>();
SINONIMOS_LUGAR.forEach((grupo, idx) => {
  for (const tk of grupo) MAPA_SINONIMO.set(tk, idx);
});

export function contarTokensExtras(nomeAtividade: string, nomeLugar: string, cidade?: string | null): number {
  const principal = nomeLugar.split(/\s[-–|]\s/)[0] ?? nomeLugar;
  const alvo = tokensDistintivos(nomeAtividade, cidade);
  const doLugar = tokensDistintivos(principal, cidade);
  return doLugar.filter((tk) => !alvo.some((a) => tokensEquivalentes(a, tk))).length;
}

function relevantePorTexto(nomeAtividade: string, nomeLugar: string, cidade?: string | null): boolean {
  if (PADRAO_LUGAR_RUIDOSO.test(nomeLugar)) return false;
  const atividade = normalizarChaveLugar(nomeAtividade);
  const lugar = normalizarChaveLugar(nomeLugar);
  if (!atividade || !lugar) return false;
  // «Restaurante O Comercial - Palácio da Bolsa»: o nome do estabelecimento vem antes do « - ».
  // Se a parte do estabelecimento não é a parada, o lugar é outro (um negócio dentro do local).
  const principal = nomeLugar.split(/\s[-–|]\s/)[0] ?? nomeLugar;
  const alvo = tokensDistintivos(nomeAtividade, cidade);
  const doLugar = tokensDistintivos(principal, null);
  if (alvo.length === 0 || doLugar.length === 0) return false;
  const tokensAtividadeLista = normalizarChaveLugar(nomeAtividade).split(/[^a-z0-9]+/).filter(Boolean);
  const tokensAtividade = new Set(tokensAtividadeLista);
  const tokensLugarLista = normalizarChaveLugar(principal).split(/[^a-z0-9]+/).filter(Boolean);

  // Negócio sem relação com turismo («Clínica Palácio de Cristal», «Aeroporto de Belém») que a parada não pede.
  if (tokensLugarLista.some((tk) => NAO_TURISTICOS.has(tk) && !tokensAtividade.has(tk))) {
    return false;
  }

  // KAN-335 AC-O1: parada de mercado («Time Out Market») não pode casar com uma banca/restaurante sem "market/mercado" («Monte Mar Time Out»).
  if (tokensAtividadeLista.some((tk) => TOKENS_MERCADO.has(tk)) && !tokensLugarLista.some((tk) => TOKENS_MERCADO.has(tk))) {
    return false;
  }

  // KAN-335 AC-O1: parada de monumento («Duomo di Milano») não pode casar com a praça («Piazza del Duomo»).
  const paradaTemMonumento = tokensAtividadeLista.some((tk) => TIPOS_DE_LUGAR.has(tk));
  const paradaTemPraca = tokensAtividadeLista.some((tk) => TOKENS_PRACA.has(tk));
  if (paradaTemMonumento && !paradaTemPraca && tokensLugarLista.some((tk) => TOKENS_PRACA.has(tk))) {
    return false;
  }

  // KAN-335 AC-O1: bairro/parque/mercado/monumento não pode casar com estabelecimento comercial (ex.: «Bairro Alto» ≠ «Taberna do Bairro alto», «Parque das Nações» ≠ «Marina Parque das Nações»).
  const paradaEhAreaOuMonumento =
    paradaTemMonumento || tokensAtividadeLista.some((tk) => TIPOS_AREA_OU_MERCADO.has(tk));
  if (
    paradaEhAreaOuMonumento &&
    tokensLugarLista.some((tk) => TIPOS_ESTABELECIMENTO.has(tk) && !tokensAtividade.has(tk))
  ) {
    return false;
  }

  // KAN-192 (QA 10545): a palavra que diz o TIPO do lugar tem de estar no nome do lugar
  // («Castelo de São Jorge» ≠ «São Jorge Padaria e Pastelaria»: faltam «castelo»).
  const tiposDaParada = alvo.filter((tk) => TIPOS_DE_LUGAR.has(tk));
  if (tiposDaParada.some((tk) => !doLugar.some((outro) => tokensEquivalentes(tk, outro)))) return false;

  // Tokens do estabelecimento que a parada não tem: lugar diferente («Café Ribeira» ≠ «Ribeira»).
  const doLugarSemCidade = tokensDistintivos(principal, cidade);
  const extrasDoLugar = doLugarSemCidade.filter((tk) => !alvo.some((a) => tokensEquivalentes(a, tk)));
  if (principal !== nomeLugar && extrasDoLugar.length > 0) return false;
  if (tokensAtividadeLista.some((tk) => TIPOS_AREA_OU_MERCADO.has(tk)) && extrasDoLugar.length > 0) {
    return false;
  }
  if (extrasDoLugar.length >= 2 && extrasDoLugar.length >= alvo.length) return false;

  const comuns = alvo.filter((tk) => doLugar.some((outro) => tokensEquivalentes(tk, outro))).length;
  if (comuns === 0) return false;
  return comuns * 3 >= alvo.length * 2;
}

/** Iguais, sinônimos de tradução (duomo ≈ catedral), ou variação mínima de palavras longas: «jeronimos» ≈ «jeronimo». */
function tokensEquivalentes(a: string, b: string): boolean {
  if (a === b) return true;
  const sa = MAPA_SINONIMO.get(a);
  if (sa !== undefined && sa === MAPA_SINONIMO.get(b)) return true;
  if (a.length < 5 || b.length < 5) return false;
  const [curto, longo] = a.length <= b.length ? [a, b] : [b, a];
  return longo.startsWith(curto) && longo.length - curto.length <= 2;
}

/** O lugar está na cidade do dia (ou no raio de busca da parada): longe demais não casa. */
export function lugarPertoDaCidade(
  referencia: { lat: number | null; lng: number | null } | null,
  lugar: { lat: number | null; lng: number | null },
  maxM = DISTANCIA_CIDADE_MAX_M,
): boolean {
  if (!referencia || referencia.lat == null || referencia.lng == null) return true; // sem referência não há como medir
  if (lugar.lat == null || lugar.lng == null) return false; // na dúvida, não vincula
  return distanciaMetros(referencia.lat, referencia.lng, lugar.lat, lugar.lng) <= maxM;
}

/** «Transição para X» não é um lugar (nunca vai ao Google nem ao catálogo). */
export function tituloDeTransicao(titulo: string | null | undefined): boolean {
  return /^transi[cç][aã]o\s+(para|de|entre)\b/i.test((titulo ?? '').trim());
}

/** Verbos/refeições que a IA põe antes do nome do lugar (pt, en, es). */
const PREFIXOS_ATIVIDADE = new RegExp(
  '^(?:' +
    [
      'caf[eé] da manh[aã]', 'pequeno[- ]almo[cç]o', 'brunch', 'almo[cç]o', 'jantar', 'lanche', 'ceia', 'happy hour',
      'drinks?', 'degusta[cç][aã]o', 'prova de vinhos?', 'visita(?: guiada)?', 'passeio(?: de barco| a p[eé])?',
      'caminhada', 'tour', 'explora[cç][aã]o', 'explorar', 'conhecer', 'descobrir', 'compras', 'check-in', 'check in',
      'checkout', 'check-out', 'p[oô]r do sol', 'entardecer', 'noite', 'manh[aã]', 'tarde', 'relax(?:ar)?', 'tempo livre',
      'breakfast', 'lunch', 'dinner', 'coffee', 'visit(?:ing)?', 'walk(?:ing)?', 'stroll', 'explore', 'shopping', 'sunset',
      'desayuno', 'almuerzo', 'cena', 'paseo', 'recorrido', 'visita',
    ].join('|') +
    ')(?=[\\s,:–-]|$)[\\s,:–-]*(?:(?:n[oa]s?|em|pel[oa]s?|a[oà]s?|à|ao|at|in|on|to|en|el|la|los|las|del|de|do|da|dos|das|um|uma|the|a)\\s+)*',
  'i',
);

/**
 * KAN-192 (retrabalho AC-O5): tira da frase da IA o que não é nome do lugar.
 * «Café da Manhã na Fábrica Coffee Roasters» → «Fábrica Coffee Roasters».
 */
export function nucleoDoLugar(titulo: string): string {
  let atual = (titulo ?? '').trim();
  for (let i = 0; i < 3; i += 1) {
    const sem = atual.replace(PREFIXOS_ATIVIDADE, '').trim();
    if (sem === atual || sem.length < 3) break;
    atual = sem;
  }
  return atual;
}

/** Negócios/serviços que nunca são a parada de um roteiro turístico, a menos que o nome da parada os cite. */
const NAO_TURISTICOS = new Set([
  'clinica', 'hospital', 'farmacia', 'dentista', 'banco', 'seguros', 'advogados', 'escola', 'colegio', 'aeroporto',
  'airport', 'estacionamento', 'ginasio', 'supermercado', 'lavandaria', 'oficina', 'veterinario', 'condominio',
  'imobiliaria', 'escritorio', 'consultorio', 'cartorio', 'transitos', 'transito', 'policia',
]);

/** Palavras que dizem que tipo de lugar é (monumentos): quando a parada tem uma, o lugar também tem de ter. */
const TIPOS_DE_LUGAR = new Set([
  'castelo', 'palacio', 'mosteiro', 'convento', 'torre', 'ponte', 'miradouro', 'capela', 'basilica', 'catedral',
  'forte', 'farol', 'aqueduto', 'teatro', 'estacao', 'oceanario', 'aquario', 'fundacao', 'duomo', 'kunsthaus',
]);

const GENERICOS = new Set([
  'restaurante', 'restaurant', 'cafe', 'cafeteria', 'bar', 'tasca', 'taberna', 'cervejaria', 'pastelaria', 'padaria',
  'hotel', 'hostel', 'pousada', 'museu', 'museum', 'museo', 'mercado', 'market', 'igreja', 'church', 'praca', 'square',
  'parque', 'park', 'tipico', 'tipica', 'local', 'famoso', 'famosa', 'beira', 'centro', 'historico', 'historica',
  'cidade', 'city', 'old', 'town', 'baixa', 'zona', 'area', 'bairro', 'rua', 'street', 'the', 'and', 'com', 'para',
  'dos', 'das', 'del', 'los', 'las', 'uma', 'com', 'vista', 'rio', 'river',
]);

/** Palavras que distinguem o lugar (≥3 letras, sem genéricos nem a cidade). */
export function tokensDistintivos(texto: string, cidade?: string | null): string[] {
  const tokensCidade = normalizarChaveLugar(cidade ?? '').split(/[^a-z0-9]+/).filter(Boolean);
  const daCidade = new Set<string>(tokensCidade);
  for (const tk of tokensCidade) {
    const grupo = MAPA_SINONIMO.get(tk);
    if (grupo !== undefined) {
      for (const s of SINONIMOS_LUGAR[grupo]) daCidade.add(s);
    }
  }
  return [
    ...new Set(
      normalizarChaveLugar(texto)
        .split(/[^a-z0-9]+/)
        .filter((tk) => tk.length >= 3 && !GENERICOS.has(tk) && !daCidade.has(tk)),
    ),
  ];
}

/**
 * Consultas ao Google por ordem: nome do lugar da IA, núcleo + cidade, título.
 * Sem repetidas (normalizadas), no máximo [MAX_BUSCAS_TEXTO].
 */
export function consultasDoLugar(entrada: {
  locationName?: string | null;
  title?: string | null;
  cidade?: string | null;
}): string[] {
  const local = (entrada.locationName ?? '').trim();
  const titulo = (entrada.title ?? '').trim();
  const cidade = (entrada.cidade ?? '').trim();
  const nucleo = nucleoDoLugar(local || titulo);
  const comCidade =
    nucleo && cidade && !normalizarChaveLugar(nucleo).includes(normalizarChaveLugar(cidade))
      ? `${nucleo} ${cidade}`
      : nucleo;
  const saida: string[] = [];
  for (const q of [local, comCidade, nucleoDoLugar(titulo), titulo]) {
    const chave = normalizarChaveLugar(q);
    if (!chave || saida.some((s) => normalizarChaveLugar(s) === chave)) continue;
    saida.push(q);
  }
  return saida.slice(0, MAX_BUSCAS_TEXTO);
}

/** Exclui resultado que é só cidade/localidade, como o filtro do PHP searchPlaces. */
export function resultadoSoLocalidade(types: string[] | undefined): boolean {
  const lista = types ?? [];
  const uteis = new Set([
    'establishment',
    'point_of_interest',
    'restaurant',
    'tourist_attraction',
    'park',
    'natural_feature',
  ]);
  if (lista.some((t) => uteis.has(t))) return false;
  // KAN-192 (retrabalho): bairro/zona («Ribeira», «Alfama») é parada válida, tem foto e coordenadas.
  if (lista.some((t) => t === 'neighborhood' || t.startsWith('sublocality'))) return false;
  return (lista.includes('locality') || lista.includes('political')) && lista.length <= 2;
}

export function distanciaMetros(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6_371_000;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function parseCacheLugar(raw: string | null): CacheLugarValor | null {
  if (!raw) return null;
  try {
    const dados = JSON.parse(raw) as Partial<CacheLugarValor>;
    if (dados && 'notFound' in dados && dados.notFound === true) return { notFound: true };
    if (dados && 'placeId' in dados && typeof (dados as CacheLugarPositivo).placeId === 'string') {
      const placeId = (dados as CacheLugarPositivo).placeId.trim();
      if (!placeId) return null;
      const google = (dados as CacheLugarPositivo).googlePlaceId;
      return { placeId, googlePlaceId: google ?? null };
    }
  } catch {
    return null;
  }
  return null;
}

export async function mapearComLimite<T, R>(
  itens: T[],
  limite: number,
  fn: (item: T, indice: number) => Promise<R>,
): Promise<R[]> {
  const saida: R[] = new Array(itens.length);
  let proximo = 0;
  const trabalhadores = Array.from({ length: Math.max(1, Math.min(limite, itens.length) || 1) }, async () => {
    while (proximo < itens.length) {
      const indice = proximo;
      proximo += 1;
      saida[indice] = await fn(itens[indice], indice);
    }
  });
  if (itens.length > 0) await Promise.all(trabalhadores);
  return saida;
}

export async function comTimeout<T>(pedido: Promise<T>, ms: number): Promise<T | null> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      pedido,
      new Promise<null>((resolve) => {
        timer = setTimeout(() => resolve(null), ms);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

function maiorSubstring(a: string, b: string): [number, number, number] {
  let melhor = 0;
  let posA = 0;
  let posB = 0;
  for (let i = 0; i < a.length; i += 1) {
    for (let j = 0; j < b.length; j += 1) {
      let k = 0;
      while (i + k < a.length && j + k < b.length && a[i + k] === b[j + k]) k += 1;
      if (k > melhor) {
        melhor = k;
        posA = i;
        posB = j;
      }
    }
  }
  return [posA, posB, melhor];
}

/**
 * KAN-192 (QA 10545): a cidade (fora dos destinos da viagem) está longe demais de todos os destinos para
 * ser um bate-volta? Sem coordenadas dos destinos ou da cidade não há como medir: não está longe.
 * Entre vários homónimos vale o mais próximo de algum destino.
 */
export function cidadeLongeDosDestinos(
  candidatos: { lat: number | null; lng: number | null }[],
  destinos: { lat: number | null; lng: number | null }[],
  maxKm = DISTANCIA_BATE_VOLTA_MAX_KM,
): boolean {
  const comCoord = <T extends { lat: number | null; lng: number | null }>(lista: T[]) =>
    lista.filter((p) => p.lat != null && p.lng != null && Number.isFinite(Number(p.lat)) && Number.isFinite(Number(p.lng)));
  const cidades = comCoord(candidatos);
  const base = comCoord(destinos);
  if (cidades.length === 0 || base.length === 0) return false;
  let minimo = Number.POSITIVE_INFINITY;
  for (const c of cidades) {
    for (const d of base) {
      minimo = Math.min(minimo, distanciaMetros(Number(c.lat), Number(c.lng), Number(d.lat), Number(d.lng)));
    }
  }
  return minimo > maxKm * 1000;
}
