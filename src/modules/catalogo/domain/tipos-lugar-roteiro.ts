/**
 * Tipos Google Places (Table A) que cabem num roteiro de viagem.
 *
 * Fonte única. O nearby manda a lista inteira em `includedTypes`.
 * O text search não aceita vários tipos: a resposta é filtrada por esta lista.
 * Hospedagem não entra aqui — a busca de hospedagem pede só `lodging`.
 */
export const TIPOS_LUGAR_ROTEIRO = [
  'restaurant',
  'cafe',
  'bakery',
  'bar',
  'night_club',
  'tourist_attraction',
  'historical_landmark',
  'museum',
  'art_gallery',
  'performing_arts_theater',
  'park',
  'national_park',
  'botanical_garden',
  'hiking_area',
  'beach',
  'zoo',
  'aquarium',
  'amusement_park',
  'observation_deck',
  'church',
  'mosque',
  'hindu_temple',
  'synagogue',
  'shopping_mall',
  'market',
  'supermarket',
  'grocery_store',
  'farmers_market',
  'book_store',
  'airport',
  'international_airport',
  'train_station',
  'subway_station',
  'bus_station',
  'light_rail_station',
  'ferry_terminal',
  'visitor_center',
  'car_rental',
  'spa',
] as const;

const TIPOS_LUGAR_ROTEIRO_SET = new Set<string>(TIPOS_LUGAR_ROTEIRO);

/** O lugar fica na lista se algum tipo do Google está na lista do roteiro. */
export function lugarCabeNoRoteiro(types: string[]): boolean {
  return types.some((tipo) => TIPOS_LUGAR_ROTEIRO_SET.has(tipo.toLowerCase()));
}
