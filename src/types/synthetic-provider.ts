import type { ProviderType } from './care-path'

export type SyntheticProvider = {
  id: string
  name: string
  specialty: string
  subspecialty: string | null
  providerType: ProviderType
  supportedConditions: string[]
  acceptedInsurance: string[]
  telehealthSupport: boolean
  inPersonSupport: boolean
  languages: string[]
  location: string
  scheduleSummary: string
  capacity: number
  careStyle: string
  experienceScore: number
  outcomeScore: number
  availabilityProfile: 'open' | 'moderate' | 'tight'
  ageGroupsServed: string[]
  referralRequirements: string
  networkAffiliation: string
}
