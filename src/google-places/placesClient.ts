/** Google Places API (Legacy) — Find Place + Place Details. */

type Json = Record<string, unknown>

function canUseGooglePlaces(): boolean {
  /** Proxy still needs the key in `.env` (Vite injects it server-side in dev). */
  return !!import.meta.env.VITE_GOOGLE_PLACES_API_KEY?.trim()
}

export function isGooglePlacesConfigured(): boolean {
  return canUseGooglePlaces()
}

async function placesGet(endpoint: string, params: Record<string, string>): Promise<Json> {
  const qs = new URLSearchParams(params)
  const key = import.meta.env.VITE_GOOGLE_PLACES_API_KEY?.trim() ?? ''
  const useDevProxy = import.meta.env.DEV && import.meta.env.VITE_GOOGLE_PLACES_PROXY !== 'false'

  let url: string
  if (useDevProxy) {
    url = `/google-maps-api/${endpoint}?${qs}`
  } else {
    if (!key) throw new Error('VITE_GOOGLE_PLACES_API_KEY is not set')
    qs.set('key', key)
    url = `https://maps.googleapis.com/maps/api/${endpoint}?${qs}`
  }

  const res = await fetch(url)
  if (!res.ok) throw new Error(`Places HTTP ${res.status}`)
  return (await res.json()) as Json
}

type FindPlaceCandidate = {
  place_id?: string
  name?: string
  rating?: number
  user_ratings_total?: number
}

export async function findPlaceFromText(fullQuery: string): Promise<{
  placeId: string
  rating?: number
  userRatingsTotal?: number
} | null> {
  const data = await placesGet('place/findplacefromtext/json', {
    input: fullQuery,
    inputtype: 'textquery',
    fields: 'place_id,name,rating,user_ratings_total',
    components: 'country:US',
  })
  const status = data.status as string
  if (status !== 'OK' || !Array.isArray(data.candidates) || data.candidates.length === 0) {
    return null
  }
  const c = data.candidates[0] as FindPlaceCandidate
  if (!c.place_id) return null
  return {
    placeId: c.place_id,
    rating: c.rating,
    userRatingsTotal: c.user_ratings_total,
  }
}

export async function fetchPlaceDetails(placeId: string): Promise<{
  rating?: number
  userRatingsTotal?: number
  googleMapsUrl?: string
  website?: string
} | null> {
  const data = await placesGet('place/details/json', {
    place_id: placeId,
    fields: 'rating,user_ratings_total,url,website',
  })
  const status = data.status as string
  if (status !== 'OK' || !data.result || typeof data.result !== 'object') return null
  const r = data.result as Record<string, unknown>
  return {
    rating: typeof r.rating === 'number' ? r.rating : undefined,
    userRatingsTotal: typeof r.user_ratings_total === 'number' ? r.user_ratings_total : undefined,
    googleMapsUrl: typeof r.url === 'string' ? r.url : undefined,
    website: typeof r.website === 'string' ? r.website : undefined,
  }
}
