import type { AtividadeValida } from './geracao-dia';
import { deMinutos, paraMinutos } from './normalizacao-dia';
import { distanciaKm } from './transfer-intercidade';

export interface HorarioFuncionamentoDia {
  weekday: number; // 0 = domingo .. 6 = sábado
  open: string | null; // "09:00"
  close: string | null; // "18:00"
  closed: boolean;
}

export interface OpcoesAgendamentoDia {
  date?: string | null;
  lat?: number | null;
  openingHoursPorTitulo?: Map<string, HorarioFuncionamentoDia[]>;
  inicioMinimoMin?: number;
}

const PADRAO_LUZ_DO_DIA =
  /\b(mirante|miradouro|parque|park|jardim|jardins|garden|lago|lake|praia|beach|montanha|mountain|colina|hill|trilha|trilho|uetliberg|teleferico|teleférico|belvedere|viewpoint|botanico|botânico|passeio de barco|ponte|torre panoramica|torre panorâmica|monte|serra)\b/i;

const PADRAO_MUSEU =
  /\b(museu|museum|galeria|gallery|palacio|palácio|palace|castelo|castle|aquario|aquário|oceanario|oceanário|kunsthaus|louvre|uffizi|prado|coliseu|colosseum|catedral|basilica|basílica|duomo|monasterio|mosteiro|jeronimos|jerónimos)\b/i;

const PADRAO_CAFE =
  /\b(cafe|café|cafeteria|doceria|pastelaria|padaria|bakery|gelateria|sorveteria|confeitaria|patisserie|pâtisserie|brunch)\b/i;

const PADRAO_REFEICAO =
  /\b(almoco|almoço|jantar|restaurante|restaurant|trattoria|osteria|bistro|bistrô|tasca|taberna|churrascaria|pizzaria)\b/i;

const PADRAO_RAPIDO =
  /\b(praca|praça|plaza|piazza|estacao|estação|fonte|fontana|arco|monumento|estatua|estátua|livraria|igreja|church)\b/i;

export function ehAtividadeLuzDoDia(title: string, style?: string | null): boolean {
  if (PADRAO_REFEICAO.test(title) || PADRAO_CAFE.test(title)) return false;
  if (style === 'alimentacao' || style === 'transporte' || style === 'hospedagem') return false;
  return PADRAO_LUZ_DO_DIA.test(title);
}

export function calcularPorDoSolMinutos(dateIso?: string | null, lat?: number | null): number {
  const latitude = typeof lat === 'number' && Number.isFinite(lat) ? Math.max(-65, Math.min(65, lat)) : 42;
  let dayOfYear = 172;
  if (dateIso && /^\d{4}-\d{2}-\d{2}/.test(dateIso)) {
    const [y, m, d] = dateIso.slice(0, 10).split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d));
    const start = new Date(Date.UTC(y, 0, 0));
    dayOfYear = Math.floor((dt.getTime() - start.getTime()) / 86_400_000);
  }

  const rad = Math.PI / 180;
  const decl = -23.44 * rad * Math.cos(((2 * Math.PI) / 365) * (dayOfYear + 10));
  const latRad = latitude * rad;
  const cosH = Math.max(-0.98, Math.min(0.98, -Math.tan(latRad) * Math.tan(decl)));
  const halfDayHours = (Math.acos(cosH) / rad) / 15;
  const sunsetHours = 12.6 + halfDayHours;
  const sunsetMin = Math.round(sunsetHours * 60);
  return Math.max(16 * 60, Math.min(21 * 60 + 30, sunsetMin));
}

export function duracaoRealistaMinutos(a: AtividadeValida): number {
  if (a.transition) return Math.max(30, a.durationMinutes || 120);
  const title = a.title ?? '';
  const atual = a.durationMinutes;

  if (atual >= 35 && atual <= 240 && atual !== 90) {
    return Math.round(atual / 5) * 5;
  }

  if (PADRAO_MUSEU.test(title)) return 105;
  if (PADRAO_CAFE.test(title)) return 45;
  if (PADRAO_REFEICAO.test(title) || a.style === 'alimentacao') return 75;
  if (PADRAO_RAPIDO.test(title)) return 50;
  if (PADRAO_LUZ_DO_DIA.test(title)) return 80;
  return 70;
}

export function estimarDeslocamentoMinutos(anterior: AtividadeValida, atual: AtividadeValida): number {
  if (
    anterior.locationLat != null &&
    anterior.locationLng != null &&
    atual.locationLat != null &&
    atual.locationLng != null
  ) {
    const km = distanciaKm(
      { lat: anterior.locationLat, lng: anterior.locationLng },
      { lat: atual.locationLat, lng: atual.locationLng },
    );
    if (km <= 0.2) return 10;
    if (km <= 1.8) {
      return Math.max(10, Math.min(35, Math.ceil(((km / 4.5) * 60) / 5) * 5));
    }
    return Math.max(15, Math.min(45, Math.ceil(((km / 18) * 60 + 10) / 5) * 5));
  }
  return 15;
}

