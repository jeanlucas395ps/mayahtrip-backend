import { describe, expect, it } from 'vitest';
import {
  MIN_ATIVIDADES_POR_DIA,
  completarAteMinimo,
  contarAtividadesReais,
  juntarAtividades,
  mensagemDeComplemento,
  ContextoDia,
  datasCorridas,
  dicaDisneyland,
  diaExcursaoDedicada,
  fallbackDiaLivre,
  filtrarTitulosRepetidos,
  montarDadosDoDia,
  montarMensagensDoDia,
  parseRespostaDia,
  payloadTemDistribuicaoFixa,
  validarAtividade,
  eParadaTransicao,
} from './geracao-dia';

const ctx = (extra: Partial<ContextoDia> = {}): ContextoDia => ({
  trip: {
    title: 'Paris e Roma',
    description: 'férias',
    destinations: ['Paris', 'Roma'],
    adultCount: 2,
    childCount: 0,
    budget: 3000,
    budgetCurrency: 'EUR',
  },
  day: { dayNumber: 3, date: '2026-06-03', isFirstDay: false, isLastDay: false },
  totalDays: 5,
  previousDaysSummary: [
    { dayNumber: 1, titles: ['Louvre', 'Café de Flore'] },
    { dayNumber: 2, titles: ['Torre Eiffel'] },
  ],
  notes: '',
  pace: 'equilibrado',
  ...extra,
});

