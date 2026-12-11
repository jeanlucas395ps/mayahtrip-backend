export type PontoRota = { latitude: number; longitude: number };

export type RotaGoogle = {
  pontos: PontoRota[];
  distanciaMetros: number;
  duracaoSegundos: number;
  /** KAN-337: true quando o Google falhou e o valor é uma estimativa haversine (a pé 5 km/h). */
  fallback?: boolean;
};

const ROTAS = 'https://routes.googleapis.com/directions/v2:computeRoutes';

/** Traça a rota a pé pela Routes API. `null` sem chave, com menos de 2 pontos ou se o Google falhar. */
export async function calcularRotaGoogle(
  pontos: PontoRota[],
  buscar: typeof fetch = fetch,
  apiKey = (process.env.GOOGLE_PLACES_API_KEY || process.env.GOOGLE_MAPS_API_KEY || '').trim(),
): Promise<RotaGoogle | null> {
  const validos = pontos.filter(
    (p) => Number.isFinite(p.latitude) && Number.isFinite(p.longitude),
  );
  if (validos.length < 2 || !apiKey) return null;
  const amostra = validos.length <= 27 ? validos : amostrar(validos, 27);
  const [origem, ...resto] = amostra;
  const destino = resto.pop()!;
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
        intermediates: resto.map(latLng),
        travelMode: 'WALK',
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

/**
 * KAN-337: estimativa haversine quando o Google não está disponível.
 * Usa velocidade a pé de 5 km/h (1,39 m/s) e linha reta com fator de tortuosidade 1.3.
 */
export function estimativaRotaFallback(pontos: PontoRota[]): RotaGoogle {
  const validos = pontos.filter((p) => Number.isFinite(p.latitude) && Number.isFinite(p.longitude));
  let distancia = 0;
  for (let i = 1; i < validos.length; i++) {
    distancia += haversineMetros(validos[i - 1], validos[i]);
  }
  const distanciaReal = distancia * 1.3;
  const duracaoSegundos = Math.round(distanciaReal / (5000 / 3600));
  return {
    pontos: validos.length >= 2 ? [validos[0], validos[validos.length - 1]] : validos,
    distanciaMetros: Math.round(distanciaReal),
    duracaoSegundos,
    fallback: true,
  };
}

function haversineMetros(a: PontoRota, b: PontoRota): number {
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
