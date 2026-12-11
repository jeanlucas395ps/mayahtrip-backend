import { Inject, Injectable, Optional } from '@nestjs/common';
import { aplicarCanais, CanaisDeAviso } from '../../domain/preferencia-notificacao';
import { normalizarViagem, PreferenciaDeViagem } from '../../domain/preferencia-viagem';
import {
  aplicarEscolha,
  EscolhaDePreferencia,
  Lugar,
  modoDe,
  ModoDePreferencia,
  PreferenciaGravada,
  refletir,
} from '../../domain/preferencia';
import { LOCALIZADOR, Localizador } from '../../domain/ports/localizador.port';
import { PREFERENCIA_REPOSITORIO, PreferenciaRepositorio } from '../../domain/ports/preferencia-repositorio.port';
import { TRADUTOR_LUGAR, TradutorDeLugar } from '../../domain/ports/tradutor-lugar.port';
import { LocaleOficial } from '../../domain/value-objects/idioma.vo';

export interface PreferenciaVisivel {
  idioma: LocaleOficial;
  moeda: string;
  idiomaSegueLocalizacao: boolean;
  moedaSegueLocalizacao: boolean;
  modo: ModoDePreferencia;
  fuso: string | null;
  cidade: string | null;
  pais: string | null;
}

@Injectable()
export class PreferenciaUseCase {
  constructor(
    @Inject(PREFERENCIA_REPOSITORIO) private readonly preferencias: PreferenciaRepositorio,
    @Inject(LOCALIZADOR) private readonly localizador: Localizador,
    // KAN-166: traduz cidade/país (ipapi vem em inglês). Opcional para testes antigos.
    @Optional() @Inject(TRADUTOR_LUGAR) private readonly tradutor?: TradutorDeLugar,
  ) {}

  /** [idioma]: cidade e país voltam traduzidos (KAN-166); sem ele ficam como o ipapi devolve. */
  async ver(userId: string, ip: string, idioma?: LocaleOficial): Promise<PreferenciaVisivel> {
    const atual = await this.preferencias.buscar(userId);
    return this.resolver(atual, ip, idioma);
  }

  async verViagem(userId: string): Promise<PreferenciaDeViagem> {
    return this.preferencias.lerViagem(userId);
  }

  async editarViagem(
    userId: string,
    entrada: { ritmo?: string; orcamento?: string; interesses?: string[]; dietas?: string[] },
  ): Promise<PreferenciaDeViagem> {
    const atual = await this.preferencias.lerViagem(userId);
    const gravada = normalizarViagem({
      ritmo: entrada.ritmo ?? atual.ritmo,
      orcamento: entrada.orcamento ?? atual.orcamento,
      interesses: entrada.interesses ?? atual.interesses,
      dietas: entrada.dietas ?? atual.dietas,
    });
    await this.preferencias.salvarViagem(userId, gravada);
    return gravada;
  }

  async verCanais(userId: string): Promise<CanaisDeAviso> {
    return this.preferencias.lerCanais(userId);
  }

  async editarCanais(userId: string, entrada: { push?: Record<string, boolean>; email?: Record<string, boolean> }): Promise<CanaisDeAviso> {
    const atual = await this.preferencias.lerCanais(userId);
    const gravada = aplicarCanais(atual, entrada);
    await this.preferencias.salvarCanais(userId, gravada);
    return gravada;
  }

  async editar(userId: string, escolha: EscolhaDePreferencia, ip: string, idioma?: LocaleOficial): Promise<PreferenciaVisivel> {
    const atual = await this.preferencias.buscar(userId);
    const exibicao = await this.preferencias.moedasDeExibicao();
    const escolhida = aplicarEscolha(atual, escolha, exibicao);
    return this.resolver(escolhida, ip, idioma);
  }

  private async resolver(base: PreferenciaGravada, ip: string, idioma?: LocaleOficial): Promise<PreferenciaVisivel> {
    const lugar = await this.localizador.porIp(ip);
    const exibicao = await this.preferencias.moedasDeExibicao();
    const gravada = refletir(base, lugar, exibicao);
    const armazenada = await this.preferencias.buscar(base.userId);
    if (mudou(armazenada, gravada)) {
      await this.preferencias.salvar(gravada);
    }
    const resposta = visao(gravada, lugar);
    if (idioma && lugar && this.tradutor && (lugar.cidade || lugar.paisNome)) {
      const traduzido = await this.tradutor.traduzir(
        { cidade: lugar.cidade, paisCodigo: lugar.pais, paisNome: lugar.paisNome },
        idioma,
      );
      resposta.cidade = traduzido.cidade;
      resposta.pais = traduzido.pais;
    }
    return resposta;
  }
}

function mudou(antes: PreferenciaGravada, depois: PreferenciaGravada): boolean {
  return (
    antes.segueIdioma !== depois.segueIdioma ||
    antes.idioma !== depois.idioma ||
    antes.segueMoeda !== depois.segueMoeda ||
    antes.moeda !== depois.moeda ||
    antes.fuso !== depois.fuso
  );
}

function visao(preferencia: PreferenciaGravada, lugar: Lugar | null): PreferenciaVisivel {
  return {
    idioma: preferencia.idioma,
    moeda: preferencia.moeda,
    idiomaSegueLocalizacao: preferencia.segueIdioma,
    moedaSegueLocalizacao: preferencia.segueMoeda,
    modo: modoDe(preferencia),
    fuso: preferencia.fuso,
    cidade: lugar?.cidade ?? null,
    pais: lugar?.paisNome ?? null,
  };
}
