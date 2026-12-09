/**
 * Layout dos e-mails transacionais. Tabelas e CSS inline para Gmail,
 * Outlook e Apple Mail. A segunda linha do título usa Instrument Serif
 * em itálico lima, a mesma voz do login.
 */

const WEB = 'https://web.mayahtrip.com';
const LOGO = `${WEB}/email/logo-mayahtrip-branco.png`;
const MAYA = `${WEB}/assets/assets/brand/maya.png`;
export const CAPA_PADRAO_EMAIL = `${WEB}/email/capa-padrao.jpg`;

const CORES = {
  roxo: '#2B207F',
  noite: '#15122E',
  lima: '#C9FF27',
  limaSuave: '#EEFFC2',
  oliva: '#3A4D00',
  ardosia: '#5E5A73',
  corpo: '#2B2747',
  nevoa: '#F4F3F8',
  linha: '#E5E3EC',
  coral: '#FF5A36',
} as const;

const SANS = "'Plus Jakarta Sans', 'Helvetica Neue', Helvetica, Arial, sans-serif";
const SERIF = "'Instrument Serif', Georgia, 'Times New Roman', serif";

export function sanitizarAssunto(valor: string): string {
  return valor.replace(/[\r\n]+/g, ' ').trim();
}

export function escapeHtml(valor: string): string {
  return valor
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function escaparUrl(valor: string): string {
  return escapeHtml(valor.trim());
}

interface MontarEmailHtmlParams {
  preCabecalho: string;
  heroHtml: string;
  corpoHtml: string;
}

export function montarEmailHtml({ preCabecalho, heroHtml, corpoHtml }: MontarEmailHtmlParams): string {
  const ano = new Date().getFullYear();
  return `<!doctype html>
<html lang="pt-BR" xmlns="http://www.w3.org/1999/xhtml">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="x-apple-disable-message-reformatting" />
<meta name="color-scheme" content="light only" />
<meta name="supported-color-schemes" content="light" />
<title>MayahTrip</title>
<link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&amp;family=Plus+Jakarta+Sans:wght@400;600;700;800&amp;display=swap" rel="stylesheet" />
<style>
  body { margin:0; padding:0; -webkit-text-size-adjust:100%; }
  a { color:${CORES.roxo}; }
  @media (max-width:600px) {
    .wrap { padding:0 !important; }
    .card { border-radius:0 !important; }
    .pad { padding-left:22px !important; padding-right:22px !important; }
    .hero-t { font-size:36px !important; }
    .dig { width:54px !important; height:64px !important; font-size:30px !important; }
    .cover { height:auto !important; }
  }
</style>
</head>
<body style="margin:0; padding:0; background-color:${CORES.nevoa};">
<div style="display:none; max-height:0; overflow:hidden; opacity:0; mso-hide:all;">${escapeHtml(preCabecalho)}&#8204;&nbsp;&#8204;&nbsp;&#8204;&nbsp;&#8204;&nbsp;&#8204;&nbsp;&#8204;&nbsp;&#8204;&nbsp;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:${CORES.nevoa};">
<tr><td align="center" class="wrap" style="padding:32px 16px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;">
<tr><td class="card" style="background-color:${CORES.noite}; border-radius:28px 28px 0 0; padding:0;">
${heroHtml}
</td></tr>
<tr><td class="card pad" style="background-color:#FFFFFF; border-radius:0 0 28px 28px; padding:32px 36px 34px;">
${corpoHtml}
</td></tr>
<tr><td align="center" style="padding:28px 24px 8px;">
  <p style="margin:0; font-family:${SERIF}; font-size:22px; line-height:1.1; color:${CORES.noite};">Planeje menos. <i style="color:${CORES.roxo};">Viaje mais.</i></p>
  <p style="margin:12px 0 0; font-family:${SANS}; font-size:12px; line-height:1.6; color:${CORES.ardosia};">&copy; ${ano} MayahTrip<br />E-mail autom&aacute;tico. N&atilde;o precisa responder.</p>
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;
}

export function montarHeroCodigo(kicker: string, linha1: string, linha2: string): string {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
<tr><td class="pad" style="padding:30px 36px 0;"><img src="${LOGO}" width="150" height="25" alt="mayahtrip" style="display:block; border:0; width:150px; height:25px; font-family:${SANS}; font-size:18px; font-weight:800; color:#FFFFFF;" /></td></tr>
<tr><td class="pad" style="padding:46px 36px 0;">
  <p style="margin:0; font-family:${SANS}; font-size:11px; font-weight:800; letter-spacing:1.6px; text-transform:uppercase; color:${CORES.lima};">${kicker}</p>
  <h1 class="hero-t" style="margin:10px 0 0; font-family:${SERIF}; font-weight:400; font-size:42px; line-height:1.02; color:#FFFFFF;">${linha1}<br /><i style="color:${CORES.lima};">${linha2}</i></h1>
</td></tr>
<tr><td style="padding:34px 0 0; line-height:0; font-size:0;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
    <td width="36" style="width:36px;"></td>
    <td height="6" style="height:6px; background-color:${CORES.lima}; border-radius:3px 3px 0 0; font-size:0; line-height:0;">&nbsp;</td>
    <td width="36" style="width:36px;"></td>
  </tr></table>
</td></tr>
</table>`;
}

export function montarDigitos(codigo: string): string {
  const casas = [...codigo].map((d) => escapeHtml(d));
  const cells = casas
    .map((d, i) => {
      const casa = `<td class="dig" align="center" valign="middle" width="62" height="72" style="width:62px; height:72px; background-color:${CORES.nevoa}; border:1.5px solid ${CORES.linha}; border-radius:16px; font-family:${SANS}; font-size:34px; font-weight:800; color:${CORES.noite};">${d}</td>`;
      return i < casas.length - 1 ? `${casa}<td width="10" style="width:10px;">&nbsp;</td>` : casa;
    })
    .join('');
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin:6px auto 0;"><tr>${cells}</tr></table>`;
}

export function montarPilula(texto: string): string {
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin:18px auto 0;"><tr>
<td style="background-color:${CORES.limaSuave}; border-radius:999px; padding:8px 16px; font-family:${SANS}; font-size:13px; font-weight:700; color:${CORES.oliva};">&#9201;&nbsp; ${texto}</td></tr></table>`;
}

export function montarParagrafo(html: string, margem = '0 0 16px'): string {
  return `<p style="margin:${margem}; font-family:${SANS}; font-size:15px; line-height:1.55; font-weight:400; color:${CORES.corpo}; text-align:left;">${html}</p>`;
}

export function montarNota(titulo: string, texto: string): string {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:28px 0 0;"><tr>
<td style="background-color:${CORES.nevoa}; border-radius:18px; padding:16px 18px;">
  <p style="margin:0 0 4px; font-family:${SANS}; font-size:13px; font-weight:800; color:${CORES.noite};">${titulo}</p>
  <p style="margin:0; font-family:${SANS}; font-size:13px; line-height:1.55; color:${CORES.ardosia};">${texto}</p>
</td></tr></table>`;
}

export function montarAssinaturaMaya(texto: string, cargo: string): string {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:26px 0 0; border-top:1px solid ${CORES.linha};"><tr>
<td width="44" valign="top" style="padding:20px 12px 0 0; width:44px;"><img src="${MAYA}" width="40" height="40" alt="Maya" style="display:block; width:40px; height:40px; border-radius:20px; border:0; background-color:#E9E4FF;" /></td>
<td valign="top" style="padding:20px 0 0;">
  <p style="margin:0; font-family:${SANS}; font-size:13px; line-height:1.5; color:${CORES.ardosia};">${texto}</p>
  <p style="margin:4px 0 0; font-family:${SANS}; font-size:13px; font-weight:700; color:${CORES.noite};">Maya &middot; <span style="font-weight:400; color:${CORES.ardosia};">${cargo}</span></p>
</td></tr></table>`;
}

export function montarBotao(texto: string, url: string): string {
  const href = escaparUrl(url);
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:4px 0 0;"><tr>
<td align="center" bgcolor="${CORES.roxo}" style="background-color:${CORES.roxo}; border-radius:28px;">
<a href="${href}" style="display:block; padding:17px 24px; font-family:${SANS}; font-size:16px; font-weight:700; color:#FFFFFF; text-decoration:none; border-radius:28px;">${texto}</a>
</td></tr></table>`;
}

interface HeroConviteParams {
  inicial: string;
  quem: string;
  conviteDe: string;
  linha1: string;
  linha2: string;
  capaUrl: string;
  capaAlt: string;
  periodo: string;
  cidades: string;
  pessoas: string;
}

export function montarHeroConvite(params: HeroConviteParams): string {
  const cidades = params.cidades
    ? `<td style="background-color:${CORES.nevoa}; border-radius:999px; padding:6px 12px; font-family:${SANS}; font-size:12px; font-weight:700; color:${CORES.noite};">&#128205; ${params.cidades}</td><td width="8" style="width:8px;"></td>`
    : '';
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
<tr><td class="pad" style="padding:30px 36px 0;"><img src="${LOGO}" width="150" height="25" alt="mayahtrip" style="display:block; border:0; width:150px; height:25px; font-family:${SANS}; font-size:18px; font-weight:800; color:#FFFFFF;" /></td></tr>
<tr><td class="pad" style="padding:40px 36px 0;">
  <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
    <td width="44" height="44" align="center" valign="middle" style="width:44px; height:44px; border-radius:22px; background-color:${CORES.coral}; font-family:${SANS}; font-size:17px; font-weight:800; color:#FFFFFF;">${params.inicial}</td>
    <td style="padding-left:12px; font-family:${SANS}; font-size:14px; line-height:1.4; color:#C8C6D8;"><strong style="color:#FFFFFF;">${params.quem}</strong><br />${params.conviteDe}</td>
  </tr></table>
  <h1 class="hero-t" style="margin:22px 0 0; font-family:${SERIF}; font-weight:400; font-size:42px; line-height:1.02; color:#FFFFFF;">${params.linha1}<br /><i style="color:${CORES.lima};">${params.linha2}</i></h1>
</td></tr>
<tr><td class="pad" style="padding:28px 36px 0;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#FFFFFF; border-radius:22px 22px 0 0;">
    <tr><td style="padding:0; line-height:0; font-size:0;"><img class="cover" src="${escaparUrl(params.capaUrl)}" width="488" height="230" alt="${params.capaAlt}" style="display:block; width:100%; max-width:488px; height:230px; object-fit:cover; border:0; border-radius:22px 22px 0 0; background-color:${CORES.roxo};" /></td></tr>
    <tr><td style="padding:18px 20px 22px;">
      <p style="margin:0; font-family:${SANS}; font-size:11px; font-weight:800; letter-spacing:1.2px; text-transform:uppercase; color:${CORES.roxo};">${params.periodo}</p>
      <p style="margin:6px 0 0; font-family:${SERIF}; font-size:34px; line-height:1.05; color:${CORES.noite};">${params.capaAlt}</p>
      <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:12px 0 0;"><tr>
        ${cidades}
        <td style="background-color:${CORES.nevoa}; border-radius:999px; padding:6px 12px; font-family:${SANS}; font-size:12px; font-weight:700; color:${CORES.noite};">${params.pessoas}</td>
      </tr></table>
    </td></tr>
  </table>
</td></tr>
</table>`;
}

export function montarRecursos(titulo: string, itens: { forte: string; resto: string }[]): string {
  const linhas = itens
    .map(
      (item) => `<tr><td width="30" valign="top" style="width:30px; padding:0 0 12px;"><table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td width="20" height="20" align="center" style="width:20px; height:20px; border-radius:10px; background-color:${CORES.lima}; font-family:${SANS}; font-size:12px; font-weight:800; color:${CORES.noite};">&#10003;</td></tr></table></td>
<td valign="top" style="padding:0 0 12px; font-family:${SANS}; font-size:14px; line-height:1.45; color:${CORES.corpo};"><strong style="color:${CORES.noite};">${item.forte}</strong> ${item.resto}</td></tr>`,
    )
    .join('');
  return `<p style="margin:28px 0 14px; padding-top:22px; border-top:1px solid ${CORES.linha}; font-family:${SANS}; font-size:11px; font-weight:800; letter-spacing:1.2px; text-transform:uppercase; color:${CORES.ardosia};">${titulo}</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${linhas}</table>`;
}

export function montarLinkEscrito(aviso: string, url: string): string {
  const href = escaparUrl(url);
  return `<p style="margin:18px 0 4px; font-family:${SANS}; font-size:13px; line-height:1.55; color:${CORES.ardosia};">${aviso}</p>
<p style="margin:0; font-family:${SANS}; font-size:13px; line-height:1.5; word-break:break-all;"><a href="${href}" style="color:${CORES.roxo}; font-weight:700;">${href}</a></p>`;
}
