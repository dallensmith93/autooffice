import { WORKFLOW_EVENTS } from '../automation'
import { Badge, Card, PageHeader } from '../shared/ui'

const typeTone = {
  reminder: 'clinical',
  follow_up_created: 'neutral',
  referral_routed: 'success',
  escalation: 'urgent',
  intake_nudge: 'neutral',
  patient_message: 'neutral',
  waitlist_fill: 'clinical',
  reschedule_suggestion: 'neutral',
} as const

const typeLabel: Record<string, string> = {
  reminder: 'Reminder',
  follow_up_created: 'Follow-up',
  referral_routed: 'Referral',
  escalation: 'Escalation',
  intake_nudge: 'Forms',
  patient_message: 'Message',
  waitlist_fill: 'Waitlist',
  reschedule_suggestion: 'Reschedule',
}

export function AutomationPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Front desk & back office"
        title="Tasks the office might run"
        description="A sample task list — reminders, referrals, and filling open slots. Nothing here connects to a live phone or EHR."
      />
      <div className="space-y-3">
        {WORKFLOW_EVENTS.map((e) => (
          <Card key={e.id} padding="sm">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={typeTone[e.type] ?? 'neutral'}>
                {typeLabel[e.type] ?? e.type.replace(/_/g, ' ')}
              </Badge>
              <span className="text-sm font-semibold text-[var(--color-ink-900)]">
                {e.label}
              </span>
            </div>
            <p className="mt-2 text-sm text-[var(--color-ink-700)]">{e.detail}</p>
            <p className="mt-2 text-xs text-[var(--color-ink-400)]">
              {new Date(e.createdAt).toLocaleString()} · Patient {e.relatedPatientId ?? 'n/a'}{' '}
              · Doctor {e.relatedProviderId ?? 'n/a'}
            </p>
          </Card>
        ))}
      </div>
    </div>
  )
}
