export interface ContextoDiaLido {
  condition: string | null;
  temperatureC: number | null;
  holiday: string | null;
  /** A fonte de feriados falhou. A data pode ser feriado e não temos como saber. */
  holidayUnavailable: boolean;
  /** A fonte do tempo falhou ou não cobre a data. */
  unavailable: boolean;
}

const vazio: ContextoDiaLido = {
  condition: null,
  temperatureC: null,
  holiday: null,
  holidayUnavailable: false,
  unavailable: true,
};

export function condicaoDe(codigo: number): string {
  if (codigo === 0) return 'céu limpo';
  if (codigo <= 3) return 'nublado';
  if (codigo === 45 || codigo === 48) return 'neblina';
  if (codigo >= 51 && codigo <= 67) return 'chuva';
  if (codigo >= 71 && codigo <= 77) return 'neve';
  if (codigo >= 80 && codigo <= 82) return 'pancadas';
  if (codigo >= 95) return 'tempestade';
  return 'variável';
}

interface Geocode {
  latitude: number;
  longitude: number;
  country: string | null;
}

interface Clima {
  condition: string;
  temperatureC: number;
}

/** Open-Meteo (tempo) e Nager.Date (feriado nacional). Sem chave. Falha vira estado vazio. */
export async function contextoDoDia(opts: {
  cidade: string;
  data: string;
  buscar?: typeof fetch;
}): Promise<ContextoDiaLido> {
  const cidade = opts.cidade.trim();
  const data = opts.data.trim();
  if (!cidade || !/^\d{4}-\d{2}-\d{2}$/.test(data)) return vazio;
  const buscar = opts.buscar ?? fetch;
  const geo = await geocodificar(cidade, buscar);
  if (!geo) return { ...vazio, holidayUnavailable: true };
  const [clima, feriado] = await Promise.all([
    prever(geo, data, buscar),
    feriadoNaData(geo.country, data, buscar),
  ]);
  return {
    condition: clima?.condition ?? null,
    temperatureC: clima?.temperatureC ?? null,
    holiday: feriado.nome,
    holidayUnavailable: feriado.indisponivel,
    unavailable: clima == null,
  };
}

async function geocodificar(cidade: string, buscar: typeof fetch): Promise<Geocode | null> {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cidade)}&count=1&language=pt`;
  const corpo = await jsonDe(url, buscar);
  const results = corpo && Array.isArray(corpo.results) ? corpo.results : [];
  const primeiro = results[0] as { latitude?: number; longitude?: number; country_code?: string } | undefined;
  if (!primeiro || typeof primeiro.latitude !== 'number' || typeof primeiro.longitude !== 'number') return null;
  const country = typeof primeiro.country_code === 'string' ? primeiro.country_code : null;
  return { latitude: primeiro.latitude, longitude: primeiro.longitude, country };
}

async function prever(geo: Geocode, data: string, buscar: typeof fetch): Promise<Clima | null> {
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${geo.latitude}&longitude=${geo.longitude}` +
    `&daily=weather_code,temperature_2m_max&timezone=auto&start_date=${data}&end_date=${data}`;
  const corpo = await jsonDe(url, buscar);
  const daily = corpo?.daily as { time?: string[]; weather_code?: number[]; temperature_2m_max?: number[] } | undefined;
  if (!daily?.time || !daily.weather_code || !daily.temperature_2m_max) return null;
  const i = daily.time.indexOf(data);
  if (i < 0) return null;
  const codigo = daily.weather_code[i];
  const maxima = daily.temperature_2m_max[i];
  if (typeof codigo !== 'number' || typeof maxima !== 'number') return null;
  return { condition: condicaoDe(codigo), temperatureC: Math.round(maxima) };
}

async function feriadoNaData(
  country: string | null,
  data: string,
  buscar: typeof fetch,
): Promise<{ nome: string | null; indisponivel: boolean }> {
  if (!country) return { nome: null, indisponivel: true };
  const ano = data.slice(0, 4);
  const url = `https://date.nager.at/api/v3/PublicHolidays/${ano}/${encodeURIComponent(country)}`;
  const resposta = await textoDe(url, buscar);
  if (resposta == null) return { nome: null, indisponivel: true };
  let lista: unknown;
  try {
    lista = JSON.parse(resposta);
  } catch {
    return { nome: null, indisponivel: true };
  }
  if (!Array.isArray(lista)) return { nome: null, indisponivel: true };
  const dia = lista.find((item) => {
    const feriado = item as { date?: string };
    return feriado.date === data;
  }) as { localName?: string; name?: string } | undefined;
  if (!dia) return { nome: null, indisponivel: false };
  const nome = (dia.localName || dia.name || '').trim();
  return { nome: nome || null, indisponivel: false };
}

async function jsonDe(url: string, buscar: typeof fetch): Promise<Record<string, unknown> | null> {
  const texto = await textoDe(url, buscar);
  if (texto == null) return null;
  try {
    const corpo = JSON.parse(texto) as unknown;
    return corpo && typeof corpo === 'object' ? (corpo as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

async function textoDe(url: string, buscar: typeof fetch): Promise<string | null> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 4000);
  try {
    const resposta = await buscar(url, { signal: ctrl.signal });
    if (!resposta.ok) return null;
    return await resposta.text();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
