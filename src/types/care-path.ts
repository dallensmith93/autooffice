/** Recommended care setting / pathway (routing only, not diagnosis). */
export type CarePath =
  | 'emergency_care'
  | 'urgent_care'
  | 'primary_care'
  | 'specialist'
  | 'telehealth'
  | 'imaging'
  | 'labs'
  | 'follow_up'
  | 'self_care_guidance'

export type VisitModePreference = 'in_person' | 'telehealth' | 'either'

export type UrgencyLevel = 'routine' | 'soon' | 'urgent' | 'emergent'

export type Sex = 'female' | 'male' | 'non_binary' | 'unspecified'

export type ProviderType =
  | 'physician'
  | 'np'
  | 'pa'
  | 'therapist'
  | 'chiropractor'
  | 'other'
