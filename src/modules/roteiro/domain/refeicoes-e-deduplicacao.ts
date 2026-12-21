import type { AtividadeValida } from './geracao-dia';
import { paraMinutos } from './normalizacao-dia';

export type TipoAlimentacao = 'almoco' | 'jantar' | 'lanche' | 'nenhum';

const PADRAO_CAFE_DOCERIA =
  /\b(cafe|café|cafeteria|doceria|pastelaria|padaria|bakery|gelateria|sorveteria|confeitaria|patisserie|pâtisserie|pasteis|pastéis|chocolateria|tea house|casa de cha|casa de chá|majestic|flore)\b/i;

const PADRAO_ALMOCO = /\b(almoco|almoço|lunch)\b/i;
const PADRAO_JANTAR = /\b(jantar|dinner|ceia)\b/i;
const PADRAO_RESTAURANTE =
  /\b(restaurante|restaurant|trattoria|osteria|bistro|bistrô|tasca|taberna|churrascaria|pizzaria|marisqueira|cervejaria|cantina|gastronomia)\b/i;

const PREFIXOS_GENERICOS =
  /^(visita\s+(ao|a|à|no|na)\s+|passeio\s+(pelo|pela|no|na|em)\s+|almoco\s+(no|na|em)\s+|almoço\s+(no|na|em)\s+|jantar\s+(no|na|em)\s+|lanche\s+(no|na|em)\s+|cafe\s+(no|na|em)\s+|café\s+(no|na|em)\s+|conhecer\s+(o|a)\s+|explorar\s+(o|a)\s+|tour\s+(pelo|pela|no|na)\s+)/i;

/**
 * KAN-334 AC-O2: normaliza o título removendo prefixos genéricos ("Almoço no ", "Visita ao ", etc.)
 * para detectar o mesmo lugar citado de formas diferentes entre dias.
 */
export function chaveCanonicaLugar(title: string): string {
  const semAcento = title
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
  const limpo = semAcento.replace(PREFIXOS_GENERICOS, '').trim();
  return limpo || semAcento;
}

/**
 * KAN-334 AC-O3: classifica se uma parada é almoço, jantar ou lanche (café/doceria nunca conta como almoço/jantar).
 */
export function classificarTipoAlimentacao(title: string, style?: string | null, time?: string | null): TipoAlimentacao {
  const t = (title ?? '').trim();
  if (!t) return 'nenhum';
  // Cafés, docerias e pastelarias são SEMPRE lanche, mesmo se o título disser "Almoço no Café..."
  if (PADRAO_CAFE_DOCERIA.test(t)) return 'lanche';
  if (PADRAO_ALMOCO.test(t)) return 'almoco';
  if (PADRAO_JANTAR.test(t)) return 'jantar';
  if (style === 'alimentacao' || PADRAO_RESTAURANTE.test(t)) {
    const min = time ? paraMinutos(time) : 12 * 60 + 30;
    if (min >= 11 * 60 + 30 && min <= 15 * 60) return 'almoco';
    if (min >= 18 * 60 + 30 && min <= 22 * 60 + 30) return 'jantar';
    return 'lanche';
  }
  return 'nenhum';
}

export interface OpcoesRefeicoesDia {
  cidadeDoDia: string;
  ultimoDiaAte15h?: boolean;
  restaurantesDisponiveis?: string[];
  chavesUsadas?: Set<string>;
}

/**
 * KAN-334 AC-O1 & AC-O3:
 * - Reclassifica cafés/docerias rotulados como almoço/jantar para lanche fora das janelas de refeição.
 * - Garante exatamente 1 almoço (12:00–14:00) e 1 jantar (19:00–21:30) por dia
 *   (no último dia até 15:00, garante 1 almoço e nenhum jantar).
 */
