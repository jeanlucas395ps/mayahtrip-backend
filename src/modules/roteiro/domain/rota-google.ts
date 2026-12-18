export type PontoRota = { latitude: number; longitude: number };

export type ModoRota = 'WALK' | 'DRIVE';

export const LIMITE_SO_A_PE_METROS = 1000;
export const LIMITE_A_PE_E_CARRO_METROS = 5000;

export type ResultadoModoRota = {
  pontos: PontoRota[];
  distanciaMetros: number;
  duracaoSegundos: number;
  fallback?: boolean;
};

export type ResultadoModoTrecho = ResultadoModoRota & {
  modo: ModoRota;
};

export type TrechoRota = {
  origem: PontoRota;
  destino: PontoRota;
  distanciaLinhaRetaMetros: number;
  modosPermitidos: ModoRota[];
  modos: ResultadoModoTrecho[];
};

export type RotaGoogle = {
  pontos: PontoRota[];
  distanciaMetros: number;
  duracaoSegundos: number;
  /** KAN-337: true quando o Google falhou e o valor é uma estimativa haversine. */
  fallback?: boolean;
  /** KAN-285: modos aplicáveis ao conjunto de trechos do dia. */
  modosDisponiveis?: ModoRota[];
  /** KAN-285: detalhamento por par consecutivo de paradas. */
  trechos?: TrechoRota[];
  /** KAN-285: rota agregada por modo quando disponível. */
  rotasPorModo?: Partial<Record<ModoRota, ResultadoModoRota>>;
};

const ROTAS = 'https://routes.googleapis.com/directions/v2:computeRoutes';
const VELOCIDADE_METROS_POR_SEGUNDO: Record<ModoRota, number> = {
  WALK: 5000 / 3600,
  DRIVE: 30000 / 3600,
};

/**
 * KAN-285 (decisão do Jean 16/12):
 * - < 1 km: só a pé (WALK)
 * - 1 km a 5 km (inclusive): a pé e de carro (WALK e DRIVE)
 * - > 5 km: só de carro (DRIVE)
 */
export function modosPorDistanciaMetros(distanciaMetros: number): ModoRota[] {
  if (distanciaMetros < LIMITE_SO_A_PE_METROS) return ['WALK'];
  if (distanciaMetros <= LIMITE_A_PE_E_CARRO_METROS) return ['WALK', 'DRIVE'];
  return ['DRIVE'];
}

/** Modos disponíveis para o conjunto de trechos consecutivos. */
export function modosPorPontos(pontos: PontoRota[]): ModoRota[] {
  const validos = pontos.filter((p) => Number.isFinite(p.latitude) && Number.isFinite(p.longitude));
  if (validos.length < 2) return ['WALK'];
  const tem = new Set<ModoRota>();
  for (let i = 1; i < validos.length; i++) {
    for (const m of modosPorDistanciaMetros(haversineMetros(validos[i - 1], validos[i]))) {
      tem.add(m);
    }
  }
  const out: ModoRota[] = [];
  if (tem.has('WALK')) out.push('WALK');
  if (tem.has('DRIVE')) out.push('DRIVE');
  return out.length > 0 ? out : ['WALK'];
}

async function chamarRoutesApiTrecho(
  origem: PontoRota,
  destino: PontoRota,
  modo: ModoRota,
  buscar: typeof fetch,
  apiKey: string,
): Promise<ResultadoModoRota | null> {
  try {
    const resposta = await buscar(ROTAS, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': apiKey,
        'X-Goog-FieldMask': 'routes.duration,routes.distanceMeters,routes.polyline.encodedPolyline',
      },
      body: JSON.stringify({
        origin: latLng(origem),
        destination: latLng(destino),
        intermediates: [],
        travelMode: modo,
      }),
    });
    if (!resposta.ok) return null;
    const json = (await resposta.json()) as {
      routes?: { distanceMeters?: number; duration?: string; polyline?: { encodedPolyline?: string } }[];
    };
    const rota = json.routes?.[0];
    const encoded = rota?.polyline?.encodedPolyline;
    if (!encoded) return null;
    const linha = decodificarPolyline(encoded);
    if (linha.length < 2) return null;
    return {
      pontos: linha,
      distanciaMetros: rota?.distanceMeters ?? 0,
      duracaoSegundos: segundosDe(rota?.duration),
    };
  } catch {
    return null;
  }
}

