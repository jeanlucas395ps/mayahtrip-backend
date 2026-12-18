/**
 * KAN-359 (QA 11058): cidade do lugar e nome localizado.
 *
 * 1) A cidade pelo centro mais próximo não tinha peso: a Torre de Belém caía em
 *    «Amadora» (centro a ~7 km) em vez de Lisboa (~7,7 km). Cidades relevantes
 *    (geography.cities.is_relevant) contam com a distância reduzida pelo peso.
 * 2) Várias cidades só têm tradução «en» no banco (Rome, Lisbon). Sem tradução
 *    no idioma pedido, usamos o nome canónico deste dicionário.
 */
export const PESO_CIDADE_RELEVANTE = 0.25;

/**
 * KAN-359 (QA 11094): o município que o próprio Google põe no endereço do lugar
 * (ex.: «… 1400-206 Lisboa, Portugal») é o sinal mais forte — não dependemos só
 * de is_relevant (dado do HML). A cidade citada no endereço conta com a
 * distância reduzida por este peso.
 */
export const PESO_CIDADE_NO_ENDERECO = 0.05;

export interface CandidatoCidade {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  isRelevant: boolean;
  /** Nome canónico (geography.cities.name), além do nome exibido. */
  canonico?: string | null;
}

function normalizar(texto: string): string {
  return texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

/** Nomes pelos quais a cidade pode aparecer no endereço do Google (canónico, exibido, pt-BR, es). */
export function nomesDaCidade(c: { name: string; canonico?: string | null }): string[] {
  const base = [c.name, c.canonico ?? ''].filter((n) => n && n.trim());
  const extra: string[] = [];
  for (const n of base) {
    const dic = NOMES_CIDADE[n.trim().toLowerCase()];
    if (dic) extra.push(dic['pt-BR'], dic.es);
  }
  return [...new Set([...base, ...extra].map((n) => normalizar(n.trim())))].filter((n) => n.length >= 3);
}

/** O endereço do Google cita esta cidade como palavra inteira? */
export function enderecoCitaCidade(endereco: string | null | undefined, c: { name: string; canonico?: string | null }): boolean {
  if (!endereco || !endereco.trim()) return false;
  const alvo = normalizar(endereco);
  return nomesDaCidade(c).some((nome) => {
    const escapado = nome.replace(/[.*+?^$()|[\]\\{}]/g, '\\$&');
    return new RegExp('(^|[^a-z0-9])' + escapado + '([^a-z0-9]|$)').test(alvo);
  });
}

/**
 * KAN-179 (QA 10579): texto com o município do lugar (cidade do Nominatim,
 * displayName, endereço) para usar como dica em escolherCidadeDoLugar. Sem
 * dica, um lugar perto da divisa cai na cidade vizinha cujo centro está mais perto.
 */
export function dicaDeCidade(...partes: (string | null | undefined)[]): string | null {
  const textos = partes.map((p) => (p ?? '').trim()).filter((p) => p.length > 0);
  return textos.length > 0 ? textos.join(', ') : null;
}

/**
 * KAN-179 (QA 11157): extrai displayName / endereço do provider_metadata das
 * referências externas (OSM/Google) para usar como dica de município quando o
 * endereço local só tem bairro (ex.: Vila Buenos Aires sem «São Paulo»).
 */
export function dicaDeCidadeDeReferencias(
  refs?: { providerMetadata?: Record<string, unknown> | null }[] | null,
): string[] {
  const out: string[] = [];
  for (const r of refs ?? []) {
    const meta = r?.providerMetadata;
    if (!meta || typeof meta !== 'object') continue;
    for (const chave of ['displayName', 'cityName', 'formattedAddress', 'address']) {
      const v = meta[chave];
      if (typeof v === 'string' && v.trim().length > 0) out.push(v.trim());
    }
    const detalhe = meta['detalhe'];
    if (detalhe && typeof detalhe === 'object') {
      const d = detalhe as Record<string, unknown>;
      for (const chave of ['formattedAddress', 'shortFormattedAddress', 'address']) {
        const v = d[chave];
        if (typeof v === 'string' && v.trim().length > 0) out.push(v.trim());
      }
    }
  }
  return out;
}

/** Distância equiretangular ao quadrado (graus²), a mesma do SQL. */
export function distancia2(lat: number, lng: number, c: { latitude: number; longitude: number }): number {
  const dLat = c.latitude - lat;
  const dLng = (c.longitude - lng) * Math.cos((lat * Math.PI) / 180);
  return dLat * dLat + dLng * dLng;
}

/**
 * Escolhe a cidade do ponto: menor distância², com peso para a cidade citada no
 * endereço do Google (município) e para as relevantes.
 */
export function escolherCidadeDoLugar<T extends CandidatoCidade>(
  lat: number,
  lng: number,
  candidatos: T[],
  enderecoGoogle?: string | null,
): T | null {
  let melhor: T | null = null;
  let melhorNota = Number.POSITIVE_INFINITY;
  for (const c of candidatos) {
    const noEndereco = enderecoCitaCidade(enderecoGoogle, c);
    const nota =
      distancia2(lat, lng, c) * (c.isRelevant ? PESO_CIDADE_RELEVANTE : 1) * (noEndereco ? PESO_CIDADE_NO_ENDERECO : 1);
    if (nota < melhorNota) {
      melhor = c;
      melhorNota = nota;
    }
  }
  return melhor;
}

export type IdiomaCidade = 'pt-BR' | 'es';

/** Nome canónico (geography.cities.name, minúsculas) → pt-BR e es, com o país. */
export const NOMES_CIDADE: Readonly<Record<string, { iso2: string; 'pt-BR': string; es: string }>> = {
  rome: { iso2: 'IT', 'pt-BR': 'Roma', es: 'Roma' },
  lisbon: { iso2: 'PT', 'pt-BR': 'Lisboa', es: 'Lisboa' },
  milan: { iso2: 'IT', 'pt-BR': 'Milão', es: 'Milán' },
  florence: { iso2: 'IT', 'pt-BR': 'Florença', es: 'Florencia' },
  venice: { iso2: 'IT', 'pt-BR': 'Veneza', es: 'Venecia' },
  naples: { iso2: 'IT', 'pt-BR': 'Nápoles', es: 'Nápoles' },
  turin: { iso2: 'IT', 'pt-BR': 'Turim', es: 'Turín' },
  seville: { iso2: 'ES', 'pt-BR': 'Sevilha', es: 'Sevilla' },
  madrid: { iso2: 'ES', 'pt-BR': 'Madri', es: 'Madrid' },
  paris: { iso2: 'FR', 'pt-BR': 'Paris', es: 'París' },
  london: { iso2: 'GB', 'pt-BR': 'Londres', es: 'Londres' },
  edinburgh: { iso2: 'GB', 'pt-BR': 'Edimburgo', es: 'Edimburgo' },
  berlin: { iso2: 'DE', 'pt-BR': 'Berlim', es: 'Berlín' },
  munich: { iso2: 'DE', 'pt-BR': 'Munique', es: 'Múnich' },
  cologne: { iso2: 'DE', 'pt-BR': 'Colônia', es: 'Colonia' },
  vienna: { iso2: 'AT', 'pt-BR': 'Viena', es: 'Viena' },
  prague: { iso2: 'CZ', 'pt-BR': 'Praga', es: 'Praga' },
  budapest: { iso2: 'HU', 'pt-BR': 'Budapeste', es: 'Budapest' },
  warsaw: { iso2: 'PL', 'pt-BR': 'Varsóvia', es: 'Varsovia' },
  athens: { iso2: 'GR', 'pt-BR': 'Atenas', es: 'Atenas' },
  brussels: { iso2: 'BE', 'pt-BR': 'Bruxelas', es: 'Bruselas' },
  amsterdam: { iso2: 'NL', 'pt-BR': 'Amsterdã', es: 'Ámsterdam' },
  copenhagen: { iso2: 'DK', 'pt-BR': 'Copenhague', es: 'Copenhague' },
  geneva: { iso2: 'CH', 'pt-BR': 'Genebra', es: 'Ginebra' },
  moscow: { iso2: 'RU', 'pt-BR': 'Moscou', es: 'Moscú' },
  'new york': { iso2: 'US', 'pt-BR': 'Nova York', es: 'Nueva York' },
};

/** Nome da cidade no idioma: tradução do banco > dicionário > nome canónico. */
export function nomeCidadeLocalizado(nome: string | null, idioma: string, traducao?: string | null): string | null {
  if (traducao && traducao.trim()) return traducao;
  if (!nome) return nome;
  if (idioma !== 'pt-BR' && idioma !== 'es') return nome;
  return NOMES_CIDADE[nome.trim().toLowerCase()]?.[idioma] ?? nome;
}

function literal(texto: string): string {
  return "'" + texto.replace(/'/g, "''") + "'";
}

/**
 * Espelho SQL de nomeCidadeLocalizado para o COALESCE dos SELECTs: CASE pelo
 * idioma (parâmetro) e pelo nome canónico. Só usa as constantes acima.
 */
export function fallbackNomeCidadeSql(paramIdioma: string, coluna = 'c.name'): string {
  const ramo = (idioma: IdiomaCidade) =>
    'CASE lower(' + coluna + ') ' +
    Object.entries(NOMES_CIDADE)
      .map(([chave, v]) => 'WHEN ' + literal(chave) + ' THEN ' + literal(v[idioma]))
      .join(' ') +
    ' END';
  return '(CASE ' + paramIdioma + "::text WHEN 'pt-BR' THEN " + ramo('pt-BR') + " WHEN 'es' THEN " + ramo('es') + ' END)';
}
