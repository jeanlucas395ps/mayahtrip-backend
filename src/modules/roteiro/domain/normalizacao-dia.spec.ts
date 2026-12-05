import { describe, expect, it } from 'vitest';
import type { AtividadeValida } from './geracao-dia';
import {
  ajustarHorarios,
  cidadeFinalDoDia,
  cidadeNoHorario,
  ehCidadeDoDestino,
  limitarParadas,
  mesmaCidade,
  normalizarDia,
} from './normalizacao-dia';

function parada(title: string, city: string, time: string, extra: Partial<AtividadeValida> = {}): AtividadeValida {
  return {
    time,
    title,
    description: null,
    city,
    style: 'atividades',
    durationMinutes: 60,
    estimatedCost: 0,
    tips: [],
    locationName: title,
    locationAddress: null,
    locationLat: null,
    locationLng: null,
    transition: false,
    fromCity: null,
    toCity: null,
    transportMode: null,
    ...extra,
  };
}

function transicao(de: string, para: string, time: string, duracao = 120): AtividadeValida {
  return parada(`Transição para ${para}`, de, time, {
    style: 'transporte',
    transition: true,
    fromCity: de,
    toCity: para,
    durationMinutes: duracao,
    locationName: null,
  });
}

const destinos = ['Lisboa', 'Porto'];

describe('normalizarDia (KAN-189)', () => {
  it('reconhece a mesma cidade escrita de outro jeito', () => {
    expect(mesmaCidade('Lisbon', 'Lisboa')).toBe(true);
    expect(mesmaCidade('Porto, Portugal', 'porto')).toBe(true);
    expect(mesmaCidade('Lisboa', 'Porto')).toBe(false);
    expect(mesmaCidade(null, 'Porto')).toBe(false);
  });

  it('QA: dia no Porto que alterna Lisboa/Porto sem transição fica numa cidade só', () => {
    const r = normalizarDia(
      [
        parada('Castelo de São Jorge', 'Lisboa', '09:00'),
        parada('Café Majestic', 'Porto', '11:00'),
        parada('Estação de São Bento', 'Porto', '15:30'),
        parada('Livraria Lello', 'Porto', '17:00'),
        parada('Praça do Comércio', 'Lisboa', '19:00'),
      ],
      { cidadeInicial: 'Porto', cidadeDoDia: 'Porto', destinos },
    );
    expect(r.atividades.map((a) => a.title)).toEqual(['Café Majestic', 'Estação de São Bento', 'Livraria Lello']);
    expect(new Set(r.atividades.map((a) => a.city))).toEqual(new Set(['Porto']));
    expect(r.removidas).toEqual(['Castelo de São Jorge', 'Praça do Comércio']);
    expect(r.transicaoInserida).toBe(false);
    expect(r.cidadeFinal).toBe('Porto');
  });

  it('empate entre cidades prefere a continuidade com o dia anterior', () => {
    const r = normalizarDia([parada('A', 'Lisboa', '09:00'), parada('B', 'Porto', '14:00')], {
      cidadeInicial: 'Porto',
      cidadeDoDia: 'Lisboa',
      destinos,
    });
    expect(r.atividades.map((a) => a.title)).toEqual(['B']);
  });

  it('dia que muda de cidade sem transição ganha uma transição e só aparece quando a cidade muda', () => {
    const r = normalizarDia(
      [parada('Ribeira', 'Porto', '10:00'), parada('Livraria Lello', 'Porto', '15:00')],
      { cidadeInicial: 'Lisboa', cidadeDoDia: 'Porto', destinos },
    );
    const transicoes = r.atividades.filter((a) => a.transition);
    expect(transicoes).toHaveLength(1);
    expect(transicoes[0]).toMatchObject({ fromCity: 'Lisboa', toCity: 'Porto', style: 'transporte' });
    expect(r.atividades[0].transition).toBe(true);
    expect(r.transicaoInserida).toBe(true);
    expect(r.cidadeFinal).toBe('Porto');
  });

  it('dia que continua na mesma cidade não ganha transição', () => {
    const r = normalizarDia([parada('Ribeira', 'Porto', '10:00'), parada('Lello', 'Porto', '15:00')], {
      cidadeInicial: 'Porto',
      cidadeDoDia: 'Porto',
      destinos,
    });
    expect(r.atividades.filter((a) => a.transition)).toHaveLength(0);
  });

  it('transição da IA no meio do dia: antes na cidade de origem, depois na de destino; o resto sai', () => {
    const r = normalizarDia(
      [
        parada('Castelo', 'Lisboa', '09:00'),
        parada('Café Majestic', 'Porto', '10:30'), // antes da transição, mas no Porto: sai
        transicao('Lisboa', 'Porto', '12:00'),
        parada('Ribeira', 'Porto', '15:00'),
        parada('Praça do Comércio', 'Lisboa', '17:00'), // depois da transição, mas em Lisboa: sai
      ],
      { cidadeInicial: 'Lisboa', cidadeDoDia: 'Lisboa', destinos },
    );
    expect(r.atividades.map((a) => a.title)).toEqual(['Castelo', 'Transição para Porto', 'Ribeira']);
    expect(r.cidadeFinal).toBe('Porto');
  });

  it('nomes de cidade da IA em inglês viram o nome do destino da viagem', () => {
    const r = normalizarDia([transicao('Lisbon', 'Oporto', '12:00'), parada('Ribeira', 'Oporto', '15:00')], {
      cidadeInicial: 'Lisboa',
      cidadeDoDia: 'Lisbon',
      destinos,
    });
    expect(r.atividades[0]).toMatchObject({ fromCity: 'Lisboa', toCity: 'Porto' });
    expect(r.atividades[1].city).toBe('Porto');
  });

  it('dia 1 sem cidade anterior usa a maioria das paradas e não insere transição', () => {
    const r = normalizarDia(
      [parada('A', 'Lisboa', '09:00'), parada('B', 'Lisboa', '11:00'), parada('C', 'Porto', '15:00')],
      { cidadeInicial: null, cidadeDoDia: null, destinos },
    );
    expect(r.atividades.map((a) => a.title)).toEqual(['A', 'B']);
    expect(r.transicaoInserida).toBe(false);
  });

  it('QA: paradas no mesmo horário deixam de se sobrepor', () => {
    const r = normalizarDia(
      [
        parada('Praça do Comércio', 'Lisboa', '09:00'),
        parada('Museu Nacional do Azulejo', 'Lisboa', '09:00'),
        parada('Jardins do Palácio de Cristal', 'Lisboa', '17:00'),
        parada('Estação de São Bento', 'Lisboa', '17:00'),
      ],
      { cidadeInicial: 'Lisboa', cidadeDoDia: 'Lisboa', destinos },
    );
    const horas = r.atividades.map((a) => a.time);
    expect(new Set(horas).size).toBe(horas.length);
    expect(horas).toEqual([...horas].sort());
  });
});

