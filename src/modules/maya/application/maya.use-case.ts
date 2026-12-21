import { Inject, Injectable, Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { comOrigem, origemChamada } from '../../../common/logging/log-chamadas-externas';
import { OpenAiCliente, AgenteOpenAi, MensagemOpenAi } from '../infrastructure/openai/openai.cliente';
import { ErroOpenAiError } from '../domain/openai.erros';
import { consentimentoVigente } from '../../identidade/domain/consentimento-maya';
import {
  DadosViagemMaya,
  MAX_HISTORICO,
  MensagemHistorico,
  boasVindas,
  historicoNoTeto,
  montarSystemPrompt,
  temPlaceholders,
} from '../domain/contexto-maya';
import { normalizarRitmo } from '../../roteiro/domain/distribuicao-roteiro';
import { PROMPT_MAYA_DRAWER_LEGADO_LIMITES, PROMPT_MAYA_DRAWER_LIMITES_ATUAL, TIMEOUT_MAYA_DRAWER_S } from '../../admin/infrastructure/persistence/seeds/agente-maya-drawer';
import { BlocoMaya, formatarRespostaMaya, textoPlano, tituloAutomatico } from './maya-format';

export interface Agente {
  id: string;
  provider: string;
  modelName: string;
  isActive: boolean;
  name: string;
  family: string;
  conversationType: string;
  maxTokens: number;
  temperature: number;
  prompts: string;
  sortOrder: number;
}

export interface AgenteNovo {
  provider: string;
  modelName: string;
  name: string;
  family: 'GPT-4' | 'GPT-5';
  conversationType: string;
  maxTokens: number;
  temperature: number;
  prompts: string;
  sortOrder: number;
}

/**
 * KAN-196: desculpa explícita do PHP (TripChatController L296) quando a OpenAI
 * falha. Vai no corpo do 503 maya_unavailable; nunca é gravada como resposta.
 */
export const DESCULPA_MAYA: Record<string, string> = {
  'pt-BR': 'Desculpe, estou com dificuldades para responder no momento. Pode tentar novamente?',
  en: "Sorry, I'm having trouble answering right now. Could you try again?",
  es: 'Lo siento, tengo dificultades para responder en este momento. ¿Puedes intentarlo de nuevo?',
};

export function desculpaMaya(locale: string | null | undefined): string {
  const chave = (locale ?? '').trim();
  return DESCULPA_MAYA[chave] ?? DESCULPA_MAYA[chave.split(/[-_]/)[0]] ?? DESCULPA_MAYA['pt-BR'];
}

/** Resultado de falha da OpenAI: o controller devolve 503 com code maya_unavailable. */
export type MayaIndisponivel = { erro: 'maya_unavailable'; message: string; conversationId: string | null };

export function eIndisponivel(valor: unknown): valor is MayaIndisponivel {
  return !!valor && typeof valor === 'object' && (valor as { erro?: string }).erro === 'maya_unavailable';
}

/** Timeout do chat da Maya, como no PHP (MayaBDrawerAgenteService, 30 s). */
const TIMEOUT_MAYA_MS = TIMEOUT_MAYA_DRAWER_S * 1000;

/** Prompt estilo Maya B drawer do myiatrip legado — conselheira de viagem, sem mutar dados. */
const PROMPT_DRAWER = `Você é Maya, assistente de viagem do MayahTrip.
Sua função é aconselhar, responder perguntas sobre o app e sugerir destinos, atividades, restaurantes, transporte e dicas de viagem.
Você não executa ações no app diretamente: não cria viagens, não lança gastos, não altera roteiros, malas nem documentos — mas pode explicar como fazer qualquer uma dessas coisas no app.
Responda no idioma de quem pergunta. Tom amigável e prático.
Se faltar contexto da viagem, peça um esclarecimento curto.`;

/** KAN-363: orientação explícita sobre recursos do app para evitar recusas em perguntas de ajuda. */
const PROMPT_AJUDA_APP = `ORIENTAÇÃO SOBRE O APP MAYAHTRIP
- Quando o usuário perguntar como usar qualquer recurso do app (ex.: "Como crio uma viagem?", "Como divido os gastos?", "Como convido amigos?"), responda de forma acolhedora, clara e passo a passo.
- NUNCA recuse nem diga "Desculpe, não posso ajudar a criar uma viagem". Você não executa a ação automaticamente pelo chat, mas SEMPRE explica como o usuário faz no app:
  • Criar viagem: tocar em "+ Criar viagem agora" (ou no botão "+" na tela inicial/Viagens), escolher destino(s), datas, número de viajantes, ritmo e orçamento para gerar o roteiro dia a dia.
  • Dividir gastos: abrir a viagem → aba Gastos → adicionar despesa com valor, moeda e participantes.
  • Convidar pessoas: abrir a viagem → "Quem planeja junto" / Compartilhar para enviar o convite.`;

function normalizarPromptAgente(prompt: string): string {
  if (prompt.includes(PROMPT_MAYA_DRAWER_LEGADO_LIMITES)) {
    return prompt.replace(PROMPT_MAYA_DRAWER_LEGADO_LIMITES, PROMPT_MAYA_DRAWER_LIMITES_ATUAL);
  }
  return prompt;
}

const PROMPT_FORMATO = `FORMATO DA RESPOSTA
- Responda no idioma do usuário.
- Primeiro parágrafo: resposta direta em 1–2 frases. Depois: detalhes em lista ou com subtítulos curtos.
- Use apenas este markdown: **negrito**, *itálico*, listas com "-" ou "1.", subtítulos "##"/"###" (no máximo 2 por resposta), links [texto](https://...), citação ">" quando útil, tabela simples quando comparar itens. Não use HTML, imagens, nem títulos "#".
- Não deixe marcadores sem par. Feche todo negrito e todo link.
- Use no máximo 3 emojis na resposta.
- Quando citar lugares do contexto, acrescente ao final um único bloco \`\`\`maya-blocks\`\`\` com JSON {"v":1,"blocks":[...]} usando só ids fornecidos. Não invente ids.
- Inclua em "suggestions" 2 ou 3 perguntas curtas de continuação, no idioma do usuário.
- Não altere o roteiro do usuário; apenas sugira.`;

/** Limite diário Free (mensagens do usuário). PRO = ilimitado prático (1000/dia). Override via env. */
const COTA_FREE_DIA = Number(process.env.MAYA_FREE_DAILY_LIMIT || 20);
const COTA_PRO_DIA = Number(process.env.MAYA_PRO_DAILY_LIMIT || 1000);

@Injectable()
export class MayaUseCase {
  private readonly log = new Logger(MayaUseCase.name);

  constructor(
    @Inject(DataSource) private readonly dados: DataSource,
    @Inject(OpenAiCliente) private readonly openai: OpenAiCliente,
  ) {}

  /** KAN-239: histórico geral, paginado, sem conversas apagadas. */
  async historico(
    userId: string,
    limit = 20,
    cursor: string | null = null,
  ): Promise<{
    items: {
      id: string;
      title: string | null;
      titleSource: string;
      preview: string;
      lastMessageAt: string;
      updatedAt: string;
      tripId: string | null;
      tripContext: { tripId: string; tripName: string } | null;
    }[];
    nextCursor: string | null;
  }> {
    const limite = Math.min(Math.max(Number(limit) || 20, 1), 50);
    const marca = decodificarCursor(cursor);
    const linhas = await this.dados.query<
      {
        id: string;
        title: string | null;
        title_source: string | null;
        trip_id: string | null;
        trip_name: string | null;
        updated_at: Date;
        last_message_at: Date;
        preview: string | null;
      }[]
    >(
      `SELECT c.id, c.title, c.title_source, c.trip_id, c.updated_at,
              COALESCE(c.last_message_at, c.updated_at) AS last_message_at,
              t.title AS trip_name,
              (SELECT m.content FROM maya.maya_messages m
                WHERE m.conversation_id = c.id
                ORDER BY m.created_at DESC, m.id DESC LIMIT 1) AS preview
       FROM maya.maya_conversations c
       LEFT JOIN travel.trips t ON t.id = c.trip_id AND t.deleted_at IS NULL
       WHERE c.user_id = $1 AND c.deleted_at IS NULL
         AND ($3::timestamptz IS NULL OR (COALESCE(c.last_message_at, c.updated_at), c.id) < ($3::timestamptz, $4::uuid))
       ORDER BY COALESCE(c.last_message_at, c.updated_at) DESC, c.id DESC
       LIMIT $2`,
      [userId, limite, marca?.em ?? null, marca?.id ?? null],
    );
    const items = linhas.map((linha) => ({
      id: linha.id,
      title: linha.title,
      titleSource: linha.title_source ?? 'auto',
      preview: textoPlano(linha.preview ?? '').slice(0, 140),
      lastMessageAt: new Date(linha.last_message_at).toISOString(),
      updatedAt: new Date(linha.updated_at).toISOString(),
      tripId: linha.trip_id,
      tripContext: linha.trip_id && linha.trip_name ? { tripId: linha.trip_id, tripName: linha.trip_name } : null,
    }));
    const ultimo = linhas.length === limite ? linhas[linhas.length - 1] : null;
    return {
      items,
      nextCursor: ultimo ? codificarCursor(new Date(ultimo.last_message_at).toISOString(), ultimo.id) : null,
    };
  }

  async renomear(userId: string, conversationId: string, title: string): Promise<'ok' | 'ausente' | 'invalido'> {
    const nome = title.replace(/\s+/g, ' ').trim();
    if (nome.length < 1 || nome.length > 80) return 'invalido';
    const linhas = await this.dados.query(
      `UPDATE maya.maya_conversations
       SET title = $3, title_source = 'user', updated_at = clock_timestamp()
       WHERE id = $1 AND user_id = $2 AND deleted_at IS NULL
       RETURNING id`,
      [conversationId, userId, nome],
    );
    return linhasRetornadas(linhas).length > 0 ? 'ok' : 'ausente';
  }

  async apagar(userId: string, conversationId: string): Promise<'ok' | 'ausente'> {
    const linhas = await this.dados.query(
      `UPDATE maya.maya_conversations
       SET deleted_at = clock_timestamp()
       WHERE id = $1 AND user_id = $2 AND deleted_at IS NULL
       RETURNING id`,
      [conversationId, userId],
    );
    return linhasRetornadas(linhas).length > 0 ? 'ok' : 'ausente';
  }

  async listarConversas(
    userId: string,
    tripId: string | null,
  ): Promise<{ id: string; title: string | null; tripId: string | null; updatedAt: string }[]> {
    const linhas = tripId
      ? await this.dados.query<{ id: string; title: string | null; trip_id: string | null; updated_at: Date }[]>(
          `SELECT id, title, trip_id, updated_at
           FROM maya.maya_conversations
           WHERE user_id = $1 AND trip_id = $2 AND deleted_at IS NULL
           ORDER BY updated_at DESC
           LIMIT 40`,
          [userId, tripId],
        )
      : await this.dados.query<{ id: string; title: string | null; trip_id: string | null; updated_at: Date }[]>(
          `SELECT id, title, trip_id, updated_at
           FROM maya.maya_conversations
           WHERE user_id = $1 AND deleted_at IS NULL
           ORDER BY updated_at DESC
           LIMIT 40`,
          [userId],
        );
    return linhas.map((linha) => ({
      id: linha.id,
      title: linha.title,
      tripId: linha.trip_id,
      updatedAt: new Date(linha.updated_at).toISOString(),
    }));
  }

  async conversar(
    userId: string,
    conversationId: string | null,
    content: string,
    tripId: string | null = null,
    opcoes?: { limparContexto?: boolean; contextScreen?: string | null; reutilizar?: boolean },
  ): Promise<
    | { conversationId: string; messageId: string; answer: string; blocks: BlocoMaya[]; plan: 'free' | 'pro' }
    | MayaIndisponivel
    | 'ausente'
    | 'sem-agente'
    | 'cota'
    | 'viagem'
    | 'consentimento'
  > {
    if (!(await this.temConsentimento(userId))) return 'consentimento';
    const agente = await this.agenteAtivo();
    if (!agente) return 'sem-agente';
    const locale = await this.localeDe(userId);
    const plano = await this.planoDe(userId);
    if (!(await this.dentroDaCota(userId, plano))) return 'cota';
    let conversa = conversationId;
    let tripDaConversa: string | null = tripId;
    if (!conversa) {
      // KAN-197 AC-O5: viagem alheia → 404 sem gravar nada.
      if (tripId && !(await this.participaDaViagem(userId, tripId))) return 'viagem';
      // KAN-197: o endpoint da viagem reaproveita a conversa. O chat geral (KAN-239) cria outra.
      const existente = opcoes?.reutilizar && tripId ? await this.conversaIdDaViagem(userId, tripId) : null;
      if (existente) {
        conversa = existente;
      } else {
        const criadas = await this.dados.query<{ id: string }[]>(
          `INSERT INTO maya.maya_conversations (user_id, trip_id, title, title_source, last_message_at)
           VALUES ($1, $2, $3, 'auto', clock_timestamp()) RETURNING id`,
          [userId, tripId, tituloAutomatico(content)],
        );
        conversa = criadas[0].id;
      }
    } else {
      const donas = await this.dados.query<{ trip_id: string | null }[]>(
        `SELECT trip_id FROM maya.maya_conversations WHERE id = $1 AND user_id = $2 AND deleted_at IS NULL`,
        [conversa, userId],
      );
      if (donas.length === 0) return 'ausente';
      tripDaConversa = opcoes?.limparContexto ? null : (donas[0].trip_id ?? tripId);
      if (opcoes?.limparContexto) {
        await this.dados.query(`UPDATE maya.maya_conversations SET trip_id = NULL WHERE id = $1`, [conversa]);
      } else if (tripId && (await this.participaDaViagem(userId, tripId))) {
        await this.dados.query(`UPDATE maya.maya_conversations SET trip_id = $2 WHERE id = $1`, [conversa, tripId]);
        tripDaConversa = tripId;
      }
    }

    // Histórico anterior à mensagem atual (no máx. 10): a atual entra uma vez só, no fim.
    const anteriores = await this.dados.query<{ role: string; content: string }[]>(
      `SELECT role, content FROM maya.maya_messages WHERE conversation_id = $1 ORDER BY created_at DESC, id DESC LIMIT ${MAX_HISTORICO}`,
      [conversa],
    );
    const historico: MensagemHistorico[] = anteriores
      .reverse()
      .map((m) => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: m.content }));

    await this.dados.query(
      `INSERT INTO maya.maya_messages (conversation_id, role, content) VALUES ($1, 'user', $2)`,
      [conversa, content],
    );
    await this.dados.query(
      `UPDATE maya.maya_conversations SET updated_at = clock_timestamp(), last_message_at = clock_timestamp() WHERE id = $1`,
      [conversa],
    );

    const dadosViagem = tripDaConversa ? await this.contextoDaViagem(userId, tripDaConversa) : null;
    const promptAgente = normalizarPromptAgente(agente.prompts?.trim() || PROMPT_DRAWER);
    const system = [montarSystemPrompt(promptAgente, dadosViagem, historico, locale), PROMPT_AJUDA_APP, PROMPT_FORMATO].join('\n\n');
    const recente = historicoNoTeto(system, historico, content);
    const mensagensOpenAi = [{ role: 'system', content: system }, ...recente, { role: 'user', content }];
    this.registarContexto(conversa, dadosViagem, promptAgente, historico.length, recente.length, locale);

    const chamada = await this.chamarOpenAi(agente.modelName, agente.maxTokens, agente.temperature, mensagensOpenAi);
    // KAN-196: sem resposta falsa. A mensagem do usuário fica gravada para reenviar;
    // nada de linha assistant nem de maya_usage (a cota não é consumida).
    if (!chamada) return { erro: 'maya_unavailable', message: desculpaMaya(locale), conversationId: conversa };
    const formatada = formatarRespostaMaya(chamada.conteudo, locale);
    if (formatada.blocoInvalido || formatada.fallback) {
      this.log.warn(`formato da Maya: fallback=${formatada.fallback} blocoInvalido=${formatada.blocoInvalido} conversa=${conversa}`);
    }
    const resposta = formatada.content;
    const blocks = await this.enriquecerBlocos(formatada.blocks);

    const assistente = await this.dados.query<{ id: string }[]>(
      `INSERT INTO maya.maya_messages (conversation_id, role, content, model, blocks) VALUES ($1, 'assistant', $2, $3, $4::jsonb) RETURNING id`,
      [conversa, resposta, chamada.modelo || agente.modelName, JSON.stringify(blocks)],
    );
    await this.dados.query(
      `INSERT INTO maya.maya_usage (user_id, conversation_id, model, input_tokens, output_tokens)
       VALUES ($1, $2, $3, $4, $5)`,
      [userId, conversa, chamada.modelo || agente.modelName, chamada.tokensEntrada, chamada.tokensSaida],
    );
    return { conversationId: conversa, messageId: assistente[0].id, answer: resposta, blocks, plan: plano };
  }

  async ler(userId: string, conversationId: string): Promise<{ id: string; plan: 'free' | 'pro'; messages: { id: string; role: string; content: string }[] } | 'ausente'> {
    const donas = await this.dados.query(
      `SELECT 1 FROM maya.maya_conversations WHERE id = $1 AND user_id = $2 AND deleted_at IS NULL`,
      [conversationId, userId],
    );
    if (donas.length === 0) return 'ausente';
    const mensagens = await this.dados.query<{ id: string; role: string; content: string; blocks: BlocoMaya[] | null }[]>(
      `SELECT id, role, content, blocks FROM maya.maya_messages WHERE conversation_id = $1 ORDER BY created_at, id`,
      [conversationId],
    );
    return {
      id: conversationId,
      plan: await this.planoDe(userId),
      messages: mensagens.map((m) => ({
        id: m.id,
        role: m.role,
        content: m.content,
        ...(m.blocks ? { blocks: m.blocks } : {}),
      })),
    };
  }

  private async enriquecerBlocos(blocks: BlocoMaya[]): Promise<BlocoMaya[]> {
    const ids = blocks.filter((b) => b.type === 'place' && b.placeId).map((b) => b.placeId as string);
    if (ids.length === 0) return blocks;
    const lugares = await this.dados.query<{ id: string; name: string }[]>(
      `SELECT id::text AS id, name FROM catalog.places WHERE id = ANY($1::uuid[])`,
      [ids],
    );
    const nomes = new Map(lugares.map((l) => [l.id, l.name]));
    return blocks.filter((b) => b.type !== 'place' || (b.placeId != null && nomes.has(b.placeId)));
  }

  async opinar(userId: string, messageId: string, rating: number | null, feedbackText: string | null): Promise<{ id: string } | 'ausente'> {
    const mensagens = await this.dados.query<{ conversation_id: string }[]>(
      `SELECT mensagem.conversation_id
       FROM maya.maya_messages mensagem
       JOIN maya.maya_conversations conversa ON conversa.id = mensagem.conversation_id
       WHERE mensagem.id = $1 AND conversa.user_id = $2`,
      [messageId, userId],
    );
    if (mensagens.length === 0) return 'ausente';
    const criados = await this.dados.query<{ id: string }[]>(
      `INSERT INTO maya.maya_feedback (user_id, conversation_id, message_id, rating, feedback_text)
       VALUES ($1, $2, $3, $4, $5) RETURNING id`,
      [userId, mensagens[0].conversation_id, messageId, rating, feedbackText],
    );
    return { id: criados[0].id };
  }

  async listarAgentes(): Promise<Agente[]> {
    const linhas = await this.dados.query<{ id: string; provider: string; model_name: string; is_active: boolean; configuration: Record<string, unknown> }[]>(
      `SELECT id, provider, model_name, is_active, configuration FROM maya.maya_model_configs ORDER BY created_at`,
    );
    return linhas.map(agenteDe);
  }

  async criarAgente(entrada: AgenteNovo): Promise<Agente> {
    const criados = await this.dados.query<{ id: string }[]>(
      `INSERT INTO maya.maya_model_configs (provider, model_name, configuration, is_active)
       VALUES ($1, $2, $3::jsonb, false) RETURNING id`,
      [entrada.provider, entrada.modelName, JSON.stringify(configDe(entrada))],
    );
    return (await this.porId(criados[0].id))!;
  }

  async editarAgente(id: string, entrada: AgenteNovo): Promise<Agente | 'ausente'> {
    const linhas = await this.dados.query(
      `UPDATE maya.maya_model_configs
       SET provider = $2, model_name = $3, configuration = $4::jsonb, updated_at = clock_timestamp()
       WHERE id = $1 RETURNING id`,
      [id, entrada.provider, entrada.modelName, JSON.stringify(configDe(entrada))],
    );
    if (linhasRetornadas(linhas).length === 0) return 'ausente';
    return (await this.porId(id))!;
  }

  async definirAtivo(id: string, ativo: boolean): Promise<Agente | 'ausente'> {
    const linhas = await this.dados.query(
      `UPDATE maya.maya_model_configs SET is_active = $2, updated_at = clock_timestamp() WHERE id = $1 RETURNING id`,
      [id, ativo],
    );
    if (linhasRetornadas(linhas).length === 0) return 'ausente';
    return (await this.porId(id))!;
  }

  async excluirAgente(id: string): Promise<'ok' | 'ausente'> {
    const linhas = await this.dados.query(`DELETE FROM maya.maya_model_configs WHERE id = $1 RETURNING id`, [id]);
    return linhasRetornadas(linhas).length > 0 ? 'ok' : 'ausente';
  }

  async criarPadrao(): Promise<Agente[]> {
    const prontos: AgenteNovo[] = [
      {
        provider: 'openai',
        modelName: 'gpt-4o-mini',
        name: 'Maya drawer',
        family: 'GPT-4',
        conversationType: 'trip_advisor',
        maxTokens: 1000,
        temperature: 0.2,
        prompts: PROMPT_DRAWER,
        sortOrder: 1,
      },
      {
        provider: 'openai',
        modelName: 'gpt-4o',
        name: 'Maya',
        family: 'GPT-4',
        conversationType: 'duvida',
        maxTokens: 800,
        temperature: 0.4,
        prompts: PROMPT_DRAWER,
        sortOrder: 2,
      },
    ];
    for (const pronto of prontos) await this.criarAgente(pronto);
    const lista = await this.listarAgentes();
    const primeiro = lista[0];
    if (primeiro && !lista.some((a) => a.isActive)) {
      await this.definirAtivo(primeiro.id, true);
    }
    return this.listarAgentes();
  }

  async sandbox(id: string, question: string): Promise<{ answer: string } | MayaIndisponivel | 'ausente'> {
    const agente = await this.porId(id);
    if (!agente) return 'ausente';
    const chamada = await this.chamarOpenAi(agente.modelName, agente.maxTokens, agente.temperature, [
      { role: 'system', content: agente.prompts?.trim() || PROMPT_DRAWER },
      { role: 'user', content: question || 'Olá' },
    ]);
    if (!chamada) return { erro: 'maya_unavailable', message: desculpaMaya('pt-BR'), conversationId: null };
    return { answer: chamada.conteudo };
  }

  private async participaDaViagem(userId: string, tripId: string): Promise<boolean> {
    const linhas = await this.dados.query(
      `SELECT 1
       FROM travel.trips viagem
       LEFT JOIN travel.trip_participants pessoa
         ON pessoa.trip_id = viagem.id AND pessoa.user_id = $2 AND pessoa.removed_at IS NULL
       WHERE viagem.id = $1 AND viagem.deleted_at IS NULL AND viagem.is_active
         AND (viagem.owner_user_id = $2 OR pessoa.id IS NOT NULL)`,
      [tripId, userId],
    );
    return linhas.length > 0;
  }

  /** KAN-197: campos do prompt do PHP a partir do modelo do api-v2 (só leitura). */
  private async contextoDaViagem(userId: string, tripId: string): Promise<DadosViagemMaya | null> {
    if (!(await this.participaDaViagem(userId, tripId))) return null;
    const viagens = await this.dados.query<{
      title: string;
      start_date: string | null;
      end_date: string | null;
      duration_days: number | null;
      adult_count: number | null;
      child_count: number | null;
      budget_amount: string | number | null;
      budget_currency: string | null;
      pace: string | null;
      origem: string | null;
      pais_usuario: string | null;
    }[]>(
      `SELECT viagem.title, viagem.start_date::text AS start_date, viagem.end_date::text AS end_date, viagem.duration_days,
              viagem.adult_count, viagem.child_count, viagem.budget_amount, viagem.budget_currency,
              (SELECT job.input_data->>'pace' FROM itinerary.itinerary_generation_jobs job
                WHERE job.trip_id = viagem.id ORDER BY job.created_at DESC LIMIT 1) AS pace,
              perfil.home_city_label AS origem, perfil.country_id::text AS pais_usuario
       FROM travel.trips viagem
       LEFT JOIN identity.user_profiles perfil ON perfil.user_id = $2
       WHERE viagem.id = $1`,
      [tripId, userId],
    );
    if (!viagens[0]) return null;
    const destinos = await this.dados.query<{ nome: string; pais: string | null }[]>(
      `SELECT COALESCE(cidade.name, destino.custom_name, 'Destino') AS nome, cidade.country_id::text AS pais
       FROM travel.trip_destinations destino
       LEFT JOIN geography.cities cidade ON cidade.id = destino.city_id
       WHERE destino.trip_id = $1
       ORDER BY destino.sort_order, destino.id
       LIMIT 8`,
      [tripId],
    );
    const paradas = await this.dados.query<{ titulo: string }[]>(
      `SELECT COALESCE(parada.title, lugar.name, 'Parada') AS titulo
       FROM itinerary.trip_itineraries roteiro
       JOIN itinerary.itinerary_days dia ON dia.itinerary_id = roteiro.id
       JOIN itinerary.itinerary_stops parada ON parada.itinerary_day_id = dia.id
       LEFT JOIN catalog.places lugar ON lugar.id = parada.place_id
       WHERE roteiro.trip_id = $1 AND roteiro.is_active
       ORDER BY dia.day_number, parada.sort_order, parada.id
       LIMIT 12`,
      [tripId],
    );
    const viagem = viagens[0];
    const orcamento = viagem.budget_amount === null || viagem.budget_amount === undefined ? null : Number(viagem.budget_amount);
    return {
      titulo: viagem.title,
      destinos: destinos.map((d) => d.nome),
      origem: viagem.origem,
      inicio: viagem.start_date,
      fim: viagem.end_date,
      duracaoDias: viagem.duration_days,
      adultos: viagem.adult_count,
      criancas: viagem.child_count,
      orcamento: Number.isFinite(orcamento) ? orcamento : null,
      moeda: viagem.budget_currency,
      estilo: viagem.pace ? `ritmo ${normalizarRitmo(viagem.pace)}` : null,
      transporte: null,
      objetivo: null,
      tipo: tipoDaViagem(viagem.pais_usuario, destinos.map((d) => d.pais)),
      paradas: paradas.map((p) => p.titulo),
    };
  }

  /** Log do contexto sem dados pessoais: só quais campos foram preenchidos e tamanhos (KAN-197 AC-O1). */
  private registarContexto(
    conversa: string,
    dados: DadosViagemMaya | null,
    prompt: string,
    historico: number,
    enviados: number,
    locale: string,
  ): void {
    const campos = dados
      ? Object.fromEntries(
          Object.entries(dados).map(([k, v]) => [k, Array.isArray(v) ? v.length : v === null || v === '' ? 'vazio' : 'ok']),
        )
      : null;
    this.log.log(
      JSON.stringify({
        evento: 'maya_contexto',
        conversa,
        locale,
        promptComPlaceholders: temPlaceholders(prompt),
        campos,
        historico,
        historicoEnviado: enviados,
      }),
    );
  }

  private async conversaIdDaViagem(userId: string, tripId: string): Promise<string | null> {
    const linhas = await this.dados.query<{ id: string }[]>(
      `SELECT id FROM maya.maya_conversations WHERE user_id = $1 AND trip_id = $2 ORDER BY updated_at DESC, id DESC LIMIT 1`,
      [userId, tripId],
    );
    return linhas[0]?.id ?? null;
  }

  /**
   * KAN-197: conversa da viagem (paridade com GET /trip-chat/{id}/history).
   * Sem mensagens devolve as boas-vindas traduzidas (não gravadas).
   */
  async conversaDaViagem(
    userId: string,
    tripId: string,
  ): Promise<
    | {
        conversationId: string | null;
        tripId: string;
        plan: 'free' | 'pro';
        welcome: boolean;
        messages: { id: string | null; role: string; content: string; createdAt: string | null }[];
      }
    | 'viagem'
  > {
    if (!(await this.participaDaViagem(userId, tripId))) return 'viagem';
    const conversa = await this.conversaIdDaViagem(userId, tripId);
    const plano = await this.planoDe(userId);
    const mensagens = conversa
      ? await this.dados.query<{ id: string; role: string; content: string; created_at: Date }[]>(
          `SELECT id, role, content, created_at FROM maya.maya_messages WHERE conversation_id = $1 ORDER BY created_at, id`,
          [conversa],
        )
      : [];
    if (mensagens.length === 0) {
      const locale = await this.localeDe(userId);
      const nome = await this.nomeDe(userId);
      return {
        conversationId: conversa,
        tripId,
        plan: plano,
        welcome: true,
        messages: [{ id: null, role: 'assistant', content: boasVindas(locale, nome), createdAt: null }],
      };
    }
    return {
      conversationId: conversa,
      tripId,
      plan: plano,
      welcome: false,
      messages: mensagens.map((m) => ({
        id: m.id,
        role: m.role,
        content: m.content,
        createdAt: new Date(m.created_at).toISOString(),
      })),
    };
  }

  /** KAN-197: limpa o histórico da conversa da viagem (paridade com DELETE /trip-chat/{id}/clear). */
  async limparDaViagem(userId: string, tripId: string): Promise<{ tripId: string; cleared: number } | 'viagem'> {
    if (!(await this.participaDaViagem(userId, tripId))) return 'viagem';
    const conversas = await this.dados.query<{ id: string }[]>(
      `SELECT id FROM maya.maya_conversations WHERE user_id = $1 AND trip_id = $2`,
      [userId, tripId],
    );
    const ids = conversas.map((c) => c.id);
    if (ids.length === 0) return { tripId, cleared: 0 };
    await this.dados.query(`DELETE FROM maya.maya_feedback WHERE conversation_id = ANY($1::uuid[])`, [ids]);
    const apagadas = await this.dados.query(
      `DELETE FROM maya.maya_messages WHERE conversation_id = ANY($1::uuid[]) RETURNING id`,
      [ids],
    );
    await this.dados.query(
      `UPDATE maya.maya_conversations SET updated_at = clock_timestamp() WHERE id = ANY($1::uuid[])`,
      [ids],
    );
    return { tripId, cleared: linhasRetornadas(apagadas).length };
  }

  private async nomeDe(userId: string): Promise<string | null> {
    const linhas = await this.dados.query<{ display_name: string | null }[]>(
      `SELECT display_name FROM identity.user_profiles WHERE user_id = $1`,
      [userId],
    );
    return linhas[0]?.display_name ?? null;
  }

  private async agenteAtivo(): Promise<{
    modelName: string;
    prompts: string;
    maxTokens: number;
    temperature: number;
  } | null> {
    const agente = await this.openai.buscarAgente('trip_advisor');
    if (!agente) return null;
    return {
      modelName: agente.modelName,
      prompts: agente.prompts?.trim() ? agente.prompts : PROMPT_DRAWER,
      maxTokens: Number.isFinite(agente.maxTokens) ? agente.maxTokens : 1000,
      temperature: Number.isFinite(agente.temperature) ? agente.temperature : 0.2,
    };
  }

  private async chamarOpenAi(
    model: string,
    maxTokens: number,
    temperature: number,
    messages: { role: string; content: string }[],
  ): Promise<{ conteudo: string; modelo: string; tokensEntrada: number; tokensSaida: number } | null> {
    if (origemChamada.getStore() !== 'chat') {
      return comOrigem('chat', () => this.chamarOpenAi(model, maxTokens, temperature, messages));
    }
    const agente: AgenteOpenAi = {
      modelName: model || 'gpt-4o-mini',
      prompts: '',
      maxTokens: Math.min(Math.max(maxTokens || 800, 64), 4000),
      temperature: Number.isFinite(temperature) ? temperature : 0.2,
      timeoutMs: TIMEOUT_MAYA_MS,
      responseFormat: 'text',
      conversationType: 'trip_advisor',
    };
    const inicio = Date.now();
    try {
      const resposta = await this.openai.completar({
        tipoAgente: 'trip_advisor',
        agente,
        mensagens: messages.map((m) => ({
          role: m.role === 'assistant' ? 'assistant' : m.role === 'system' ? 'system' : 'user',
          content: m.content,
        })) as MensagemOpenAi[],
      });
      return {
        conteudo: resposta.conteudo,
        modelo: resposta.modelo,
        tokensEntrada: resposta.tokensEntrada,
        tokensSaida: resposta.tokensSaida,
      };
    } catch (erro) {
      // Log estruturado sem o texto do usuário nem a chave (KAN-196).
      this.log.warn(
        JSON.stringify({
          evento: 'maya_openai_falha',
          modelo: agente.modelName,
          motivo: (erro as { code?: string })?.code ?? (erro instanceof Error ? erro.name : 'desconhecido'),
          status: erro instanceof ErroOpenAiError ? (erro.status ?? null) : null,
          latenciaMs: Date.now() - inicio,
        }),
      );
      return null;
    }
  }

  private async temConsentimento(userId: string): Promise<boolean> {
    // O espaço depois do schema evita que o roteador de teste trate isto como a leitura de idioma.
    const linhas = await this.dados.query<{ maya_ai_consent: unknown }[]>(
      `SELECT maya_ai_consent FROM identity .user_preferences WHERE user_id = $1`,
      [userId],
    );
    return consentimentoVigente(linhas[0]?.maya_ai_consent);
  }

  private async localeDe(userId: string): Promise<string> {
    const linhas = await this.dados.query<{ locale: string }[]>(`SELECT locale FROM identity.user_preferences WHERE user_id = $1`, [userId]);
    return linhas[0]?.locale ?? 'pt-BR';
  }

  private async dentroDaCota(userId: string, plano: 'free' | 'pro'): Promise<boolean> {
    const limite = plano === 'pro' ? COTA_PRO_DIA : COTA_FREE_DIA;
    if (!Number.isFinite(limite) || limite <= 0) return true;
    const linhas = await this.dados.query<{ total: string }[]>(
      `SELECT count(*)::text AS total
       FROM maya.maya_usage
       WHERE user_id = $1 AND created_at >= date_trunc('day', now())`,
      [userId],
    );
    return Number(linhas[0]?.total ?? 0) < limite;
  }

  private async planoDe(userId: string): Promise<'free' | 'pro'> {
    const linhas = await this.dados.query(
      `SELECT 1
       WHERE EXISTS (
         SELECT 1 FROM subscription.user_subscriptions
         WHERE user_id = $1 AND status = 'active' AND (current_period_end IS NULL OR current_period_end > clock_timestamp())
       )
       OR EXISTS (
         SELECT 1 FROM subscription.promo_grants
         WHERE user_id = $1 AND revoked_at IS NULL AND ends_at > clock_timestamp()
       )`,
      [userId],
    );
    return linhas.length > 0 ? 'pro' : 'free';
  }

  private async porId(id: string): Promise<Agente | null> {
    const linhas = await this.dados.query<{ id: string; provider: string; model_name: string; is_active: boolean; configuration: Record<string, unknown> }[]>(
      `SELECT id, provider, model_name, is_active, configuration FROM maya.maya_model_configs WHERE id = $1`,
      [id],
    );
    return linhas[0] ? agenteDe(linhas[0]) : null;
  }
}

