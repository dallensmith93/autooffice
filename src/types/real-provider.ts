export type GoogleEnrichmentStatus =
  | 'ok'
  | 'not_found'
  | 'skipped_no_key'
  | 'error'
  | 'not_attempted'

/** Result row from provider lookup adapter (mock or CMS NPI Registry). */
export type RealProviderResult = {
  id: string
  /** Present when row came from the NPI Registry (CMS public data). */
  npiNumber?: string
  name: string
  specialtyCategory: string
  addressLine: string
  city: string
  state: string
  zip: string
  distanceMiles: number
  phone: string | null
  telehealth: boolean
  acceptsInsuranceHints: string[]
  nextAvailableSummary: string | null
  source: 'live' | 'mock'
  /** Google Places (aggregate listing — not individual review text). */
  googlePlaceId?: string | null
  googleRating?: number | null
  googleUserRatingCount?: number | null
  googleMapsUrl?: string | null
  /** Practice site when Google lists one — often where scheduling lives. */
  practiceWebsiteUrl?: string | null
  googleEnrichmentStatus?: GoogleEnrichmentStatus
}
