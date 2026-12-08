import { describe, expect, it } from 'vitest';
import { estabilizarMarkdown, formatarRespostaMaya, sanitizarMarkdown, tituloAutomatico } from './maya-format';

describe('KAN-240 formatação da Maya', () => {
  it('1 fecha negrito aberto', () => {
    const s = sanitizarMarkdown('O melhor bairro é **Alfama');
    expect(s).toBe('O melhor bairro é **Alfama**');
    expect(s.match(/\*\*/g)).toHaveLength(2);
  });

  it('2 remove linha só de símbolos', () => {
    expect(sanitizarMarkdown('###\nDicas para o Porto\n***')).toBe('Dicas para o Porto');
  });

  it('3 mantém negrito e itálico sem asterisco solto', () => {
    const s = sanitizarMarkdown('***Importante:*** leve guarda-chuva');
    expect(s).toContain('Importante:');
    expect(s).not.toMatch(/(^|\s)\*\*\*(\s|$)/);
  });

  it('4 unifica marcadores e limita o aninhamento', () => {
    const s = sanitizarMarkdown('- Manhã\n  * Pastéis de Belém\n  1. Mosteiro\n- Tarde\n+ Miradouro');
    expect(s).toContain('- Manhã');
    expect(s).toContain('  - Pastéis de Belém');
    expect(s).toContain('  1. Mosteiro');
    expect(s).toContain('- Miradouro');
    expect(s).not.toContain('+ ');
    expect(s).not.toContain('* ');
  });

  it('5 renumera a lista', () => {
    expect(sanitizarMarkdown('1. Chegada\n1. Check-in\n3. Jantar')).toBe('1. Chegada\n2. Check-in\n3. Jantar');
  });

  it('6 conserva tabela válida', () => {
    const s = sanitizarMarkdown('| Dia | Cidade |\n| --- | --- |\n| 1 | Lisboa |\n| 2 | Porto |');
    expect(s).toContain('| Dia | Cidade |');
    expect(s).toContain('| 2 | Porto |');
  });

  it('7 tabela malformada vira lista', () => {
    const s = sanitizarMarkdown('| Dia | Cidade |\n| 1 | Lisboa | Porto |');
    expect(s).toBe('• Dia 1 — Lisboa — Porto');
    expect(s).not.toContain('|');
  });

  it('8 e 9 fecham bloco de código', () => {
    expect(sanitizarMarkdown('```\nmetro: linha azul\n```')).toContain('metro: linha azul');
    const aberto = sanitizarMarkdown('```\nlinha 1\nlinha 2');
    expect(aberto.startsWith('```')).toBe(true);
    expect(aberto.trimEnd().endsWith('```')).toBe(true);
    expect(aberto).toContain('linha 2');
  });

  it('10 e 11 links: javascript some, https fica', () => {
    expect(sanitizarMarkdown('[clique aqui](javascript:alert(1))')).toBe('clique aqui');
    expect(sanitizarMarkdown('Veja o [site oficial](https://www.example.com)')).toBe(
      'Veja o [site oficial](https://www.example.com)',
    );
    expect(sanitizarMarkdown('[x](data:text/html,hi)')).toBe('x');
  });

  it('12 remove HTML e o script inteiro', () => {
    expect(sanitizarMarkdown('Olá <b>viajante</b> <script>alert(1)</script>')).toBe('Olá viajante');
  });

  it('13 streaming não mostra ** aberto', () => {
    expect(estabilizarMarkdown('Recomendo **Alfa')).toBe('Recomendo Alfa');
    expect(estabilizarMarkdown('Recomendo **Alfa')).not.toContain('**');
    expect(estabilizarMarkdown('Recomendo **Alfama** pela manhã')).toContain('**Alfama**');
  });

  it('14 bloco JSON inválido não vaza e 15 bloco válido fica nos blocks', () => {
    const ruim = formatarRespostaMaya('Veja estes lugares.\n```maya-blocks\n{"v":1,"blocks":[{"type":"place",}]}\n```');
    expect(ruim.content).toBe('Veja estes lugares.');
    expect(ruim.blocoInvalido).toBe(true);
    expect(ruim.content).not.toContain('maya-blocks');
    const bom = formatarRespostaMaya(
      'Ótima escolha.\n```maya-blocks\n{"v":1,"blocks":[{"type":"place","placeId":"p1","name":"Torre de Belém"}]}\n```',
    );
    expect(bom.content).toBe('Ótima escolha.');
    expect(bom.blocks).toEqual([{ type: 'place', placeId: 'p1', name: 'Torre de Belém' }]);
  });

  it('16 limita emojis a 3 e cola os repetidos', () => {
    expect(sanitizarMarkdown('✨✨✨ Boa viagem! 🎉🎉 Vamos lá 😍🔥🚀')).toBe('✨ Boa viagem! 🎉 Vamos lá 😍');
  });

  it('17 título longo ou profundo vira negrito', () => {
    const longo = `##### Um título muito longo que passa de oitenta caracteres e continua por mais um bom tempo até ficar enorme`;
    const s = sanitizarMarkdown(longo);
    expect(s.startsWith('**')).toBe(true);
    expect(s).not.toContain('#');
  });

  it('18 normaliza CRLF e linhas em branco', () => {
    expect(sanitizarMarkdown('Linha 1\r\n\r\n\r\n\r\nLinha 2   \r\n')).toBe('Linha 1\n\nLinha 2');
  });

  it('19 só símbolos vira fallback', () => {
    const r = formatarRespostaMaya('***\n\n###');
    expect(r.fallback).toBe(true);
    expect(r.content).toBe('Não consegui montar a resposta. Tentar de novo.');
    expect(formatarRespostaMaya('***', 'es').content).toContain('No pude armar');
  });

  it('21 sugestões saem como bloco', () => {
    const r = formatarRespostaMaya(
      'Lisboa é ótima.\n```maya-blocks\n{"v":1,"blocks":[{"type":"suggestions","items":["E para jantar?","Quanto custa o transporte?"]}]}\n```',
    );
    expect(r.blocks[0]).toEqual({ type: 'suggestions', items: ['E para jantar?', 'Quanto custa o transporte?'] });
  });

  it('título automático corta em palavra até 60', () => {
    const titulo = tituloAutomatico('Quais são os melhores bairros para ficar em Lisboa com crianças?');
    expect(titulo.endsWith('…')).toBe(true);
    expect(titulo.length).toBeLessThanOrEqual(60);
    expect(titulo.endsWith(' com…') || titulo.endsWith(' Lisboa…')).toBe(true);
    expect(tituloAutomatico('x'.repeat(200)).length).toBeLessThanOrEqual(60);
    expect(tituloAutomatico('  oi   ')).toBe('oi');
  });
});
