import type { AtividadeValida } from './geracao-dia';
import { ajustarHorarios, ehCidadeDoDestino, mesmaCidade, normalizarNomeCidadePtBr, paraMinutos } from './normalizacao-dia';

/**
 * KAN-282 (QA 11139): o dia pertence à cidade planejada (itinerary_days.trip_destination_id).
 * Paradas em outro destino da viagem saem; a única transição permitida é a chegada à cidade do dia,
 * sempre antes das paradas. Transição não conta no teto de paradas (decisão do Jean, 05/12).
 */
export function restringirACidadeDoDia(
  atividades: AtividadeValida[],
  opcoes: { cidadeDoDia: string; cidadeInicial: string | null; destinos: string[] },
): { atividades: AtividadeValida[]; removidas: string[] } {
  const { cidadeDoDia, cidadeInicial, destinos } = opcoes;
  const muda = !!cidadeInicial && !mesmaCidade(cidadeInicial, cidadeDoDia);
  const removidas: string[] = [];
  let transicao: AtividadeValida | null = null;
  const paradas: AtividadeValida[] = [];
  for (const a of atividades) {
    if (a.transition) {
      if (muda && !transicao && mesmaCidade(a.toCity, cidadeDoDia)) {
        transicao = { ...a, fromCity: cidadeInicial, city: cidadeInicial ?? a.city };
      } else {
        removidas.push(a.title);
      }
      continue;
    }
    if (ehCidadeDoDestino(a.city, destinos) && !mesmaCidade(a.city, cidadeDoDia)) {
      removidas.push(a.title);
      continue;
    }
    paradas.push(a);
  }
  if (muda && !transicao) {
    transicao = {
      time: '08:00',
      title: `Transição para ${normalizarNomeCidadePtBr(cidadeDoDia)}`,
      description: `Deslocamento de ${cidadeInicial} para ${cidadeDoDia}.`,
      city: cidadeInicial!,
      style: 'transporte',
      durationMinutes: 120,
      estimatedCost: null,
      tips: [],
      locationName: null,
      locationAddress: null,
      locationLat: null,
      locationLng: null,
      transition: true,
      fromCity: cidadeInicial,
      toCity: cidadeDoDia,
      transportMode: null,
    };
  }
  if (!transicao) return { atividades: paradas, removidas };
  const primeira = paradas.length ? Math.min(...paradas.map((p) => paraMinutos(p.time))) : 9 * 60;
  const inicio = Math.max(5 * 60, primeira - transicao.durationMinutes);
  const hm = `${String(Math.floor(inicio / 60)).padStart(2, '0')}:${String(inicio % 60).padStart(2, '0')}`;
  return { atividades: [{ ...transicao, time: hm }, ...paradas], removidas };
}

export type LugarDoCatalogo = { title: string; cityName: string | null };

function chaveTitulo(t: string): string {
  return t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
}

/**
 * KAN-282 (QA 11139): completa o dia até o teto do ritmo com lugares do catálogo DA CIDADE DO DIA.
 * Nunca usa lugar de outra cidade: com catálogo curto (ex.: Paris com 6 lugares), o dia fica abaixo do teto.
 */
export function completarComCatalogoDaCidade(
  atividades: AtividadeValida[],
  opcoes: {
    cidadeDoDia: string;
    teto: number;
    catalogo: LugarDoCatalogo[];
    titulosUsados: string[];
    /** Dias da mesma cidade que ainda faltam, contando este: o catálogo curto é repartido entre eles. */
    diasRestantesNaCidade?: number;
  },
): { atividades: AtividadeValida[]; adicionadas: string[] } {
  const reais = atividades.filter((a) => !a.transition);
  if (opcoes.teto - reais.length <= 0) return { atividades, adicionadas: [] };
  const usados = new Set([...opcoes.titulosUsados, ...atividades.map((a) => a.title), ...atividades.map((a) => a.locationName ?? '')].filter(Boolean).map(chaveTitulo));
  const livres: LugarDoCatalogo[] = [];
  for (const l of opcoes.catalogo) {
    if (!mesmaCidade(l.cityName, opcoes.cidadeDoDia)) continue;
    const k = chaveTitulo(l.title);
    if (!k || usados.has(k)) continue;
    usados.add(k);
    livres.push(l);
  }
  const dias = Math.max(1, opcoes.diasRestantesNaCidade ?? 1);
  const faltam = Math.min(opcoes.teto - reais.length, Math.ceil(livres.length / dias));
  const novos = livres.slice(0, Math.max(0, faltam));
  if (novos.length === 0) return { atividades, adicionadas: [] };
  const ultimo = atividades.length ? Math.max(...atividades.map((a) => paraMinutos(a.time) + (a.transition ? a.durationMinutes : 0))) : 9 * 60 - 60;
  // Espaça os lugares novos entre o último horário e o fim do dia (até 22:00).
  const inicio = Math.max(ultimo + 60, 9 * 60);
  const passo = Math.max(30, Math.min(75, Math.floor((22 * 60 - inicio) / novos.length)));
  const extras: AtividadeValida[] = novos.map((l, i) => {
    const m = Math.min(inicio + i * passo, 23 * 60);
    return {
      time: `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`,
      title: l.title,
      description: null,
      city: opcoes.cidadeDoDia,
      style: 'atividades',
      durationMinutes: Math.max(30, passo - 15),
      estimatedCost: null,
      tips: [],
      locationName: l.title,
      locationAddress: null,
      locationLat: null,
      locationLng: null,
      transition: false,
      fromCity: null,
      toCity: null,
      transportMode: null,
    };
  });
  return { atividades: ajustarHorarios([...atividades, ...extras]), adicionadas: novos.map((l) => l.title) };
}
