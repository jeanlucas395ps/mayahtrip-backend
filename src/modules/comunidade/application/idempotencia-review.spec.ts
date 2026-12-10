import { describe, expect, it } from 'vitest';
import type { PublicacaoLida } from '../domain/comunidade.port';
import { executarIdempotente, type LojaIdempotencia } from './idempotencia-review';

function lojaMemoria(): LojaIdempotencia & { dados: Map<string, string> } {
  const dados = new Map<string, string>();
  return {
    dados,
    get: async (chave) => dados.get(chave) ?? null,
    async setNx(chave, valor) {
      if (dados.has(chave)) return false;
      dados.set(chave, valor);
      return true;
    },
    async set(chave, valor) {
      dados.set(chave, valor);
    },
    async del(chave) {
      dados.delete(chave);
    },
  };
}

const post = (id: string): PublicacaoLida =>
  ({
    id,
    authorId: 'u',
    username: 'u',
    displayName: 'U',
    content: 'oi',
    visibility: 'public',
    origin: 'review',
    liked: false,
    saved: false,
    likeCount: 0,
    commentCount: 0,
    viewCount: 0,
    places: [],
    mentions: [],
    cover: null,
  }) as PublicacaoLida;

describe('idempotência da review (KAN-321)', () => {
  it('três envios com a mesma chave criam um post só', async () => {
    const loja = lojaMemoria();
    let criacoes = 0;
    const rodar = () =>
      executarIdempotente(loja, 'user-1', '11111111-1111-4111-8111-111111111111', async () => {
        criacoes += 1;
        return post('p1');
      });
    const a = await rodar();
    const b = await rodar();
    const c = await rodar();
    expect(criacoes).toBe(1);
    expect(a).toMatchObject({ id: 'p1' });
    expect(b).toMatchObject({ id: 'p1' });
    expect(c).toMatchObject({ id: 'p1' });
  });

  it('falha libera a chave e outro usuário não reaproveita', async () => {
    const loja = lojaMemoria();
    let criacoes = 0;
    const chave = '22222222-2222-4222-8222-222222222222';
    expect(await executarIdempotente(loja, 'user-1', chave, async () => {
      criacoes += 1;
      return 'midia';
    })).toBe('midia');
    expect(await executarIdempotente(loja, 'user-1', chave, async () => {
      criacoes += 1;
      return post('p2');
    })).toMatchObject({ id: 'p2' });
    expect(await executarIdempotente(loja, 'user-2', chave, async () => {
      criacoes += 1;
      return post('p3');
    })).toMatchObject({ id: 'p3' });
    expect(criacoes).toBe(3);
  });

  it('sem loja ou com chave inválida sempre executa', async () => {
    let n = 0;
    const run = async () => {
      n += 1;
      return post('x');
    };
    await executarIdempotente(null, 'u', '11111111-1111-4111-8111-111111111111', run);
    await executarIdempotente(lojaMemoria(), 'u', 'curta', run);
    expect(n).toBe(2);
  });
});
