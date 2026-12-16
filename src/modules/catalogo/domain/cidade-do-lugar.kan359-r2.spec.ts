import { describe, expect, it } from 'vitest';
import { enderecoCitaCidade, escolherCidadeDoLugar } from './cidade-do-lugar';
import { localizarCidadesDaPagina } from '../application/catalogo.use-case';

const lisboa = { id: 'lis', name: 'Lisbon', canonico: 'Lisbon', latitude: 38.7167, longitude: -9.1333, isRelevant: false };
const amadora = { id: 'ama', name: 'Amadora', canonico: 'Amadora', latitude: 38.7538, longitude: -9.2308, isRelevant: false };
const TORRE = { lat: 38.6916, lng: -9.216 };

describe('KAN-359 QA 11094: cidade sem depender só de is_relevant', () => {
  it('o endereço do Google cita a cidade (canónico, pt-BR ou es, sem acento)', () => {
    expect(enderecoCitaCidade('Av. Brasília, 1400-038 Lisboa, Portugal', lisboa)).toBe(true);
    expect(enderecoCitaCidade('Piazza del Colosseo, 1, 00184 Roma RM, Italy', { name: 'Rome' })).toBe(true);
    expect(enderecoCitaCidade('Av. Brasília, 1400-038 Lisboa, Portugal', amadora)).toBe(false);
    expect(enderecoCitaCidade('Rua X, Romania', { name: 'Rome' })).toBe(false);
    expect(enderecoCitaCidade(null, lisboa)).toBe(false);
  });

  it('Torre de Belém fica em Lisboa mesmo com is_relevant=false na Lisbon (endereço do Google)', () => {
    const escolhida = escolherCidadeDoLugar(TORRE.lat, TORRE.lng, [amadora, lisboa], 'Av. Brasília, 1400-038 Lisboa, Portugal');
    expect(escolhida?.id).toBe('lis');
  });

  it('sem endereço e sem relevância, continua pelo centro mais próximo', () => {
    expect(escolherCidadeDoLugar(TORRE.lat, TORRE.lng, [amadora, lisboa])?.id).toBe('ama');
  });

  it('lista: «Rome» vira «Roma» em pt-BR e es (itens do Google e página em cache); en mantém', () => {
    const pagina = {
      items: [{ id: 'g1', name: 'Colosseo', cityName: 'Rome' }, { id: 'g2', name: 'X', cityName: null }],
      total: 2,
      page: 1,
      pageSize: 50,
    } as never;
    const pt = localizarCidadesDaPagina(pagina, 'pt-BR') as { items: { cityName: string | null }[] };
    expect(pt.items.map((i) => i.cityName)).toEqual(['Roma', null]);
    const es = localizarCidadesDaPagina(pagina, 'es') as { items: { cityName: string | null }[] };
    expect(es.items[0].cityName).toBe('Roma');
    const en = localizarCidadesDaPagina(pagina, 'en') as { items: { cityName: string | null }[] };
    expect(en.items[0].cityName).toBe('Rome');
  });
});
