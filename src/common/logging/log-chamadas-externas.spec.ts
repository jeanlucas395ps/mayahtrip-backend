import { describe, expect, it } from 'vitest';
import {
  classificarUrl,
  cortar,
  observarFetch,
  origemChamada,
  origemPadrao,
  redigirUrl,
  type LinhaChamada,
  type TipoChamada,
} from './log-chamadas-externas';

describe('log de chamadas externas', () => {
  it('separa GPT de Google e ignora o resto', () => {
    expect(classificarUrl('https://api.openai.com/v1/chat/completions')).toBe('gpt');
    expect(classificarUrl('https://places.googleapis.com/v1/places:searchText')).toBe('google');
    expect(classificarUrl('https://routes.googleapis.com/directions/v2:computeRoutes')).toBe('google');
    expect(classificarUrl('https://oauth2.googleapis.com/tokeninfo')).toBe('google');
    expect(classificarUrl('https://api.resend.com/emails')).toBeNull();
  });

  it('marca a origem pelo caminho quando o pedido não trouxe uma', () => {
    expect(origemPadrao('https://routes.googleapis.com/directions/v2:computeRoutes')).toBe('roteiro');
    expect(origemPadrao('https://places.googleapis.com/v1/places:searchText')).toBe('catalogo');
    expect(origemPadrao('https://api.openai.com/v1/chat/completions', 'chat')).toBe('chat');
  });

  it('tira a chave da URL e dos cabeçalhos', () => {
    expect(redigirUrl('https://maps.googleapis.com/maps/api/place/photo?key=segredo&maxwidth=800')).toContain('key=%5Bredigido%5D');
    const pedido = cortar({
      headers: { authorization: 'Bearer sk-abc', 'x-goog-api-key': 'AIza' },
      body: { textQuery: 'Roma' },
    }) as { headers: Record<string, string>; body: { textQuery: string } };
    expect(pedido.headers.authorization).toBe('[redigido]');
    expect(pedido.headers['x-goog-api-key']).toBe('[redigido]');
    expect(pedido.body.textQuery).toBe('Roma');
  });

  it('não grava quando a flag está desligada', async () => {
    const salvas: TipoChamada[] = [];
    const resposta = await observarFetch(
      async () => new Response('ok', { status: 200 }),
      'https://api.openai.com/v1/chat/completions',
      { method: 'POST', body: '{}' },
      { habilitado: () => false, salvar: (tipo) => salvas.push(tipo) },
    );
    expect(resposta.status).toBe(200);
    expect(salvas).toEqual([]);
  });

  it('grava payload, status e a origem do chat', async () => {
    const salvas: LinhaChamada[] = [];
    await origemChamada.run('chat', () =>
      observarFetch(
        async () => new Response(JSON.stringify({ choices: [] }), { status: 200, headers: { 'content-type': 'application/json' } }),
        'https://api.openai.com/v1/chat/completions',
        { method: 'POST', headers: { Authorization: 'Bearer sk-abc' }, body: JSON.stringify({ model: 'gpt-4o-mini' }) },
        { habilitado: () => true, salvar: (_tipo, linha) => salvas.push(linha) },
      ),
    );
    expect(salvas).toHaveLength(1);
    expect(salvas[0]).toMatchObject({
      origin: 'chat',
      operation: 'v1/chat/completions',
      method: 'POST',
      httpStatus: 200,
      errorMessage: null,
    });
    expect(JSON.stringify(salvas[0].requestPayload)).toContain('gpt-4o-mini');
    expect(JSON.stringify(salvas[0].requestPayload)).not.toContain('sk-abc');
  });

  it('registra a falha de rede e relança', async () => {
    const salvas: LinhaChamada[] = [];
    await expect(
      observarFetch(
        async () => {
          throw new Error('rede');
        },
        'https://places.googleapis.com/v1/places:searchText',
        undefined,
        { habilitado: () => true, salvar: (_tipo, linha) => salvas.push(linha) },
      ),
    ).rejects.toThrow('rede');
    expect(salvas[0]).toMatchObject({ origin: 'catalogo', httpStatus: null, errorMessage: 'rede' });
  });
});
