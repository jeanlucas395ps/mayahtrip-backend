import { CanaisDeAviso } from '../preferencia-notificacao';
import { PreferenciaDeViagem } from '../preferencia-viagem';
import { PreferenciaGravada } from '../preferencia';

export const PREFERENCIA_REPOSITORIO = Symbol('PREFERENCIA_REPOSITORIO');

export interface PreferenciaRepositorio {
  buscar(userId: string): Promise<PreferenciaGravada>;
  salvar(preferencia: PreferenciaGravada): Promise<void>;
  moedasDeExibicao(): Promise<Set<string>>;
  lerViagem(userId: string): Promise<PreferenciaDeViagem>;
  salvarViagem(userId: string, preferencia: PreferenciaDeViagem): Promise<void>;
  lerCanais(userId: string): Promise<CanaisDeAviso>;
  salvarCanais(userId: string, canais: CanaisDeAviso): Promise<void>;
}
