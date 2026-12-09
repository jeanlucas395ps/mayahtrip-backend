import type { TFunction } from 'i18next';
import {
  escapeHtml,
  montarAssinaturaMaya,
  montarDigitos,
  montarEmailHtml,
  montarHeroCodigo,
  montarNota,
  montarParagrafo,
  montarPilula,
} from './layout';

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

export function montarEmailCodigoVerificacao({ t, proposito, nome, codigo, minutos }: MontarEmailCodigoParams): EmailPronto {
  const base = `codigoVerificacao.${proposito}`;
  const vars = { nome, codigo, minutos };
  const assunto = t(`${base}.assunto`);
  const preCabecalho = t(`${base}.preCabecalho`, vars);
  const text = `${t(`${base}.corpo`, vars)} ${t(`${base}.validade`, vars)} ${t(`${base}.naoFoiVoceTexto`)}`.trim();

  const corpo = [
    montarParagrafo(t(`${base}.corpo`, { ...vars, nome: escapeHtml(nome) }), '0 0 24px'),
    montarDigitos(codigo),
    montarPilula(t(`${base}.validade`, vars)),
    montarNota(t(`${base}.naoFoiVoceTitulo`), t(`${base}.naoFoiVoceTexto`)),
  ];
  if (proposito === 'cadastro') {
    corpo.push(montarAssinaturaMaya(t(`${base}.maya`), t(`${base}.mayaCargo`)));
  }

  const html = montarEmailHtml({
    preCabecalho,
    heroHtml: montarHeroCodigo(t(`${base}.kicker`), t(`${base}.tituloLinha1`), t(`${base}.tituloLinha2`)),
    corpoHtml: corpo.join('\n'),
  });

  return { assunto, text, html };
}
