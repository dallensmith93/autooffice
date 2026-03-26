import type { NormalizedIntake } from './intake'
import type { RankedProviderMatch } from './matching'
import type { RealProviderResult } from './real-provider'
import type { SyntheticPatient } from './synthetic-patient'
import type { ProviderArchetype } from './archetype'
import type { SchedulingRecommendation } from './scheduling'
import type { TriageDecision } from './triage'

export type SimilarSyntheticCase = {
  patient: SyntheticPatient
  similarity: number
  factors: string[]
}

export type RegistrySearchMeta = {
  /** npi = CMS NPI Registry; mock_fallback = network/empty or explicit mock mode */
  mode: 'npi' | 'mock' | 'mock_fallback'
  zipQueried: string
  taxonomyDescription?: string
  liveResultCount: number
  detail?: string
}

export type GooglePlacesSummary = {
  /** Rows with a numeric Google rating after enrichment */
  rowsWithRating: number
  mode: 'enriched' | 'skipped_no_key' | 'partial'
}

export type RecommendationResult = {
  intake: NormalizedIntake
  triage: TriageDecision
  similarPatients: SimilarSyntheticCase[]
  archetypes: ProviderArchetype[]
  rankedProviders: RankedProviderMatch[]
  realProviders: RealProviderResult[]
  scheduling: SchedulingRecommendation
  narrativeSummary: string
  registrySearch?: RegistrySearchMeta
  /** When Places runs, list order is best Google rating → worst; see disclaimer in UI. */
  googlePlaces?: GooglePlacesSummary
}
