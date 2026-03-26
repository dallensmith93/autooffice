import { useDeferredValue, useMemo } from 'react'
import { Card } from '../shared/ui'
import {
  getDoctorSpecialtySuggestions,
  issueTextLooksEmergent,
} from './specialtiesFromIssue'

type Props = {
  issueText: string
}

export function IssueDoctorGuideCard({ issueText }: Props) {
  const deferred = useDeferredValue(issueText)
  const emergent = useMemo(() => issueTextLooksEmergent(deferred), [deferred])
  const suggestions = useMemo(() => getDoctorSpecialtySuggestions(deferred), [deferred])

  if (!deferred.trim()) {
    return (
      <div className="mt-4 rounded-xl border border-dashed border-[var(--color-border)] bg-[var(--color-surface-1)]/60 px-4 py-3 text-sm text-[var(--color-ink-500)]">
        Describe what you’re experiencing above — we’ll suggest <strong>types of doctors</strong> and{' '}
        <strong>specialties</strong> that often fit (rules-based assistant, not a diagnosis).
      </div>
    )
  }

  return (
    <Card variant="glass" className="mt-4 border-teal-100/80 bg-gradient-to-br from-teal-50/40 to-white/80">
      <p className="text-xs font-bold uppercase tracking-wider text-[var(--color-clinical-600)]">
        Assistant read your issue
      </p>
      <p className="mt-1 text-sm text-[var(--color-ink-600)]">
        Suggested <strong>specialties</strong> and <strong>who to look for</strong> — we use the same
        hints when we search the NPI Registry after you submit. Not medical advice.
      </p>
      {emergent ? (
        <p className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm font-medium text-amber-950">
          Some phrases can mean an emergency. If you could be in danger, call <strong>911</strong> (or
          your local emergency number) — this list is not for emergencies.
        </p>
      ) : null}
      {suggestions.length === 0 ? (
        <p className="mt-3 text-sm text-[var(--color-ink-500)]">
          Add a bit more detail (symptoms, how long, severity) so we can narrow specialties.
        </p>
      ) : (
        <ul className="mt-4 space-y-4">
          {suggestions.map((s) => (
            <li
              key={s.id}
              className="rounded-xl border border-[var(--color-border)] bg-white/70 px-4 py-3 shadow-sm"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-base font-semibold text-[var(--color-ink-900)]">
                  {s.specialtyTitle}
                </h3>
                <span className="font-mono text-[10px] uppercase tracking-wide text-[var(--color-ink-400)]">
                  NPI search: {s.npiTaxonomySearch}
                </span>
              </div>
              <p className="mt-1 text-sm text-[var(--color-ink-600)]">{s.rationale}</p>
              <p className="mt-2 text-xs font-semibold text-[var(--color-ink-700)]">
                Kinds of clinicians to consider
              </p>
              <ul className="mt-1 list-disc space-y-0.5 pl-5 text-sm text-[var(--color-ink-700)]">
                {s.doctorRoles.map((role) => (
                  <li key={role}>{role}</li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}
