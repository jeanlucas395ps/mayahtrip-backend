/** KAN-322 (QA 11053): etiquetas escolhidas na review («Romântico», «Fila grande»…). */
export const MAX_ETIQUETAS_REVIEW = 10;
export const MAX_CARACTERES_ETIQUETA = 40;

/**
 * Aceita array, JSON de array («["a","b"]») ou CSV («a,b») — o multipart manda texto.
 * Apara, descarta vazias e longas demais, deduplica sem diferenciar maiúsculas e corta em 10.
 */
export function normalizarEtiquetas(bruto: unknown): string[] {
  let lista: unknown[] = [];
  if (Array.isArray(bruto)) lista = bruto;
  else if (typeof bruto === 'string') {
    const texto = bruto.trim();
    if (texto.startsWith('[')) {
      try {
        const lido: unknown = JSON.parse(texto);
        lista = Array.isArray(lido) ? lido : [];
      } catch {
        lista = [];
      }
    } else {
      lista = texto.split(',');
    }
  }
  const vistas = new Set<string>();
  const saida: string[] = [];
  for (const item of lista) {
    if (typeof item !== 'string') continue;
    const etiqueta = item.trim().replace(/\s+/g, ' ');
    if (!etiqueta || etiqueta.length > MAX_CARACTERES_ETIQUETA) continue;
    const chave = etiqueta.toLocaleLowerCase('pt-BR');
    if (vistas.has(chave)) continue;
    vistas.add(chave);
    saida.push(etiqueta);
    if (saida.length >= MAX_ETIQUETAS_REVIEW) break;
  }
  return saida;
}
