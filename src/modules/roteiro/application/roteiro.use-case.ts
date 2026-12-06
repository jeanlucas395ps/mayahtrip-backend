import { Inject, Injectable } from '@nestjs/common';
import {
  DeslocamentoNovo,
  DiaNovo,
  FalhaRoteiro,
  GeracaoLida,
  ParadaNova,
  PedidoDeGeracao,
  ROTEIRO,
  RoteiroLido,
  RoteiroRepositorio,
} from '../domain/roteiro.port';
import { EventoGeracao, GeracaoProgressivaService } from './geracao-progressiva.service';

@Injectable()
export class RoteiroUseCase {
  constructor(
    @Inject(ROTEIRO) private readonly roteiros: RoteiroRepositorio,
    @Inject(GeracaoProgressivaService) private readonly geracao: GeracaoProgressivaService,
  ) {}

  ler(userId: string, viagemId: string): Promise<RoteiroLido | 'ausente'> {
    return this.roteiros.ler(userId, viagemId);
  }

  lerComoAdmin(viagemId: string): Promise<RoteiroLido | 'ausente'> {
    return this.roteiros.lerComoAdmin(viagemId);
  }

  criarDia(userId: string, viagemId: string, dia: DiaNovo): Promise<RoteiroLido | FalhaRoteiro> {
    return this.roteiros.criarDia(userId, viagemId, dia);
  }

  definirCidadeDoDia(userId: string, viagemId: string, diaId: string, cityName: string): Promise<RoteiroLido | FalhaRoteiro> {
    return this.roteiros.definirCidadeDoDia(userId, viagemId, diaId, cityName);
  }

  criarParada(userId: string, viagemId: string, diaId: string, parada: ParadaNova): Promise<RoteiroLido | FalhaRoteiro> {
    return this.roteiros.criarParada(userId, viagemId, diaId, parada);
  }

  criarDeslocamento(
    userId: string,
    viagemId: string,
    diaId: string,
    deslocamento: DeslocamentoNovo,
  ): Promise<RoteiroLido | FalhaRoteiro> {
    return this.roteiros.criarDeslocamento(userId, viagemId, diaId, deslocamento);
  }

  marcarFeito(userId: string, viagemId: string, paradaId: string, feito: boolean): Promise<RoteiroLido | FalhaRoteiro> {
    return this.roteiros.marcarFeito(userId, viagemId, paradaId, feito);
  }

  removerParada(userId: string, viagemId: string, paradaId: string): Promise<RoteiroLido | FalhaRoteiro> {
    return this.roteiros.removerParada(userId, viagemId, paradaId);
  }

  reordenarParadas(
    userId: string,
    viagemId: string,
    diaId: string,
    stopIds: string[],
  ): Promise<RoteiroLido | FalhaRoteiro> {
    return this.roteiros.reordenarParadas(userId, viagemId, diaId, stopIds);
  }

  async gerar(
    userId: string,
    viagemId: string,
    pedido: PedidoDeGeracao,
    chave?: string | null,
  ): Promise<GeracaoLida | FalhaRoteiro> {
    const resultado = await this.roteiros.gerar(userId, viagemId, pedido, chave);
    if (typeof resultado === 'string') return resultado;
    if (resultado.status === 'running') {
      void this.geracao.rodar(resultado.jobId, viagemId, resultado.itineraryId);
    } else {
      void this.geracao.emitirCatalogoPronto(resultado.jobId, resultado.itineraryId);
    }
    return resultado;
  }

  ouvirGeracao(jobId: string, listener: (evento: EventoGeracao) => void): () => void {
    return this.geracao.on(jobId, listener);
  }

  otimizar(userId: string, viagemId: string): Promise<RoteiroLido | FalhaRoteiro> {
    return this.roteiros.otimizar(userId, viagemId);
  }
}
