/** Proposta de um dia importado. Nada disso é gravado até a confirmação. */
export interface DiaImportado {
  dayNumber: number;
  cityName: string | null;
  stops: { title: string; startTime: string | null }[];
}

const CABECALHO = /^(?:dia|day|d[ií]a)\s+(\d+)\s*[-—:–]?\s*(.*)$/i;
const COM_HORA = /^(\d{1,2}:\d{2})\s+(.+)$/;
const MARCADOR = /^[-*•]\s+(.+)$/;

/**
 * Lê um roteiro genérico (vários dias e cidades) e devolve a proposta.
 * Linhas «Dia 2 — Paris» abrem o dia; «09:00 Louvre» vira parada com hora.
 */
export function proporRoteiro(texto: string): DiaImportado[] {
  const dias: DiaImportado[] = [];
  let atual: DiaImportado | null = null;
  const abrir = (numero: number, cidade: string) => {
    atual = { dayNumber: numero, cityName: cidade.trim() || null, stops: [] };
    dias.push(atual);
  };
  for (const bruta of texto.split(/\r?\n/)) {
    const linha = bruta.trim();
    if (!linha) continue;
    const cabecalho = linha.match(CABECALHO);
    if (cabecalho) {
      abrir(Number(cabecalho[1]), cabecalho[2] ?? '');
      continue;
    }
    if (!atual) abrir(1, '');
    const comHora = linha.match(COM_HORA);
    if (comHora) {
      const hora = comHora[1].padStart(5, '0');
      atual!.stops.push({ title: comHora[2].trim(), startTime: hora });
      continue;
    }
    const titulo = (linha.match(MARCADOR)?.[1] ?? linha).trim();
    if (titulo.length >= 2) atual!.stops.push({ title: titulo, startTime: null });
  }
  return dias.filter((dia) => dia.stops.length > 0);
}

/**
 * Extrai o texto visível de um PDF genérico e descarta os bytes.
 * Literais `(...)` e sequências UTF-16 BE entre `<>` cobrem o PDF de teste
 * e a maior parte dos exportados de bloco de notas.
 */
export function textoDePdf(bytes: Buffer): string {
  const cru = bytes.toString('latin1');
  const partes: string[] = [];
  const literais = /\(((?:\\\)|[^)]){1,300})\)/g;
  for (const achado of cru.matchAll(literais)) {
    partes.push(achado[1].replace(/\\([()\\])/g, '$1').replace(/\\n/g, '\n'));
  }
  const hex = /<((?:[0-9A-Fa-f]{4}){2,80})>/g;
  for (const achado of cru.matchAll(hex)) {
    const pares = achado[1].match(/.{4}/g) ?? [];
    const texto = String.fromCharCode(...pares.map((p) => parseInt(p, 16))).replace(/\0/g, '');
    if (texto.trim()) partes.push(texto);
  }
  return partes.join('\n');
}
