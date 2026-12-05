import { describe, expect, it } from 'vitest';
import type { AtividadeValida } from './geracao-dia';
import {
  ajustarHorarios,
  cidadeFinalDoDia,
  cidadeNoHorario,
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
