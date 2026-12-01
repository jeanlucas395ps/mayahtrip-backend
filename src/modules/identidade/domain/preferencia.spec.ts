import { describe, expect, it } from 'vitest';
import { aplicarEscolha, idiomaDoPais, moedaDoLugar, modoDe, PreferenciaGravada, refletir } from './preferencia';

const exibicao = new Set(['BRL', 'USD', 'GBP', 'CAD', 'AUD', 'EUR', 'MXN', 'CHF', 'CNY', 'JPY']);

const atual: PreferenciaGravada = {
  userId: 'id-1',
  segueIdioma: true,
  idioma: 'pt-BR',
  segueMoeda: true,
  moeda: 'BRL',
  fuso: null,
};

describe('preferência de idioma e moeda', () => {
  it('usa a tabela de países e cai em pt-BR e BRL fora dela', () => {
    expect(idiomaDoPais('PT')).toBe('pt-BR');
    expect(idiomaDoPais('gb')).toBe('en');
    expect(idiomaDoPais('MX')).toBe('es');
    expect(idiomaDoPais('JP')).toBe('pt-BR');
    expect(idiomaDoPais(null)).toBe('pt-BR');
    expect(moedaDoLugar('jpy', exibicao)).toBe('JPY');
    expect(moedaDoLugar('NOK', exibicao)).toBe('BRL');
    expect(moedaDoLugar(null, exibicao)).toBe('BRL');
  });

  it('respeita a escolha explícita e deixa a localização só no que continua seguindo', () => {
    const escolhida = aplicarEscolha(atual, { idioma: 'en', moeda: 'jpy' }, exibicao);
    const refletida = refletir(escolhida, { pais: 'PT', paisNome: 'Portugal', cidade: 'Lisboa', moeda: 'EUR', fuso: 'Europe/Lisbon' }, exibicao);

    expect(refletida.idioma).toBe('en');
    expect(refletida.moeda).toBe('JPY');
    expect(refletida.segueIdioma).toBe(false);
    expect(refletida.fuso).toBe('Europe/Lisbon');
    expect(modoDe(refletida)).toBe('personalizado');

    const deVolta = refletir(
      aplicarEscolha(refletida, { idioma: 'localizacao' }, exibicao),
      { pais: 'PT', paisNome: 'Portugal', cidade: 'Lisboa', moeda: 'EUR', fuso: 'Europe/Lisbon' },
      exibicao,
    );
    expect(deVolta.idioma).toBe('pt-BR');
    expect(deVolta.moeda).toBe('JPY');
    expect(deVolta.segueIdioma).toBe(true);
    expect(deVolta.segueMoeda).toBe(false);
  });
});

describe('escolhas inválidas e atalhos', () => {
  it('idioma fora dos três oficiais e moeda fora da lista de exibição são recusados com o motivo', () => {
    expect(() => aplicarEscolha(atual, { idioma: 'fr' }, exibicao)).toThrowError(expect.objectContaining({ name: 'PreferenciaInvalidaError', motivo: 'idioma' }));
    expect(() => aplicarEscolha(atual, { moeda: 'XYZ' }, exibicao)).toThrowError(expect.objectContaining({ name: 'PreferenciaInvalidaError', motivo: 'moeda' }));
  });

  it('valor ausente ou em branco mantém o que já estava gravado', () => {
    const personalizada = { ...atual, segueIdioma: false, idioma: 'es' as const, segueMoeda: false, moeda: 'USD' };
    expect(aplicarEscolha(personalizada, {}, exibicao)).toEqual(personalizada);
    expect(aplicarEscolha(personalizada, { idioma: '  ', moeda: '' }, exibicao)).toEqual(personalizada);
  });

  it('"localizacao" volta a seguir o lugar sem mexer no valor gravado, para idioma e moeda', () => {
    const personalizada = { ...atual, segueIdioma: false, idioma: 'es' as const, segueMoeda: false, moeda: 'USD' };
    const voltou = aplicarEscolha(personalizada, { idioma: 'localizacao', moeda: 'localizacao' }, exibicao);
    expect(voltou).toMatchObject({ segueIdioma: true, idioma: 'es', segueMoeda: true, moeda: 'USD' });
    expect(modoDe(voltou)).toBe('localizacao');
  });

  it('sem lugar conhecido, quem segue a localização cai em pt-BR/BRL e o fuso gravado é mantido', () => {
    const refletida = refletir({ ...atual, fuso: 'America/Sao_Paulo' }, null, exibicao);
    expect(refletida).toMatchObject({ idioma: 'pt-BR', moeda: 'BRL', fuso: 'America/Sao_Paulo' });
  });
});
