export type AppointmentSlot = {
  id: string
  providerId: string
  start: string
  end: string
  mode: 'in_person' | 'telehealth'
  locationLabel: string | null
  score: number
}

export type SchedulingRecommendation = {
  bestSlot: AppointmentSlot
  alternates: AppointmentSlot[]
  reasons: string[]
}
