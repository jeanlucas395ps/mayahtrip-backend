export interface DestinoDaViagem {
  id: string;
  name: string;
  countryCode: string | null;
}

export interface CidadeDoDia {
  destinationId: string;
  name: string;
  countryCode: string | null;
  position: number;
}

export type MotivoCidadesDoDia = 'repetida' | 'fora' | 'excesso';

export type ResultadoCidadesDoDia =
  | { ok: true; cities: CidadeDoDia[] }
  | { ok: false; motivo: 'repetida' | 'fora'; id: string }
  | { ok: false; motivo: 'excesso' };

/**
 * Um dia guarda 0, 1 ou várias cidades da viagem, na ordem da lista.
 * Não inventa cidade que não está na viagem e não aceita o mesmo destino duas vezes.
 */
export function validarCidadesDoDia(ids: string[], destinos: DestinoDaViagem[]): ResultadoCidadesDoDia {
  const vistos = new Set<string>();
  for (const id of ids) {
    if (vistos.has(id)) return { ok: false, motivo: 'repetida', id };
    vistos.add(id);
  }
  const porId = new Map(destinos.map((destino) => [destino.id, destino]));
  if (ids.length > porId.size) {
    const estranho = ids.find((id) => !porId.has(id));
    if (estranho) return { ok: false, motivo: 'fora', id: estranho };
    return { ok: false, motivo: 'excesso' };
  }
  for (const id of ids) {
    if (!porId.has(id)) return { ok: false, motivo: 'fora', id };
  }
  return {
    ok: true,
    cities: ids.map((id, position) => {
      const destino = porId.get(id)!;
      return {
        destinationId: destino.id,
        name: destino.name,
        countryCode: destino.countryCode,
        position,
      };
    }),
  };
}

const TEXTOS: Record<MotivoCidadesDoDia, Record<'pt-BR' | 'en' | 'es', (id?: string) => string>> = {
  repetida: {
    'pt-BR': (id) => `O destino ${id} está repetido.`,
    en: (id) => `Destination ${id} is duplicated.`,
    es: (id) => `El destino ${id} está repetido.`,
  },
  fora: {
    'pt-BR': (id) => `O destino ${id} não pertence a esta viagem.`,
    en: (id) => `Destination ${id} does not belong to this trip.`,
    es: (id) => `El destino ${id} no pertenece a este viaje.`,
  },
  excesso: {
    'pt-BR': () => 'A lista não pode ter mais cidades do que a viagem.',
    en: () => 'The list cannot have more cities than the trip.',
    es: () => 'La lista no puede tener más ciudades que el viaje.',
  },
};

export function mensagemCidadesDoDia(locale: string, motivo: MotivoCidadesDoDia, id?: string): string {
  const lingua = locale === 'en' || locale === 'es' ? locale : 'pt-BR';
  return TEXTOS[motivo][lingua](id);
}