describe('geracao-dia', () => {
  it('AC-O3: aceita JSON dentro de cerca ```json e rejeita texto inválido', () => {
    const cerca = 'Claro!\n```json\n{"city":"Paris","activities":[{"time":"09:00","title":"Louvre","city":"Paris","estimated_cost":0}]}\n```';
    const lido = parseRespostaDia(cerca);
    expect(lido.city).toBe('Paris');
    expect(lido.activities).toHaveLength(1);
    expect(() => parseRespostaDia('isto não é json')).toThrow(/JSON inválido/);
    expect(() => parseRespostaDia('{"ok":true}')).toThrow(/activities/);
  });

  it('valida horário, título, custo e coordenadas; descarta inválidos', () => {
    const city = 'Paris';
    expect(validarAtividade({ time: '9:00', title: 'A', city }, city)).toBeNull();
    expect(validarAtividade({ time: '09:00', title: '  ', city }, city)).toBeNull();
    expect(validarAtividade({ time: '09:00', title: 'A', city, estimated_cost: -1 }, city)).toBeNull();
    expect(validarAtividade({ time: '09:00', title: 'A', city, location: { coordinates: { lat: 'x', lng: 1 } } }, city)).toBeNull();
    // KAN-335: estimated_cost = 0 → null (nunca "Grátis" por default)
    expect(validarAtividade({ time: '09:00', title: 'Museu Nacional', city }, city)).toMatchObject({ estimatedCost: null });
    expect(validarAtividade({ time: '09:00', title: 'Museu Nacional', city, estimated_cost: 0 }, city)).toMatchObject({ estimatedCost: null });
    const ok = validarAtividade(
      {
        time: '14:30',
        title: 'Musée d\'Orsay',
        city: 'Paris',
        description: 'Arte.',
        duration: '2h30m',
        estimated_cost: 16,
        style: 'atividades',
        tips: ['Compre online'],
        location: { name: 'Orsay', address: 'Rue de Lille', coordinates: { lat: 48.86, lng: 2.32 } },
      },
      'Paris',
    );
    expect(ok).toMatchObject({ time: '14:30', durationMinutes: 150, estimatedCost: 16, locationLat: 48.86, city: 'Paris' });
  });

  it('AC-O2 / payload: inclui destinos e pede transição, sem day_distribution_hint', () => {
    const msgs = montarMensagensDoDia(ctx());
    const texto = msgs.map((m) => m.content).join('\n');
    expect(payloadTemDistribuicaoFixa(texto)).toBe(false);
    expect(texto).not.toMatch(/day_distribution_hint/);
    expect(texto).toContain('Paris, Roma');
    expect(texto).toMatch(/transição/i);
    expect(texto).toContain('previous_days_summary');
    const corpo = montarDadosDoDia(ctx());
    expect(corpo).not.toHaveProperty('day_distribution_hint');
    expect(corpo.day).toMatchObject({ day_number: 3, date: '2026-06-03' });
    expect(corpo.context.previous_days_summary).toEqual([
      { day_number: 1, titles: ['Louvre', 'Café de Flore'] },
      { day_number: 2, titles: ['Torre Eiffel'] },
    ]);
  });

  it('AC-O4: previous_days_summary no payload e títulos anteriores são filtrados', () => {
    const corpo = montarDadosDoDia(ctx({ day: { dayNumber: 3, date: '2026-06-03', isFirstDay: false, isLastDay: false } }));
    expect(corpo.context.previous_days_summary.map((d: { titles: string[] }) => d.titles).flat()).toEqual([
      'Louvre',
      'Café de Flore',
      'Torre Eiffel',
    ]);
    const geradas = [
      validarAtividade({ time: '09:00', title: 'Louvre', city: 'Paris' }, 'Paris')!,
      validarAtividade({ time: '11:00', title: 'torre  eiffel', city: 'Paris' }, 'Paris')!,
      validarAtividade({ time: '15:00', title: 'Panteão', city: 'Paris' }, 'Paris')!,
    ];
    expect(filtrarTitulosRepetidos(geradas, ['Louvre', 'Café de Flore', 'Torre Eiffel']).map((a) => a.title)).toEqual([
      'Panteão',
    ]);
  });

  it('AC-O1 / datas corridas a partir de start_date', () => {
    expect(datasCorridas('2026-06-01', 5)).toEqual([
      '2026-06-01',
      '2026-06-02',
      '2026-06-03',
      '2026-06-04',
      '2026-06-05',
    ]);
  });

  it('AC-D1: hint de Disneyland só no dia dedicado (4 dias → dia 2)', () => {
    expect(diaExcursaoDedicada(4)).toBe(2);
    expect(dicaDisneyland('dia inteiro na Disneyland', 2, 4)).toMatch(/FOCO OBRIGATÓRIO.*Disneyland/i);
    expect(dicaDisneyland('dia inteiro na Disneyland', 1, 4)).toBeNull();
    expect(dicaDisneyland('só museus', 2, 4)).toBeNull();
    const msgs = montarMensagensDoDia(
      ctx({
        notes: 'Queremos um dia inteiro na Disneyland',
        totalDays: 4,
        day: { dayNumber: 2, date: '2026-06-02', isFirstDay: false, isLastDay: false },
      }),
    );
    expect(msgs[0].content).toMatch(/FOCO OBRIGATÓRIO/);
  });

  it('fallback Dia livre preenche cidade e horário', () => {
    expect(fallbackDiaLivre('Roma', 'Roma')[0]).toMatchObject({ title: 'Dia livre', time: '09:00', city: 'Roma' });
  });

  it('reconhece atividade de transição', () => {
    const t = validarAtividade(
      {
        time: '11:00',
        title: 'TGV Paris → Roma',
        type: 'transition',
        from_city: 'Paris',
        to_city: 'Roma',
        mode: 'train',
        duration: '4h',
        estimated_cost: 80,
      },
      'Paris',
    );
    expect(t).toMatchObject({ transition: true, style: 'transporte', fromCity: 'Paris', toCity: 'Roma', city: 'Paris' });
  });

  it('KAN-192 retrabalho: prompt pede location.name real e proíbe atividades genéricas', () => {
    const texto = montarMensagensDoDia(ctx())[0].content;
    expect(texto).toContain('location.name é o nome próprio e real');
    expect(texto).toContain('Não crie atividades genéricas');
  });

  describe('transição (KAN-194 retrabalho AC-O2)', () => {
    it('from_city ≠ to_city vira transição mesmo sem type e com style de passeio', () => {
      const t = validarAtividade(
        { time: '08:00', title: 'Transição para Porto', style: 'atividades', from_city: 'Lisboa', to_city: 'Porto' },
        'Lisboa',
      );
      expect(t).toMatchObject({ transition: true, style: 'transporte', fromCity: 'Lisboa', toCity: 'Porto' });
    });
    it('mesma cidade (com/sem acento) ou sem origem/destino não é transição', () => {
      expect(validarAtividade({ time: '09:00', title: 'Passeio', from_city: 'Lisboa', to_city: 'lisboa' }, 'Lisboa')).toMatchObject({ transition: false });
      expect(validarAtividade({ time: '09:00', title: 'Check-in no Hotel em Lisboa', style: 'transporte' }, 'Lisboa')).toMatchObject({ transition: false });
    });
    it('eParadaTransicao: style transporte com origem/destino, ou cidades diferentes', () => {
      expect(eParadaTransicao({ style: 'transporte', from_city: 'Lisboa', to_city: 'Porto' })).toBe(true);
      expect(eParadaTransicao({ style: 'atividades', from_city: 'Lisboa', to_city: 'Porto' })).toBe(true);
      expect(eParadaTransicao({ style: 'atividades', from_city: 'São Paulo', to_city: 'Sao Paulo' })).toBe(false);
      expect(eParadaTransicao({ style: 'transporte', from_city: null, to_city: 'Porto' })).toBe(false);
    });
  });

  describe('mínimo por dia (KAN-191 retrabalho AC-O1)', () => {
    const a = (title: string, time: string, transition = false) =>
      ({ ...completarAteMinimo([], 'X', 0)[0], ...{ time, title, transition, city: 'Lisboa', style: transition ? 'transporte' : 'atividades' } }) as never;
    it('prompt pede o mínimo de atividades não-transição', () => {
      const msgs = montarMensagensDoDia(ctx());
      expect(msgs[0].content).toContain(`no mínimo ${MIN_ATIVIDADES_POR_DIA} atividades`);
    });
    it('conta só não-transição, junta sem repetir e completa até 3 em horários livres', () => {
      const atuais = [a('Castelo', '09:00'), a('Comboio', '13:00', true)];
      expect(contarAtividadesReais(atuais)).toBe(1);
      const juntas = juntarAtividades(atuais, [a('castelo', '11:00'), a('Belém', '08:00'), a('Alfama', '16:00')], ['Belém']);
      expect(juntas.map((x: { title: string }) => x.title)).toEqual(['Castelo', 'Comboio', 'Alfama']);
      const cheias = completarAteMinimo(juntas, 'Lisboa');
      expect(contarAtividadesReais(cheias)).toBe(3);
      expect(cheias.filter((x: { title: string }) => x.title.startsWith('Tempo livre em Lisboa'))).toHaveLength(1);
      expect(new Set(cheias.map((x: { time: string }) => x.time)).size).toBe(cheias.length);
      expect(mensagemDeComplemento(juntas, ['Belém'])).toMatch(/pelo menos 1 atividade/);
      expect(mensagemDeComplemento(juntas, ['Belém'])).toContain('Belém');
    });
  });
});
