import { Logger } from '@nestjs/common';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BancoFalso } from '../../../testing/banco-falso';
import { OpenAiCliente } from '../infrastructure/openai/openai.cliente';
import { AgenteNovo, DESCULPA_MAYA, MayaUseCase, desculpaMaya } from './maya.use-case';

const USER = 'user-1';
const TRIP = 'trip-1';
const CFG = { prompts: 'Seja breve.', maxTokens: 500, temperature: 0.5, sortOrder: 1 };

const novo = (extra: Partial<AgenteNovo> = {}): AgenteNovo => ({
  provider: 'openai',
  modelName: 'gpt-4o',
  name: 'Maya',
  family: 'GPT-4',
  conversationType: 'duvida',
  maxTokens: 800,
  temperature: 0.4,
  prompts: 'p',
  sortOrder: 2,
  ...extra,
});

const linhaAgente = (extra: Record<string, unknown> = {}) => ({
  id: 'a1',
  provider: 'openai',
  model_name: 'gpt-4o-mini',
  is_active: true,
  configuration: { name: 'Maya drawer', family: 'GPT-4', conversationType: 'trip_advisor', ...CFG },
  ...extra,
});

function respostaOpenAi(texto: string | null, ok = true, usage?: { prompt_tokens: number; completion_tokens: number }) {
  return {
    ok,
    status: ok ? 200 : 400,
    json: async () => ({
      choices: [{ message: { content: texto } }],
      usage: usage ?? { prompt_tokens: 21, completion_tokens: 13 },
    }),
  };
}

