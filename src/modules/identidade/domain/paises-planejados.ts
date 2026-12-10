export interface CidadePlanejada {
  nome: string;
  chegada: string | null;
  saida: string | null;
}

export interface PaisPlanejado {
  paisId: string;
  nome: string;
  iso2: string | null;
  cidades: CidadePlanejada[];
}

export interface LinhaPaisPlanejado {
  pais_id: string;
  nome: string;
  iso2: string | null;
  cidade: string | null;
  chegada: string | Date | null;
  saida: string | Date | null;
}

/** Agrupa as cidades de cada país futuro, na ordem da consulta. */
export function agruparPaisesPlanejados(linhas: LinhaPaisPlanejado[]): PaisPlanejado[] {
  const porPais = new Map<string, PaisPlanejado>();
  for (const linha of linhas) {
    let pais = porPais.get(linha.pais_id);
    if (!pais) {
      pais = {
        paisId: linha.pais_id,
        nome: linha.nome,
        iso2: linha.iso2?.trim() || null,
        cidades: [],
      };
      porPais.set(linha.pais_id, pais);
    }
    const nome = linha.cidade?.trim();
    if (!nome) continue;
    pais.cidades.push({
      nome,
      chegada: dataIso(linha.chegada),
      saida: dataIso(linha.saida),
    });
  }
  return [...porPais.values()];
}

function dataIso(valor: string | Date | null): string | null {
  if (!valor) return null;
  const texto = valor instanceof Date ? valor.toISOString() : String(valor);
  const match = texto.match(/^(\d{4}-\d{2}-\d{2})/);
  return match ? match[1] : null;
}
