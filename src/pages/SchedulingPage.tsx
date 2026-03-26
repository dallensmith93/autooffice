import { useAppState } from '../app/AppStateContext'
import { Badge, Card, LinkButton, PageHeader } from '../shared/ui'
import { RequireResult } from './RequireResult'

function visitLabel(mode: string) {
  return mode === 'telehealth' ? 'Video visit' : 'In person'
}

function Content() {
  const { result } = useAppState()
  if (!result) return null
  const { scheduling, narrativeSummary } = result

  return (
    <div>
      <PageHeader
        eyebrow="Appointment ideas"
        title="Suggested times"
        description="Example times only — your office would still call or text the patient to confirm. Nothing here books a real visit."
        actions={<LinkButton to="/admin">Office overview</LinkButton>}
      />
      <Card variant="elevated" className="border-teal-200/80 ring-2 ring-teal-200/30">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="clinical">First choice (demo)</Badge>
          <Badge tone="neutral">{visitLabel(scheduling.bestSlot.mode)}</Badge>
        </div>
        <h2 className="mt-3 font-display text-2xl text-[var(--color-ink-900)]">
          {scheduling.bestSlot.start}
        </h2>
        <p className="mt-2 text-sm text-[var(--color-ink-600)]">
          {scheduling.bestSlot.locationLabel}
        </p>
        <p className="mt-4 text-sm text-[var(--color-ink-700)]">{narrativeSummary}</p>
      </Card>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <Card>
          <p className="text-sm font-semibold text-[var(--color-ink-900)]">
            Why we picked it
          </p>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-[var(--color-ink-700)]">
            {scheduling.reasons.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </Card>
        <Card>
          <p className="text-sm font-semibold text-[var(--color-ink-900)]">
            Other times that could work
          </p>
          <ul className="mt-4 space-y-3 text-sm text-[var(--color-ink-700)]">
            {scheduling.alternates.map((a) => (
              <li
                key={a.id}
                className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-0)] px-3 py-2"
              >
                <span className="font-medium text-[var(--color-ink-900)]">{a.start}</span>
                <span className="ml-2 text-xs text-[var(--color-ink-500)]">
                  {visitLabel(a.mode)}
                </span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
      <div className="mt-8 flex flex-wrap gap-2">
        <LinkButton to="/results/providers" variant="secondary">
          Back to doctors
        </LinkButton>
        <LinkButton to="/demo">Try another sample visit</LinkButton>
      </div>
    </div>
  )
}

export function SchedulingPage() {
  return (
    <RequireResult>
      <Content />
    </RequireResult>
  )
}
