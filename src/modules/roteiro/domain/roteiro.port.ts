import type { CidadeDoDia } from './cidades-do-dia';
import type { HospedagemNoItem } from './estadia';

export const ROTEIRO = Symbol('ROTEIRO');

/** Campos opcionais do PATCH da parada. Ausente = não mexe. */
export interface EdicaoDeParada {
  estimatedCost?: number | null;
  ticketUrl?: string | null;
  planningStatus?: string | null;
  notes?: string | null;
  startTime?: string | null;
  durationMinutes?: number | null;
  dayId?: string | null;
  title?: string | null;
  description?: string | null;
  /** KAN-376: código da reserva (localizador), opcional. */
  bookingReference?: string | null;
}

export type { CidadeDoDia };

export interface ParadaLida {
  id: string;
  placeId: string | null;
  title: string | null;
  sortOrder: number;
  startTime: string | null;
  endTime?: string | null;
  durationMinutes: number | null;
  done: boolean;
  enrichmentStatus?: 'skeleton' | 'ready' | 'not_found';
  city?: string | null;
  style?: string | null;
  description?: string | null;
  transition?: boolean;
  fromCity?: string | null;
  toCity?: string | null;
  kind?: string | null;
  carrier?: string | null;
  serviceNumber?: string | null;
  originLabel?: string | null;
  destinationLabel?: string | null;
  estimatedCost?: number | null;
  ticketUrl?: string | null;
  planningStatus?: string | null;
  notes?: string | null;
  isAlternative?: boolean;
  /** KAN-251: instante da partida no fuso da cidade, quando o item é transporte. */
  departureAt?: string | null;
  arrivalAt?: string | null;
  seat?: string | null;
  attachment?: { id: string; name: string } | null;
  arrivesNextDay?: boolean;
  /** KAN-254: preenchido quando a parada aponta para uma estadia da viagem. */
  lodging?: HospedagemNoItem;
  /** KAN-256: café, pausa, check-in, check-out, pernoite ou outro. */
  lodgingMoment?: string | null;
  /** KAN-376: código da reserva (localizador), opcional. */
  bookingReference?: string | null;
  /** KAN-337: coordenadas do lugar, quando disponíveis (do catálogo ou do Google Places). */
  locationLat?: number | null;
  locationLng?: number | null;
  /** KAN-338: moeda local do lugar (ex.: "CHF" para Zürich, "EUR" para Milão). */
  costCurrency?: string | null;
  /** KAN-339: contador real de dicas da comunidade; 0 = ocultar o chip no app. */
  tipsCount?: number;
  /** KAN-367: slug da categoria do lugar (restaurant, museum, …); evita N+1 do app. */
  placeCategory?: string | null;
  /** KAN-367: id da mídia de capa do lugar; evita N+1 do app. */
  placeCoverMediaId?: string | null;
  /** KAN-333 AC-O2: horários de funcionamento do lugar no catálogo (por dia da semana). */
  openingHours?: { weekday: number; open: string | null; close: string | null; closed: boolean }[] | null;
}

export interface DeslocamentoLido {
  id: string;
  fromStopId: string | null;
  toStopId: string | null;
  transportType: string | null;
  durationSeconds: number | null;
}

export interface DiaLido {
  id: string;
  dayNumber: number;
  date: string | null;
  title: string | null;
  destinationId: string | null;
  generationError?: string | null;
  /** Nome da cidade-base do bloco (KAN-207). Paradas podem ser de outra cidade. */
  cityName?: string | null;
  /** KAN-243: 0, 1 ou várias cidades da viagem, na ordem escolhida. */
  cities?: CidadeDoDia[];
  /** Total de paradas do dia, mesmo quando `stops` vem vazio (KAN-301). */
  stopCount?: number;
  stops: ParadaLida[];
  transfers: DeslocamentoLido[];
}

export interface RoteiroLido {
  id: string | null;
  days: DiaLido[];
  /**
   * Job de geração em curso (pending/processing, iniciado há < 20 min), ou null.
   * O app usa para mostrar «Gerando…» e seguir o SSE mesmo sem ter feito o POST
   * (reload, outro dispositivo, POST externo) — KAN-170 retrabalho.
   */
  generation?:
    | { jobId: string; status: 'running' }
    // KAN-194 (QA 10538): o último job falhou e o roteiro não tem paradas → o app mostra o erro e «Tentar de novo».
    | { jobId: string; status: 'failed'; code: string; message: string }
    | null;
}

export interface DiaNovo {
  dayNumber: number;
  date?: string;
  title?: string;
  destinationId?: string;
}