describe('ajustarHorarios', () => {
  it('encurta a duração até o início da próxima parada', () => {
    const r = ajustarHorarios([
      parada('A', 'X', '09:00', { durationMinutes: 180 }),
      parada('B', 'X', '10:00'),
    ]);
    expect(r[0].durationMinutes).toBe(60);
    expect(r[1].time).toBe('10:00');
  });

  it('depois de uma transição a próxima parada começa ao fim do deslocamento', () => {
    const r = ajustarHorarios([transicao('A', 'B', '10:00', 150), parada('Ribeira', 'B', '10:30')]);
    expect(r[1].time).toBe('12:30');
  });

  it('nenhuma parada fica a menos de 30 minutos da anterior', () => {
    const r = ajustarHorarios([parada('A', 'X', '09:00'), parada('B', 'X', '09:10'), parada('C', 'X', '09:20')]);
    expect(r.map((a) => a.time)).toEqual(['09:00', '09:30', '10:00']);
  });

  it('o que não cabe antes da meia-noite sai do dia', () => {
    const r = ajustarHorarios([parada('A', 'X', '23:00'), parada('B', 'X', '23:05'), parada('C', 'X', '23:10')]);
    expect(r.map((a) => a.title)).toEqual(['A', 'B']);
  });

  it('é idempotente', () => {
    const uma = ajustarHorarios([parada('A', 'X', '09:00'), parada('B', 'X', '09:00')]);
    expect(ajustarHorarios(uma)).toEqual(uma);
  });
});

describe('cidadeNoHorario / cidadeFinalDoDia', () => {
  const dia = [parada('A', 'Lisboa', '09:00'), transicao('Lisboa', 'Porto', '12:00'), parada('B', 'Porto', '16:00')];
  it('devolve a cidade do viajante em cada horário', () => {
    expect(cidadeNoHorario(dia, '10:00', 'x')).toBe('Lisboa');
    expect(cidadeNoHorario(dia, '12:00', 'x')).toBe('Porto');
    expect(cidadeNoHorario([parada('A', 'Lisboa', '09:00')], '10:00', 'Lisboa')).toBe('Lisboa');
  });
  it('a cidade final é a da última parada ou o destino da última transição', () => {
    expect(cidadeFinalDoDia(dia, null)).toBe('Porto');
    expect(cidadeFinalDoDia([], 'Lisboa')).toBe('Lisboa');
  });
});