function estimativaTrechoFallback(origem: PontoRota, destino: PontoRota, modo: ModoRota): ResultadoModoTrecho {
  const reta = haversineMetros(origem, destino);
  const distanciaReal = reta * 1.3;
  const duracaoSegundos = Math.round(distanciaReal / VELOCIDADE_METROS_POR_SEGUNDO[modo]);
  return {
    modo,
    pontos: [origem, destino],
    distanciaMetros: Math.round(distanciaReal),
    duracaoSegundos,
    fallback: true,
  };
}

function agregarTrechosPorModo(trechos: TrechoRota[], modoAlvo: ModoRota): ResultadoModoRota {
  const pontos: PontoRota[] = [];
  let distanciaMetros = 0;
  let duracaoSegundos = 0;
  let algumFallback = false;

  for (const t of trechos) {
    const escolhido = t.modos.find((m) => m.modo === modoAlvo) ?? t.modos[0];
    if (!escolhido) continue;
    distanciaMetros += escolhido.distanciaMetros;
    duracaoSegundos += escolhido.duracaoSegundos;
    if (escolhido.fallback) algumFallback = true;
    for (const p of escolhido.pontos) {
      const ult = pontos[pontos.length - 1];
      if (!ult || ult.latitude !== p.latitude || ult.longitude !== p.longitude) {
        pontos.push(p);
      }
    }
  }

  return {
    pontos,
    distanciaMetros,
    duracaoSegundos,
    ...(algumFallback ? { fallback: true } : {}),
  };
}

/**
 * Traça a rota pela Routes API escolhendo WALK e/ou DRIVE por par consecutivo
 * de paradas conforme a regra de distância (KAN-285).
 * Retorna `null` sem chave, com menos de 2 pontos ou se todas as chamadas ao Google falharem.
 */
export async function calcularRotaGoogle(
  pontos: PontoRota[],
  buscar: typeof fetch = fetch,
  apiKey = (process.env.GOOGLE_PLACES_API_KEY || process.env.GOOGLE_MAPS_API_KEY || '').trim(),
  modoPreferido?: ModoRota,
): Promise<RotaGoogle | null> {
  const validos = pontos.filter(
    (p) => Number.isFinite(p.latitude) && Number.isFinite(p.longitude),
  );
  if (validos.length < 2 || !apiKey) return null;
  const amostra = validos.length <= 27 ? validos : amostrar(validos, 27);

  const trechos: TrechoRota[] = [];
  let algumSucessoGoogle = false;

  for (let i = 1; i < amostra.length; i++) {
    const origem = amostra[i - 1];
    const destino = amostra[i];
    const distanciaLinhaRetaMetros = Math.round(haversineMetros(origem, destino));
    const modosPermitidos = modosPorDistanciaMetros(distanciaLinhaRetaMetros);
    const modos: ResultadoModoTrecho[] = [];

    for (const modo of modosPermitidos) {
      const res = await chamarRoutesApiTrecho(origem, destino, modo, buscar, apiKey);
      if (res) {
        algumSucessoGoogle = true;
        modos.push({ modo, ...res });
      } else {
        modos.push(estimativaTrechoFallback(origem, destino, modo));
      }
    }

    trechos.push({ origem, destino, distanciaLinhaRetaMetros, modosPermitidos, modos });
  }

  if (!algumSucessoGoogle) return null;

  const modosDisponiveis = modosPorPontos(amostra);
  const rotasPorModo: Partial<Record<ModoRota, ResultadoModoRota>> = {};
  for (const m of modosDisponiveis) {
    rotasPorModo[m] = agregarTrechosPorModo(trechos, m);
  }
  const modoPrincipal =
    modoPreferido && modosDisponiveis.includes(modoPreferido) ? modoPreferido : modosDisponiveis[0];
  const principal = rotasPorModo[modoPrincipal] ?? agregarTrechosPorModo(trechos, modoPrincipal);

  return {
    pontos: principal.pontos,
    distanciaMetros: principal.distanciaMetros,
    duracaoSegundos: principal.duracaoSegundos,
    ...(principal.fallback ? { fallback: true } : {}),
    modosDisponiveis,
    trechos,
    rotasPorModo,
  };
}

