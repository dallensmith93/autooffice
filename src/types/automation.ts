export type AutomationEventType =
  | 'reminder'
  | 'follow_up_created'
  | 'referral_routed'
  | 'escalation'
  | 'intake_nudge'
  | 'patient_message'
  | 'waitlist_fill'
  | 'reschedule_suggestion'

export type AutomationEvent = {
  id: string
  type: AutomationEventType
  label: string
  detail: string
  createdAt: string
  relatedPatientId: string | null
  relatedProviderId: string | null
}