describe('KAN-153 (retrabalho 10455): teto por ritmo e transição só com troca de cidade', () => {
  const visitas = (n: number, city = 'Lisboa') =>
    Array.from({ length: n }, (_, i) => parada(`Lugar ${i + 1}`, city, `${String(8 + i).padStart(2, '0')}:00`));

  it('QA Tranquilo: dia com 9 paradas (4 «Transição para…» internas + 5 visitas) fica com no máximo 3', () => {
    const internas = ['Bairro Alto', 'Parque das Nações', 'Aeroporto', 'Belém'].map((l, i) =>
      transicao('Lisboa', 'Lisboa', `${String(8 + i * 2).padStart(2, '0')}:30`, 30),
    );
    internas.forEach((t, i) => (t.title = `Transição para ${['o Bairro Alto', 'o Parque das Nações', 'o Aeroporto', 'Belém'][i]}`));
    const r = normalizarDia([...visitas(5), ...internas], {
      cidadeInicial: 'Lisboa',
      cidadeDoDia: 'Lisboa',
      destinos: ['Lisboa'],
      teto: 3,
    });
    expect(r.atividades.filter((a) => a.transition)).toHaveLength(0);
    expect(r.atividades).toHaveLength(3);
    expect(r.removidas).toHaveLength(4 + 2);
  });

  it('QA Equilibrado: nenhum dia passa de 6 paradas', () => {
    const r = normalizarDia(visitas(7), { cidadeInicial: null, cidadeDoDia: 'Lisboa', destinos: ['Lisboa'], teto: 6 });
    expect(r.atividades).toHaveLength(6);
  });

  it('o teto não conta a transição real entre cidades', () => {
    const r = normalizarDia(
      [parada('A', 'Lisboa', '08:00'), parada('B', 'Lisboa', '09:30'), transicao('Lisboa', 'Porto', '12:00'), parada('C', 'Porto', '16:00')],
      { cidadeInicial: 'Lisboa', cidadeDoDia: 'Lisboa', destinos, teto: 3 },
    );
    expect(r.atividades.map((a) => a.title)).toEqual(['A', 'B', 'Transição para Porto', 'C']);
  });

  it('transição com origem = destino é removida; título «Transição para…» sem lugar também', () => {
    const r = normalizarDia(
      [
        parada('Alfama', 'Lisboa', '09:00'),
        transicao('Lisbon', 'Lisboa', '11:00', 20),
        parada('Transição para o Chiado', 'Lisboa', '12:00', { locationName: null }),
        parada('Chiado', 'Lisboa', '14:00'),
      ],
      { cidadeInicial: 'Lisboa', cidadeDoDia: 'Lisboa', destinos: ['Lisboa'] },
    );
    expect(r.atividades.map((a) => a.title)).toEqual(['Alfama', 'Chiado']);
  });

  it('KAN-153 (QA 10523, Tranquilo): «Transição para Sintra» solta no fim do dia, sem paradas em Sintra, é removida', () => {
    const r = normalizarDia(
      [
        parada('Torre de Belém', 'Lisboa', '09:30'),
        parada('Mosteiro dos Jerónimos', 'Lisboa', '11:30'),
        parada('Alfama', 'Lisboa', '15:00'),
        transicao('Lisboa', 'Sintra', '17:30', 60),
      ],
      { cidadeInicial: 'Lisboa', cidadeDoDia: 'Lisboa', destinos: ['Lisboa'], teto: 3 },
    );
    expect(r.atividades.map((a) => a.title)).toEqual(['Torre de Belém', 'Mosteiro dos Jerónimos', 'Alfama']);
    expect(r.atividades.some((a) => a.transition)).toBe(false);
    expect(r.removidas).toContain('Transição para Sintra');
    expect(r.cidadeFinal).toBe('Lisboa');
  });

  it('KAN-153: transição para Sintra com paradas em Sintra depois dela continua', () => {
    const r = normalizarDia(
      [
        parada('Torre de Belém', 'Lisboa', '09:00'),
        transicao('Lisboa', 'Sintra', '12:00', 60),
        parada('Palácio da Pena', 'Sintra', '14:00'),
      ],
      { cidadeInicial: 'Lisboa', cidadeDoDia: 'Lisboa', destinos: ['Lisboa'] },
    );
    expect(r.atividades.map((a) => a.title)).toEqual(['Torre de Belém', 'Transição para Sintra', 'Palácio da Pena']);
  });

  it('KAN-153: paradas em Sintra ANTES da transição não a justificam', () => {
    const r = normalizarDia(
      [
        parada('Palácio da Pena', 'Sintra', '09:00'),
        parada('Torre de Belém', 'Lisboa', '10:30'),
        transicao('Lisboa', 'Sintra', '17:30', 60),
      ],
      { cidadeInicial: 'Lisboa', cidadeDoDia: 'Lisboa', destinos: ['Lisboa'] },
    );
    expect(r.atividades.some((a) => a.transition)).toBe(false);
  });

  it('bate-volta para fora dos destinos (Sintra) é mantido e não faz as paradas de Lisboa saírem', () => {
    const r = normalizarDia(
      [
        parada('Pastéis de Belém', 'Lisboa', '09:00'),
        transicao('Lisboa', 'Sintra', '10:00', 60),
        parada('Palácio da Pena', 'Sintra', '11:30'),
        parada('Quinta da Regaleira', 'Sintra', '14:00'),
        transicao('Sintra', 'Lisboa', '16:00', 60),
        parada('Time Out Market', 'Lisboa', '19:00'),
      ],
      { cidadeInicial: 'Lisboa', cidadeDoDia: 'Lisboa', destinos: ['Lisboa', 'Porto'] },
    );
    expect(r.atividades.map((a) => a.title)).toEqual([
      'Pastéis de Belém',
      'Transição para Sintra',
      'Palácio da Pena',
      'Quinta da Regaleira',
      'Transição para Lisboa',
      'Time Out Market',
    ]);
    expect(r.cidadeFinal).toBe('Lisboa');
  });

  it('limitarParadas prefere lugares nomeados e, entre eles, os mais cedo', () => {
    const lista = [
      parada('Livre', 'X', '09:00', { locationName: null }),
      parada('A', 'X', '10:00'),
      parada('B', 'X', '12:00'),
      parada('C', 'X', '15:00'),
    ];
    const r = limitarParadas(lista, 2);
    expect(r.atividades.map((a) => a.title)).toEqual(['A', 'B']);
    expect(r.removidas).toEqual(['Livre', 'C']);
  });

  it('ehCidadeDoDestino', () => {
    expect(ehCidadeDoDestino('Lisbon', ['Lisboa'])).toBe(true);
    expect(ehCidadeDoDestino('Sintra', ['Lisboa'])).toBe(false);
  });

  describe('KAN-192 (QA 10545): cidade longe dos destinos não é bate-volta', () => {
    it('viagem só do Porto: «Transição para Lisboa» e as paradas de Lisboa saem do dia', () => {
      const r = normalizarDia(
        [
          parada('Livraria Lello', 'Porto', '09:00'),
          parada('Ribeira', 'Porto', '11:00'),
          transicao('Porto', 'Lisboa', '13:00'),
          parada('Castelo de São Jorge', 'Lisboa', '16:00'),
          parada('Alfama', 'Lisboa', '18:00'),
        ],
        { cidadeInicial: null, cidadeDoDia: 'Porto', destinos: ['Porto'], cidadesLonge: ['Lisboa'] },
      );
      expect(r.atividades.map((a) => a.title)).toEqual(['Livraria Lello', 'Ribeira']);
      expect(r.atividades.some((a) => a.transition)).toBe(false);
      expect(r.removidas).toEqual(expect.arrayContaining(['Transição para Lisboa', 'Castelo de São Jorge', 'Alfama']));
    });

    it('sem cidadesLonge (sem coordenadas) o comportamento anterior continua: bate-volta com paradas depois é mantido', () => {
      const r = normalizarDia(
        [parada('Livraria Lello', 'Porto', '09:00'), transicao('Porto', 'Lisboa', '12:00'), parada('Alfama', 'Lisboa', '16:00')],
        { cidadeInicial: null, cidadeDoDia: 'Porto', destinos: ['Porto'] },
      );
      expect(r.atividades.some((a) => a.transition)).toBe(true);
    });

    it('Sintra (perto de Lisboa) não está em cidadesLonge: bate-volta mantido; destino nunca é removido mesmo se listado', () => {
      const r = normalizarDia(
        [parada('Castelo', 'Lisboa', '09:00'), transicao('Lisboa', 'Sintra', '11:00', 40), parada('Palácio da Pena', 'Sintra', '12:00')],
        { cidadeInicial: null, cidadeDoDia: 'Lisboa', destinos: ['Lisboa'], cidadesLonge: ['Porto'] },
      );
      expect(r.atividades.map((a) => a.title)).toContain('Palácio da Pena');
      const destinoListado = normalizarDia([parada('Castelo', 'Lisboa', '09:00')], {
        cidadeInicial: null,
        cidadeDoDia: 'Lisboa',
        destinos: ['Lisboa'],
        cidadesLonge: ['Lisboa'],
      });
      expect(destinoListado.atividades.map((a) => a.title)).toEqual(['Castelo']);
    });

    it('cidade do dia declarada longe é ignorada na escolha da cidade do dia', () => {
      const r = normalizarDia([parada('Livraria Lello', 'Porto', '09:00')], {
        cidadeInicial: null,
        cidadeDoDia: 'Lisboa',
        destinos: ['Porto'],
        cidadesLonge: ['Lisboa'],
      });
      expect(r.cidadeFinal).toBe('Porto');
    });
  });
});