/**
 * KAN-337 / KAN-285: estimativa haversine quando o Google não está disponível.
 * Aplica a mesma regra de modos por distância (5 km/h para WALK, 30 km/h para DRIVE)
 * com fator de tortuosidade 1.3.
 */
export function estimativaRotaFallback(pontos: PontoRota[], modoPreferido?: ModoRota): RotaGoogle {
  const validos = pontos.filter((p) => Number.isFinite(p.latitude) && Number.isFinite(p.longitude));
  if (validos.length < 2) {
    return {
      pontos: validos,
      distanciaMetros: 0,
      duracaoSegundos: 0,
      fallback: true,
      modosDisponiveis: ['WALK'],
      trechos: [],
    };
  }

  const trechos: TrechoRota[] = [];
  for (let i = 1; i < validos.length; i++) {
    const origem = validos[i - 1];
    const destino = validos[i];
    const distanciaLinhaRetaMetros = Math.round(haversineMetros(origem, destino));
    const modosPermitidos = modosPorDistanciaMetros(distanciaLinhaRetaMetros);
    const modos = modosPermitidos.map((m) => estimativaTrechoFallback(origem, destino, m));
    trechos.push({ origem, destino, distanciaLinhaRetaMetros, modosPermitidos, modos });
  }

  const modosDisponiveis = modosPorPontos(validos);
  const rotasPorModo: Partial<Record<ModoRota, ResultadoModoRota>> = {};
  for (const m of modosDisponiveis) {
    rotasPorModo[m] = agregarTrechosPorModo(trechos, m);
  }
  const modoPrincipal =
    modoPreferido && modosDisponiveis.includes(modoPreferido) ? modoPreferido : modosDisponiveis[0];
  const principal = rotasPorModo[modoPrincipal] ?? agregarTrechosPorModo(trechos, modoPrincipal);

  return {
    pontos: [validos[0], validos[validos.length - 1]],
    distanciaMetros: principal.distanciaMetros,
    duracaoSegundos: principal.duracaoSegundos,
    fallback: true,
    modosDisponiveis,
    trechos,
    rotasPorModo,
  };
}

export function haversineMetros(a: PontoRota, b: PontoRota): number {
  const R = 6_371_000;
  const dLat = ((b.latitude - a.latitude) * Math.PI) / 180;
  const dLng = ((b.longitude - a.longitude) * Math.PI) / 180;
  const sinDLat = Math.sin(dLat / 2);
  const sinDLng = Math.sin(dLng / 2);
  const h = sinDLat ** 2 + Math.cos((a.latitude * Math.PI) / 180) * Math.cos((b.latitude * Math.PI) / 180) * sinDLng ** 2;
  return R * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

function latLng(ponto: PontoRota) {
  return { location: { latLng: { latitude: ponto.latitude, longitude: ponto.longitude } } };
}

function segundosDe(duration: string | undefined): number {
  const n = Number((duration ?? '').replace(/s$/, ''));
  return Number.isFinite(n) ? Math.round(n) : 0;
}

function amostrar(pontos: PontoRota[], max: number): PontoRota[] {
  const ultimo = pontos.length - 1;
  const escolhidos = new Set<number>([0, ultimo]);
  for (let i = 1; escolhidos.size < max; i++) {
    escolhidos.add(Math.round((ultimo * i) / (max - 1)));
  }
  return [...escolhidos].sort((a, b) => a - b).map((i) => pontos[i]);
}

/** Polyline codificada do Google (precisão 1e5). */
export function decodificarPolyline(encoded: string): PontoRota[] {
  const pontos: PontoRota[] = [];
  let index = 0;
  let lat = 0;
  let lng = 0;
  while (index < encoded.length) {
    const latDelta = lerTrecho();
    const lngDelta = lerTrecho();
    if (latDelta == null || lngDelta == null) break;
    lat += latDelta;
    lng += lngDelta;
    pontos.push({ latitude: lat / 1e5, longitude: lng / 1e5 });
  }
  return pontos;

  function lerTrecho(): number | null {
    let resultado = 0;
    let desloc = 0;
    let b = 0;
    do {
      if (index >= encoded.length) return null;
      b = encoded.charCodeAt(index++) - 63;
      resultado |= (b & 0x1f) << desloc;
      desloc += 5;
    } while (b >= 0x20);
    return resultado & 1 ? ~(resultado >> 1) : resultado >> 1;
  }
}

