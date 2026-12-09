import { describe, expect, it } from 'vitest';
import { obterI18nDeEmail } from '../i18n';
import { montarEmailCodigoVerificacao } from './codigo-verificacao.template';
import { montarEmailConvite } from './convite.template';

describe('e-mails transacionais', () => {
  it('código de cadastro traz os dígitos, a validade e a Maya', async () => {
    const i18n = await obterI18nDeEmail();
    const t = i18n.getFixedT('pt-BR');
    const email = montarEmailCodigoVerificacao({ t, proposito: 'cadastro', nome: 'Ana <script>', codigo: '1234', minutos: 10 });
    expect(email.assunto).toBe('Seu código de verificação MayahTrip');
    expect(email.html).toContain('>1</td>');
    expect(email.html).toContain('>2</td>');
    expect(email.html).toContain('>3</td>');
    expect(email.html).toContain('>4</td>');
    expect(email.html).toContain('Válido por 10 minutos');
    expect(email.html).toContain('Ana &lt;script&gt;');
    expect(email.html).not.toContain('<script>');
    expect(email.html).toContain('logo-mayahtrip-branco.png');
    expect(email.html).toContain('sua assistente de viagem');
  });

  it('redefinição de senha não assina como Maya', async () => {
    const i18n = await obterI18nDeEmail();
    const email = montarEmailCodigoVerificacao({
      t: i18n.getFixedT('en'),
      proposito: 'recuperacao',
      nome: 'Ana',
      codigo: '9876',
      minutos: 15,
    });
    expect(email.html).toContain('Valid for 15 minutes');
    expect(email.html).not.toContain('your travel assistant');
  });

  it('convite escreve o link, as cidades e a capa padrão', async () => {
    const i18n = await obterI18nDeEmail();
    const email = montarEmailConvite({
      t: i18n.getFixedT('pt-BR'),
      idioma: 'pt-BR',
      nomeDeQuemConvida: 'Beto\nSilva',
      viagem: 'Rio',
      link: 'https://web.mayahtrip.com/convite/abc',
      inicio: '2026-03-12',
      fim: '2026-03-18',
      cidades: ['Rio de Janeiro', 'Paraty'],
      participantes: 3,
    });
    expect(email.assunto).toBe('Beto Silva te convidou para uma viagem');
    expect(email.html).toContain('https://web.mayahtrip.com/convite/abc');
    expect(email.html).toContain('Rio de Janeiro · Paraty');
    expect(email.html).toContain('Beto + 2');
    expect(email.html).toContain('capa-padrao.jpg');
    expect(email.html).toContain('Ver convite');
  });
});
