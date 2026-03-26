import type { RealProviderResult } from '../types'
import type { TriageDecision } from '../types/triage'

export type ProviderSearchQuery = {
  zip: string
  specialtyHints: string[]
  /** Used to pick an NPI taxonomy filter when querying CMS. */
  triage?: TriageDecision
  /**
   * Ordered CMS `taxonomy_description` filters from the patient’s issue text (rules-based).
   * Tried in order until enough NPI rows are found.
   */
  taxonomyDescriptions?: string[]
  maxDistanceMiles?: number
  limit?: number
}

/** Adapter boundary for geographic / directory provider APIs (mock or live). */
export interface ProviderSearchPort {
  search(query: ProviderSearchQuery): Promise<RealProviderResult[]>
}
