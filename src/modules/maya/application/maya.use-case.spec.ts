import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BancoFalso } from '../../../testing/banco-falso';
import { AgenteNovo, MayaUseCase } from './maya.use-case';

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

function respostaOpenAi(texto: string | null, ok = true) {
  return { ok, json: async () => ({ choices: [{ message: { content: texto } }] }) };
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
      .quando('SET trip_id = $2', [])
      .quando('SET trip_id = NULL', [])
      .quando('INSERT INTO maya.maya_usage', [])
      .quando('maya_ai_consent', [{ maya_ai_consent: { granted: true, version: '2026-12' } }]);
    uc = new MayaUseCase(banco as never);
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
      banco.quando('FROM maya.maya_usage', [{ total: '20' }]);
      expect(await uc.conversar(USER, null, 'oi')).toBe('cota');
      expect(banco.executadas('INSERT INTO maya.maya_messages')).toHaveLength(0);

      banco.quando('SELECT 1 WHERE EXISTS', [{}]);
      const pro = await uc.conversar(USER, null, 'oi');
      expect(pro).toMatchObject({ plan: 'pro', conversationId: 'conv-1' });
    });

    it('conta uso fora de número como zero (não bloqueia)', async () => {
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

    it('sem chave da OpenAI responde o fallback no idioma da pessoa e registra mensagens e uso', async () => {
      const r = await uc.conversar(USER, null, 'Qual o melhor bairro?');
      expect(r).toEqual({
        conversationId: 'conv-1',
        messageId: 'msg-9',
        plan: 'free',
        answer: 'I can answer the question. I do not create a trip, add an expense, or change the itinerary.',
        blocks: [],
      });
      expect(fetchFalso).not.toHaveBeenCalled();
      expect(banco.executadas('INSERT INTO maya.maya_conversations')[0].parametros).toEqual([USER, null, 'Qual o melhor bairro?']);
      expect(banco.executadas('INSERT INTO maya.maya_messages (conversation_id, role, content) VALUES')[0].parametros).toEqual(['conv-1', 'Qual o melhor bairro?']);
      expect(banco.executadas('model, blocks')[0].parametros).toEqual([
        'conv-1',
        (r as { answer: string }).answer,
        'gpt-4o-mini',
        '[]',
      ]);
      expect(banco.executadas('INSERT INTO maya.maya_usage')[0].parametros[2]).toBe('gpt-4o-mini');
    });

    it('usa o idioma pt-BR quando a pessoa não tem preferência e quando o idioma não tem fallback', async () => {
      banco.quando('FROM identity.user_preferences', []);
      banco.quando('maya_ai_consent', [{ maya_ai_consent: { granted: true, version: '2026-12' } }]);
      expect(await uc.conversar(USER, null, 'oi')).toMatchObject({ answer: expect.stringContaining('Posso tirar a dúvida') });
      banco.quando('FROM identity.user_preferences', [{ locale: 'es' }]);
      expect(await uc.conversar(USER, null, 'oi')).toMatchObject({ answer: expect.stringContaining('Puedo resolver la duda') });
      banco.quando('FROM identity.user_preferences', [{ locale: 'fr' }]);
      expect(await uc.conversar(USER, null, 'oi')).toMatchObject({ answer: expect.stringContaining('Posso tirar a dúvida') });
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
        expect(corpo.messages[0].content).toContain('Seja breve.');
        expect(corpo.messages[0].content).toContain('FORMATO DA RESPOSTA');
        expect(corpo.messages.slice(1)).toEqual([
          { role: 'user', content: 'pergunta antiga' },
          { role: 'assistant', content: 'resposta antiga' },
        ]);
        expect(banco.executadas('model, blocks')[0].parametros[1]).toBe('Vá ao Alfama.');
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
        ['HTTP de erro', () => fetchFalso.mockResolvedValue(respostaOpenAi('x', false))],
        ['rede fora', () => fetchFalso.mockRejectedValue(new Error('rede'))],
        ['resposta sem texto', () => fetchFalso.mockResolvedValue(respostaOpenAi('   '))],
        ['resposta sem choices', () => fetchFalso.mockResolvedValue({ ok: true, json: async () => ({}) })],
      ])('%s: responde o fallback e o fluxo segue', async (_nome, preparar) => {
        preparar();
        const r = await uc.conversar(USER, null, 'oi');
        expect(r).toMatchObject({ answer: expect.stringContaining('I can answer the question') });
        expect(banco.executadas('INSERT INTO maya.maya_usage')).toHaveLength(1);
      });

      it('injeta o contexto da viagem (datas, destinos e paradas) no prompt de sistema', async () => {
        banco
          .quando('FROM travel.trips WHERE id = $1', [{ title: 'Portugal', start_date: '2026-05-01', end_date: '2026-05-08', duration_days: 7 }])
          .quando('FROM travel.trip_destinations', [{ nome: 'Lisboa' }, { nome: 'Porto' }])
          .quando('FROM itinerary.trip_itineraries', [{ titulo: 'Torre de Belém' }, { titulo: 'Pastéis' }]);
        fetchFalso.mockResolvedValue(respostaOpenAi('ok'));
        await uc.conversar(USER, null, 'oi', TRIP);
        const sistema = JSON.parse(fetchFalso.mock.calls[0][1].body).messages[0].content as string;
        expect(sistema).toContain('Seja breve.');
        expect(sistema).toContain('- Título: Portugal');
        expect(sistema).toContain('- Datas: 2026-05-01 → 2026-05-08');
        expect(sistema).toContain('- Destinos: Lisboa, Porto');
        expect(sistema).toContain('- Paradas do roteiro: Torre de Belém; Pastéis');
      });

      it('viagem de datas flexíveis e sem destinos nem paradas', async () => {
        banco
          .quando('FROM travel.trips WHERE id = $1', [{ title: 'Sem data', start_date: null, end_date: null, duration_days: 5 }])
          .quando('FROM travel.trip_destinations', [])
          .quando('FROM itinerary.trip_itineraries', []);
        fetchFalso.mockResolvedValue(respostaOpenAi('ok'));
        await uc.conversar(USER, null, 'oi', TRIP);
        const sistema = JSON.parse(fetchFalso.mock.calls[0][1].body).messages[0].content as string;
        expect(sistema).toContain('- Datas: 5 dia(s) flexíveis');
        expect(sistema).not.toContain('Destinos:');
        expect(sistema).toContain('Roteiro ainda sem paradas.');
      });

      it('viagem sem datas nem duração fica "datas a definir"', async () => {
        banco
          .quando('FROM travel.trips WHERE id = $1', [{ title: 'Ideia', start_date: null, end_date: null, duration_days: null }])
          .quando('FROM travel.trip_destinations', [])
          .quando('FROM itinerary.trip_itineraries', []);
        fetchFalso.mockResolvedValue(respostaOpenAi('ok'));
        await uc.conversar(USER, null, 'oi', TRIP);
        expect(JSON.parse(fetchFalso.mock.calls[0][1].body).messages[0].content).toContain('datas a definir');
      });

      it('conversa existente usa a viagem dela e ignora contexto se a pessoa saiu da viagem', async () => {
        banco.quando('SELECT trip_id FROM maya.maya_conversations', [{ trip_id: TRIP }]);
        banco.quando('SELECT 1 FROM travel.trips viagem', []);
        fetchFalso.mockResolvedValue(respostaOpenAi('ok'));
        await uc.conversar(USER, 'conv-1', 'oi');
        expect(banco.executadas('FROM travel.trips WHERE id = $1')).toHaveLength(0);
        expect(JSON.parse(fetchFalso.mock.calls[0][1].body).messages[0].content).toContain('Seja breve.');
        expect(JSON.parse(fetchFalso.mock.calls[0][1].body).messages[0].content).not.toContain('Contexto da viagem');
      });

      it('conversa sem viagem própria herda a viagem informada na mensagem; viagem apagada não gera contexto', async () => {
        banco.quando('FROM travel.trips WHERE id = $1', []);
        fetchFalso.mockResolvedValue(respostaOpenAi('ok'));
        await uc.conversar(USER, 'conv-1', 'oi', TRIP);
        expect(banco.executadas('FROM travel.trips WHERE id = $1')[0].parametros).toEqual([TRIP]);
        expect(JSON.parse(fetchFalso.mock.calls[0][1].body).messages[0].content).toContain('Seja breve.');
        expect(JSON.parse(fetchFalso.mock.calls[0][1].body).messages[0].content).not.toContain('Contexto da viagem');
      });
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

      it('sem chave devolve o fallback com o nome do agente e não grava nada', async () => {
        const r = await uc.sandbox('a1', 'oi');
        expect(r).toEqual({ answer: 'Maya drawer: Posso tirar a dúvida. Eu não crio viagem, não lanço gasto e não mudo o roteiro.' });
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
});
