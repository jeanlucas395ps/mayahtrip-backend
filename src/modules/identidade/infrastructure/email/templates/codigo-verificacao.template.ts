import type { TFunction } from 'i18next';
import { escapeHtml, montarBlocoCodigo, montarEmailHtml, montarParagrafo, montarRodapeAjuda, montarTitulo } from './layout';

export type PropositoCodigo = 'cadastro' | 'recuperacao';

interface MontarEmailCodigoParams {
  t: TFunction;
  proposito: PropositoCodigo;
  nome: string;
  codigo: string;
  minutos: number;
}

interface EmailPronto {
  assunto: string;
  text: string;
  html: string;
}

/**
 * Monta assunto/texto/HTML do e-mail de código de verificação, usado em
 * cadastro, reenvio de cadastro e recuperação de senha — com cópia
 * diferente para cada `proposito` (`locales/*.json`: `codigoVerificacao.cadastro`
 * vs `codigoVerificacao.recuperacao`).
 */
export function montarEmailCodigoVerificacao({ t, proposito, nome, codigo, minutos }: MontarEmailCodigoParams): EmailPronto {
  const base = `codigoVerificacao.${proposito}`;

  const assunto = t(`${base}.assunto`);
  const preCabecalho = t(`${base}.preCabecalho`);
  const titulo = t(`${base}.titulo`);

  const corpoTexto = t(`${base}.corpo`, { nome });
  const validadeTexto = t(`${base}.validade`, { minutos });
  const text = `${corpoTexto} ${validadeTexto} ${t('comum.ajudaRodape')}`.trim();

  const corpoHtml = t(`${base}.corpo`, { nome: escapeHtml(nome) });
  const validadeHtml = t(`${base}.validade`, { minutos });

  const conteudoHtml = [
    montarTitulo(titulo),
    montarParagrafo(corpoHtml),
    montarBlocoCodigo(codigo),
    montarParagrafo(`<strong>${validadeHtml}</strong>`),
    montarRodapeAjuda(t('comum.ajudaRodape')),
  ].join('\n');

  const html = montarEmailHtml({ preCabecalho, conteudoHtml });

  return { assunto, text, html };
}
