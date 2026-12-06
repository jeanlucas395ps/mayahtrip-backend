/** KAN-235: nome local canônico e os apelidos em português e inglês. */
const ALIASES: { canonico: string; termos: string[] }[] = [
  { canonico: 'Colosseo', termos: ['colosseo', 'coliseu', 'coliseum', 'colosseum'] },
  { canonico: 'Tour Eiffel', termos: ['tour eiffel', 'torre eiffel', 'eiffel tower'] },
  { canonico: 'Sagrada Família', termos: ['sagrada familia', 'sagrada família'] },
  { canonico: 'Cristo Redentor', termos: ['cristo redentor', 'christ the redeemer'] },
  { canonico: 'Machu Picchu', termos: ['machu picchu', 'machupicchu'] },
  { canonico: 'Taj Mahal', termos: ['taj mahal'] },
  { canonico: 'Torre di Pisa', termos: ['torre di pisa', 'torre de pisa', 'leaning tower', 'leaning tower of pisa'] },
  { canonico: 'Louvre', termos: ['louvre', 'museu do louvre', 'the louvre'] },
  { canonico: 'Basilica di San Pietro', termos: ['basilica di san pietro', 'basilica de sao pedro', 'basílica de são pedro', "st peter's basilica", 'st peters basilica'] },
];

function normalizar(texto: string): string {
  return texto
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '');
}

function grupoDe(texto: string) {
  const n = normalizar(texto);
  if (!n) return undefined;
  return ALIASES.find((grupo) => grupo.termos.some((termo) => normalizar(termo) === n));
}

/** Troca um apelido exato pelo nome local. Texto que não é apelido fica como está. */
export function textoCanonico(texto: string): string {
  return grupoDe(texto)?.canonico ?? texto;
}

/** Nome que a lista mostra: o original, nunca a tradução literal do apelido. */
export function nomeVisivel(nome: string | null | undefined): string {
  if (typeof nome !== 'string' || !nome.trim()) return nome ?? '';
  return textoCanonico(nome);
}
