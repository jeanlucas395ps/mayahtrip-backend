/** Capas default do perfil — ficam no bucket de places (`defaults/profile-covers/`). */
export const PASTA_CAPAS_PADRAO = 'defaults/profile-covers';

export type CapaPadrao = {
  id: string;
  arquivo: string;
  rotulo: string;
};

/** Cinco fotos de entrada (login carousel), sem a de Paris (arquivo grande). */
export const CAPAS_PADRAO: readonly CapaPadrao[] = [
  { id: 'roma_coliseu', arquivo: 'roma_coliseu.jpg', rotulo: 'Roma · Coliseu' },
  { id: 'rio_cristo_redentor', arquivo: 'rio_cristo_redentor.jpg', rotulo: 'Rio · Cristo Redentor' },
  { id: 'london_big_ben', arquivo: 'london_big_ben.jpg', rotulo: 'London · Big Ben' },
  { id: 'new_york_statue_of_liberty', arquivo: 'new_york_statue_of_liberty.jpg', rotulo: 'New York · Statue of Liberty' },
  { id: 'sydney_opera_house', arquivo: 'sydney_opera_house.jpg', rotulo: 'Sydney · Opera House' },
] as const;

export function chaveCapaPadrao(id: string): string {
  const capa = CAPAS_PADRAO.find((c) => c.id === id);
  if (!capa) throw new Error(`capa padrao desconhecida: ${id}`);
  return `${PASTA_CAPAS_PADRAO}/${capa.arquivo}`;
}

export function ehCapaPadrao(chave: string | null | undefined): boolean {
  return typeof chave === 'string' && chave.startsWith(`${PASTA_CAPAS_PADRAO}/`);
}

export function idCapaPadraoDeChave(chave: string): string | null {
  if (!ehCapaPadrao(chave)) return null;
  const arquivo = chave.slice(PASTA_CAPAS_PADRAO.length + 1);
  return CAPAS_PADRAO.find((c) => c.arquivo === arquivo)?.id ?? null;
}

/** Uma das cinco capas, aleatória (cadastro). */
export function chaveCapaPadraoAleatoria(): string {
  const i = Math.floor(Math.random() * CAPAS_PADRAO.length);
  return chaveCapaPadrao(CAPAS_PADRAO[i]!.id);
}
