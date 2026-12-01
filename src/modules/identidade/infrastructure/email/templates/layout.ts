/**
 * Camada de apresentação dos e-mails transacionais. `DESIGN.md`: roxo
 * `#2B207F` como única cor de ação, lima `#C9FF27` como acento, Instrument
 * Serif só em frases de marca/números de destaque, Plus Jakarta Sans no
 * resto. Layout em tabelas + estilo inline (padrão de compatibilidade com
 * Outlook/Gmail/Apple Mail) — sem depender de flexbox/grid/SVG externo.
 */

const CORES = {
  roxo: '#2B207F',
  roxoEscuro: '#15122E',
  lima: '#C9FF27',
  textoCorpo: '#2B2747',
  textoSecundario: '#6A6680',
  linha: '#E5E3EC',
  fundoCard: '#FFFFFF',
  fundoPagina: '#F4F3F8',
} as const;

/**
 * Remove quebras de linha de um valor vindo do usuário antes de usá-lo no
 * assunto do e-mail — sem isso, um nome com `\r\n` poderia injetar
 * cabeçalhos SMTP extras (ex.: `Bcc:`) no envio.
 */
export function sanitizarAssunto(valor: string): string {
  return valor.replace(/[\r\n]+/g, ' ').trim();
}

/** Escapa um valor vindo do usuário (nome, título de viagem) antes de entrar no HTML. */
export function escapeHtml(valor: string): string {
  return valor
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

interface MontarEmailHtmlParams {
  /** Texto de pré-visualização (preheader), oculto no corpo mas lido pelo cliente de e-mail na lista. */
  preCabecalho: string;
  /** HTML já montado do conteúdo (título, parágrafos, código/CTA) — já escapado onde necessário. */
  conteudoHtml: string;
}

export function montarEmailHtml({ preCabecalho, conteudoHtml }: MontarEmailHtmlParams): string {
  const ano = new Date().getFullYear();
  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="color-scheme" content="light" />
<meta name="supported-color-schemes" content="light" />
<title>mayahtrip</title>
</head>
<body style="margin:0; padding:0; background-color:${CORES.fundoPagina}; font-family:'Plus Jakarta Sans', Arial, Helvetica, sans-serif;">
<div style="display:none; max-height:0; overflow:hidden; opacity:0; mso-hide:all;">${escapeHtml(preCabecalho)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:${CORES.fundoPagina};">
  <tr>
    <td align="center" style="padding:32px 16px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;">
        <tr>
          <td align="center" style="background-color:${CORES.roxoEscuro}; border-radius:20px 20px 0 0; padding:28px 24px; border-bottom:4px solid ${CORES.lima};">
            <span style="font-family:Georgia, 'Times New Roman', serif; font-size:24px; font-weight:700; color:#FFFFFF; letter-spacing:0.3px;">mayah<span style="color:${CORES.lima};">trip</span></span>
          </td>
        </tr>
        <tr>
          <td style="background-color:${CORES.fundoCard}; border-radius:0 0 20px 20px; padding:36px 32px;">
            ${conteudoHtml}
          </td>
        </tr>
        <tr>
          <td align="center" style="padding:24px 16px 8px;">
            <span style="font-family:Arial, Helvetica, sans-serif; font-size:12px; color:${CORES.textoSecundario};">&copy; ${ano} MayahTrip &middot; Este e-mail foi enviado automaticamente, não é necessário responder.</span>
          </td>
        </tr>
      </table>
    </td>
  </tr>
</table>
</body>
</html>`;
}

export function montarTitulo(texto: string): string {
  return `<h1 style="margin:0 0 16px; font-family:'Plus Jakarta Sans', Arial, Helvetica, sans-serif; font-size:22px; font-weight:700; color:${CORES.roxoEscuro};">${texto}</h1>`;
}

export function montarParagrafo(html: string): string {
  return `<p style="margin:0 0 20px; font-family:'Plus Jakarta Sans', Arial, Helvetica, sans-serif; font-size:15px; line-height:1.5; color:${CORES.textoCorpo};">${html}</p>`;
}

export function montarRodapeAjuda(texto: string): string {
  return `<p style="margin:24px 0 0; font-family:Arial, Helvetica, sans-serif; font-size:13px; line-height:1.5; color:${CORES.textoSecundario}; border-top:1px solid ${CORES.linha}; padding-top:16px;">${texto}</p>`;
}

/** Bloco grande com o código de verificação, no mesmo espírito das caixas do app (letras grandes e espaçadas). */
export function montarBlocoCodigo(codigo: string): string {
  const letras = escapeHtml(codigo)
    .split('')
    .join('<span style="display:inline-block; width:10px;"></span>');
  return `<table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="margin:4px 0 20px;">
    <tr>
      <td align="center" style="background-color:${CORES.fundoPagina}; border:2px solid ${CORES.roxo}; border-radius:14px; padding:18px 12px;">
        <span style="font-family:'Courier New', monospace; font-size:32px; font-weight:800; letter-spacing:2px; color:${CORES.roxoEscuro};">${letras}</span>
      </td>
    </tr>
  </table>`;
}

/** Botão pílula roxo (CTA), para e-mails como o convite de viagem. */
export function montarBotao(texto: string, url: string): string {
  return `<table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="margin:4px 0 20px;">
    <tr>
      <td align="center">
        <a href="${url}" style="display:inline-block; background-color:${CORES.roxo}; color:#FFFFFF; font-family:'Plus Jakarta Sans', Arial, Helvetica, sans-serif; font-size:15px; font-weight:700; text-decoration:none; padding:14px 32px; border-radius:999px;">${texto}</a>
      </td>
    </tr>
  </table>`;
}
