import type { AutomationEvent } from '../types'

export const WORKFLOW_EVENTS: AutomationEvent[] = [
  {
    id: 'ae-1',
    type: 'reminder',
    label: 'Visit reminder',
    detail: 'Text and email the day before a video visit (demo)',
    createdAt: new Date().toISOString(),
    relatedPatientId: 'sp-001',
    relatedProviderId: 'sv-101',
  },
  {
    id: 'ae-2',
    type: 'follow_up_created',
    label: 'Follow-up call',
    detail: 'Front desk task to check in after an urgent visit (demo)',
    createdAt: new Date().toISOString(),
    relatedPatientId: 'sp-002',
    relatedProviderId: 'sv-102',
  },
  {
    id: 'ae-3',
    type: 'referral_routed',
    label: 'Referral to dermatology',
    detail: 'Chart summary attached for the skin specialist (demo)',
    createdAt: new Date().toISOString(),
    relatedPatientId: 'sp-004',
    relatedProviderId: 'sv-104',
  },
  {
    id: 'ae-4',
    type: 'waitlist_fill',
    label: 'Open slot offered',
    detail: 'Called next patient on the waitlist after a cancellation (demo)',
    createdAt: new Date().toISOString(),
    relatedPatientId: 'sp-010',
    relatedProviderId: 'sv-111',
  },
  {
    id: 'ae-5',
    type: 'intake_nudge',
    label: 'Finish paperwork',
    detail: 'Gentle reminder to upload insurance card photo (demo)',
    createdAt: new Date().toISOString(),
    relatedPatientId: 'sp-003',
    relatedProviderId: null,
  },
]