export function garantirRefeicoesDoDia(
  atividades: AtividadeValida[],
  opcoes: OpcoesRefeicoesDia,
): AtividadeValida[] {
  const usadas = opcoes.chavesUsadas ?? new Set<string>();
  const resultado: AtividadeValida[] = [];
  let almocos = 0;
  let jantares = 0;

  for (const raw of atividades) {
    if (raw.transition) {
      resultado.push(raw);
      continue;
    }

    let item = { ...raw };
    const tipo = classificarTipoAlimentacao(item.title, item.style, item.time);

    if (tipo === 'lanche') {
      // AC-O3: se o LLM chamou um café/doceria de "Almoço no Café X" ou "Jantar na Doceria Y", corrige para lanche
      if (PADRAO_ALMOCO.test(item.title) || PADRAO_JANTAR.test(item.title)) {
        const limpo = item.title
          .replace(/^(almo[cç]o|jantar)\s+(no|na|em)\s+/i, 'Lanche $2 ')
          .replace(/^(almo[cç]o|jantar)\s*[-–:]\s*/i, 'Lanche: ');
        item = {
          ...item,
          title: limpo,
          time: '16:00',
          durationMinutes: 45,
        };
      } else {
        // Garante que lanche não fique exatamente no slot de almoço (12:00-14:00) ou jantar (19:00-21:30)
        const min = paraMinutos(item.time);
        if (min >= 12 * 60 && min <= 14 * 60) item.time = '10:30';
        else if (min >= 19 * 60 && min <= 21 * 60 + 30) item.time = '16:30';
      }
      resultado.push(item);
      continue;
    }

    if (tipo === 'almoco') {
      if (almocos >= 1) continue; // evita 2 almoços no mesmo dia
      almocos += 1;
      const min = paraMinutos(item.time);
      if (min < 12 * 60 || min > 14 * 60) item.time = '12:30';
      resultado.push(item);
      continue;
    }

    if (tipo === 'jantar') {
      if (opcoes.ultimoDiaAte15h) continue; // último dia termina às 15:00
      if (jantares >= 1) continue; // evita 2 jantares no mesmo dia
      jantares += 1;
      const min = paraMinutos(item.time);
      if (min < 19 * 60 || min > 21 * 60 + 30) item.time = '19:30';
      resultado.push(item);
      continue;
    }

    resultado.push(item);
  }

  const pegarRestaurante = (): string | null => {
    for (const nome of opcoes.restaurantesDisponiveis ?? []) {
      const k = chaveCanonicaLugar(nome);
      if (!k || usadas.has(k) || PADRAO_CAFE_DOCERIA.test(nome)) continue;
      usadas.add(k);
      return nome;
    }
    return null;
  };

  if (almocos === 0) {
    const rest = pegarRestaurante();
    const title = rest ? 'Almoço em ' + rest : 'Almoço em ' + opcoes.cidadeDoDia;
    resultado.push({
      time: '12:30',
      title,
      description: 'Pausa para almoço em ' + opcoes.cidadeDoDia + '.',
      city: opcoes.cidadeDoDia,
      style: 'alimentacao',
      durationMinutes: 75,
      estimatedCost: null,
      tips: [],
      locationName: rest,
      locationAddress: null,
      locationLat: null,
      locationLng: null,
      transition: false,
      fromCity: null,
      toCity: null,
      transportMode: null,
    });
  }

  if (jantares === 0 && !opcoes.ultimoDiaAte15h) {
    const rest = pegarRestaurante();
    const title = rest ? 'Jantar em ' + rest : 'Jantar em ' + opcoes.cidadeDoDia;
    resultado.push({
      time: '19:30',
      title,
      description: 'Jantar típico em ' + opcoes.cidadeDoDia + '.',
      city: opcoes.cidadeDoDia,
      style: 'alimentacao',
      durationMinutes: 75,
      estimatedCost: null,
      tips: [],
      locationName: rest,
      locationAddress: null,
      locationLat: null,
      locationLng: null,
      transition: false,
      fromCity: null,
      toCity: null,
      transportMode: null,
    });
  }

  return resultado;
}

export interface ParadaResolvida {
  id: string;
  place_id: string | null;
  google_place_id?: string | null;
  title: string | null;
  kind?: string | null;
}

/**
 * KAN-334 AC-O2: identifica IDs de paradas duplicadas (mesmo place_id ou google_place_id)
 * ao longo da viagem inteira para remoção pós-resolução.
 */
export function idsDeParadasDuplicadas(paradas: ParadaResolvida[]): string[] {
  const vistosPlace = new Set<string>();
  const vistosGoogle = new Set<string>();
  const duplicadas: string[] = [];

  for (const p of paradas) {
    // Cartões de transporte/transfer não são lugares turísticos deduplicáveis
    if (p.kind && p.kind !== 'place') continue;
    let repetida = false;
    if (p.place_id) {
      if (vistosPlace.has(p.place_id)) repetida = true;
      else vistosPlace.add(p.place_id);
    }
    if (p.google_place_id) {
      if (vistosGoogle.has(p.google_place_id)) repetida = true;
      else vistosGoogle.add(p.google_place_id);
    }
    if (repetida) duplicadas.push(p.id);
  }
  return duplicadas;
}

