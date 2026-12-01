import type { TFunction } from 'i18next';
import { escapeHtml, montarBotao, montarEmailHtml, montarParagrafo, montarRodapeAjuda, montarTitulo, sanitizarAssunto } from './layout';

interface MontarEmailConviteParams {
  t: TFunction;
  nomeDeQuemConvida: string;
  viagem: string;
  link: string;
}

interface EmailPronto {
  assunto: string;
  text: string;
  html: string;
}

export function montarEmailConvite({ t, nomeDeQuemConvida, viagem, link }: MontarEmailConviteParams): EmailPronto {
  const assunto = sanitizarAssunto(t('convite.assunto', { nome: nomeDeQuemConvida }));
  const preCabecalho = t('convite.preCabecalho');
  const titulo = t('convite.titulo');

  const corpoTexto = t('convite.corpo', { nome: nomeDeQuemConvida, viagem });
  const text = `${corpoTexto} ${t('convite.linkAviso')} ${link}`.trim();

  const corpoHtml = t('convite.corpo', { nome: escapeHtml(nomeDeQuemConvida), viagem: escapeHtml(viagem) });
  const ctaTexto = t('convite.cta');

  const conteudoHtml = [
    montarTitulo(titulo),
    montarParagrafo(corpoHtml),
    montarBotao(ctaTexto, link),
    montarRodapeAjuda(t('convite.linkAviso')),
  ].join('\n');

  const html = montarEmailHtml({ preCabecalho, conteudoHtml });

  return { assunto, text, html };
}
