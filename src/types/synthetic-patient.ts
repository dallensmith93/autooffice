import type { Sex, UrgencyLevel, VisitModePreference } from './care-path'

export type SyntheticPatient = {
  id: string
  name: string
  age: number
  sex: Sex
  symptoms: string[]
  duration: string
  severity: 'mild' | 'moderate' | 'severe'
  medicalHistory: string[]
  medications: string[]
  allergies: string[]
  insurance: string
  location: string
  language: string
  urgency: UrgencyLevel
  preferredAppointmentType: VisitModePreference
  preferredCommunicationStyle: 'direct' | 'warm' | 'detailed' | 'brief'
  careGoals: string[]
  availability: string
  riskFlags: string[]
  behavioralTraits: string[]
  pastNoShowTendency: number
  followUpLikelihood: number
}
