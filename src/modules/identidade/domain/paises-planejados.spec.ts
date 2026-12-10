import { describe, expect, it } from 'vitest';
import { agruparPaisesPlanejados } from './paises-planejados';

describe('agruparPaisesPlanejados (KAN-327)', () => {
  it('junta todas as cidades e datas de cada país, na ordem da consulta', () => {
    const paises = agruparPaisesPlanejados([
      { pais_id: 'it', nome: 'Itália', iso2: 'IT', cidade: 'Roma', chegada: '2026-12-12', saida: '2026-12-15' },
      { pais_id: 'it', nome: 'Itália', iso2: 'IT', cidade: 'Milão', chegada: '2027-02-06', saida: new Date('2027-02-09T00:00:00.000Z') },
      { pais_id: 'ch', nome: 'Suíça', iso2: 'CH', cidade: 'Zürich', chegada: '2027-02-06', saida: '2027-02-09' },
      { pais_id: 'fr', nome: 'França', iso2: ' FR ', cidade: '  ', chegada: null, saida: null },
    ]);

    expect(paises).toEqual([
      {
        paisId: 'it',
        nome: 'Itália',
        iso2: 'IT',
        cidades: [
          { nome: 'Roma', chegada: '2026-12-12', saida: '2026-12-15' },
          { nome: 'Milão', chegada: '2027-02-06', saida: '2027-02-09' },
        ],
      },
      {
        paisId: 'ch',
        nome: 'Suíça',
        iso2: 'CH',
        cidades: [{ nome: 'Zürich', chegada: '2027-02-06', saida: '2027-02-09' }],
      },
      { paisId: 'fr', nome: 'França', iso2: 'FR', cidades: [] },
    ]);
  });
});
