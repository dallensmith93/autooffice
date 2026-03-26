/** Subscores for weighted provider ranking (0–1 each unless noted). */
export type MatchScoreBreakdown = {
  specialty: number
  symptom: number
  urgency: number
  insurance: number
  language: number
  location: number
  availability: number
  capacity: number
  preference: number
  visitMode: number
  archetypeFit: number
  syntheticConfidence: number
  /** Weighted aggregate 0–100 for display */
  finalScore: number
}

export type RankedProviderMatch = {
  providerId: string
  isSynthetic: boolean
  breakdown: MatchScoreBreakdown
  explanationBullets: string[]
  constraintNegatives: string[]
}