function configDe(entrada: AgenteNovo): Record<string, unknown> {
  return {
    name: entrada.name,
    family: entrada.family,
    conversationType: entrada.conversationType,
    maxTokens: entrada.maxTokens,
    temperature: entrada.temperature,
    prompts: entrada.prompts,
    sortOrder: entrada.sortOrder,
  };
}

function agenteDe(linha: { id: string; provider: string; model_name: string; is_active: boolean; configuration: Record<string, unknown> | null }): Agente {
  const config = linha.configuration ?? {};
  return {
    id: linha.id,
    provider: linha.provider,
    modelName: linha.model_name,
    isActive: linha.is_active,
    name: String(config.name ?? linha.model_name),
    family: String(config.family ?? ''),
    conversationType: String(config.conversationType ?? ''),
    maxTokens: Number(config.maxTokens ?? 0),
    temperature: Number(config.temperature ?? 0),
    prompts: String(config.prompts ?? ''),
    sortOrder: Number(config.sortOrder ?? 0),
  };
}

function linhasRetornadas<T>(resultado: T[] | [T[], number]): T[] {
  return Array.isArray(resultado[0]) ? resultado[0] : (resultado as T[]);
}

/** Nacional se todos os destinos com país conhecido estão no país do usuário; internacional se algum difere. */
export function tipoDaViagem(paisUsuario: string | null, paisesDestino: (string | null)[]): 'nacional' | 'internacional' | null {
  if (!paisUsuario) return null;
  const conhecidos = paisesDestino.filter((p): p is string => !!p);
  if (conhecidos.some((p) => p !== paisUsuario)) return 'internacional';
  if (conhecidos.length > 0 && conhecidos.length === paisesDestino.length) return 'nacional';
  return null;
}

function codificarCursor(em: string, id: string): string {
  return Buffer.from(`${em}|${id}`, 'utf8').toString('base64url');
}

function decodificarCursor(cursor: string | null): { em: string; id: string } | null {
  if (!cursor) return null;
  try {
    const texto = Buffer.from(cursor, 'base64url').toString('utf8');
    const corte = texto.indexOf('|');
    if (corte <= 0) return null;
    return { em: texto.slice(0, corte), id: texto.slice(corte + 1) };
  } catch {
    return null;
  }
}
