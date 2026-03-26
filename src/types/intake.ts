import type { UrgencyLevel, VisitModePreference } from './care-path'

/** Raw fields captured in the UI before normalization. */
export type PatientInputDraft = {
  freeTextDescription: string
  insurancePlanId: string
  locationZip: string
  languagePreference: string
  visitMode: VisitModePreference
  availabilityNotes: string
  carePreferencesNotes: string
}

/** Normalized intake consumed by triage, similarity, and matching. */
export type NormalizedIntake = {
  symptomKeywords: string[]
  symptomSummary: string
  durationText: string | null
  durationDaysEstimate: number | null
  severityHint: 'mild' | 'moderate' | 'severe' | 'unknown'
  urgencyLevel: UrgencyLevel
  insurancePlanId: string
  locationZip: string
  languagePreference: string
  visitMode: VisitModePreference
  availabilityNotes: string
  carePreferencesNotes: string
  extractedUrgencySignals: string[]
}
