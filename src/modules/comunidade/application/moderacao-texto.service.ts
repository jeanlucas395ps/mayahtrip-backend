const TERMOS = new Set([
  'puta',
  'caralho',
  'foder',
  'fuck',
  'shit',
  'bitch',
  'mierda',
  'joder',
  'cabron',
]);

/**
 * KAN-263. Lista curta e explícita, à espera da lista aprovada pelo Jean.
 * Não é editável sem deploy (AC-D). O termo casado nunca sai daqui para o log.
 */
export class ModeracaoTextoService {
  recusado(texto: string): boolean {
    return tokensDe(texto).some((token) => TERMOS.has(token));
  }
}

/** Letras coladas só quando o separador não é espaço (`p.u.t.a`). O espaço continua limite de palavra. */
export function tokensDe(texto: string): string[] {
  let saida = texto.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase();
  saida = saida.replace(/[\u200B-\u200D\uFEFF\u2060]/g, '');
  saida = saida
    .replaceAll('0', 'o')
    .replaceAll('1', 'i')
    .replaceAll('3', 'e')
    .replaceAll('4', 'a')
    .replaceAll('5', 's')
    .replaceAll('7', 't')
    .replaceAll('@', 'a')
    .replaceAll('$', 's');
  saida = saida.replace(/(\p{L})[^\p{L}\s]+(?=\p{L})/gu, '$1');
  saida = saida.replace(/(\p{L})\1+/gu, '$1');
  const partes = saida.split(/[^\p{L}]+/u).filter((token) => token.length > 0);
  const tokens: string[] = [];
  let miudas = '';
  for (const parte of partes) {
    if (parte.length === 1) {
      miudas += parte;
      continue;
    }
    if (miudas) {
      tokens.push(miudas);
      miudas = '';
    }
    tokens.push(parte);
  }
  if (miudas) tokens.push(miudas);
  return tokens;
}
