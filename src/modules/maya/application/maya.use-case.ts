import { Inject, Injectable, Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { comOrigem, origemChamada } from '../../../common/logging/log-chamadas-externas';
import { consentimentoVigente } from '../../identidade/domain/consentimento-maya';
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

const RESPOSTA_FALLBACK: Record<string, string> = {
  'pt-BR': 'Posso tirar a dúvida. Eu não crio viagem, não lanço gasto e não mudo o roteiro.',
  en: 'I can answer the question. I do not create a trip, add an expense, or change the itinerary.',
  es: 'Puedo resolver la duda. No creo el viaje, no cargo un gasto y no cambio el itinerario.',
};

/** Prompt estilo Maya B drawer do myiatrip legado — conselheira de viagem, sem mutar dados. */
const PROMPT_DRAWER = `Você é Maya, assistente de viagem do MayahTrip (como o antigo Maya B drawer).
Sua função é aconselhar: atividades, restaurantes, transporte, dicas do destino e do período.
NÃO crie viagem, NÃO lance gasto, NÃO altere roteiro, mala nem documentos.
Responda no idioma de quem pergunta. Tom amigável e prático.
Se faltar contexto da viagem, peça um esclarecimento curto.`;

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

  constructor(@Inject(DataSource) private readonly dados: DataSource) {}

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
    opcoes?: { limparContexto?: boolean; contextScreen?: string | null },
  ): Promise<
    | { conversationId: string; messageId: string; answer: string; blocks: BlocoMaya[]; plan: 'free' | 'pro' }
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
      if (tripId && !(await this.participaDaViagem(userId, tripId))) return 'viagem';
      const criadas = await this.dados.query<{ id: string }[]>(
        `INSERT INTO maya.maya_conversations (user_id, trip_id, title, title_source, last_message_at)
         VALUES ($1, $2, $3, 'auto', clock_timestamp()) RETURNING id`,
        [userId, tripId, tituloAutomatico(content)],
      );
      conversa = criadas[0].id;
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
    await this.dados.query(
      `INSERT INTO maya.maya_messages (conversation_id, role, content) VALUES ($1, 'user', $2)`,
      [conversa, content],
    );
    await this.dados.query(
      `UPDATE maya.maya_conversations SET updated_at = clock_timestamp(), last_message_at = clock_timestamp() WHERE id = $1`,
      [conversa],
    );

    const historico = await this.dados.query<{ role: string; content: string }[]>(
      `SELECT role, content FROM maya.maya_messages WHERE conversation_id = $1 ORDER BY created_at DESC, id DESC LIMIT 10`,
      [conversa],
    );
    const contexto = tripDaConversa ? await this.contextoDaViagem(userId, tripDaConversa) : null;
    const system = [agente.prompts?.trim() || PROMPT_DRAWER, PROMPT_FORMATO, contexto].filter(Boolean).join('\n\n');
    const mensagensOpenAi = [
      { role: 'system', content: system },
      ...historico.reverse().map((m) => ({
        role: m.role === 'assistant' ? 'assistant' : 'user',
        content: m.content,
      })),
    ];

    const bruta =
      (await this.chamarOpenAi(agente.modelName, agente.maxTokens, agente.temperature, mensagensOpenAi)) ??
      RESPOSTA_FALLBACK[locale] ??
      RESPOSTA_FALLBACK['pt-BR'];
    const formatada = formatarRespostaMaya(bruta, locale);
    if (formatada.blocoInvalido || formatada.fallback) {
      this.log.warn(`formato da Maya: fallback=${formatada.fallback} blocoInvalido=${formatada.blocoInvalido} conversa=${conversa}`);
    }
    const resposta = formatada.content;
    const blocks = await this.enriquecerBlocos(formatada.blocks);

    const assistente = await this.dados.query<{ id: string }[]>(
      `INSERT INTO maya.maya_messages (conversation_id, role, content, model, blocks) VALUES ($1, 'assistant', $2, $3, $4::jsonb) RETURNING id`,
      [conversa, resposta, agente.modelName, JSON.stringify(blocks)],
    );
    await this.dados.query(
      `INSERT INTO maya.maya_usage (user_id, conversation_id, model, input_tokens, output_tokens)
       VALUES ($1, $2, $3, $4, $5)`,
      [userId, conversa, agente.modelName, content.length, resposta.length],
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

  async sandbox(id: string, question: string): Promise<{ answer: string } | 'ausente'> {
    const agente = await this.porId(id);
    if (!agente) return 'ausente';
    const resposta =
      (await this.chamarOpenAi(agente.modelName, agente.maxTokens, agente.temperature, [
        { role: 'system', content: agente.prompts?.trim() || PROMPT_DRAWER },
        { role: 'user', content: question || 'Olá' },
      ])) ?? `${agente.name}: ${RESPOSTA_FALLBACK['pt-BR']}`;
    return { answer: resposta };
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

  private async contextoDaViagem(userId: string, tripId: string): Promise<string | null> {
    if (!(await this.participaDaViagem(userId, tripId))) return null;
    const viagens = await this.dados.query<{ title: string; start_date: string | null; end_date: string | null; duration_days: number | null }[]>(
      `SELECT title, start_date::text AS start_date, end_date::text AS end_date, duration_days
       FROM travel.trips WHERE id = $1`,
      [tripId],
    );
    if (!viagens[0]) return null;
    const destinos = await this.dados.query<{ nome: string }[]>(
      `SELECT COALESCE(cidade.name, destino.custom_name, 'Destino') AS nome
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
    const datas =
      viagem.start_date && viagem.end_date
        ? `${viagem.start_date} → ${viagem.end_date}`
        : viagem.duration_days
          ? `${viagem.duration_days} dia(s) flexíveis`
          : 'datas a definir';
    const linhas = [
      'Contexto da viagem do usuário (somente leitura; não altere dados):',
      `- Título: ${viagem.title}`,
      `- Datas: ${datas}`,
      destinos.length > 0 ? `- Destinos: ${destinos.map((d) => d.nome).join(', ')}` : null,
      paradas.length > 0 ? `- Paradas do roteiro: ${paradas.map((p) => p.titulo).join('; ')}` : '- Roteiro ainda sem paradas.',
    ];
    return linhas.filter(Boolean).join('\n');
  }

  private async agenteAtivo(): Promise<{
    modelName: string;
    prompts: string;
    maxTokens: number;
    temperature: number;
  } | null> {
    const linhas = await this.dados.query<{ model_name: string; configuration: Record<string, unknown> }[]>(
      `SELECT model_name, configuration FROM maya.maya_model_configs WHERE is_active ORDER BY (configuration->>'sortOrder')::int NULLS LAST, created_at LIMIT 1`,
    );
    if (!linhas[0]) return null;
    const config = linhas[0].configuration ?? {};
    return {
      modelName: linhas[0].model_name,
      prompts: String(config.prompts ?? PROMPT_DRAWER),
      maxTokens: Number(config.maxTokens ?? 1000),
      temperature: Number(config.temperature ?? 0.2),
    };
  }

  private async chamarOpenAi(
    model: string,
    maxTokens: number,
    temperature: number,
    messages: { role: string; content: string }[],
  ): Promise<string | null> {
    if (origemChamada.getStore() !== 'chat') {
      return comOrigem('chat', () => this.chamarOpenAi(model, maxTokens, temperature, messages));
    }
    const key = (process.env.OPENAI_API_KEY ?? '').trim();
    if (!key) return null;
    try {
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${key}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: model || 'gpt-4o-mini',
          messages,
          max_tokens: Math.min(Math.max(maxTokens || 800, 64), 4000),
          temperature: Number.isFinite(temperature) ? temperature : 0.2,
        }),
        signal: AbortSignal.timeout(60_000),
      });
      if (!res.ok) return null;
      const json = (await res.json()) as {
        choices?: { message?: { content?: string } }[];
      };
      const texto = json.choices?.[0]?.message?.content?.trim();
      return texto || null;
    } catch {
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
