import { describe, expect, it } from 'vitest';
import {
  NAO_INFORMADO,
  boasVindas,
  companhia,
  dataBr,
  duracaoEmDias,
  historicoNoTeto,
  instrucaoIdioma,
  montarSystemPrompt,
  orcamentoComMoeda,
  primeiroNome,
  resumoConversa,
} from './contexto-maya';
import { tipoDaViagem } from '../application/maya.use-case';

const dados = {
  titulo: 'Lisboa',
  destinos: ['Lisboa'],
  origem: null,
  inicio: '2027-03-12',
  fim: '2027-03-16',
  duracaoDias: null,
  adultos: 2,
  criancas: 1,
  orcamento: 2000,
  moeda: 'BRL',
  estilo: null,
  transporte: null,
  objetivo: null,
  tipo: null,
  paradas: [],
};

describe('contexto da Maya (KAN-197)', () => {
  it('datas dd/mm/aaaa e duração inclusiva; sem datas usa duration_days', () => {
    expect(dataBr('2027-03-12')).toBe('12/03/2027');
    expect(dataBr(null)).toBe(NAO_INFORMADO);
    expect(duracaoEmDias(dados)).toBe(5);
    expect(duracaoEmDias({ inicio: null, fim: null, duracaoDias: 7 })).toBe(7);
    expect(duracaoEmDias({ inicio: null, fim: null, duracaoDias: null })).toBeNull();
  });

  it('companhia, orçamento com moeda e vazios', () => {
    expect(companhia(2, 1)).toBe('2 adultos e 1 criança (3 pessoas no total)');
    expect(companhia(1, 0)).toBe('1 adulto (1 pessoa no total)');
    expect(companhia(null, null)).toBe(NAO_INFORMADO);
    expect(orcamentoComMoeda(2000, 'BRL')).toMatch(/R\$\s?2\.000,00/);
    expect(orcamentoComMoeda(null, 'BRL')).toBe(NAO_INFORMADO);
  });

  it('resumo: primeira mensagem; senão últimas 5 com 100 caracteres', () => {
    expect(resumoConversa([])).toBe('Esta é a primeira mensagem da conversa.');
    const h = Array.from({ length: 7 }, (_, k) => ({ role: (k % 2 ? 'assistant' : 'user') as 'user' | 'assistant', content: `${k}`.repeat(150) }));
    const r = resumoConversa(h);
    expect(r.split('\n')).toHaveLength(6);
    expect(r).not.toContain('- Usuário: 0');
    expect(r).toContain(`- Usuário: ${'6'.repeat(100)}...`);
  });

  it('system prompt sem viagem tem resumo e idioma; idioma desconhecido cai em pt-BR', () => {
    const s = montarSystemPrompt('P', null, [], 'fr');
    expect(s).toContain('RESUMO DA CONVERSA:\nEsta é a primeira mensagem da conversa.');
    expect(s).toContain(instrucaoIdioma('pt-BR'));
    expect(instrucaoIdioma('es')).toContain('espanhol');
  });

  it('teto: mantém tudo se couber; nunca corta a atual', () => {
    const h = [{ role: 'user' as const, content: 'a' }, { role: 'assistant' as const, content: 'b' }];
    expect(historicoNoTeto('s', h, 'c')).toEqual(h);
    expect(historicoNoTeto('s'.repeat(40_000), h, 'c')).toEqual([]);
    expect(historicoNoTeto('s', Array.from({ length: 15 }, () => h[0]), 'c')).toHaveLength(10);
  });

  it('boas-vindas: primeiro nome; sem nome não deixa vírgula solta', () => {
    expect(primeiroNome('  Ana  Maria ')).toBe('Ana');
    expect(boasVindas('pt-BR', null).endsWith('Conte comigo!')).toBe(true);
    expect(boasVindas('en-US', 'Bob').endsWith('Count on me, Bob!')).toBe(true);
  });

  it('tipo nacional/internacional pelo país do usuário', () => {
    expect(tipoDaViagem('br', ['br', 'br'])).toBe('nacional');
    expect(tipoDaViagem('br', ['br', 'pt'])).toBe('internacional');
    expect(tipoDaViagem('br', ['br', null])).toBeNull();
    expect(tipoDaViagem(null, ['pt'])).toBeNull();
  });
});
