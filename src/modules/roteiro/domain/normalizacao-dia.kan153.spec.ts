import { describe, expect, it } from 'vitest';
import type { AtividadeValida } from './geracao-dia';
import { garantirTransicoes, mesmaCidade, normalizarDia, paraMinutos } from './normalizacao-dia';

/**
 * KAN-153 (QA 10551): invariante das transições depois do teto e do ajuste de horários.
 *  1) a transição nunca é a última parada do dia;
 *  2) a chegada a um destino tem paradas nele no mesmo dia (senão passa para o início do dia seguinte);
 *  3) bate-volta só fica com paradas no destino depois dela.
 */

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

/** Lista as violações do invariante num dia já normalizado (vazio = ok). */
export function violacoes(dia: AtividadeValida[], teto?: number): string[] {
  const erros: string[] = [];
  if (dia.length > 0 && dia[dia.length - 1].transition) erros.push(`termina com transição (${dia[dia.length - 1].title})`);
  dia.forEach((t, i) => {
    if (!t.transition) return;
    const depois = dia.slice(i + 1);
    const ok = depois.some((p) => (!p.transition && mesmaCidade(p.city, t.toCity)) || (p.transition && mesmaCidade(p.fromCity, t.toCity)));
    if (!ok) erros.push(`«${t.title}» ${t.time} sem paradas em ${t.toCity} depois`);
    if (mesmaCidade(t.fromCity, t.toCity)) erros.push(`«${t.title}» ${t.time} não muda de cidade`);
  });
  if (teto && dia.filter((a) => !a.transition).length > teto) erros.push('acima do teto');
  for (let i = 1; i < dia.length; i += 1) {
    if (paraMinutos(dia[i].time) <= paraMinutos(dia[i - 1].time)) erros.push(`horário repetido/fora de ordem em ${dia[i].time}`);
  }
  return erros;
}

/** PRNG determinístico (mulberry32): as variações são reproduzíveis pelo seed. */
function prng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const hhmm = (m: number) => `${String(Math.floor(Math.min(m, 1439) / 60)).padStart(2, '0')}:${String(Math.min(m, 1439) % 60).padStart(2, '0')}`;

/**
 * Uma saída possível do modelo para um dia: N paradas na cidade de partida, talvez uma transição para
 * `outra` (bate-volta ou destino), M paradas lá (com ou sem nome, às vezes tarde demais para caber no dia),
 * às vezes volta sem transição, às vezes a IA põe a transição já no fim.
 */
export function saidaDoModelo(rand: () => number, partida: string, outra: string, rotulo: string): AtividadeValida[] {
  const lista: AtividadeValida[] = [];
  let t = 8 * 60 + Math.floor(rand() * 4) * 30;
  const nOrigem = Math.floor(rand() * 6);
  for (let i = 0; i < nOrigem; i += 1) {
    lista.push(parada(`${rotulo} ${partida} ${i}`, partida, hhmm(t), { locationName: rand() < 0.7 ? `${partida} lugar ${i}` : null, durationMinutes: 60 + Math.floor(rand() * 4) * 30 }));
    t += 60 + Math.floor(rand() * 4) * 30;
  }
  if (rand() < 0.8) {
    lista.push(transicao(partida, outra, hhmm(t), 60 + Math.floor(rand() * 5) * 30));
    t += 60 + Math.floor(rand() * 5) * 30;
    const nDestino = Math.floor(rand() * 4);
    if (rand() < 0.15) t = 23 * 60 + 15; // paradas que já não cabem no dia
    for (let i = 0; i < nDestino; i += 1) {
      lista.push(parada(`${rotulo} ${outra} ${i}`, outra, hhmm(t), { locationName: rand() < 0.5 ? `${outra} lugar ${i}` : null }));
      t += 60 + Math.floor(rand() * 3) * 30;
    }
    if (rand() < 0.2) lista.push(parada(`${rotulo} jantar ${partida}`, partida, hhmm(t)));
  }
  // A IA nem sempre manda em ordem.
  return rand() < 0.3 ? [...lista].reverse() : lista;
}