function normalizarChave(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function weekdayDe(dateIso?: string | null): number | null {
  if (!dateIso || !/^\d{4}-\d{2}-\d{2}/.test(dateIso)) return null;
  const [y, m, d] = dateIso.slice(0, 10).split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

function janelaFuncionamento(
  a: AtividadeValida,
  weekday: number | null,
  mapa?: Map<string, HorarioFuncionamentoDia[]>,
): { openMin: number; closeMin: number; closed: boolean } | null {
  if (weekday == null || !mapa || mapa.size === 0) return null;
  const lista = mapa.get(normalizarChave(a.title)) ?? (a.locationName ? mapa.get(normalizarChave(a.locationName)) : undefined);
  if (!lista || lista.length === 0) return null;
  const doDia = lista.find((h) => h.weekday === weekday);
  if (!doDia) return null;
  if (doDia.closed) return { openMin: 0, closeMin: 0, closed: true };
  if (!doDia.open || !doDia.close) return null;
  const openMin = paraMinutos(doDia.open.slice(0, 5));
  let closeMin = paraMinutos(doDia.close.slice(0, 5));
  if (closeMin <= openMin) closeMin = 23 * 60 + 30;
  return { openMin, closeMin, closed: false };
}

export function agendarAtividadesDoDia(
  atividades: AtividadeValida[],
  opcoes: OpcoesAgendamentoDia = {},
): AtividadeValida[] {
  if (atividades.length === 0) return [];

  const porDoSol = calcularPorDoSolMinutos(opcoes.date, opcoes.lat);
  const weekday = weekdayDe(opcoes.date);

  const transicoes = atividades.filter((a) => a.transition);
  let reais = atividades
    .filter((a) => !a.transition)
    .map((a) => ({ ...a, durationMinutes: duracaoRealistaMinutos(a) }));

  if (weekday != null && opcoes.openingHoursPorTitulo) {
    reais = reais.filter((a) => {
      const j = janelaFuncionamento(a, weekday, opcoes.openingHoursPorTitulo);
      return !j?.closed;
    });
  }

  const luzDoDia: AtividadeValida[] = [];
  const outras: AtividadeValida[] = [];
  const noturnas: AtividadeValida[] = [];

  for (const a of reais) {
    const t = paraMinutos(a.time);
    if (ehAtividadeLuzDoDia(a.title, a.style)) {
      luzDoDia.push(a);
    } else if (/jantar|dinner|bar\b|fado|noturn/i.test(a.title) || t >= 18 * 60 + 30) {
      noturnas.push(a);
    } else {
      outras.push(a);
    }
  }

  const ordenadas = [...luzDoDia, ...outras, ...noturnas];

  let cursor = opcoes.inicioMinimoMin ?? 9 * 60;
  for (const tr of transicoes) {
    const fimTr = paraMinutos(tr.time) + Math.max(30, tr.durationMinutes || 120);
    if (fimTr + 15 > cursor) cursor = fimTr + 15;
  }

  const agendadas: AtividadeValida[] = [];
  let anterior: AtividadeValida | null = null;

  for (const item of ordenadas) {
    const desloc = anterior ? estimarDeslocamentoMinutos(anterior, item) : 0;
    let inicio = anterior ? paraMinutos(anterior.time) + anterior.durationMinutes + desloc : cursor;

    if (/jantar|dinner/i.test(item.title) && inicio < 19 * 60) {
      inicio = 19 * 60;
    }

    const janela = janelaFuncionamento(item, weekday, opcoes.openingHoursPorTitulo);
    if (janela && !janela.closed) {
      if (inicio < janela.openMin) inicio = janela.openMin;
      if (inicio + item.durationMinutes > janela.closeMin) continue;
    }

    if (ehAtividadeLuzDoDia(item.title, item.style)) {
      if (inicio + item.durationMinutes > porDoSol) {
        const disponivel = porDoSol - inicio;
        if (disponivel >= 45) {
          item.durationMinutes = Math.floor(disponivel / 5) * 5;
        } else {
          continue;
        }
      }
    }

    inicio = Math.ceil(inicio / 5) * 5;
    if (inicio + item.durationMinutes > 23 * 60 + 30) continue;

    const pronta: AtividadeValida = { ...item, time: deMinutos(inicio) };
    agendadas.push(pronta);
    anterior = pronta;
  }

  return [...transicoes, ...agendadas];
}

export interface RelatorioValidacaoDia {
  valido: boolean;
  erros: string[];
}

export function validarCronogramaDoDia(
  atividades: AtividadeValida[],
  opcoes: OpcoesAgendamentoDia = {},
): RelatorioValidacaoDia {
  const erros: string[] = [];
  const porDoSol = calcularPorDoSolMinutos(opcoes.date, opcoes.lat);
  const weekday = weekdayDe(opcoes.date);

  for (let i = 0; i < atividades.length; i += 1) {
    const a = atividades[i];
    const ini = paraMinutos(a.time);
    const fim = ini + a.durationMinutes;

    if (!a.transition && a.durationMinutes < 30) {
      erros.push('Duração irreal (' + a.durationMinutes + ' min) em "' + a.title + '"');
    }

    if (i > 0) {
      const prev = atividades[i - 1];
      const prevFim = paraMinutos(prev.time) + prev.durationMinutes;
      if (ini < prevFim) {
        erros.push('Sobreposição: "' + a.title + '" (' + a.time + ') começa antes do fim de "' + prev.title + '" (' + deMinutos(prevFim) + ')');
      }
    }

    if (!a.transition && ehAtividadeLuzDoDia(a.title, a.style) && fim > porDoSol) {
      erros.push('Luz do dia violada: "' + a.title + '" termina às ' + deMinutos(fim) + ' após pôr do sol (' + deMinutos(porDoSol) + ')');
    }

    const janela = janelaFuncionamento(a, weekday, opcoes.openingHoursPorTitulo);
    if (janela) {
      if (janela.closed) {
        erros.push('Lugar fechado no dia da semana: "' + a.title + '"');
      } else if (ini < janela.openMin || fim > janela.closeMin) {
        erros.push('Fora do horário de funcionamento: "' + a.title + '" (' + a.time + '-' + deMinutos(fim) + ')');
      }
    }
  }

  return { valido: erros.length === 0, erros };
}

