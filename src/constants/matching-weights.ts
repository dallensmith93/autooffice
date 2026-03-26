/** Default weights for rules-based matching (sum need not be 1; renormalized in engine). */
export const MATCH_WEIGHTS = {
  specialty: 1.15,
  symptom: 1.2,
  urgency: 1.1,
  insurance: 1,
  language: 0.85,
  location: 1,
  availability: 0.9,
  capacity: 0.65,
  preference: 0.7,
  visitMode: 0.95,
  archetypeFit: 0.85,
  syntheticConfidence: 0.75,
} as const
