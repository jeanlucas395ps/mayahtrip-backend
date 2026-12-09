import type { TFunction } from 'i18next';
import {
  CAPA_PADRAO_EMAIL,
  escapeHtml,
  montarBotao,
  montarEmailHtml,
  montarHeroConvite,
  montarLinkEscrito,
  montarNota,
  montarParagrafo,
  montarRecursos,
  sanitizarAssunto,
} from './layout';

export interface DadosDoConvite {
  capaUrl?: string | null;
  inicio?: string | null;
  fim?: string | null;
  dias?: number | null;
  cidades?: string[];
  participantes?: number | null;
}

interface MontarEmailConviteParams extends DadosDoConvite {
  t: TFunction;
  idioma: string;
  nomeDeQuemConvida: string;
  viagem: string;
  link: string;
}

interface EmailPronto {
  assunto: string;
  text: string;
  html: string;
}

export function montarEmailConvite({
  t,
  idioma,
  nomeDeQuemConvida,
  viagem,
  link,
  capaUrl,
  inicio,
  fim,
  dias,
  cidades,
  participantes,
}: MontarEmailConviteParams): EmailPronto {
  const quem = nomeDeQuemConvida.trim() || t('convite.alguem');
  const primeiro = quem.split(/\s+/)[0] || quem;
  const titulo = viagem.trim() || t('convite.viagemSemNome');
  const assunto = sanitizarAssunto(t('convite.assunto', { nome: quem }));
  const preCabecalho = t('convite.preCabecalho', { nome: quem, viagem: titulo });
  const periodo = formatarPeriodo(t, idioma, inicio, fim, dias);
  const listaCidades = (cidades ?? []).map((c) => c.trim()).filter(Boolean);
  const pessoas = formatarPessoas(t, primeiro, participantes);
  const text = `${t('convite.corpo', { nome: primeiro, viagem: titulo })} ${link}`.trim();

  const heroHtml = montarHeroConvite({
    inicial: escapeHtml(primeiro.charAt(0).toUpperCase() || 'M'),
    quem: escapeHtml(quem),
    conviteDe: t('convite.convidou'),
    linha1: t('convite.tituloLinha1'),
    linha2: t('convite.tituloLinha2'),
    capaUrl: capaUrl?.trim() || CAPA_PADRAO_EMAIL,
    capaAlt: escapeHtml(titulo),
    periodo: escapeHtml(periodo),
    cidades: escapeHtml(listaCidades.join(' · ')),
    pessoas: escapeHtml(pessoas),
  });

  const corpoHtml = [
    montarParagrafo(t('convite.corpo', { nome: escapeHtml(primeiro), viagem: escapeHtml(titulo) }), '0 0 22px'),
    montarBotao(t('convite.cta'), link),
    montarLinkEscrito(t('convite.linkAviso'), link),
    montarRecursos(t('convite.secao'), [
      { forte: t('convite.recurso1Forte'), resto: t('convite.recurso1Resto') },
      { forte: t('convite.recurso2Forte'), resto: t('convite.recurso2Resto') },
      { forte: t('convite.recurso3Forte'), resto: t('convite.recurso3Resto') },
    ]),
    montarNota(t('convite.naoFoiVoceTitulo', { nome: escapeHtml(primeiro) }), t('convite.naoFoiVoceTexto')),
  ].join('\n');

  return { assunto, text, html: montarEmailHtml({ preCabecalho, heroHtml, corpoHtml }) };
}

function formatarPeriodo(t: TFunction, idioma: string, inicio?: string | null, fim?: string | null, dias?: number | null): string {
  const quantidade = diasDoPeriodo(inicio, fim, dias);
  if (!inicio || !fim) {
    return quantidade ? t('convite.periodoDias', { dias: quantidade }) : t('convite.datasADefinir');
  }
  const formato = new Intl.DateTimeFormat(idioma || 'pt-BR', { day: 'numeric', month: 'short', timeZone: 'UTC' });
  const a = formato.format(new Date(`${inicio.slice(0, 10)}T12:00:00Z`));
  const b = formato.format(new Date(`${fim.slice(0, 10)}T12:00:00Z`));
  const trecho = `${a} – ${b}`;
  return quantidade ? `${trecho} · ${t('convite.periodoDias', { dias: quantidade })}` : trecho;
}

function diasDoPeriodo(inicio?: string | null, fim?: string | null, dias?: number | null): number | null {
  if (dias && dias > 0) return dias;
  if (!inicio || !fim) return null;
  const a = Date.parse(`${inicio.slice(0, 10)}T12:00:00Z`);
  const b = Date.parse(`${fim.slice(0, 10)}T12:00:00Z`);
  if (!Number.isFinite(a) || !Number.isFinite(b) || b < a) return null;
  return Math.round((b - a) / 86_400_000) + 1;
}

function formatarPessoas(t: TFunction, primeiro: string, participantes?: number | null): string {
  const total = participantes && participantes > 0 ? participantes : 1;
  if (total <= 1) return primeiro;
  if (total === 2) return t('convite.pessoasUma', { nome: primeiro });
  return t('convite.pessoasVarias', { nome: primeiro, n: total - 1 });
}
