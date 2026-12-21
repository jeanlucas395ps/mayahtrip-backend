import { PerfilGravado } from '../perfil';

export const PERFIL_REPOSITORIO = Symbol('PERFIL_REPOSITORIO');

export class UsernameEmUsoError extends Error {
  constructor() {
    super('username em uso');
    this.name = 'UsernameEmUsoError';
  }
}

/**
 * KAN-325. Visitado = viagem com data de fim já passada.
 * Planejadas entram só em `viagens`. Km é a soma das rotas; null se não há distância.
 */
export interface JornadaDoPerfil {
  seguidores: number;
  seguindo: number;
  posts: number;
  viagens: number;
  cidades: number;
  lugares: number;
  km: number | null;
}

/** KAN-383. País visitado para o cartão de jornada público. */
export interface ResumoPaisJornada {
  paisId: string;
  codigo: string;
  nome: string;
  bandeira: string;
  continente: string;
  cidades: number;
  nomesCidades: string[];
}

/** KAN-383. Dados do cartão de jornada público (somente viagens encerradas). */
export interface JornadaPublica {
  paises: number;
  cidades: number;
  continentes: number;
  resumoPaises: ResumoPaisJornada[];
}

export interface PerfilRepositorio {
  buscarPorUsuario(userId: string): Promise<PerfilGravado | null>;
  buscarPorUsername(username: string): Promise<PerfilGravado | null>;
  salvar(perfil: PerfilGravado): Promise<void>;
  segue(seguidorId: string, seguidoId: string): Promise<boolean>;
  /** Pedido de seguir ainda pendente (perfil privado). */
  pedidoPendente(seguidorId: string, seguidoId: string): Promise<boolean>;
  /** `bloqueei` = o espectador bloqueou o perfil. `bloqueou` = o perfil bloqueou o espectador. */
  bloqueioEntre(espectadorId: string, perfilUserId: string): Promise<'nenhum' | 'bloqueei' | 'bloqueou'>;
  jornada(userId: string): Promise<JornadaDoPerfil>;
  /** KAN-383. Jornada pública: apenas viagens encerradas, agrupada por país/continente. */
  jornadaPublica(userId: string, locale: string, opcoes?: { apenasPublicas?: boolean }): Promise<JornadaPublica>;
}
