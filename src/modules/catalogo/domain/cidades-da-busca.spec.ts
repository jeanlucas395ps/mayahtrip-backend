import { describe, expect, it } from 'vitest';
import { cidadesDaBusca, itensDasCidades, normalizarCidadesPedido } from './cidades-da-busca';

describe('busca por cidades do dia (KAN-243)', () => {
  it('repete city ou cities e ignora vazio e duplicata', () => {
    expect(normalizarCidadesPedido(['Viena', 'Bratislava'], undefined)).toEqual(['Viena', 'Bratislava']);
    expect(normalizarCidadesPedido('Viena', ['Bratislava', 'viena', '  '])).toEqual(['Viena', 'Bratislava']);
    expect(normalizarCidadesPedido(undefined, [])).toEqual([]);
  });

  it('lista vazia usa todas as cidades da viagem; lista preenchida fica como está', () => {
    const viagem = ['Viena', 'Bratislava', 'Praga'];
    expect(cidadesDaBusca(['Viena', 'Bratislava'], viagem)).toEqual(['Viena', 'Bratislava']);
    expect(cidadesDaBusca([], viagem)).toEqual(viagem);
  });

  it('mantém lugares das cidades pedidas e os que não têm cidade', () => {
    const items = [
      { cityName: 'Viena' },
      { cityName: 'Bratislava' },
      { cityName: 'Berlim' },
      { cityName: null },
      { cityName: '  ' },
    ];
    expect(itensDasCidades(items, ['viena', 'Bratislava']).map((item) => item.cityName)).toEqual([
      'Viena',
      'Bratislava',
      null,
      '  ',
    ]);
    expect(itensDasCidades(items, [])).toEqual(items);
  });
});
