import { Inject, Injectable } from '@nestjs/common';
import {
  HOSPEDAGEM,
  HospedagemNova,
  HospedagemPatch,
  HospedagemRepositorio,
  ResultadoHospedagem,
  HospedagemLida,
} from '../domain/hospedagem.port';

@Injectable()
export class HospedagemUseCase {
  constructor(@Inject(HOSPEDAGEM) private readonly hospedagens: HospedagemRepositorio) {}

  listar(userId: string, viagemId: string): Promise<HospedagemLida[] | 'ausente'> {
    return this.hospedagens.listar(userId, viagemId);
  }

  criar(userId: string, viagemId: string, pedido: HospedagemNova): Promise<ResultadoHospedagem> {
    return this.hospedagens.criar(userId, viagemId, pedido);
  }

  atualizar(userId: string, viagemId: string, hospedagemId: string, pedido: HospedagemPatch): Promise<ResultadoHospedagem> {
    return this.hospedagens.atualizar(userId, viagemId, hospedagemId, pedido);
  }

  remover(userId: string, viagemId: string, hospedagemId: string) {
    return this.hospedagens.remover(userId, viagemId, hospedagemId);
  }
}
