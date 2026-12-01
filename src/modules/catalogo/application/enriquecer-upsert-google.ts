import { FotoUpsertValidada, PayloadUpsertOsm } from '../domain/ports/catalogo.port';
import { GooglePlacesCliente } from '../domain/ports/google-places.port';

/**
 * Completa o payload de upsert Google com Place Details + URLs de foto que
 * responderam HTTP 200. Fotos inválidas são descartadas e não entram no cadastro.
 */
export async function enriquecerUpsertGoogle(
  google: GooglePlacesCliente,
  payload: PayloadUpsertOsm,
): Promise<PayloadUpsertOsm> {
  if (payload.provider !== 'google_places' || !payload.externalId) return payload;

  const detalhe = await google.detalhes(payload.externalId, payload.idioma);
  if (!detalhe) return payload;

  const fotosFonte =
    detalhe.photos.length > 0
      ? detalhe.photos
      : detalhe.photoReference
        ? [{ reference: detalhe.photoReference }]
        : payload.googlePhotoReference
          ? [{ reference: payload.googlePhotoReference }]
          : [];

  const fotosValidadas: FotoUpsertValidada[] = [];
  for (const foto of fotosFonte) {
    const url = await google.urlFotoSeOk(foto.reference, 800);
    if (!url) continue;
    fotosValidadas.push({
      url,
      reference: foto.reference,
      width: 'width' in foto ? (foto.width ?? null) : null,
      height: 'height' in foto ? (foto.height ?? null) : null,
    });
  }

  return {
    ...payload,
    name: detalhe.name || payload.name,
    lat: detalhe.lat,
    lng: detalhe.lng,
    line1: detalhe.address ?? payload.line1,
    displayName: detalhe.address ?? (detalhe.name || payload.displayName),
    googlePhotoReference: fotosValidadas[0]?.reference ?? detalhe.photoReference ?? payload.googlePhotoReference ?? null,
    rating: detalhe.rating ?? payload.rating ?? null,
    userRatingsTotal: detalhe.userRatingsTotal ?? payload.userRatingsTotal ?? null,
    description: detalhe.description ?? payload.description ?? null,
    phone: detalhe.phone ?? payload.phone ?? null,
    website: detalhe.website ?? payload.website ?? null,
    priceLevel: detalhe.priceLevel ?? payload.priceLevel ?? null,
    businessStatus: detalhe.businessStatus ?? payload.businessStatus ?? null,
    types: detalhe.types?.length ? detalhe.types : payload.types,
    openingHoursWeekdayText: detalhe.openingHoursWeekdayText ?? payload.openingHoursWeekdayText,
    openingHoursPeriods: detalhe.openingHoursPeriods ?? payload.openingHoursPeriods,
    reviews: detalhe.reviews ?? payload.reviews,
    fotosValidadas,
    googleDetalheBruto: {
      placeId: detalhe.placeId,
      types: detalhe.types,
      businessStatus: detalhe.businessStatus ?? null,
      priceLevel: detalhe.priceLevel ?? null,
      rating: detalhe.rating ?? null,
      userRatingsTotal: detalhe.userRatingsTotal ?? null,
      photosCount: detalhe.photos.length,
      fotosOk: fotosValidadas.length,
      openingHoursWeekdayText: detalhe.openingHoursWeekdayText ?? [],
      reviewsCount: detalhe.reviews?.length ?? 0,
    },
  };
}
