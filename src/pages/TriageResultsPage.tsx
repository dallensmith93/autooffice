import { CARE_PATH_LABELS } from '../constants/care-path-labels'
import { useAppState } from '../app/AppStateContext'
import {
  Badge,
  Card,
  ConfidenceBar,
  LinkButton,
  PageHeader,
} from '../shared/ui'
import { RequireResult } from './RequireResult'

function patientFriendlyTiming(u: string) {
  switch (u) {
    case 'emergent':
      return 'Right away / ER'
    case 'urgent':
      return 'Same day or soon'
    case 'soon':
      return 'Within a few days'
    default:
      return 'Routine'
  }
}

function Content() {
  const { result } = useAppState()
  if (!result) return null
  const { triage, intake } = result
  const urgencyTone =
    triage.severityIndicator === 'emergent'
      ? 'emergency'
      : triage.severityIndicator === 'urgent'
        ? 'urgent'
        : 'neutral'

  return (
    <div>
      <PageHeader
        eyebrow="Suggested type of care"
        title="Where to start"
        description="A starting-point idea for your front desk — not emergency advice and not a diagnosis. When in doubt, have the patient speak with a clinician."
        actions={<LinkButton to="/results/providers">See doctor ideas</LinkButton>}
      />
      <div className="grid gap-6 lg:grid-cols-3">
        <Card variant="elevated" className="lg:col-span-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="clinical">Main suggestion</Badge>
            <Badge tone={urgencyTone}>
              When to be seen: {patientFriendlyTiming(triage.severityIndicator)}
            </Badge>
          </div>
          <h2 className="mt-3 font-display text-2xl text-[var(--color-ink-900)]">
            {CARE_PATH_LABELS[triage.primaryPath]}
          </h2>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-[var(--color-ink-700)]">
            {triage.reasons.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
          <div className="mt-6 max-w-md">
            <ConfidenceBar
              label="How confident the demo is (not clinical certainty)"
              value={Math.round(triage.confidence * 100)}
            />
          </div>
          <div className="mt-6 rounded-xl bg-[var(--color-surface-2)] px-4 py-3 text-sm text-[var(--color-ink-700)]">
            <p className="font-semibold text-[var(--color-ink-900)]">Other options to consider</p>
            <ul className="mt-2 flex flex-wrap gap-2">
              {triage.alternatePaths.map((p) => (
                <li key={p}>
                  <Badge tone="neutral">{CARE_PATH_LABELS[p]}</Badge>
                </li>
              ))}
            </ul>
          </div>
        </Card>
        <Card variant="glass">
          <p className="text-xs font-semibold uppercase text-[var(--color-ink-400)]">
            From your check-in
          </p>
          <ul className="mt-3 space-y-2 text-sm text-[var(--color-ink-700)]">
            <li>
              <span className="font-medium text-[var(--color-ink-900)]">Topics we noticed:</span>{' '}
              {intake.symptomKeywords.length
                ? intake.symptomKeywords.join(', ')
                : 'Nothing specific flagged'}
            </li>
            <li>
              <span className="font-medium text-[var(--color-ink-900)]">How long:</span>{' '}
              {intake.durationText ?? 'Not sure'}
            </li>
            <li>
              <span className="font-medium text-[var(--color-ink-900)]">How intense it sounds:</span>{' '}
              {intake.severityHint}
            </li>
          </ul>
          <div className="mt-6 space-y-2 border-t border-[var(--color-border)] pt-4 text-xs text-[var(--color-ink-500)]">
            {triage.disclaimers.map((d) => (
              <p key={d}>{d}</p>
            ))}
          </div>
        </Card>
      </div>
      <div className="mt-8 flex flex-wrap gap-2">
        <LinkButton to="/results/providers">Doctor suggestions</LinkButton>
        <LinkButton to="/intake" variant="secondary">
          Change check-in
        </LinkButton>
      </div>
    </div>
  )
}

export function TriageResultsPage() {
  return (
    <RequireResult>
      <Content />
    </RequireResult>
  )
}
