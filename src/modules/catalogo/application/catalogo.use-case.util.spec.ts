import { beforeEach, describe, expect, it, vi } from 'vitest';
import { idEstavelGoogle } from '../domain/categoria-lugar';
import { CatalogoUseCase, DicaAusenteError, NaoAutenticadoError } from './catalogo.use-case';

const LUGAR = '11111111-1111-4111-8111-111111111111';
const DICA = '22222222-2222-4222-8222-222222222222';
const CONTA = '33333333-3333-4333-8333-333333333333';

describe('CatalogoUseCase — distribuição da nota e útil', () => {
  const catalogo = { lugar: vi.fn() };
  const dados = { query: vi.fn() };
  let uc: CatalogoUseCase;

  beforeEach(() => {
    catalogo.lugar.mockReset();
    dados.query.mockReset();
    uc = new CatalogoUseCase(
      catalogo as never,
      {} as never,
      {} as never,
      {} as never,
      {} as never,
      {} as never,
      dados as never,
    );
  });

  it('a distribuição soma o total de avaliações locais', async () => {
    catalogo.lugar.mockResolvedValue({ id: LUGAR, mediaCount: 0, localReviewsCount: 0 });
    dados.query.mockImplementation(async (sql: string) => {
      if (sql.includes('GROUP BY r.rating')) {
        return [
          { estrelas: 5, total: 4 },
          { estrelas: 4, total: 2 },
          { estrelas: 1, total: 1 },
          { estrelas: 9, total: 8 },
        ];
      }
      if (sql.includes('count(*)::text')) return [{ n: '7' }];
      if (sql.includes('place_tip_helpful')) return [{ tip_id: DICA, n: 3, mine: true }];
      if (sql.includes('review_text')) {
        return [{ id: DICA, user_id: CONTA, rating: 5, review_text: 'Vale a hora marcada', username: 'ana', display_name: 'Ana' }];
      }
      return [];
    });

    const ficha = await uc.lugar(LUGAR, 'pt-BR', { userId: CONTA });
    const barras = ficha.ratingDistribution!;
    expect(barras).toEqual({ '1': 1, '2': 0, '3': 0, '4': 2, '5': 4 });
    expect(barras['1'] + barras['2'] + barras['3'] + barras['4'] + barras['5']).toBe(ficha.localReviewsCount);
    expect(ficha.communityTips).toEqual([
      expect.objectContaining({ id: DICA, source: 'mayahtrip', helpfulCount: 3, markedHelpfulByMe: true }),
    ]);
  });

  it('lugar sem avaliação local devolve barras zeradas', async () => {
    catalogo.lugar.mockResolvedValue({
      id: LUGAR,
      mediaCount: 0,
      externalReferences: [{ provider: 'google_places', externalId: 'gpx', providerMetadata: { reviews: [{ authorName: 'A', rating: 5, text: 'ótimo' }] } }],
    });
    dados.query.mockImplementation(async (sql: string) => {
      if (sql.includes('count(*)::text')) return [{ n: '0' }];
      if (sql.includes('GROUP BY r.rating')) return [];
      return [];
    });

    const ficha = await uc.lugar(LUGAR, 'pt-BR');
    expect(ficha.ratingDistribution).toEqual({ '1': 0, '2': 0, '3': 0, '4': 0, '5': 0 });
    expect(ficha.communityTips?.[0]).toEqual({
      id: idEstavelGoogle('review:gpx:0'),
      userId: idEstavelGoogle('reviewer:gpx:0'),
      username: null,
      displayName: 'A',
      content: 'ótimo',
      rating: 5,
      relativeTime: null,
      source: 'google_places',
    });
    expect(ficha.communityTips?.[0]).not.toHaveProperty('helpfulCount');
    expect(ficha.communityTips?.[0]).not.toHaveProperty('markedHelpfulByMe');
  });

  it('marcar duas vezes soma um e desmarcar devolve a conta', async () => {
    let marcas = 0;
    dados.query.mockImplementation(async (sql: string) => {
      if (sql.includes('INSERT INTO catalog.place_tip_helpful')) {
        if (marcas === 0) marcas = 1;
        return [];
      }
      if (sql.includes('DELETE FROM catalog.place_tip_helpful')) {
        marcas = 0;
        return [];
      }
      if (sql.includes('FROM catalog.place_tip_helpful')) return [{ n: marcas, mine: marcas === 1 }];
      if (sql.includes('place_community_tips') || sql.includes('place_reviews')) return [{ id: DICA }];
      return [];
    });

    const primeira = await uc.marcarUtil(CONTA, LUGAR, DICA, true);
    const segunda = await uc.marcarUtil(CONTA, LUGAR, DICA, true);
    expect(primeira).toEqual({ helpfulCount: 1, markedHelpfulByMe: true });
    expect(segunda).toEqual({ helpfulCount: 1, markedHelpfulByMe: true });

    const retirada = await uc.marcarUtil(CONTA, LUGAR, DICA, false);
    expect(retirada).toEqual({ helpfulCount: 0, markedHelpfulByMe: false });
  });

  it('convidado não grava e dica de outro lugar não existe', async () => {
    await expect(uc.marcarUtil(null, LUGAR, DICA, true)).rejects.toBeInstanceOf(NaoAutenticadoError);
    expect(dados.query).not.toHaveBeenCalled();

    dados.query.mockResolvedValue([]);
    await expect(uc.marcarUtil(CONTA, LUGAR, DICA, true)).rejects.toBeInstanceOf(DicaAusenteError);
    expect(dados.query).toHaveBeenCalledTimes(1);
    expect(String(dados.query.mock.calls[0][0])).not.toContain('INSERT');
  });
});
