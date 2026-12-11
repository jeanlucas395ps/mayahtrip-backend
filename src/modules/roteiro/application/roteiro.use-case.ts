import { Inject, Injectable, Optional } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { consentimentoVigente } from '../../identidade/domain/consentimento-maya';
import {
  DeslocamentoNovo,
  DiaNovo,
  EdicaoDeParada,
  FalhaRoteiro,
  GeracaoLida,
  ParadaNova,
  PedidoDeGeracao,
  ResultadoCidades,
  ResultadoParada,
  ROTEIRO,
  RoteiroLido,
  RoteiroRepositorio,
} from '../domain/roteiro.port';
import { DiaImportado, proporRoteiro, textoDePdf } from '../domain/importar-roteiro';
import { EventoGeracao, GeracaoProgressivaService } from './geracao-progressiva.service';

@Injectable()
export class RoteiroUseCase {
  constructor(
    @Inject(ROTEIRO) private readonly roteiros: RoteiroRepositorio,
    @Inject(GeracaoProgressivaService) private readonly geracao: GeracaoProgressivaService,
    @Optional() @Inject(DataSource) private readonly dados?: DataSource,
  ) {}

  ler(userId: string, viagemId: string, dia?: number): Promise<RoteiroLido | 'ausente'> {
    if (dia == null) return this.roteiros.ler(userId, viagemId);
    return this.roteiros.ler(userId, viagemId, dia);
  }

  lerComoAdmin(viagemId: string): Promise<RoteiroLido | 'ausente'> {
    return this.roteiros.lerComoAdmin(viagemId);
  }

  criarDia(userId: string, viagemId: string, dia: DiaNovo): Promise<RoteiroLido | FalhaRoteiro> {
    return this.roteiros.criarDia(userId, viagemId, dia);
  }

  definirCidadeDoDia(userId: string, viagemId: string, diaId: string, cityName: string | null): Promise<ResultadoCidades> {
    return this.roteiros.definirCidadeDoDia(userId, viagemId, diaId, cityName);
  }

  definirCidadesDoDia(
    userId: string,
    viagemId: string,
    diaId: string,
    destinationIds: string[],
  ): Promise<ResultadoCidades> {
    return this.roteiros.definirCidadesDoDia(userId, viagemId, diaId, destinationIds);
  }

  criarParada(userId: string, viagemId: string, diaId: string, parada: ParadaNova): Promise<ResultadoParada> {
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

  removerParada(
    userId: string,
    viagemId: string,
    paradaId: string,
    alcance: 'stop' | 'stay' = 'stop',
  ): Promise<RoteiroLido | FalhaRoteiro> {
    if (alcance === 'stay') return this.roteiros.removerParada(userId, viagemId, paradaId, 'stay');
    return this.roteiros.removerParada(userId, viagemId, paradaId);
  }

  restaurarParada(userId: string, viagemId: string, paradaId: string, sortOrder?: number): Promise<RoteiroLido | FalhaRoteiro> {
    return this.roteiros.restaurarParada(userId, viagemId, paradaId, sortOrder);
  }

  atualizarPlanejamento(
    userId: string,
    viagemId: string,
    paradaId: string,
    campos: EdicaoDeParada,
  ): Promise<RoteiroLido | FalhaRoteiro> {
    return this.roteiros.atualizarPlanejamento(userId, viagemId, paradaId, campos);
  }

  definirAlternativa(userId: string, viagemId: string, paradaId: string, alternativa: boolean): Promise<RoteiroLido | FalhaRoteiro> {
    return this.roteiros.definirAlternativa(userId, viagemId, paradaId, alternativa);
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
    if (this.dados) {
      const linhas = await this.dados.query<{ maya_ai_consent: unknown }[]>(
        `SELECT maya_ai_consent FROM identity.user_preferences WHERE user_id = $1`,
        [userId],
      );
      if (!consentimentoVigente(linhas[0]?.maya_ai_consent)) return 'consentimento';
    }
    const resultado = await this.roteiros.gerar(userId, viagemId, pedido, chave);
    if (typeof resultado === 'string') return resultado;
    const { reaproveitado, ...resposta } = resultado;
    // KAN-153 (retrabalho 10400): o app aberto também faz POST generate. Com o job
    // já activo devolvemos o mesmo jobId, mas NÃO rodamos outro worker (paradas em dobro).
    if (reaproveitado) return resposta;
    if (resposta.status === 'running') {
      void this.geracao.rodar(resposta.jobId, viagemId, resposta.itineraryId);
    } else {
      void this.geracao.emitirCatalogoPronto(resposta.jobId, resposta.itineraryId);
    }
    return resposta;
  }

  ouvirGeracao(jobId: string, listener: (evento: EventoGeracao) => void): () => void {
    return this.geracao.on(jobId, listener);
  }

  rehidratarGeracao(jobId: string): Promise<void> {
    return this.geracao.rehidratar(jobId);
  }

  otimizar(userId: string, viagemId: string): Promise<RoteiroLido | FalhaRoteiro> {
    return this.roteiros.otimizar(userId, viagemId);
  }

  /**
   * KAN-228: devolve a proposta e esquece o PDF. Não grava roteiro nem arquivo.
   * `vazio` quando não há texto reconhecível.
   */
  preverImportacao(entrada: { text?: string; pdfBase64?: string }): { days: DiaImportado[] } | 'vazio' {
    const colado = entrada.text?.trim() ?? '';
    const doPdf = entrada.pdfBase64 ? textoDePdf(Buffer.from(entrada.pdfBase64, 'base64')).trim() : '';
    const texto = [colado, doPdf].filter(Boolean).join('\n');
    if (!texto) return 'vazio';
    const days = proporRoteiro(texto);
    return days.length > 0 ? { days } : 'vazio';
  }

  /** Grava só a versão revisada que o cliente confirmou. */
  async confirmarImportacao(
    userId: string,
    viagemId: string,
    days: DiaImportado[],
  ): Promise<RoteiroLido | FalhaRoteiro> {
    let roteiro = await this.roteiros.ler(userId, viagemId);
    if (roteiro === 'ausente') return 'ausente';
    for (const dia of days) {
      let alvo = roteiro.days.find((item) => item.dayNumber === dia.dayNumber);
      if (!alvo) {
        const criado = await this.roteiros.criarDia(userId, viagemId, {
          dayNumber: dia.dayNumber,
          title: dia.cityName ?? undefined,
        });
        if (typeof criado === 'string') return criado;
        roteiro = criado;
        alvo = roteiro.days.find((item) => item.dayNumber === dia.dayNumber);
        if (!alvo) return 'dia';
      }
      for (let i = 0; i < dia.stops.length; i++) {
        const parada = dia.stops[i];
        const gravado = await this.roteiros.criarParada(userId, viagemId, alvo.id, {
          title: parada.title,
          sortOrder: alvo.stops.length + i,
          startTime: parada.startTime ?? undefined,
        });
        if (typeof gravado === 'string') return gravado;
        if ('falha' in gravado) return 'parada';
        roteiro = gravado;
        alvo = roteiro.days.find((item) => item.id === alvo!.id) ?? alvo;
      }
    }
    return roteiro;
  }
}