export interface ParadaNova {
  title: string;
  sortOrder: number;
  startTime?: string;
  endTime?: string;
  durationMinutes?: number;
  placeId?: string;
  /** `flight`, `train`, `bus`, `car` ou `boat` (KAN-229, KAN-251). Ausente = lugar. */
  kind?: string;
  carrier?: string;
  serviceNumber?: string;
  originLabel?: string;
  destinationLabel?: string;
  /** Endereço livre quando a parada não vem do catálogo (KAN-231). */
  description?: string;
  /** ISO com fuso. Obrigatório no transporte quando o dia não tem data para combinar com startTime. */
  departureAt?: string;
  arrivalAt?: string;
  seat?: string;
  /** KAN-376: código da reserva (localizador), opcional. */
  bookingReference?: string;
  attachmentDocId?: string;
  /** Momento manual numa hospedagem já cadastrada (KAN-254). */
  lodgingId?: string;
  lodgingMoment?: string;
}

export interface DeslocamentoNovo {
  fromStopId?: string;
  toStopId?: string;
  transportType: string;
  durationSeconds?: number;
}

export type FalhaCidadesLista =
  | { falha: 'cidadeRepetida'; id: string }
  | { falha: 'cidadeFora'; id: string }
  | { falha: 'cidadesExcesso' };

export type FalhaRoteiro = 'ausente' | 'semEdicao' | 'dia' | 'parada' | 'destino' | 'longa' | 'passado' | 'roteiro' | 'agenteAusente' | 'consentimento';

export type ResultadoCidades = RoteiroLido | FalhaRoteiro | FalhaCidadesLista;

export type FalhaTransporte =
  | { falha: 'transporteDatas' }
  | { falha: 'transporteChegada' }
  | { falha: 'transporteDia' }
  | { falha: 'anexo' }
  | { falha: 'hospedagem' };

export type ResultadoParada = RoteiroLido | FalhaRoteiro | FalhaTransporte;

export interface PedidoDeGeracao {
  interests?: string[];
  pace?: string;
}

export interface GeracaoLida {
  jobId: string;
  /** `running` = app deve abrir SSE; `completed` = já preenchido (fallback sync). */
  status: 'running' | 'completed';
  itineraryId: string;
  /**
   * Interno (não vai na resposta HTTP): o job já existia (job activo ou Idempotency-Key).
   * O worker não volta a rodar — senão cada dia era gravado em dobro (KAN-153 retrabalho).
   */
  reaproveitado?: boolean;
}

export interface RoteiroRepositorio {
  /** `dia` (1-based) devolve só esse dia. Sem `dia`, o roteiro inteiro. */
  ler(userId: string, viagemId: string, dia?: number): Promise<RoteiroLido | 'ausente'>;
  /** Leitura sem checar participação — só para o painel admin (acesso via `AdminGuard`). */
  lerComoAdmin(viagemId: string): Promise<RoteiroLido | 'ausente'>;
  criarDia(userId: string, viagemId: string, dia: DiaNovo): Promise<RoteiroLido | FalhaRoteiro>;
  /** KAN-207: troca a cidade-base de um dia, sem mexer nas paradas. `null` limpa a lista (KAN-243). */
  definirCidadeDoDia(userId: string, viagemId: string, diaId: string, cityName: string | null): Promise<ResultadoCidades>;
  /** KAN-243: substitui a lista ordenada de cidades do dia. Lista vazia = sem cidade. */
  definirCidadesDoDia(
    userId: string,
    viagemId: string,
    diaId: string,
    destinationIds: string[],
  ): Promise<ResultadoCidades>;
  criarParada(userId: string, viagemId: string, diaId: string, parada: ParadaNova): Promise<ResultadoParada>;
  criarDeslocamento(userId: string, viagemId: string, diaId: string, deslocamento: DeslocamentoNovo): Promise<RoteiroLido | FalhaRoteiro>;
  marcarFeito(userId: string, viagemId: string, paradaId: string, feito: boolean): Promise<RoteiroLido | FalhaRoteiro>;
  removerParada(userId: string, viagemId: string, paradaId: string, alcance?: 'stop' | 'stay'): Promise<RoteiroLido | FalhaRoteiro>;
  /** KAN-281: devolve a mesma parada (e a estadia, se houver) depois do Desfazer. */
  restaurarParada(userId: string, viagemId: string, paradaId: string, sortOrder?: number): Promise<RoteiroLido | FalhaRoteiro>;
  /** KAN-232 e KAN-278: planejamento, horário, duração, dia e texto da parada. */
  atualizarPlanejamento(
    userId: string,
    viagemId: string,
    paradaId: string,
    campos: EdicaoDeParada,
  ): Promise<RoteiroLido | FalhaRoteiro>;
  /** KAN-233: marca ou promove uma parada do plano B. */
  definirAlternativa(
    userId: string,
    viagemId: string,
    paradaId: string,
    alternativa: boolean,
  ): Promise<RoteiroLido | FalhaRoteiro>;
  reordenarParadas(
    userId: string,
    viagemId: string,
    diaId: string,
    stopIds: string[],
  ): Promise<RoteiroLido | FalhaRoteiro>;
  gerar(userId: string, viagemId: string, pedido: PedidoDeGeracao, chave?: string | null): Promise<GeracaoLida | FalhaRoteiro>;
  otimizar(userId: string, viagemId: string): Promise<RoteiroLido | FalhaRoteiro>;
}