describe('MayaUseCase', () => {
  let banco: BancoFalso;
  let uc: MayaUseCase;
  const fetchFalso = vi.fn();
  const chaveOriginal = process.env.OPENAI_API_KEY;

  /** Cenário feliz: agente ativo, plano free, 0 uso hoje, conversa nova, sem viagem. */
  beforeEach(() => {
    delete process.env.OPENAI_API_KEY;
    fetchFalso.mockReset();
    vi.stubGlobal('fetch', fetchFalso);
    banco = new BancoFalso()
      .quando('WHERE user_id = $1 AND deleted_at IS NULL', [])
      .quando('AND trip_id = $2', [])
      .quando('FROM maya.maya_model_configs WHERE is_active', [{ model_name: 'gpt-4o-mini', configuration: CFG }])
      .quando('FROM identity.user_preferences', [{ locale: 'en' }])
      .quando('maya_ai_consent', [{ maya_ai_consent: { granted: true, version: '2026-12', at: '2026-12-09T00:00:00.000Z' } }])
      .quando('SELECT 1 WHERE EXISTS', [])
      .quando('FROM maya.maya_usage', [{ total: '0' }])
      .quando('SELECT 1 FROM travel.trips viagem', [{ '?column?': 1 }])
      .quando('INSERT INTO maya.maya_conversations', [{ id: 'conv-1' }])
      .quando('SELECT trip_id FROM maya.maya_conversations', [{ trip_id: null }])
      .quando('INSERT INTO maya.maya_messages (conversation_id, role, content) VALUES', [])
      .quando('UPDATE maya.maya_conversations SET updated_at', [])
      .quando('FROM maya.maya_messages WHERE conversation_id = $1 ORDER BY created_at DESC', [
        { role: 'assistant', content: 'resposta antiga' },
        { role: 'user', content: 'pergunta antiga' },
      ])
      .quando('model, blocks', [{ id: 'msg-9' }])
      .quando('INSERT INTO maya.maya_usage', [])
      .quando('LEFT JOIN identity.user_profiles perfil', [])
      .quando('SELECT id FROM maya.maya_conversations WHERE user_id = $1 AND trip_id = $2', [])
      .quando('SELECT display_name FROM identity.user_profiles', [])
      .quando('SET trip_id = $2', [])
      .quando('SET trip_id = NULL', [])
      .quando('SET title = $2 WHERE id', []);
    uc = new MayaUseCase(banco as never, new OpenAiCliente(banco as never, async () => undefined));
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    if (chaveOriginal === undefined) delete process.env.OPENAI_API_KEY;
    else process.env.OPENAI_API_KEY = chaveOriginal;
  });

  describe('listarConversas', () => {
    it('lista as conversas da pessoa com data em ISO e filtra por viagem quando pedido', async () => {
      const linha = { id: 'c1', title: 'Roma', trip_id: TRIP, updated_at: new Date('2026-03-01T10:00:00Z') };
      banco.quando('AND trip_id = $2', [linha]).quando('WHERE user_id = $1 AND deleted_at IS NULL', [{ ...linha, trip_id: null }]);
      expect(await uc.listarConversas(USER, TRIP)).toEqual([{ id: 'c1', title: 'Roma', tripId: TRIP, updatedAt: '2026-03-01T10:00:00.000Z' }]);
      expect(banco.executadas('AND trip_id = $2')[0].parametros).toEqual([USER, TRIP]);
      expect(await uc.listarConversas(USER, null)).toEqual([{ id: 'c1', title: 'Roma', tripId: null, updatedAt: '2026-03-01T10:00:00.000Z' }]);
    });
  });

  describe('KAN-239 histórico', () => {
    it('pagina pela atividade e esconde conversa de outra pessoa ao renomear ou apagar', async () => {
      const recente = new Date('2026-06-02T12:00:00Z');
      banco.quando('FROM maya.maya_conversations c', [
        {
          id: '11111111-1111-4111-8111-111111111111',
          title: 'Lisboa',
          title_source: 'auto',
          trip_id: TRIP,
          trip_name: 'Portugal',
          updated_at: recente,
          last_message_at: recente,
          preview: '**Alfama** à noite',
        },
      ]);
      const pagina = await uc.historico(USER, 1, null);
      expect(pagina.items[0]).toMatchObject({
        title: 'Lisboa',
        preview: 'Alfama à noite',
        tripContext: { tripId: TRIP, tripName: 'Portugal' },
      });
      expect(pagina.nextCursor).toBeTruthy();

      banco.quando('SET title = $3', [{ id: 'c1' }]);
      expect(await uc.renomear(USER, 'c1', '  Novo título  ')).toBe('ok');
      expect(await uc.renomear(USER, 'c1', '   ')).toBe('invalido');
      banco.quando('SET deleted_at', []);
      expect(await uc.apagar(USER, 'alheia')).toBe('ausente');
    });
  });

  describe('conversar', () => {
    it('sem aceite não grava a conversa nem chama a OpenAI', async () => {
      banco.quando('maya_ai_consent', [{ maya_ai_consent: null }]);
      process.env.OPENAI_API_KEY = 'sk-teste';
      fetchFalso.mockResolvedValue(respostaOpenAi('não deveria'));
      expect(await uc.conversar(USER, null, 'oi')).toBe('consentimento');
      expect(fetchFalso).not.toHaveBeenCalled();
      expect(banco.executadas('INSERT INTO maya.maya_conversations')).toEqual([]);
    });

    it('recusa quando não há agente ativo, sem gravar nada', async () => {
      banco.quando('FROM maya.maya_model_configs WHERE is_active', []);
      expect(await uc.conversar(USER, null, 'oi')).toBe('sem-agente');
      expect(banco.executadas('INSERT')).toHaveLength(0);
    });

    it('bloqueia no limite diário do plano free (20) mas libera o PRO', async () => {
      process.env.OPENAI_API_KEY = 'sk';
      fetchFalso.mockResolvedValue(respostaOpenAi('ok'));
      banco.quando('FROM maya.maya_usage', [{ total: '20' }]);
      expect(await uc.conversar(USER, null, 'oi')).toBe('cota');
      expect(banco.executadas('INSERT INTO maya.maya_messages')).toHaveLength(0);

      banco.quando('SELECT 1 WHERE EXISTS', [{}]);
      const pro = await uc.conversar(USER, null, 'oi');
      expect(pro).toMatchObject({ plan: 'pro', conversationId: 'conv-1' });
    });

    it('conta uso fora de número como zero (não bloqueia)', async () => {
      process.env.OPENAI_API_KEY = 'sk';
      fetchFalso.mockResolvedValue(respostaOpenAi('ok'));
      banco.quando('FROM maya.maya_usage', []);
      expect(await uc.conversar(USER, null, 'oi')).toMatchObject({ plan: 'free' });
    });

    it('recusa abrir conversa em viagem da qual a pessoa não participa', async () => {
      banco.quando('SELECT 1 FROM travel.trips viagem', []);
      expect(await uc.conversar(USER, null, 'oi', TRIP)).toBe('viagem');
      expect(banco.executadas('INSERT INTO maya.maya_conversations')).toHaveLength(0);
    });

    it('recusa conversa que não é da pessoa', async () => {
      banco.quando('SELECT trip_id FROM maya.maya_conversations', []);
      expect(await uc.conversar(USER, 'alheia', 'oi')).toBe('ausente');
      expect(banco.executadas('INSERT INTO maya.maya_messages')).toHaveLength(0);
    });

    it('KAN-196 AC-O2: sem chave da OpenAI → maya_unavailable com a desculpa no idioma; guarda só a mensagem do usuário', async () => {
      const r = await uc.conversar(USER, null, 'Qual o melhor bairro?');
      expect(r).toEqual({
        erro: 'maya_unavailable',
        conversationId: 'conv-1',
        message: "Sorry, I'm having trouble answering right now. Could you try again?",
      });
      expect(fetchFalso).not.toHaveBeenCalled();
      expect(banco.executadas('INSERT INTO maya.maya_conversations')[0].parametros).toEqual([USER, null, 'Qual o melhor bairro?']);
      expect(banco.executadas('INSERT INTO maya.maya_messages (conversation_id, role, content) VALUES')[0].parametros).toEqual(['conv-1', 'Qual o melhor bairro?']);
      expect(banco.executadas('model, blocks')).toHaveLength(0);
      expect(banco.executadas('INSERT INTO maya.maya_usage')).toHaveLength(0);
    });

    it('KAN-196: desculpa em pt-BR sem preferência ou com idioma desconhecido; es e en traduzidos', async () => {
      banco.quando('FROM identity.user_preferences', []);
      banco.quando('maya_ai_consent', [{ maya_ai_consent: { granted: true, version: '2026-12' } }]);
      expect(await uc.conversar(USER, null, 'oi')).toMatchObject({ message: expect.stringContaining('Desculpe, estou com dificuldades') });
      banco.quando('FROM identity.user_preferences', [{ locale: 'es' }]);
      expect(await uc.conversar(USER, null, 'oi')).toMatchObject({ message: expect.stringContaining('Lo siento') });
      banco.quando('FROM identity.user_preferences', [{ locale: 'fr' }]);
      expect(await uc.conversar(USER, null, 'oi')).toMatchObject({ message: expect.stringContaining('Desculpe, estou com dificuldades') });
      expect(desculpaMaya('en-US')).toBe(DESCULPA_MAYA.en);
      expect(desculpaMaya('pt')).toBe(DESCULPA_MAYA['pt-BR']);
    });

    it('KAN-196: nenhum caminho grava a antiga RESPOSTA_FALLBACK', async () => {
      await uc.conversar(USER, null, 'oi');
      const textos = banco.executadas('INSERT INTO maya.maya_messages').flatMap((q) => q.parametros.map(String));
      expect(textos.join(' ')).not.toMatch(/Posso tirar a dúvida|I can answer the question|Puedo resolver la duda/);
    });

    it('trunca o título da conversa em 80 caracteres', async () => {
      await uc.conversar(USER, null, 'x'.repeat(200));
      expect((banco.executadas('INSERT INTO maya.maya_conversations')[0].parametros[2] as string).length).toBeLessThanOrEqual(60);
    });

    describe('com a OpenAI configurada', () => {
      beforeEach(() => {
        process.env.OPENAI_API_KEY = '  sk-teste  ';
      });

      it('envia prompt do agente + histórico em ordem cronológica e devolve a resposta do modelo', async () => {
        fetchFalso.mockResolvedValue(respostaOpenAi('  Vá ao Alfama.  '));
        const r = await uc.conversar(USER, null, 'Onde ir?');
        expect(r).toMatchObject({ answer: 'Vá ao Alfama.' });

        const [url, init] = fetchFalso.mock.calls[0];
        expect(url).toBe('https://api.openai.com/v1/chat/completions');
        expect(init.headers.Authorization).toBe('Bearer sk-teste');
        const corpo = JSON.parse(init.body);
        expect(corpo).toMatchObject({ model: 'gpt-4o-mini', max_tokens: 500, temperature: 0.5 });
        expect(corpo.messages).toHaveLength(4);
        expect(corpo.messages[0].role).toBe('system');
        expect(corpo.messages[0].content).toMatch(/^Seja breve\./);
        expect(corpo.messages[0].content).toContain('Resumo da conversa recente:');
        expect(corpo.messages[0].content).toContain('IDIOMA: responda sempre em inglês');
        expect(corpo.messages[0].content).toContain('FORMATO DA RESPOSTA');
        expect(corpo.messages.slice(1)).toEqual([
          { role: 'user', content: 'pergunta antiga' },
          { role: 'assistant', content: 'resposta antiga' },
          { role: 'user', content: 'Onde ir?' },
        ]);
        expect(banco.executadas('model, blocks')[0].parametros[1]).toBe('Vá ao Alfama.');
        expect(banco.executadas('INSERT INTO maya.maya_usage')[0].parametros.slice(3)).toEqual([21, 13]);
      });

      it('agente sem configuração usa o prompt padrão da Maya e limites padrão', async () => {
        banco.quando('FROM maya.maya_model_configs WHERE is_active', [{ model_name: 'gpt-4o', configuration: null }]);
        fetchFalso.mockResolvedValue(respostaOpenAi('ok'));
        await uc.conversar(USER, null, 'oi');
        const corpo = JSON.parse(fetchFalso.mock.calls[0][1].body);
        expect(corpo.messages[0].content).toContain('Você é Maya');
        expect(corpo).toMatchObject({ model: 'gpt-4o', max_tokens: 1000, temperature: 0.2 });
      });

      it('prompt em branco no agente cai no prompt padrão', async () => {
        banco.quando('FROM maya.maya_model_configs WHERE is_active', [{ model_name: 'gpt-4o', configuration: { prompts: '   ' } }]);
        fetchFalso.mockResolvedValue(respostaOpenAi('ok'));
        await uc.conversar(USER, null, 'oi');
        expect(JSON.parse(fetchFalso.mock.calls[0][1].body).messages[0].content).toContain('Você é Maya');
      });

      it.each([
        ['max_tokens muito baixo sobe para 64', { maxTokens: 1 }, { max_tokens: 64 }],
        ['max_tokens muito alto cai para 4000', { maxTokens: 99999 }, { max_tokens: 4000 }],
        ['max_tokens zero usa 800', { maxTokens: 0 }, { max_tokens: 800 }],
        ['temperatura inválida usa 0.2', { temperature: 'quente' }, { temperature: 0.2 }],
      ])('%s', async (_nome, config, esperado) => {
        banco.quando('FROM maya.maya_model_configs WHERE is_active', [{ model_name: 'gpt-4o', configuration: { prompts: 'p', ...config } }]);
        fetchFalso.mockResolvedValue(respostaOpenAi('ok'));
        await uc.conversar(USER, null, 'oi');
        expect(JSON.parse(fetchFalso.mock.calls[0][1].body)).toMatchObject(esperado);
      });

      it('modelo vazio usa gpt-4o-mini', async () => {
        banco.quando('FROM maya.maya_model_configs WHERE is_active', [{ model_name: '', configuration: { prompts: 'p' } }]);
        fetchFalso.mockResolvedValue(respostaOpenAi('ok'));
        await uc.conversar(USER, null, 'oi');
        expect(JSON.parse(fetchFalso.mock.calls[0][1].body).model).toBe('gpt-4o-mini');
      });

      it.each([
        ['HTTP 401 (chave inválida)', () => fetchFalso.mockResolvedValue({ ...respostaOpenAi('x', false), status: 401 }), 'openai_error', 401],
        ['HTTP 429', () => fetchFalso.mockResolvedValue({ ...respostaOpenAi('x', false), status: 429 }), 'openai_rate_limit', null],
        ['HTTP 503', () => fetchFalso.mockResolvedValue({ ...respostaOpenAi('x', false), status: 503 }), 'openai_error', 503],
        ['rede fora', () => fetchFalso.mockRejectedValue(new Error('rede')), 'openai_error', null],
        ['timeout', () => fetchFalso.mockRejectedValue(Object.assign(new Error('x'), { name: 'TimeoutError' })), 'openai_timeout', null],
        ['resposta sem texto', () => fetchFalso.mockResolvedValue(respostaOpenAi('   ')), 'openai_invalid_response', null],
        ['resposta sem choices', () => fetchFalso.mockResolvedValue({ ok: true, json: async () => ({}) }), 'openai_invalid_response', null],
      ])('KAN-196 AC-O2: %s → maya_unavailable, sem assistant nem uso, log sem texto nem chave', async (_nome, preparar, motivo, status) => {
        preparar();
        const avisos: string[] = [];
        const espiao = vi.spyOn(Logger.prototype, 'warn').mockImplementation((m: unknown) => {
          avisos.push(String(m));
        });
        const r = await uc.conversar(USER, null, 'segredo pessoal do viajante');
        espiao.mockRestore();
        expect(r).toMatchObject({ erro: 'maya_unavailable', conversationId: 'conv-1' });
        expect(banco.executadas('INSERT INTO maya.maya_usage')).toHaveLength(0);
        expect(banco.executadas('INSERT INTO maya.maya_messages (conversation_id, role, content, model)')).toHaveLength(0);
        const log = avisos.map((a) => JSON.parse(a)).find((a) => a.evento === 'maya_openai_falha');
        expect(log).toMatchObject({ evento: 'maya_openai_falha', modelo: 'gpt-4o-mini', motivo, status });
        expect(typeof log.latenciaMs).toBe('number');
        expect(avisos.join(' ')).not.toContain('segredo pessoal');
        expect(avisos.join(' ')).not.toContain('sk-teste');
      });

      it('KAN-196: chamada usa timeout de 30 s (como no PHP)', async () => {
        const espiao = vi.spyOn(AbortSignal, 'timeout');
        fetchFalso.mockResolvedValue(respostaOpenAi('ok'));
        await uc.conversar(USER, null, 'oi');
        expect(espiao).toHaveBeenCalledWith(30_000);
        espiao.mockRestore();
      });

      const VIAGEM_LISBOA = {
        title: 'Lisboa com a Ana',
        start_date: '2027-03-12',
        end_date: '2027-03-16',
        duration_days: null,
        adult_count: 2,
        child_count: 0,
        budget_amount: '1500.00',
        budget_currency: 'EUR',
        pace: 'calmo',
        origem: 'São Paulo',
        pais_usuario: 'br',
      };

      it('KAN-197 AC-O1: system prompt tem destino, datas dd/mm/aaaa, duração, 2 pessoas, orçamento com moeda, tipo e paradas', async () => {
        banco
          .quando('LEFT JOIN identity.user_profiles perfil', [VIAGEM_LISBOA])
          .quando('FROM travel.trip_destinations', [{ nome: 'Lisboa', pais: 'pt' }])
          .quando('FROM itinerary.trip_itineraries', [{ titulo: 'Torre de Belém' }, { titulo: 'Pastéis' }]);
        fetchFalso.mockResolvedValue(respostaOpenAi('ok'));
        await uc.conversar(USER, null, 'para onde vou, quando e com quantas pessoas?', TRIP);
        const sistema = JSON.parse(fetchFalso.mock.calls[0][1].body).messages[0].content as string;
        expect(sistema).toMatch(/^Seja breve\./);
        expect(sistema).toContain('- Nome da viagem: Lisboa com a Ana');
        expect(sistema).toContain('- Destino: Lisboa');
        expect(sistema).toContain('- Origem: São Paulo');
        expect(sistema).toContain('- Data de ida: 12/03/2027');
        expect(sistema).toContain('- Data de volta: 16/03/2027');
        expect(sistema).toContain('- Duração: 5 dias');
        expect(sistema).toContain('- Companhia: 2 adultos (2 pessoas no total)');
        expect(sistema).toMatch(/- Orçamento: €\s?1\.500,00/);
        expect(sistema).toContain('- Estilo de viagem: ritmo tranquilo');
        expect(sistema).toContain('- Tipo: internacional');
        expect(sistema).toContain('- Objetivo: Não informado');
        expect(sistema).toContain('- Transporte: Não informado');
        expect(sistema).toContain('- Paradas do roteiro: Torre de Belém; Pastéis');
        expect(sistema).toContain('IDIOMA: responda sempre em inglês');
      });

      it('KAN-197 AC-O1: log do contexto sem dados pessoais (só campos preenchidos/vazios e contagens)', async () => {
        banco
          .quando('LEFT JOIN identity.user_profiles perfil', [VIAGEM_LISBOA])
          .quando('FROM travel.trip_destinations', [{ nome: 'Lisboa', pais: 'pt' }])
          .quando('FROM itinerary.trip_itineraries', []);
        fetchFalso.mockResolvedValue(respostaOpenAi('ok'));
        const logs: string[] = [];
        const espiao = vi.spyOn(Logger.prototype, 'log').mockImplementation((m: unknown) => {
          logs.push(String(m));
        });
        await uc.conversar(USER, null, 'pergunta íntima', TRIP);
        espiao.mockRestore();
        const ctx = logs.map((l) => { try { return JSON.parse(l); } catch { return null; } }).find((l) => l?.evento === 'maya_contexto');
        expect(ctx).toMatchObject({ locale: 'en', historico: 2, historicoEnviado: 2, campos: { titulo: 'ok', destinos: 1, objetivo: 'vazio' } });
        const tudo = logs.join(' ');
        for (const sensivel of ['Lisboa', 'São Paulo', 'Ana', 'pergunta íntima', '1500']) expect(tudo).not.toContain(sensivel);
      });

      it('KAN-197: prompt do admin com placeholders do PHP é preenchido; campo vazio = «Não informado»', async () => {
        banco
          .quando('FROM maya.maya_model_configs', [{ model_name: 'gpt-4o-mini', configuration: { conversationType: 'trip_advisor', prompts: 'Viagem {trip_name} para {destination} de {departure_date} a {return_date} ({duration_days} dias), {companions}, orçamento {budget}, objetivo {purpose}.\n{conversation_summary}' } }])
          .quando('LEFT JOIN identity.user_profiles perfil', [{ ...VIAGEM_LISBOA, budget_amount: null, budget_currency: null }])
          .quando('FROM travel.trip_destinations', [{ nome: 'Lisboa', pais: 'pt' }])
          .quando('FROM itinerary.trip_itineraries', []);
        fetchFalso.mockResolvedValue(respostaOpenAi('ok'));
        await uc.conversar(USER, null, 'oi', TRIP);
        const sistema = JSON.parse(fetchFalso.mock.calls[0][1].body).messages[0].content as string;
        expect(sistema).toContain('Viagem Lisboa com a Ana para Lisboa de 12/03/2027 a 16/03/2027 (5 dias), 2 adultos (2 pessoas no total), orçamento Não informado, objetivo Não informado.');
        expect(sistema).toContain('- Maya: resposta antiga...');
        expect(sistema).not.toMatch(/\{[a-z_]+\}/);
        expect(sistema).not.toContain('INFORMAÇÕES DA VIAGEM');
      });

      it('KAN-197 AC-O2: com 3+ trocas manda no máx. 10 de histórico, em ordem, e a atual uma vez só', async () => {
        const antigas = Array.from({ length: 10 }, (_, k) => ({ role: k % 2 ? 'user' : 'assistant', content: `m${9 - k}` }));
        banco.quando('FROM maya.maya_messages WHERE conversation_id = $1 ORDER BY created_at DESC', antigas);
        fetchFalso.mockResolvedValue(respostaOpenAi('ok'));
        await uc.conversar(USER, null, 'e no dia 2?', TRIP);
        const msgs = JSON.parse(fetchFalso.mock.calls[0][1].body).messages as { role: string; content: string }[];
        expect(msgs).toHaveLength(12);
        expect(msgs.slice(1, 11).map((m) => m.content)).toEqual(['m0', 'm1', 'm2', 'm3', 'm4', 'm5', 'm6', 'm7', 'm8', 'm9']);
        expect(msgs.filter((m) => m.content === 'e no dia 2?')).toHaveLength(1);
        expect(msgs.at(-1)).toEqual({ role: 'user', content: 'e no dia 2?' });
        // o histórico é lido antes de gravar a mensagem atual (não duplica)
        const ordem = banco.executadas('maya.maya_messages').map((q) => q.sql);
        expect(ordem.findIndex((s) => s.includes('ORDER BY created_at DESC'))).toBeLessThan(ordem.findIndex((s) => s.includes("VALUES ($1, 'user', $2)")));
        expect(banco.executadas('ORDER BY created_at DESC')[0].sql).toContain('LIMIT 10');
      });

      it('KAN-197 AC-D1: histórico longo é cortado do mais antigo até caber no teto de 10000 tokens', async () => {
        const grande = 'x'.repeat(12_000); // ~3000 tokens cada
        const antigas = Array.from({ length: 10 }, (_, k) => ({ role: k % 2 ? 'user' : 'assistant', content: `${9 - k}:${grande}` }));
        banco.quando('FROM maya.maya_messages WHERE conversation_id = $1 ORDER BY created_at DESC', antigas);
        fetchFalso.mockResolvedValue(respostaOpenAi('ok'));
        await uc.conversar(USER, null, 'oi', TRIP);
        const msgs = JSON.parse(fetchFalso.mock.calls[0][1].body).messages as { content: string }[];
        const tokens = msgs.reduce((s, m) => s + Math.ceil(m.content.length / 4), 0);
        expect(tokens).toBeLessThanOrEqual(10_000);
        expect(msgs.at(-2)!.content.startsWith('9:')).toBe(true); // mais recente fica
        expect(msgs.some((m) => m.content.startsWith('0:'))).toBe(false); // mais antiga sai
        expect(msgs.at(-1)!.content).toBe('oi');
      });

      it('KAN-197: reaproveita a conversa da viagem (1 por usuário e viagem)', async () => {
        banco.quando('SELECT id FROM maya.maya_conversations WHERE user_id = $1 AND trip_id = $2', [{ id: 'conv-trip' }]);
        fetchFalso.mockResolvedValue(respostaOpenAi('ok'));
        const r = await uc.conversar(USER, null, 'oi', TRIP, { reutilizar: true });
        expect(r).toMatchObject({ conversationId: 'conv-trip' });
        expect(banco.executadas('INSERT INTO maya.maya_conversations')).toHaveLength(0);
        expect(banco.executadas("VALUES ($1, 'user', $2)")[0].parametros).toEqual(['conv-trip', 'oi']);
      });

      it('KAN-197 AC-O5: viagem de outra pessoa → viagem (404) e nenhuma linha gravada', async () => {
        banco.quando('SELECT 1 FROM travel.trips viagem', []);
        expect(await uc.conversar(USER, null, 'oi', TRIP)).toBe('viagem');
        expect(banco.executadas('INSERT')).toHaveLength(0);
        expect(fetchFalso).not.toHaveBeenCalled();
      });

      it('conversa existente usa a viagem dela e ignora contexto se a pessoa saiu da viagem', async () => {
        banco.quando('SELECT trip_id FROM maya.maya_conversations', [{ trip_id: TRIP }]);
        banco.quando('SELECT 1 FROM travel.trips viagem', []);
        fetchFalso.mockResolvedValue(respostaOpenAi('ok'));
        await uc.conversar(USER, 'conv-1', 'oi');
        expect(banco.executadas('LEFT JOIN identity.user_profiles')).toHaveLength(0);
        const sistema = JSON.parse(fetchFalso.mock.calls[0][1].body).messages[0].content as string;
        expect(sistema).toMatch(/^Seja breve\./);
        expect(sistema).not.toContain('INFORMAÇÕES DA VIAGEM');
        expect(sistema).toContain('FORMATO DA RESPOSTA');
      });
    });
  });

  describe('conversaDaViagem e limparDaViagem (KAN-197)', () => {
    it.each([
      ['pt-BR', 'Olá! Que legal que sua viagem está saindo do papel!', 'Conte comigo, Ana!'],
      ['en', 'Hi! How great that your trip is getting off the ground!', 'Count on me, Ana!'],
      ['es', '¡Hola! ¡Qué bueno que tu viaje está saliendo del papel!', '¡Cuenta conmigo, Ana!'],
    ])('AC-O3: viagem sem mensagens devolve boas-vindas em %s com o primeiro nome, sem gravar', async (locale, inicio, fim) => {
      banco
        .quando('FROM identity.user_preferences', [{ locale }])
        .quando('SELECT display_name FROM identity.user_profiles', [{ display_name: 'Ana Maria Souza' }])
        .quando('SELECT id FROM maya.maya_conversations WHERE user_id = $1 AND trip_id = $2', []);
      const r = await uc.conversaDaViagem(USER, TRIP);
      expect(r).toMatchObject({ conversationId: null, tripId: TRIP, welcome: true, plan: 'free' });
      const texto = (r as { messages: { content: string; role: string; id: string | null }[] }).messages[0];
      expect(texto).toMatchObject({ role: 'assistant', id: null });
      expect(texto.content.startsWith(inicio)).toBe(true);
      expect(texto.content.endsWith(fim)).toBe(true);
      expect(texto.content).not.toMatch(/alterações|changes to your trip|cambios/i);
      expect(banco.executadas('INSERT')).toHaveLength(0);
    });

    it('devolve o histórico da conversa da viagem em ordem quando existe', async () => {
      banco
        .quando('SELECT id FROM maya.maya_conversations WHERE user_id = $1 AND trip_id = $2', [{ id: 'conv-trip' }])
        .quando('SELECT id, role, content, created_at FROM maya.maya_messages', [
          { id: 'm1', role: 'user', content: 'oi', created_at: new Date('2026-12-05T10:00:00Z') },
        ]);
      expect(await uc.conversaDaViagem(USER, TRIP)).toEqual({
        conversationId: 'conv-trip',
        tripId: TRIP,
        plan: 'free',
        welcome: false,
        messages: [{ id: 'm1', role: 'user', content: 'oi', createdAt: '2026-12-05T10:00:00.000Z' }],
      });
    });

    it('AC-O5: GET e limpar em viagem alheia → viagem, sem apagar nada', async () => {
      banco.quando('SELECT 1 FROM travel.trips viagem', []);
      expect(await uc.conversaDaViagem(USER, TRIP)).toBe('viagem');
      expect(await uc.limparDaViagem(USER, TRIP)).toBe('viagem');
      expect(banco.executadas('DELETE')).toHaveLength(0);
    });

    it('AC-O6: limpar apaga feedback e mensagens só das conversas da pessoa naquela viagem', async () => {
      banco
        .quando('SELECT id FROM maya.maya_conversations WHERE user_id = $1 AND trip_id = $2', [{ id: 'conv-trip' }])
        .quando('DELETE FROM maya.maya_feedback', [])
        .quando('DELETE FROM maya.maya_messages', [[{ id: 'm1' }, { id: 'm2' }], 2])
        .quando('UPDATE maya.maya_conversations SET updated_at = clock_timestamp() WHERE id = ANY', []);
      expect(await uc.limparDaViagem(USER, TRIP)).toEqual({ tripId: TRIP, cleared: 2 });
      expect(banco.executadas('SELECT id FROM maya.maya_conversations WHERE user_id = $1 AND trip_id = $2')[0].parametros).toEqual([USER, TRIP]);
      expect(banco.executadas('DELETE FROM maya.maya_messages')[0].parametros).toEqual([['conv-trip']]);
      expect(banco.executadas('maya_usage')).toHaveLength(0);
    });

    it('limpar sem conversa não apaga nada', async () => {
      banco.quando('SELECT id FROM maya.maya_conversations WHERE user_id = $1 AND trip_id = $2', []);
      expect(await uc.limparDaViagem(USER, TRIP)).toEqual({ tripId: TRIP, cleared: 0 });
      expect(banco.executadas('DELETE')).toHaveLength(0);
    });
  });

  describe('ler', () => {
    it('devolve as mensagens da conversa e o plano da pessoa', async () => {
      banco
        .quando('SELECT 1 FROM maya.maya_conversations WHERE id', [{}])
        .quando('FROM maya.maya_messages WHERE conversation_id = $1 ORDER BY created_at, id', [{ id: 'm1', role: 'user', content: 'oi' }])
        .quando('SELECT 1 WHERE EXISTS', [{}]);
      expect(await uc.ler(USER, 'c1')).toEqual({ id: 'c1', plan: 'pro', messages: [{ id: 'm1', role: 'user', content: 'oi' }] });
    });

    it('conversa de outra pessoa é ausente', async () => {
      banco.quando('SELECT 1 FROM maya.maya_conversations WHERE id', []);
      expect(await uc.ler(USER, 'c1')).toBe('ausente');
    });
  });

  describe('opinar', () => {
    it('grava a opinião ligada à conversa da mensagem', async () => {
      banco.quando('FROM maya.maya_messages mensagem', [{ conversation_id: 'c1' }]).quando('INSERT INTO maya.maya_feedback', [{ id: 'f1' }]);
      expect(await uc.opinar(USER, 'm1', 5, 'ótimo')).toEqual({ id: 'f1' });
      expect(banco.executadas('INSERT INTO maya.maya_feedback')[0].parametros).toEqual([USER, 'c1', 'm1', 5, 'ótimo']);
    });

    it('mensagem que não é da pessoa é ausente e nada é gravado', async () => {
      banco.quando('FROM maya.maya_messages mensagem', []);
      expect(await uc.opinar(USER, 'm1', 1, null)).toBe('ausente');
      expect(banco.executadas('INSERT INTO maya.maya_feedback')).toHaveLength(0);
    });
  });

  describe('agentes (admin)', () => {
    beforeEach(() => {
      banco
        .quando('configuration FROM maya.maya_model_configs ORDER BY created_at', [linhaAgente()])
        .quando('configuration FROM maya.maya_model_configs WHERE id = $1', [linhaAgente()]);
    });

    it('lista agentes preenchendo o que falta na configuração', async () => {
      banco.quando('configuration FROM maya.maya_model_configs ORDER BY created_at', [
        linhaAgente(),
        { id: 'a2', provider: 'openai', model_name: 'gpt-4o', is_active: false, configuration: null },
      ]);
      const [completo, vazio] = await uc.listarAgentes();
      expect(completo).toMatchObject({ id: 'a1', modelName: 'gpt-4o-mini', isActive: true, name: 'Maya drawer', maxTokens: 500, temperature: 0.5, sortOrder: 1 });
      expect(vazio).toEqual({
        id: 'a2', provider: 'openai', modelName: 'gpt-4o', isActive: false, name: 'gpt-4o',
        family: '', conversationType: '', maxTokens: 0, temperature: 0, prompts: '', sortOrder: 0,
      });
    });

    it('cria o agente sempre desligado, com a configuração serializada', async () => {
      banco.quando('INSERT INTO maya.maya_model_configs', [{ id: 'a1' }]);
      expect(await uc.criarAgente(novo())).toMatchObject({ id: 'a1' });
      const insert = banco.executadas('INSERT INTO maya.maya_model_configs')[0];
      expect(insert.sql).toContain('false');
      expect(JSON.parse(insert.parametros[2] as string)).toEqual({
        name: 'Maya', family: 'GPT-4', conversationType: 'duvida', maxTokens: 800, temperature: 0.4, prompts: 'p', sortOrder: 2,
      });
    });

    it('edita aceitando os dois formatos de retorno do driver e recusa agente inexistente', async () => {
      banco.quando('UPDATE maya.maya_model_configs SET provider', [{ id: 'a1' }]);
      expect(await uc.editarAgente('a1', novo())).toMatchObject({ id: 'a1' });
      banco.quando('UPDATE maya.maya_model_configs SET provider', [[{ id: 'a1' }], 1] as never);
      expect(await uc.editarAgente('a1', novo())).toMatchObject({ id: 'a1' });
      banco.quando('UPDATE maya.maya_model_configs SET provider', [[], 0] as never);
      expect(await uc.editarAgente('x', novo())).toBe('ausente');
      banco.quando('UPDATE maya.maya_model_configs SET provider', []);
      expect(await uc.editarAgente('x', novo())).toBe('ausente');
    });

    it('liga/desliga e exclui, com "ausente" quando o id não existe', async () => {
      banco.quando('UPDATE maya.maya_model_configs SET is_active', [{ id: 'a1' }]).quando('DELETE FROM maya.maya_model_configs', [{ id: 'a1' }]);
      expect(await uc.definirAtivo('a1', false)).toMatchObject({ id: 'a1' });
      expect(banco.executadas('SET is_active')[0].parametros).toEqual(['a1', false]);
      expect(await uc.excluirAgente('a1')).toBe('ok');
      banco.quando('UPDATE maya.maya_model_configs SET is_active', []).quando('DELETE FROM maya.maya_model_configs', []);
      expect(await uc.definirAtivo('x', true)).toBe('ausente');
      expect(await uc.excluirAgente('x')).toBe('ausente');
    });

    it('criarPadrao cria os dois agentes e ativa o primeiro quando nenhum está ativo', async () => {
      banco
        .quando('INSERT INTO maya.maya_model_configs', [{ id: 'a1' }])
        .quando('UPDATE maya.maya_model_configs SET is_active', [{ id: 'a1' }])
        .quando('configuration FROM maya.maya_model_configs ORDER BY created_at', [linhaAgente({ is_active: false })]);
      await uc.criarPadrao();
      const modelos = banco.executadas('INSERT INTO maya.maya_model_configs').map((c) => c.parametros[1]);
      expect(modelos).toEqual(['gpt-4o-mini', 'gpt-4o']);
      expect(banco.executadas('SET is_active')[0].parametros).toEqual(['a1', true]);
    });

    it('criarPadrao não mexe na ativação quando já existe agente ativo', async () => {
      banco.quando('INSERT INTO maya.maya_model_configs', [{ id: 'a1' }]);
      await uc.criarPadrao();
      expect(banco.executadas('SET is_active')).toHaveLength(0);
    });

    describe('sandbox', () => {
      it('agente inexistente é ausente', async () => {
        banco.quando('configuration FROM maya.maya_model_configs WHERE id = $1', []);
        expect(await uc.sandbox('x', 'oi')).toBe('ausente');
      });

      it('KAN-196: sem chave devolve maya_unavailable (sem resposta falsa) e não grava nada', async () => {
        const r = await uc.sandbox('a1', 'oi');
        expect(r).toEqual({ erro: 'maya_unavailable', conversationId: null, message: DESCULPA_MAYA['pt-BR'] });
        expect(banco.executadas('INSERT')).toHaveLength(0);
      });

      it('com chave pergunta ao modelo com o prompt do agente; pergunta vazia vira "Olá"', async () => {
        process.env.OPENAI_API_KEY = 'sk';
        fetchFalso.mockResolvedValue(respostaOpenAi('Resposta do modelo'));
        expect(await uc.sandbox('a1', '')).toEqual({ answer: 'Resposta do modelo' });
        expect(JSON.parse(fetchFalso.mock.calls[0][1].body).messages).toEqual([
          { role: 'system', content: 'Seja breve.' },
          { role: 'user', content: 'Olá' },
        ]);
      });

      it('agente sem prompt usa o prompt padrão', async () => {
        process.env.OPENAI_API_KEY = 'sk';
        banco.quando('configuration FROM maya.maya_model_configs WHERE id = $1', [linhaAgente({ configuration: { prompts: '  ' } })]);
        fetchFalso.mockResolvedValue(respostaOpenAi('ok'));
        await uc.sandbox('a1', 'oi');
        expect(JSON.parse(fetchFalso.mock.calls[0][1].body).messages[0].content).toContain('Você é Maya');
      });
    });
  });

  describe('KAN-363: prompt sem recusa em ajuda do app e título pela pergunta do usuário', () => {
    it('AC-O1/AC-O5: agente legado com "NÃO crie viagem" é normalizado e recebe orientação de ajuda do app', async () => {
      process.env.OPENAI_API_KEY = 'sk';
      banco.quando('FROM maya.maya_model_configs WHERE is_active', [
        {
          model_name: 'gpt-4o-mini',
          configuration: {
            prompts:
              'Você é Maya.\nLIMITES: você só conversa. NÃO crie viagem, NÃO lance gasto e NÃO altere roteiro, mala nem documentos.',
            maxTokens: 800,
            temperature: 0.2,
          },
        },
      ]);
      fetchFalso.mockResolvedValue(respostaOpenAi('Para criar uma viagem, toque em "+ Criar viagem agora".'));
      await uc.conversar(USER, null, 'Como crio uma viagem?');
      const system = JSON.parse(fetchFalso.mock.calls[0][1].body).messages[0].content as string;
      expect(system).toContain('Você é Maya');
      expect(system).not.toMatch(/NÃO crie viagem/);
      expect(system).toContain('NUNCA recuse');
      expect(system).toContain('+ Criar viagem agora');
    });

    it('AC-O4/AC-O5: título da conversa nova reflete a pergunta do usuário e nunca é sobrescrito pela resposta da IA', async () => {
      process.env.OPENAI_API_KEY = 'sk';
      fetchFalso.mockResolvedValue(respostaOpenAi('Desculpe, texto longo da resposta da IA...'));
      await uc.conversar(USER, null, 'Como crio uma viagem?');
      const insertConv = banco.executadas('INSERT INTO maya.maya_conversations');
      expect(insertConv).toHaveLength(1);
      expect(insertConv[0].parametros[2]).toBe('Como crio uma viagem?');
      expect(banco.executadas('SET title = $2 WHERE id')).toHaveLength(0);
    });

    it('conversa existente não sofre update de título', async () => {
      process.env.OPENAI_API_KEY = 'sk';
      banco.quando('SELECT trip_id FROM maya.maya_conversations', [{ trip_id: null }]);
      fetchFalso.mockResolvedValue(respostaOpenAi('ok'));
      await uc.conversar(USER, 'conv-existente', 'oi');
      expect(banco.executadas('SET title = $2 WHERE id')).toHaveLength(0);
    });
  });
});
