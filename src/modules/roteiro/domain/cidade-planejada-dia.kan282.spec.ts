import { describe, expect, it } from 'vitest';
import { completarComCatalogoDaCidade, restringirACidadeDoDia } from './cidade-planejada-dia';
import type { AtividadeValida } from './geracao-dia';

const a = (time: string, title: string, city: string, extra: Partial<AtividadeValida> = {}): AtividadeValida => ({
  time, title, description: null, city, style: 'atividades', durationMinutes: 60, estimatedCost: null, tips: [],
  locationName: title, locationAddress: null, locationLat: null, locationLng: null, transition: false, fromCity: null, toCity: null, transportMode: null, ...extra,
});
const DEST = ['Lisboa', 'Porto', 'Paris'];

describe('KAN-282 r2 — restringirACidadeDoDia', () => {
  it('tira paradas de outro destino e transições que não levam à cidade do dia', () => {
    const r = restringirACidadeDoDia(
      [a('09:00', 'Belém', 'Lisboa'), a('12:00', 'Transição para Porto', 'Lisboa', { transition: true, fromCity: 'Lisboa', toCity: 'Porto' }), a('16:00', 'Ribeira', 'Porto')],
      { cidadeDoDia: 'Lisboa', cidadeInicial: 'Lisboa', destinos: DEST },
    );
    expect(r.atividades.map((x) => x.title)).toEqual(['Belém']);
    expect(r.removidas).toEqual(['Transição para Porto', 'Ribeira']);
  });
  it('dia de troca: a transição vem antes das paradas e é criada se a IA não mandou', () => {
    const r = restringirACidadeDoDia([a('10:00', 'Ribeira', 'Porto'), a('09:00', 'Alfama', 'Lisboa')], {
      cidadeDoDia: 'Porto', cidadeInicial: 'Lisboa', destinos: DEST,
    });
    expect(r.atividades[0]).toMatchObject({ transition: true, fromCity: 'Lisboa', toCity: 'Porto', time: '08:00' });
    expect(r.atividades.slice(1).map((x) => x.title)).toEqual(['Ribeira']);
  });
  it('mantém passeio de um dia fora dos destinos (Sintra num dia de Lisboa)', () => {
    const r = restringirACidadeDoDia([a('09:00', 'Pena', 'Sintra')], { cidadeDoDia: 'Lisboa', cidadeInicial: 'Lisboa', destinos: DEST });
    expect(r.atividades.map((x) => x.title)).toEqual(['Pena']);
  });
});

describe('KAN-282 r2 — completarComCatalogoDaCidade', () => {
  const cat = (cidade: string, n: number) => Array.from({ length: n }, (_, i) => ({ title: `${cidade} ${i}`, cityName: cidade }));
  it('completa até o teto só com lugares da cidade do dia, sem repetir dias anteriores', () => {
    const r = completarComCatalogoDaCidade([a('09:00', 'Lisboa 0', 'Lisboa')], {
      cidadeDoDia: 'Lisboa', teto: 10, catalogo: [...cat('Porto', 20), ...cat('Lisboa', 20)], titulosUsados: ['Lisboa 1'],
    });
    const reais = r.atividades.filter((x) => !x.transition);
    expect(reais).toHaveLength(10);
    expect(reais.every((x) => x.city === 'Lisboa' && x.title.startsWith('Lisboa'))).toBe(true);
    expect(reais.map((x) => x.title)).not.toContain('Lisboa 1');
    expect(new Set(reais.map((x) => x.time)).size).toBe(10);
  });
  it('catálogo curto: reparte entre os dias da cidade e nunca completa com outra cidade', () => {
    const r = completarComCatalogoDaCidade([], { cidadeDoDia: 'Paris', teto: 10, catalogo: [...cat('Lisboa', 50), ...cat('Paris', 6)], titulosUsados: [], diasRestantesNaCidade: 2 });
    expect(r.adicionadas).toEqual(['Paris 0', 'Paris 1', 'Paris 2']);
  });
  it('dia já no teto não muda', () => {
    const cheio = Array.from({ length: 6 }, (_, i) => a(`0${i + 8}:00`, `X${i}`, 'Porto'));
    expect(completarComCatalogoDaCidade(cheio, { cidadeDoDia: 'Porto', teto: 6, catalogo: cat('Porto', 5), titulosUsados: [] }).adicionadas).toEqual([]);
  });
});
