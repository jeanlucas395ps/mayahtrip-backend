import { Logger } from '@nestjs/common';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BancoFalso } from '../../../../testing/banco-falso';
import {
  AgenteAusenteError,
  ChaveAusenteError,
  ErroOpenAiError,
  LimiteOpenAiError,
} from '../../domain/openai.erros';
import { OpenAiCliente } from './openai.cliente';

const AGENTE = {
  model_name: 'gpt-4o-mini',
  configuration: {
    conversationType: 'itinerary_day',
    maxTokens: 12000,
    temperature: 0.1,
    timeout: 180,
    responseFormat: 'json_object',
    prompts: 'Gere JSON do dia.',
  },
};

function resposta(status: number, corpo: unknown) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => corpo,
  };
}

const sucesso = (texto = ' {"ok":true} ', usage = { prompt_tokens: 11, completion_tokens: 7 }) =>
  resposta(200, {
    model: 'gpt-4o-mini',
    choices: [{ message: { content: texto } }],
    usage,
  });

describe('OpenAiCliente', () => {
  const fetchMock = vi.fn();
  const sleep = vi.fn(async () => undefined);
  const logs: string[] = [];
  const chaveOriginal = process.env.OPENAI_API_KEY;
  let banco: BancoFalso;
  let cliente: OpenAiCliente;

  beforeEach(() => {
    fetchMock.mockReset();
    sleep.mockClear();
    logs.length = 0;
    vi.stubGlobal('fetch', fetchMock);
    vi.spyOn(Logger.prototype, 'log').mockImplementation((m: unknown) => {
      logs.push(String(m));
    });
    process.env.OPENAI_API_KEY = 'sk-teste-secreta';
    banco = new BancoFalso().quando('FROM maya.maya_model_configs', [AGENTE]);
    cliente = new OpenAiCliente(banco as never, sleep);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    if (chaveOriginal === undefined) delete process.env.OPENAI_API_KEY;
    else process.env.OPENAI_API_KEY = chaveOriginal;
  });

  const pedido = () =>
    cliente.completar({
      tipoAgente: 'itinerary_day',
      mensagens: [{ role: 'user', content: 'Monte o dia 1 em Paris.' }],
    });

  it('AC-O1: 500, 500 e 200 na terceira tentativa conclui e loga tentativa=1..3 sem a chave', async () => {
    fetchMock.mockResolvedValueOnce(resposta(500, { error: 'x' }));
    fetchMock.mockResolvedValueOnce(resposta(500, { error: 'x' }));
    fetchMock.mockResolvedValueOnce(sucesso());

    const r = await pedido();
    expect(r.conteudo).toBe('{"ok":true}');
    expect(r.modelo).toBe('gpt-4o-mini');
    expect(r.tokensEntrada).toBe(11);
    expect(r.tokensSaida).toBe(7);
    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(sleep.mock.calls.map((c) => c[0])).toEqual([1000, 3000]);
    const tentativas = logs.map((l) => JSON.parse(l).tentativa);
    expect(tentativas).toEqual([1, 2, 3]);
    expect(logs.join('\n')).not.toMatch(/sk-teste-secreta|Bearer/);
    expect(logs.join('\n')).not.toContain('Monte o dia 1');
  });

  it('AC-O2: 400 falha na 1.ª tentativa com ErroOpenAi, sem retry', async () => {
    fetchMock.mockResolvedValueOnce(resposta(400, { error: 'bad' }));
    const falha = pedido();
    await expect(falha).rejects.toBeInstanceOf(ErroOpenAiError);
    await expect(falha).rejects.toMatchObject({ name: 'ErroOpenAi', status: 400 });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(sleep).not.toHaveBeenCalled();
  });

  it('AC-O4: sem OPENAI_API_KEY lança ChaveAusente e não chama a rede', async () => {
    delete process.env.OPENAI_API_KEY;
    await expect(pedido()).rejects.toBeInstanceOf(ChaveAusenteError);
    process.env.OPENAI_API_KEY = '   ';
    await expect(pedido()).rejects.toMatchObject({ name: 'ChaveAusente' });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('sem agente ativo do tipo pedido lança AgenteAusente', async () => {
    banco.quando('FROM maya.maya_model_configs', []);
    await expect(pedido()).rejects.toBeInstanceOf(AgenteAusenteError);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('429 retria e no fim lança LimiteOpenAi', async () => {
    fetchMock.mockResolvedValue(resposta(429, {}));
    await expect(pedido()).rejects.toBeInstanceOf(LimiteOpenAiError);
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it('json_object sem a palavra JSON no input acrescenta o reforço', async () => {
    fetchMock.mockResolvedValueOnce(sucesso());
    banco.quando('FROM maya.maya_model_configs', [
      { ...AGENTE, configuration: { ...AGENTE.configuration, prompts: 'Só locais reais.', responseFormat: 'json_object' } },
    ]);
    await cliente.completar({
      tipoAgente: 'itinerary_day',
      mensagens: [{ role: 'system', content: 'Só locais reais.' }, { role: 'user', content: 'Dia 1' }],
    });
    const corpo = JSON.parse(String((fetchMock.mock.calls[0][1] as RequestInit).body));
    expect(corpo.response_format).toEqual({ type: 'json_object' });
    expect(corpo.messages.at(-1).content).toMatch(/JSON/i);
  });

  it('a Maya (trip_advisor) não escolhe o agente itinerary_day quando o dela existe', async () => {
    banco.quando('FROM maya.maya_model_configs', [
      {
        model_name: 'gpt-4o-mini',
        configuration: { conversationType: 'trip_advisor', maxTokens: 1000, temperature: 0.2, prompts: 'Maya' },
      },
    ]);
    const agente = await cliente.buscarAgente('trip_advisor');
    expect(agente?.conversationType).toBe('trip_advisor');
    expect(banco.executadas('FROM maya.maya_model_configs')[0].parametros).toEqual(['trip_advisor']);
  });
});
