/** KAN-240: markdown restrito + blocos ricos, sem símbolos crus na tela. */

export interface BlocoMaya {
  type: 'place' | 'day' | 'time' | 'suggestions';
  placeId?: string;
  name?: string;
  category?: string;
  dayNumber?: number;
  date?: string;
  time?: string;
  items?: string[];
}

export interface RespostaFormatada {
  content: string;
  blocks: BlocoMaya[];
  /** O texto não deu para aproveitar (só símbolos). */
  fallback: boolean;
  /** Houve um bloco maya-blocks que o schema recusou. */
  blocoInvalido: boolean;
}

const FALLBACK: Record<string, string> = {
  'pt-BR': 'Não consegui montar a resposta. Tentar de novo.',
  en: 'I could not format the answer. Try again.',
  es: 'No pude armar la respuesta. Intentar de nuevo.',
};

const EMOJI = /\p{Extended_Pictographic}\uFE0F?/gu;

export function tituloAutomatico(texto: string): string {
  const limpo = texto
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/[*#`_>|[\]()]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (limpo.length <= 60) return limpo;
  const corte = limpo.slice(0, 60);
  const espaco = corte.lastIndexOf(' ');
  const base = espaco >= 24 ? corte.slice(0, espaco) : corte.slice(0, 59);
  return `${base.trimEnd()}…`.slice(0, 60);
}

export function textoPlano(markdown: string): string {
  return sanitizarMarkdown(markdown)
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/[*#`>|]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Esconde marcadores ainda abertos para um chunk de streaming não mostrar `**`. */
export function estabilizarMarkdown(parcial: string): string {
  let texto = parcial.replace(/\r\n/g, '\n');
  const cercas = texto.split('```');
  if (cercas.length % 2 === 0) {
    texto = cercas.slice(0, -1).join('```');
  }
  const marcas = texto.match(/\*\*/g);
  if (marcas && marcas.length % 2 === 1) {
    const i = texto.lastIndexOf('**');
    texto = texto.slice(0, i) + texto.slice(i + 2);
  }
  const linkAberto = texto.match(/\[[^\])]*$/);
  if (linkAberto && linkAberto.index != null) {
    texto = texto.slice(0, linkAberto.index) + linkAberto[0].slice(1);
  }
  return texto;
}

export function formatarRespostaMaya(bruto: string, locale = 'pt-BR'): RespostaFormatada {
  const extraido = extrairBlocos(bruto.replace(/\r\n/g, '\n'));
  const content = sanitizarMarkdown(extraido.texto);
  if (!content.trim()) {
    return {
      content: FALLBACK[locale] ?? FALLBACK['pt-BR'],
      blocks: [],
      fallback: true,
      blocoInvalido: extraido.blocoInvalido,
    };
  }
  return { content, blocks: extraido.blocks, fallback: false, blocoInvalido: extraido.blocoInvalido };
}

function extrairBlocos(texto: string): { texto: string; blocks: BlocoMaya[]; blocoInvalido: boolean } {
  let blocoInvalido = false;
  const blocks: BlocoMaya[] = [];
  const sem = texto.replace(/```maya-blocks\s*([\s\S]*?)```/g, (_tudo, json: string) => {
    const lidos = lerBlocos(json);
    if (!lidos) {
      blocoInvalido = true;
      return '';
    }
    blocks.push(...lidos);
    return '';
  });
  return { texto: sem, blocks, blocoInvalido };
}

function lerBlocos(json: string): BlocoMaya[] | null {
  let cru: unknown;
  try {
    cru = JSON.parse(json);
  } catch {
    return null;
  }
  if (!cru || typeof cru !== 'object') return null;
  const raiz = cru as { v?: unknown; blocks?: unknown };
  if (raiz.v !== 1 || !Array.isArray(raiz.blocks)) return null;
  const saida: BlocoMaya[] = [];
  for (const item of raiz.blocks) {
    const bloco = validarBloco(item);
    if (bloco) saida.push(bloco);
    else return null;
  }
  return saida;
}

function validarBloco(item: unknown): BlocoMaya | null {
  if (!item || typeof item !== 'object') return null;
  const bloco = item as Record<string, unknown>;
  if (bloco.type === 'place' && typeof bloco.placeId === 'string' && typeof bloco.name === 'string') {
    return {
      type: 'place',
      placeId: bloco.placeId,
      name: bloco.name,
      category: typeof bloco.category === 'string' ? bloco.category : undefined,
    };
  }
  if (bloco.type === 'day' && typeof bloco.dayNumber === 'number') {
    return {
      type: 'day',
      dayNumber: bloco.dayNumber,
      date: typeof bloco.date === 'string' ? bloco.date : undefined,
    };
  }
  if (bloco.type === 'time' && typeof bloco.time === 'string') {
    return { type: 'time', time: bloco.time };
  }
  if (bloco.type === 'suggestions' && Array.isArray(bloco.items)) {
    const items = bloco.items.filter((i): i is string => typeof i === 'string' && i.trim().length > 0).slice(0, 3);
    if (items.length === 0) return null;
    return { type: 'suggestions', items };
  }
  return null;
}

export function sanitizarMarkdown(bruto: string): string {
  let texto = bruto.replace(/\r\n/g, '\n').replace(/[ \t]+\n/g, '\n');
  texto = texto.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
  texto = texto.replace(/<[^>]+>/g, '');
  texto = texto.replace(/\[([^\]]*)\]\(([^()\n]+(?:\([^()\n]*\))?[^()\n]*)\)/g, (_m, rotulo: string, url: string) =>
    linkSeguro(rotulo, url),
  );
  const linhas = fecharCodigo(texto).split('\n');
  const saida: string[] = [];
  let i = 0;
  while (i < linhas.length) {
    const linha = linhas[i];
    if (linha.trim().startsWith('```')) {
      const bloco = [linha.trim() === '```' ? '```' : linha];
      i += 1;
      while (i < linhas.length && !linhas[i].trim().startsWith('```')) {
        bloco.push(linhas[i]);
        i += 1;
      }
      if (i < linhas.length) bloco.push('```');
      else bloco.push('```');
      saida.push(bloco.join('\n'));
      i += 1;
      continue;
    }
    if (linha.includes('|') && pareceTabela(linhas, i)) {
      const tabela: string[] = [];
      while (i < linhas.length && linhas[i].includes('|')) {
        tabela.push(linhas[i]);
        i += 1;
      }
      saida.push(normalizarTabela(tabela));
      continue;
    }
    saida.push(normalizarLinha(linha));
    i += 1;
  }
  texto = saida.filter((l) => !soSimbolos(l)).join('\n');
  texto = fecharEnfase(texto);
  texto = limitarEmojis(texto);
  texto = renumerarListas(texto);
  texto = texto.replace(/\n{3,}/g, '\n\n').replace(/^\n+|\n+$/g, '');
  return texto;
}

function linkSeguro(rotulo: string, url: string): string {
  const destino = url.trim();
  const esquema = destino.split(':')[0]?.toLowerCase() ?? '';
  const texto = rotulo.trim() || dominioDe(destino);
  if (esquema === 'https' || esquema === 'mailto' || esquema === 'tel') {
    return `[${texto}](${destino})`;
  }
  return texto;
}

function dominioDe(url: string): string {
  try {
    return new URL(url).host || url;
  } catch {
    return url.replace(/^\w+:/, '');
  }
}

function fecharCodigo(texto: string): string {
  const n = texto.split('```').length - 1;
  return n % 2 === 1 ? `${texto}\n\`\`\`` : texto;
}

function pareceTabela(linhas: string[], inicio: number): boolean {
  return linhas[inicio].trim().startsWith('|') || (inicio + 1 < linhas.length && linhas[inicio + 1].includes('|'));
}

function normalizarTabela(linhas: string[]): string {
  const rows = linhas
    .filter((l) => !/^\s*\|?\s*:?-{3,}/.test(l.replace(/\|/g, '|').trim()) && !/^\s*\|?\s*-{3,}/.test(l))
    .map((l) => l.split('|').map((c) => c.trim()).filter((c, idx, arr) => !(c === '' && (idx === 0 || idx === arr.length - 1))));
  const separador = linhas.some((l) => /^\s*\|?\s*:?-{3,}/.test(l.trim()) || l.includes('---'));
  const larguras = rows.map((r) => r.length);
  const uniforme = larguras.every((n) => n === larguras[0] && n >= 2);
  const dados = rows.filter((r) => !r.every((c) => /^:?-{3,}:?$/.test(c)));
  if (separador && uniforme && dados.length >= 2) {
    const cab = dados[0].map((c) => c.replace(/\|/g, '')).join(' | ');
    const sep = dados[0].map(() => '---').join(' | ');
    const corpo = dados.slice(1).map((r) => r.join(' | '));
    return [`| ${cab} |`, `| ${sep} |`, ...corpo.map((r) => `| ${r} |`)].join('\n');
  }
  const cabecalho = dados[0] ?? [];
  const resto = dados.slice(1);
  if (resto.length === 1) {
    const linha = resto[0];
    const primeiro = `${cabecalho[0] ?? ''} ${linha[0] ?? ''}`.trim();
    const demais = linha.slice(1).filter(Boolean);
    return `• ${[primeiro, ...demais].filter(Boolean).join(' — ')}`;
  }
  return dados.map((r) => `• ${r.join(' — ')}`).join('\n');
}

function normalizarLinha(linha: string): string {
  const titulo = linha.match(/^(#{1,6})\s+(.*?)\s*#*$/);
  if (titulo) {
    const nivel = titulo[1].length;
    const nome = titulo[2].trim();
    if (!nome) return '';
    if (nivel > 3 || nome.length > 80) return `**${nome}**`;
    return `${'#'.repeat(Math.min(nivel, 3))} ${nome}`;
  }
  const item = linha.match(/^(\s*)([-*+]|\d+\.)\s+(.*)$/);
  if (item) {
    const nivel = Math.min(Math.floor(item[1].length / 2), 1);
    const recuo = '  '.repeat(nivel);
    const marca = /^\d+\.$/.test(item[2]) ? '1.' : '-';
    return `${recuo}${marca} ${item[3].trim()}`;
  }
  return linha;
}

function soSimbolos(linha: string): boolean {
  return /^[\s*#_>`-]*$/.test(linha) && /[*#`]/.test(linha);
}

function fecharEnfase(texto: string): string {
  const marcas = texto.match(/\*\*/g);
  if (marcas && marcas.length % 2 === 1) return `${texto}**`;
  return texto;
}

function limitarEmojis(texto: string): string {
  const linhas = texto.split('\n').map((linha) => linha.replace(/(\p{Extended_Pictographic}\uFE0F?)\1+/gu, '$1'));
  let restantes = 3;
  return linhas
    .map((linha) =>
      linha.replace(EMOJI, (emoji) => {
        if (restantes <= 0) return '';
        restantes -= 1;
        return emoji;
      }),
    )
    .join('\n')
    .replace(/([^\n\s])[ \t]{2,}/g, '$1 ')
    .replace(/ +$/gm, '');
}

export function renumerarListas(markdown: string): string {
  const linhas = markdown.split('\n');
  let n = 0;
  let emLista = false;
  return linhas
    .map((linha) => {
      if (/^\d+\. /.test(linha) || /^  \d+\. /.test(linha)) {
        if (!emLista) n = 0;
        emLista = true;
        n += 1;
        return linha.replace(/^\d+\./, `${n}.`).replace(/^(  )\d+\./, `$1${n}.`);
      }
      if (linha.trim() === '') return linha;
      if (!/^[-*] /.test(linha) && !/^  [-*] /.test(linha)) emLista = false;
      return linha;
    })
    .join('\n');
}
