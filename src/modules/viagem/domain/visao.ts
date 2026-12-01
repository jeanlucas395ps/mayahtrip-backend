import { Papel, VisaoDaViagem } from './ports/viagem.port';

/**
 * BUSINESS.md §4.3 + grill 0003: documentos — qualquer participante sobe/vê
 * (ACL de privacidade/is_shared fica no repositório). Júnior = baixa edição, não “criança”.
 */
export function visaoDe(papel: Papel): VisaoDaViagem {
  if (papel === 'owner' || papel === 'supreme_traveler') {
    return { itinerary: true, edit: true, expenses: true, documents: true };
  }
  if (papel === 'experienced_traveler') {
    return { itinerary: true, edit: true, expenses: true, documents: true };
  }
  return { itinerary: true, edit: false, expenses: false, documents: true };
}

/** Comentário de trip_participants: dono, supremo e experiente convidam. O júnior não. */
export function podeConvidar(papel: Papel): boolean {
  return papel === 'owner' || papel === 'supreme_traveler' || papel === 'experienced_traveler';
}

export function podeRemover(papel: Papel): boolean {
  return papel === 'owner' || papel === 'supreme_traveler';
}
