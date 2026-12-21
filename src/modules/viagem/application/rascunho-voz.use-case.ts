import {
  BadRequestException,
  HttpException,
  HttpStatus,
  Inject,
  Injectable,
  Optional,
  PayloadTooLargeException,
  ServiceUnavailableException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { validateSync } from 'class-validator';
import { comOrigem } from '../../../common/logging/log-chamadas-externas';
import { CATALOGO, CatalogoRepositorio, IdiomaCatalogo } from '../../catalogo/domain/ports/catalogo.port';
import { DestinoLido, GEOGRAFIA, GeografiaRepositorio, IdiomaGeografia } from '../../geografia/domain/ports/geografia.port';
import { MetricasMayaVozService } from '../../maya/application/metricas-maya-voz.service';
import {
  ChaveAusenteError,
  ErroOpenAiError,
  LimiteOpenAiError,
  RespostaInvalidaError,
  TimeoutOpenAiError,
} from '../../maya/domain/openai.erros';
import { TRANSCRICAO, TranscricaoPort } from '../../maya/domain/ports/transcricao.port';
import { AgenteOpenAi, OpenAiCliente } from '../../maya/infrastructure/openai/openai.cliente';
import { LIMITE_VOZ, LimiteVozPort } from '../domain/ports/limite-voz.port';
import {
  DURACAO_MAXIMA_VOZ_SEGUNDOS,
  LIMITE_AUDIO_VOZ_BYTES,
  MSG_DURACAO_AUDIO_VOZ,
  MSG_FORMATO_AUDIO_VOZ,
  MSG_TAMANHO_AUDIO_VOZ,
  mimeAudioVozAceito,
} from '../interface/http/audio-voz.multer';
import {
  DestinoRascunhoVozDto,
  FAIXAS_ORCAMENTO_VOZ,
  FaixaOrcamentoVoz,
  OrcamentoRascunhoVozDto,
  RascunhoViagemVozDto,
  RascunhoVozEntradaDto,
  RespostaRascunhoVoz,
  TIPOS_VIAGEM_VOZ,
  TipoViagemVoz,
  ViajantesRascunhoVozDto,
} from '../interface/http/dto/rascunho-voz.dto';

export interface ArquivoAudioMemoria {
  buffer: Buffer;
  mimetype: string;
  originalname?: string;
}

const DATA_ISO = /^\d{4}-\d{2}-\d{2}$/;
const MODELO_EXTRACAO = 'gpt-4o-mini';

const AGENTE_EXTRACAO_VOZ: AgenteOpenAi = {
  modelName: MODELO_EXTRACAO,
  prompts: '',
  maxTokens: 900,
  temperature: 0.1,
  timeoutMs: 25_000,
  responseFormat: 'json_object',
  conversationType: 'voice_trip_draft',
};

interface DestinoExtraidoBruto {
  nome?: unknown;
  pais?: unknown;
  dataChegada?: unknown;
  dataPartida?: unknown;
}

function normalizarIdioma(idioma?: string): { rotulo: string; geo: IdiomaGeografia & IdiomaCatalogo } {
  const bruto = (idioma ?? '').trim();
  const baixo = bruto.toLowerCase();
  if (baixo.startsWith('en')) return { rotulo: 'en', geo: 'en' };
  if (baixo.startsWith('es')) return { rotulo: 'es', geo: 'es' };
  if (baixo === 'pt-pt') return { rotulo: 'pt-PT', geo: 'pt-BR' };
  return { rotulo: 'pt-BR', geo: 'pt-BR' };
}

function dataAtualNoFuso(currentDate?: string, timezone?: string): string {
  if (currentDate && DATA_ISO.test(currentDate)) return currentDate;
  const fuso = (timezone ?? 'UTC').trim() || 'UTC';
  try {
    const partes = new Intl.DateTimeFormat('en-CA', {
      timeZone: fuso,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(new Date());
    const ano = partes.find((p) => p.type === 'year')?.value;
    const mes = partes.find((p) => p.type === 'month')?.value;
    const dia = partes.find((p) => p.type === 'day')?.value;
    if (ano && mes && dia) return `${ano}-${mes}-${dia}`;
  } catch {
    /* fallback UTC abaixo */
  }
  return new Date().toISOString().slice(0, 10);
}

function normalizarComparacao(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function montarPromptSistema(params: {
  idioma: string;
  dataAtual: string;
  timezone: string;
}): string {
  return `Você é o extrator estruturado de viagens do MayahTrip.
Receba a transcrição de um áudio de usuário descrevendo uma viagem (em pt-BR, pt-PT, en ou es) e devolva EXCLUSIVAMENTE um JSON válido com os campos abaixo.

Contexto temporal do usuário:
- Data atual: ${params.dataAtual}
- Fuso horário: ${params.timezone}
- Idioma da interface: ${params.idioma}

Regras obrigatórias:
1. Converta datas relativas ("semana que vem", "próximo feriado", "mês que vem", "next Friday", "la próxima semana") para datas absolutas YYYY-MM-DD usando a data atual e o fuso horário informados.
2. Se apenas dataInicio e duracaoDias forem mencionadas, calcule dataFim (inclusivo ou dataInicio + duracaoDias - 1, mantendo consistência). Se nenhuma data for mencionada, devolva null.
3. Nunca invente destinos, valores ou viajantes não mencionados no áudio.
4. Liste em "camposFaltantes" os campos essenciais não mencionados (entre: "destinos", "dataInicio", "dataFim", "numViajantes", "orcamento", "tipoViagem").
5. "tipoViagem" deve ser um de: "solo", "casal", "familia", "amigos", "negocios" ou null.
6. "orcamento.faixa" deve ser um de: "economico", "moderado", "conforto", "luxo" ou null; "orcamento.moeda" deve ser código ISO-4217 de 3 letras maiúsculas (ex.: BRL, EUR, USD) ou null.
7. "confianca" deve ser número entre 0 e 1 refletindo a clareza do áudio para preencher o rascunho.

Formato JSON obrigatório:
{
  "tituloSugerido": string | null,
  "destinos": [
    { "nome": string, "pais": string | null, "dataChegada": "YYYY-MM-DD" | null, "dataPartida": "YYYY-MM-DD" | null }
  ],
  "dataInicio": "YYYY-MM-DD" | null,
  "dataFim": "YYYY-MM-DD" | null,
  "duracaoDias": number | null,
  "numViajantes": { "adultos": number, "criancas": number } | null,
  "tipoViagem": "solo" | "casal" | "familia" | "amigos" | "negocios" | null,
  "orcamento": { "valor": number | null, "moeda": string | null, "faixa": "economico" | "moderado" | "conforto" | "luxo" | null } | null,
  "interesses": string[],
  "observacoes": string | null,
  "camposFaltantes": string[],
  "confianca": number
}`;
}

function textoOuNull(valor: unknown, maxLen: number): string | null {
  if (typeof valor !== 'string') return null;
  const limpo = valor.trim();
  return limpo ? limpo.slice(0, maxLen) : null;
}

function dataOuNull(valor: unknown): string | null {
  if (typeof valor !== 'string') return null;
  const limpo = valor.trim();
  return DATA_ISO.test(limpo) ? limpo : null;
}

function inteiroOuNull(valor: unknown, min: number, max: number): number | null {
  const n = typeof valor === 'number' ? valor : Number(valor);
  if (!Number.isFinite(n)) return null;
  const i = Math.round(n);
  if (i < min || i > max) return null;
  return i;
}

function sanitizarViajantes(valor: unknown): ViajantesRascunhoVozDto | null {
  if (!valor || typeof valor !== 'object') return null;
  const obj = valor as Record<string, unknown>;
  const adultos = inteiroOuNull(obj.adultos, 1, 20);
  if (adultos === null) return null;
  const criancas = inteiroOuNull(obj.criancas, 0, 20) ?? 0;
  return { adultos, criancas };
}

function sanitizarOrcamento(valor: unknown): OrcamentoRascunhoVozDto | null {
  if (!valor || typeof valor !== 'object') return null;
  const obj = valor as Record<string, unknown>;
  const numBruto = obj.valor === null || obj.valor === undefined ? null : Number(obj.valor);
  const quantia = numBruto !== null && Number.isFinite(numBruto) && numBruto >= 0 ? numBruto : null;
  const moedaBruta = typeof obj.moeda === 'string' ? obj.moeda.trim().toUpperCase() : null;
  const moeda = moedaBruta && /^[A-Z]{3}$/.test(moedaBruta) ? moedaBruta : null;
  const faixaBruta = typeof obj.faixa === 'string' ? obj.faixa.trim().toLowerCase() : null;
  const faixa = faixaBruta && (FAIXAS_ORCAMENTO_VOZ as readonly string[]).includes(faixaBruta)
    ? (faixaBruta as FaixaOrcamentoVoz)
    : null;
  if (quantia === null && moeda === null && faixa === null) return null;
  return { valor: quantia, moeda, faixa };
}

function sanitizarListaStrings(valor: unknown, maxItens: number, maxLen: number): string[] {
  if (!Array.isArray(valor)) return [];
  const vistos = new Set<string>();
  const saida: string[] = [];
  for (const item of valor) {
    if (typeof item !== 'string') continue;
    const limpo = item.trim().slice(0, maxLen);
    if (!limpo) continue;
    const chave = limpo.toLowerCase();
    if (vistos.has(chave)) continue;
    vistos.add(chave);
    saida.push(limpo);
    if (saida.length >= maxItens) break;
  }
  return saida;
}

@Injectable()
export class RascunhoVozUseCase {
  constructor(
    @Inject(TRANSCRICAO) private readonly transcricao: TranscricaoPort,
    @Inject(OpenAiCliente) private readonly openai: OpenAiCliente,
    @Inject(MetricasMayaVozService) private readonly metricas: MetricasMayaVozService,
    @Inject(LIMITE_VOZ) private readonly limiteVoz: LimiteVozPort,
    @Inject(GEOGRAFIA) private readonly geografia: GeografiaRepositorio,
    @Optional() @Inject(CATALOGO) private readonly catalogo?: CatalogoRepositorio,
  ) {}

  async gerarRascunho(
    contaId: string,
    audio: ArquivoAudioMemoria | undefined,
    entrada: RascunhoVozEntradaDto,
  ): Promise<RespostaRascunhoVoz> {
    const inicioTotal = Date.now();
    const { rotulo: idioma, geo: idiomaGeo } = normalizarIdioma(entrada.language);

    if (!audio?.buffer || audio.buffer.length === 0) {
      throw new BadRequestException({
        code: 'audio_required',
        message: 'Envie um arquivo de áudio para transcrever.',
      });
    }

    if (audio.buffer.length > LIMITE_AUDIO_VOZ_BYTES) {
      audio.buffer.fill(0);
      throw new PayloadTooLargeException({
        code: 'audio_too_large',
        message: MSG_TAMANHO_AUDIO_VOZ,
      });
    }

    if (!mimeAudioVozAceito(audio.mimetype, audio.originalname)) {
      audio.buffer.fill(0);
      throw new BadRequestException({
        code: 'audio_format_unsupported',
        message: MSG_FORMATO_AUDIO_VOZ,
      });
    }

    if (entrada.durationSeconds !== undefined) {
      if (!Number.isFinite(entrada.durationSeconds) || entrada.durationSeconds <= 0) {
        audio.buffer.fill(0);
        throw new BadRequestException({
          code: 'audio_duration_invalid',
          message: 'A duração do áudio informada é inválida.',
        });
      }
      if (entrada.durationSeconds > DURACAO_MAXIMA_VOZ_SEGUNDOS) {
        audio.buffer.fill(0);
        throw new BadRequestException({
          code: 'audio_duration_exceeded',
          message: MSG_DURACAO_AUDIO_VOZ,
        });
      }
    }

    const limite = await this.limiteVoz.consumir(contaId);
    if (!limite.permitido) {
      audio.buffer.fill(0);
      throw new HttpException(
        {
          code: 'voice_rate_limit_exceeded',
          message: `Limite diário de ${limite.limite} criações por voz atingido. Tente novamente amanhã.`,
        },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    let resultadoTranscricao;
    try {
      resultadoTranscricao = await comOrigem('maya-voz-stt', () =>
        this.transcricao.transcrever({
          buffer: audio.buffer,
          mimetype: audio.mimetype,
          nomeArquivo: audio.originalname || 'audio.m4a',
          idioma,
        }),
      );
    } catch (erro) {
      this.metricas.registrarFalha({
        codigo: codigoDeErroOpenAi(erro),
        latenciaTotalMs: Date.now() - inicioTotal,
        idioma,
      });
      throw traduzirErroOpenAi(erro, 'voice_transcription_unavailable');
    } finally {
      // AC-O2 (LGPD): descarta imediatamente o buffer em memória após a transcrição (sucesso ou erro).
      audio.buffer.fill(0);
    }

    const duracaoReal = resultadoTranscricao.duracaoSegundos ?? entrada.durationSeconds ?? 0;
    if (duracaoReal > DURACAO_MAXIMA_VOZ_SEGUNDOS) {
      this.metricas.registrarFalha({
        codigo: 'audio_duration_exceeded',
        latenciaTotalMs: Date.now() - inicioTotal,
        idioma,
      });
      throw new BadRequestException({
        code: 'audio_duration_exceeded',
        message: MSG_DURACAO_AUDIO_VOZ,
      });
    }

    const textoTranscrito = resultadoTranscricao.texto.trim();
    if (!textoTranscrito) {
      this.metricas.registrarFalha({
        codigo: 'audio_unintelligible',
        latenciaTotalMs: Date.now() - inicioTotal,
        idioma,
      });
      throw new UnprocessableEntityException({
        code: 'audio_unintelligible',
        message: 'Não foi possível entender o áudio. Tente gravar novamente em um ambiente mais silencioso.',
      });
    }

    const dataAtual = dataAtualNoFuso(entrada.currentDate, entrada.timezone);
    const timezone = (entrada.timezone ?? 'UTC').trim() || 'UTC';

    let respostaLlm;
    try {
      respostaLlm = await comOrigem('maya-voz-extracao', () =>
        this.openai.completar({
          tipoAgente: 'voice_trip_draft',
          agente: AGENTE_EXTRACAO_VOZ,
          responseFormat: 'json_object',
          mensagens: [
            { role: 'system', content: montarPromptSistema({ idioma, dataAtual, timezone }) },
            { role: 'user', content: textoTranscrito },
          ],
        }),
      );
    } catch (erro) {
      this.metricas.registrarFalha({
        codigo: codigoDeErroOpenAi(erro),
        latenciaTotalMs: Date.now() - inicioTotal,
        idioma,
      });
      throw traduzirErroOpenAi(erro, 'maya_unavailable');
    }

    let jsonBruto: Record<string, unknown>;
    try {
      const parsed = JSON.parse(respostaLlm.conteudo);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        throw new RespostaInvalidaError();
      }
      jsonBruto = parsed as Record<string, unknown>;
    } catch {
      this.metricas.registrarFalha({
        codigo: 'openai_invalid_response',
        latenciaTotalMs: Date.now() - inicioTotal,
        idioma,
      });
      throw new ServiceUnavailableException({
        code: 'maya_unavailable',
        message: 'Não foi possível estruturar os dados da viagem. Tente novamente.',
      });
    }

    const destinosBrutos = Array.isArray(jsonBruto.destinos)
      ? (jsonBruto.destinos as DestinoExtraidoBruto[]).slice(0, 10)
      : [];
    const destinosReconciliados = await Promise.all(
      destinosBrutos
        .filter((d) => d && typeof d.nome === 'string' && d.nome.trim().length > 0)
        .map((d) => this.reconciliarDestino(d, idiomaGeo)),
    );

    const tipoBruto = typeof jsonBruto.tipoViagem === 'string' ? jsonBruto.tipoViagem.trim().toLowerCase() : null;
    const tipoViagem = tipoBruto && (TIPOS_VIAGEM_VOZ as readonly string[]).includes(tipoBruto)
      ? (tipoBruto as TipoViagemVoz)
      : null;

    const confiancaBruta = Number(jsonBruto.confianca);
    const confianca = Number.isFinite(confiancaBruta)
      ? Number(Math.min(1, Math.max(0, confiancaBruta)).toFixed(2))
      : 0.5;

    const rascunhoBruto: RascunhoViagemVozDto = {
      tituloSugerido: textoOuNull(jsonBruto.tituloSugerido, 255),
      destinos: destinosReconciliados,
      dataInicio: dataOuNull(jsonBruto.dataInicio),
      dataFim: dataOuNull(jsonBruto.dataFim),
      duracaoDias: inteiroOuNull(jsonBruto.duracaoDias, 1, 365),
      numViajantes: sanitizarViajantes(jsonBruto.numViajantes),
      tipoViagem,
      orcamento: sanitizarOrcamento(jsonBruto.orcamento),
      interesses: sanitizarListaStrings(jsonBruto.interesses, 15, 60),
      observacoes: textoOuNull(jsonBruto.observacoes, 1000),
      camposFaltantes: sanitizarListaStrings(jsonBruto.camposFaltantes, 10, 40),
      confianca,
    };

    const rascunhoValidado = plainToInstance(RascunhoViagemVozDto, rascunhoBruto);
    const errosValidacao = validateSync(rascunhoValidado, { whitelist: true });
    if (errosValidacao.length > 0) {
      this.metricas.registrarFalha({
        codigo: 'draft_schema_invalid',
        latenciaTotalMs: Date.now() - inicioTotal,
        idioma,
      });
      throw new ServiceUnavailableException({
        code: 'maya_unavailable',
        message: 'Não foi possível validar o rascunho da viagem. Tente novamente.',
      });
    }

    const latenciaTotalMs = Date.now() - inicioTotal;
    const custoEstimadoUsd = this.metricas.registrarSucesso({
      idioma,
      duracaoSegundos: duracaoReal,
      latenciaTranscricaoMs: resultadoTranscricao.latenciaMs,
      latenciaExtracaoMs: respostaLlm.latenciaMs,
      latenciaTotalMs,
      tokensEntrada: respostaLlm.tokensEntrada,
      tokensSaida: respostaLlm.tokensSaida,
      modeloTranscricao: resultadoTranscricao.modelo,
      modeloExtracao: respostaLlm.modelo,
      destinosTotal: rascunhoValidado.destinos.length,
      destinosReconciliados: rascunhoValidado.destinos.filter((d) => d.reconciliado).length,
    });

    return {
      transcricao: textoTranscrito,
      idioma,
      rascunho: rascunhoValidado,
      metricas: {
        latenciaTotalMs,
        latenciaTranscricaoMs: resultadoTranscricao.latenciaMs,
        latenciaExtracaoMs: respostaLlm.latenciaMs,
        custoEstimadoUsd,
      },
    };
  }

  private async reconciliarDestino(
    bruto: DestinoExtraidoBruto,
    idioma: IdiomaGeografia & IdiomaCatalogo,
  ): Promise<DestinoRascunhoVozDto> {
    const nomeOriginal = String(bruto.nome ?? '').trim().slice(0, 150);
    const paisHint = textoOuNull(bruto.pais, 100);
    const arrivalDate = dataOuNull(bruto.dataChegada);
    const departureDate = dataOuNull(bruto.dataPartida);

    try {
      const pagina = await this.geografia.buscarDestinos(nomeOriginal, idioma, 1, 5);
      const melhor = escolherMelhorDestino(pagina.items, nomeOriginal, paisHint);
      if (melhor) {
        return {
          nomeOriginal,
          nomeResolvido: melhor.cityName,
          cityId: melhor.cityId,
          countryId: melhor.countryId,
          countryName: melhor.countryName,
          countryIso2: melhor.countryIso2,
          reconciliado: true,
          arrivalDate,
          departureDate,
        };
      }
    } catch {
      /* fallback no catalogo ou destino livre */
    }

    if (this.catalogo?.buscarEntidadesGeograficas) {
      try {
        const entidades = await this.catalogo.buscarEntidadesGeograficas(nomeOriginal, idioma);
        const cidadeOuPais = entidades.find((e) => e.entityType === 'cidade') ?? entidades[0];
        if (cidadeOuPais) {
          return {
            nomeOriginal,
            nomeResolvido: cidadeOuPais.name,
            cityId: cidadeOuPais.cityId,
            countryId: null,
            countryName: null,
            countryIso2: null,
            reconciliado: true,
            arrivalDate,
            departureDate,
          };
        }
      } catch {
        /* cai para destino livre */
      }
    }

    return {
      nomeOriginal,
      nomeResolvido: nomeOriginal,
      cityId: null,
      countryId: null,
      countryName: paisHint,
      countryIso2: null,
      reconciliado: false,
      arrivalDate,
      departureDate,
    };
  }
}

function escolherMelhorDestino(
  itens: DestinoLido[],
  nomeOriginal: string,
  paisHint: string | null,
): DestinoLido | null {
  if (!itens.length) return null;
  const alvoNome = normalizarComparacao(nomeOriginal);
  const alvoPais = paisHint ? normalizarComparacao(paisHint) : null;

  if (alvoPais) {
    const exatoComPais = itens.find(
      (i) => normalizarComparacao(i.cityName) === alvoNome && normalizarComparacao(i.countryName) === alvoPais,
    );
    if (exatoComPais) return exatoComPais;
    const comPais = itens.find((i) => normalizarComparacao(i.countryName) === alvoPais);
    if (comPais) return comPais;
  }

  const exato = itens.find((i) => normalizarComparacao(i.cityName) === alvoNome);
  return exato ?? itens[0];
}

function codigoDeErroOpenAi(erro: unknown): string {
  if (erro instanceof ChaveAusenteError) return erro.code;
  if (erro instanceof TimeoutOpenAiError) return erro.code;
  if (erro instanceof LimiteOpenAiError) return erro.code;
  if (erro instanceof RespostaInvalidaError) return erro.code;
  if (erro instanceof ErroOpenAiError) return erro.code;
  return 'openai_error';
}

function traduzirErroOpenAi(erro: unknown, fallbackCode: string): ServiceUnavailableException {
  if (erro instanceof TimeoutOpenAiError) {
    return new ServiceUnavailableException({
      code: 'openai_timeout',
      message: 'O processamento de voz demorou mais que o esperado. Tente novamente.',
    });
  }
  if (erro instanceof LimiteOpenAiError) {
    return new ServiceUnavailableException({
      code: 'openai_rate_limit',
      message: 'Serviço de voz temporariamente sobrecarregado. Tente novamente em instantes.',
    });
  }
  return new ServiceUnavailableException({
    code: fallbackCode,
    message: 'Não foi possível processar o áudio no momento. Tente novamente.',
  });
}