describe('KAN-153 (QA 10551) — invariante das transições', () => {
  describe('cenários exatos do QA', () => {
    it('Porto + Sintra, Tranquilo, dia 1: o teto corta Sintra e a «Transição para Sintra» 16:00 não fica solta', () => {
      const ia = [
        parada('Livraria Lello', 'Porto', '10:00'),
        parada('Torre dos Clérigos', 'Porto', '12:00'),
        parada('Café Majestic', 'Porto', '14:00'),
        transicao('Porto', 'Sintra', '16:00', 180),
        parada('Palácio da Pena', 'Sintra', '19:30', { locationName: null }),
        parada('Quinta da Regaleira', 'Sintra', '21:00', { locationName: null }),
      ];
      const r = normalizarDia(ia, { cidadeInicial: null, cidadeDoDia: 'Porto', destinos: ['Porto', 'Sintra'], teto: 3 });
      expect(r.atividades.map((a) => a.title)).toEqual(['Livraria Lello', 'Torre dos Clérigos', 'Café Majestic']);
      expect(r.removidas).toContain('Transição para Sintra');
      expect(violacoes(r.atividades, 3)).toEqual([]);
      // Regra 2: o viajante dorme no Porto; a chegada a Sintra vai para o início do dia em que ela acontece.
      expect(r.cidadeFinal).toBe('Porto');
      const dia3 = normalizarDia(
        [parada('Palácio da Pena', 'Sintra', '10:00'), parada('Quinta da Regaleira', 'Sintra', '13:00'), parada('Café Saudade', 'Sintra', '16:00')],
        { cidadeInicial: r.cidadeFinal, cidadeDoDia: 'Sintra', destinos: ['Porto', 'Sintra'], teto: 3 },
      );
      expect(dia3.atividades[0]).toMatchObject({ transition: true, fromCity: 'Porto', toCity: 'Sintra' });
      expect(violacoes(dia3.atividades, 3)).toEqual([]);
    });

    it('Lisboa 4 dias, Tranquilo, dia 3: «17:30 Transição para Sintra» sem paradas depois sai do dia', () => {
      const ia = [
        parada('Jardim Botânico da Ajuda', 'Lisbon', '09:00', { durationMinutes: 90 }),
        parada('Museu Calouste Gulbenkian', 'Lisbon', '12:30', { durationMinutes: 90 }),
        parada('Praça do Rossio', 'Lisbon', '15:30', { durationMinutes: 90 }),
        transicao('Lisbon', 'Sintra', '17:30', 90),
        parada('Palácio Nacional de Sintra', 'Sintra', '19:00', { locationName: null }),
      ];
      const r = normalizarDia(ia, { cidadeInicial: 'Lisboa', cidadeDoDia: 'Lisbon', destinos: ['Lisboa'], teto: 3 });
      expect(r.atividades.map((a) => a.title)).toEqual(['Jardim Botânico da Ajuda', 'Museu Calouste Gulbenkian', 'Praça do Rossio']);
      expect(violacoes(r.atividades, 3)).toEqual([]);
    });

    it('a saída final que o QA viu (transição como última parada) é corrigida pelo invariante', () => {
      const visto = [
        parada('Jardim Botânico da Ajuda', 'Lisbon', '09:00'),
        parada('Museu Calouste Gulbenkian', 'Lisbon', '12:30'),
        parada('Praça do Rossio', 'Lisbon', '15:30'),
        transicao('Lisbon', 'Sintra', '17:30', 90),
      ];
      expect(violacoes(visto)).not.toEqual([]);
      const r = garantirTransicoes(visto);
      expect(r.removidas).toEqual(['Transição para Sintra']);
      expect(violacoes(r.atividades)).toEqual([]);
    });

    it('as paradas de Sintra que passam das 23:30 saem no ajuste de horário e a transição sai junto', () => {
      const ia = [
        parada('Castelo', 'Lisboa', '09:00'),
        parada('Alfama', 'Lisboa', '12:00'),
        transicao('Lisboa', 'Sintra', '21:00', 150),
        parada('Pena', 'Sintra', '23:40'),
      ];
      const r = normalizarDia(ia, { cidadeInicial: 'Lisboa', cidadeDoDia: 'Lisboa', destinos: ['Lisboa'], teto: 6 });
      expect(r.atividades.map((a) => a.title)).toEqual(['Castelo', 'Alfama']);
    });

    it('mantém o que o QA aprovou: transição seguida das paradas do destino (Equilibrado)', () => {
      const ia = [
        parada('Lello', 'Porto', '09:00'),
        transicao('Porto', 'Sintra', '11:00', 180),
        parada('Palácio Nacional de Sintra', 'Sintra', '14:30'),
        parada('Quinta da Regaleira', 'Sintra', '16:30'),
      ];
      const r = normalizarDia(ia, { cidadeInicial: null, cidadeDoDia: 'Porto', destinos: ['Porto', 'Sintra'], teto: 6 });
      expect(r.atividades.map((a) => a.title)).toEqual(['Lello', 'Transição para Sintra', 'Palácio Nacional de Sintra', 'Quinta da Regaleira']);
      expect(r.cidadeFinal).toBe('Sintra');
    });

    it('«Transição para Porto» estando já no Porto (chegada adiada) não fica como transição que não muda nada', () => {
      const ia = [
        parada('Palácio Nacional de Sintra', 'Sintra', '09:00'),
        transicao('Sintra', 'Porto', '11:30', 180),
        parada('Estação de São Bento', 'Porto', '15:30'),
        parada('Ribeira', 'Porto', '16:45'),
      ];
      const r = normalizarDia(ia, { cidadeInicial: 'Porto', cidadeDoDia: 'Sintra', destinos: ['Porto', 'Sintra'], teto: 3 });
      expect(r.atividades.every((a) => !a.transition)).toBe(true);
      expect(r.atividades.map((a) => a.city)).toEqual(['Porto', 'Porto']);
    });
  });

  describe('garantirTransicoes', () => {
    it('cadeia Lisboa→Sintra→Cascais com paradas só em Cascais: a primeira fica (leva à seguinte)', () => {
      const dia = [parada('A', 'Lisboa', '09:00'), transicao('Lisboa', 'Sintra', '10:00'), transicao('Sintra', 'Cascais', '13:00'), parada('B', 'Cascais', '16:00')];
      expect(garantirTransicoes(dia).atividades).toHaveLength(4);
    });
    it('duas transições no fim saem as duas', () => {
      const dia = [parada('A', 'Lisboa', '09:00'), transicao('Lisboa', 'Sintra', '10:00'), transicao('Sintra', 'Cascais', '13:00')];
      expect(garantirTransicoes(dia).atividades.map((a) => a.title)).toEqual(['A']);
    });
    it('é idempotente', () => {
      const dia = [parada('A', 'Lisboa', '09:00'), transicao('Lisboa', 'Sintra', '10:00'), parada('B', 'Lisboa', '13:00')];
      const uma = garantirTransicoes(dia).atividades;
      expect(garantirTransicoes(uma).atividades).toEqual(uma);
      expect(uma.map((a) => a.title)).toEqual(['A', 'B']);
    });
  });

  describe('propriedade: nenhuma saída do modelo viola as regras', () => {
    const cenarios = [
      { nome: 'Porto + Sintra (destinos), Tranquilo', partida: 'Porto', outra: 'Sintra', destinos: ['Porto', 'Sintra'], teto: 3 },
      { nome: 'Porto + Sintra (destinos), Equilibrado', partida: 'Porto', outra: 'Sintra', destinos: ['Porto', 'Sintra'], teto: 6 },
      { nome: 'Lisboa só, bate-volta Sintra, Tranquilo', partida: 'Lisbon', outra: 'Sintra', destinos: ['Lisboa'], teto: 3 },
      { nome: 'Lisboa só, bate-volta Cascais, Equilibrado', partida: 'Lisboa', outra: 'Cascais', destinos: ['Lisboa'], teto: 6 },
      { nome: 'Lisboa + Porto (troca de destino), Tranquilo', partida: 'Lisboa', outra: 'Porto', destinos: ['Lisboa', 'Porto'], teto: 3 },
    ];
    const VARIACOES = 400;
    for (const c of cenarios) {
      it(`${c.nome}: ${VARIACOES} variações`, () => {
        const rand = prng(153 + c.teto * 7 + c.outra.length);
        for (let v = 0; v < VARIACOES; v += 1) {
          const ia = saidaDoModelo(rand, c.partida, c.outra, `v${v}`);
          const inicial = rand() < 0.5 ? null : c.partida;
          const r = normalizarDia(ia, { cidadeInicial: inicial, cidadeDoDia: c.partida, destinos: c.destinos, teto: c.teto });
          const erros = violacoes(r.atividades, c.teto);
          expect(erros, `variação ${v}: ${JSON.stringify(ia.map((a) => [a.time, a.title, a.city]))}`).toEqual([]);
          // Regra 2: se o dia acaba noutro destino, é porque há paradas lá depois da transição.
          if (!mesmaCidade(r.cidadeFinal, inicial ?? c.partida) && r.cidadeFinal) {
            const ultima = r.atividades[r.atividades.length - 1];
            expect(ultima.transition).toBe(false);
            expect(mesmaCidade(ultima.city, r.cidadeFinal)).toBe(true);
          }
        }
      });
    }
  });
});
