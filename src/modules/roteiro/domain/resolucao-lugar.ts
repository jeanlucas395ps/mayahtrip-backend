import { createHash } from 'node:crypto';
import { normalizarChaveLugar } from './distribuicao-roteiro';

export const PREFIXO_CACHE_LUGAR = 'roteiro:place:v1:';
export const TTL_CACHE_NEGATIVO_SEGUNDOS = 24 * 60 * 60;
export const RAIO_NEARBY_M = 200;
export const DISTANCIA_BD_MAX_M = 300;
export const CONCORRENCIA_RESOLUCAO = 4;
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
 * Regra PHP findAndSetPlaceId: contém um ao outro, ou
 * similar_text(place, atividade) > 0,4 * strlen(atividade).
 */
export function lugarERelevante(nomeAtividade: string, nomeLugar: string): boolean {
  const atividade = normalizarChaveLugar(nomeAtividade);
  const lugar = normalizarChaveLugar(nomeLugar);
  if (!atividade || !lugar) return false;
  if (lugar.includes(atividade) || atividade.includes(lugar)) return true;
  return similarText(lugar, atividade) > atividade.length * 0.4;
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
