import type { RealProviderResult } from '../types'
import { fetchPlaceDetails, findPlaceFromText, isGooglePlacesConfigured } from './placesClient'

function buildPlaceQuery(r: RealProviderResult): string {
  return [r.name, r.addressLine, r.city, r.state, r.zip].filter(Boolean).join(', ')
}

function buildFallbackQuery(r: RealProviderResult): string {
  return [r.name, r.city, r.state].filter(Boolean).join(', ')
}

async function enrichOne(row: RealProviderResult): Promise<RealProviderResult> {
  if (row.source !== 'live' || !row.npiNumber) {
    return { ...row, googleEnrichmentStatus: 'not_attempted' }
  }

  try {
    let found = await findPlaceFromText(buildPlaceQuery(row))
    if (!found) found = await findPlaceFromText(buildFallbackQuery(row))
    if (!found) {
      return {
        ...row,
        googleEnrichmentStatus: 'not_found',
        googleRating: null,
        googleUserRatingCount: null,
        googleMapsUrl: null,
        practiceWebsiteUrl: null,
        googlePlaceId: null,
      }
    }

    let rating = found.rating
    let userRatingsTotal = found.userRatingsTotal
    let googleMapsUrl: string | undefined
    let website: string | undefined

    const det = await fetchPlaceDetails(found.placeId)
    if (det) {
      if (det.rating != null) rating = det.rating
      if (det.userRatingsTotal != null) userRatingsTotal = det.userRatingsTotal
      googleMapsUrl = det.googleMapsUrl
      website = det.website
    }

    return {
      ...row,
      googlePlaceId: found.placeId,
      googleRating: rating ?? null,
      googleUserRatingCount: userRatingsTotal ?? null,
      googleMapsUrl: googleMapsUrl ?? null,
      practiceWebsiteUrl: website ?? null,
      googleEnrichmentStatus: 'ok',
    }
  } catch {
    return {
      ...row,
      googleEnrichmentStatus: 'error',
      googleRating: null,
      googleUserRatingCount: null,
      googleMapsUrl: null,
      practiceWebsiteUrl: null,
      googlePlaceId: null,
    }
  }
}

async function mapPool<T, R>(items: T[], fn: (t: T) => Promise<R>, chunk: number): Promise<R[]> {
  const out: R[] = []
  for (let i = 0; i < items.length; i += chunk) {
    const slice = items.slice(i, i + chunk)
    const part = await Promise.all(slice.map(fn))
    out.push(...part)
  }
  return out
}

/**
 * Looks up each live NPI row in Google Places for aggregate star rating, review count,
 * Google Maps URL (full reviews), and practice website when Google lists one.
 * Requires `VITE_GOOGLE_PLACES_API_KEY` (or dev proxy with the same in `.env`).
 */
export async function enrichRealProvidersWithGooglePlaces(
  rows: RealProviderResult[],
): Promise<RealProviderResult[]> {
  if (!isGooglePlacesConfigured()) {
    return rows.map((r) =>
      r.source === 'live' && r.npiNumber
        ? { ...r, googleEnrichmentStatus: 'skipped_no_key' as const }
        : r,
    )
  }

  const toEnrich = rows.filter((r) => r.source === 'live' && r.npiNumber)
  if (toEnrich.length === 0) return rows

  const enrichedList = await mapPool(toEnrich, enrichOne, 3)
  const byId = new Map(enrichedList.map((r) => [r.id, r]))

  return rows.map((r) => byId.get(r.id) ?? r)
}
