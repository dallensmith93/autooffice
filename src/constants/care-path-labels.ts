import type { CarePath } from '../types'

export const CARE_PATH_LABELS: Record<CarePath, string> = {
  emergency_care: 'Emergency room',
  urgent_care: 'Urgent care or same-day clinic',
  primary_care: 'Primary care visit',
  specialist: 'Specialist visit',
  telehealth: 'Video visit',
  imaging: 'Imaging center',
  labs: 'Lab visit',
  follow_up: 'Follow-up visit',
  self_care_guidance: 'Care tips at home (not a substitute for a visit)',
}
