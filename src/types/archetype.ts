/** Higher-level provider pattern used for ranking and explanations. */
export type ProviderArchetype = {
  id: string
  label: string
  summary: string
  idealSpecialties: string[]
  idealConditions: string[]
  careStyleKeywords: string[]
  typicalVisitModes: ('in_person' | 'telehealth')[]
  languagesBias: string[]
  urgencyBias: 'routine' | 'soon' | 'urgent' | 'any'
}
