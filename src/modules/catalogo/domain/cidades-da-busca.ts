/** Nomes pedidos na busca: `city` repetido e/ou `cities`, sem vazio e sem duplicata. */
export function normalizarCidadesPedido(
  city?: string | string[] | null,
  cities?: string[] | null,
): string[] {
  const bruto = [...(Array.isArray(city) ? city : city ? [city] : []), ...(cities ?? [])];
  const vistos = new Set<string>();
  const saida: string[] = [];
  for (const item of bruto) {
    const nome = item.trim().slice(0, 80);
    if (!nome) continue;
    const chave = nome.toLowerCase();
    if (vistos.has(chave)) continue;
    vistos.add(chave);
    saida.push(nome);
  }
  return saida;
}

/**
 * Dia com cidades usa só essas. Dia sem cidade (lista vazia) busca em todas as da viagem.
 */
export function cidadesDaBusca(pedidas: string[], daViagem: string[]): string[] {
  return pedidas.length > 0 ? pedidas : daViagem;
}

export function itensDasCidades<T extends { cityName: string | null }>(items: T[], cidades: string[]): T[] {
  if (cidades.length === 0) return items;
  const pedidas = new Set(cidades.map((nome) => nome.trim().toLowerCase()));
  return items.filter((item) => {
    const cidade = (item.cityName ?? '').trim().toLowerCase();
    return !cidade || pedidas.has(cidade);
  });
}
