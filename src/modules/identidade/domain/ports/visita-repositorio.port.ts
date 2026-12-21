import { PaisPlanejado } from '../paises-planejados';
import { OrigemVisita } from '../visita';

export const VISITA_REPOSITORIO = Symbol('VISITA_REPOSITORIO');

export interface VisitaPais {
  id: string;
  paisId: string;
  nome: string;
  iso2: string | null;
  origem: OrigemVisita;
  viagemId: string | null;
  quando: string | null;
}

export interface VisitaCidade {
  id: string;
  cidadeId: string;
  paisId: string;
  nome: string;
  origem: OrigemVisita;
  viagemId: string | null;
  quando: string | null;
}

export interface Marcacao {
  userId: string;
  origem: OrigemVisita;
  viagemId: string | null;
  quando: string | null;
}

export interface ViagemParaMapa {
  id: string;
  donoId: string;
  /** Dono + participantes joined (para gravar visitas de todos). */
  userIds: string[];
  encerrada: boolean;
  quando: string | null;
  destinos: { cidadeId: string; paisId: string }[];
}

export interface VisitaRepositorio {
  paisExiste(paisId: string): Promise<boolean>;
  /** Resolve UUID do país a partir de ISO2 (ex.: `FR`, `br`). */
  paisIdPorIso2(iso2: string): Promise<string | null>;
  cidade(cidadeId: string): Promise<{ paisId: string } | null>;
  listarPaises(userId: string, locale: string): Promise<VisitaPais[]>;
  listarCidades(userId: string, locale: string): Promise<VisitaCidade[]>;
  contarPlanejados(userId: string): Promise<number>;
  /** Países de viagens futuras/atuais ainda não visitados, com cidades e datas (KAN-205, KAN-327). */
  listarPlanejados(userId: string, locale: string): Promise<PaisPlanejado[]>;
  /** Viagens encerradas do usuário (para backfill do mapa). */
  viagensEncerradasDoUsuario(userId: string): Promise<string[]>;
  marcarPais(paisId: string, marcacao: Marcacao): Promise<void>;
  marcarCidade(cidadeId: string, marcacao: Marcacao): Promise<void>;
  removerPais(userId: string, paisId: string): Promise<'removido' | 'ausente' | 'viagem'>;
  removerCidade(userId: string, cidadeId: string): Promise<'removido' | 'ausente' | 'viagem'>;
  viagem(tripId: string): Promise<ViagemParaMapa | null>;
  /** KAN-407: remove visitas com visit_source='trip' cuja viagem foi excluída, inativada, reaberta ou perdeu o destino. */
  limparVisitasOrfasDoUsuario?(userId: string): Promise<void>;
  /** KAN-407: remove visitas com visit_source='trip' vinculadas a uma viagem específica e retorna os userIds afetados. */
  removerVisitasDaViagem?(tripId: string): Promise<string[]>;
}
