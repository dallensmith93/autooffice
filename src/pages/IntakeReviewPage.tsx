import { useNavigate } from 'react-router-dom'
import { INSURANCE_PLANS } from '../constants/insurance-plans'
import { useAppState } from '../app/AppStateContext'
import { getDoctorSpecialtySuggestions } from '../issue-guidance'
import { Badge, Button, Card, OrchestrationSteps, PageHeader } from '../shared/ui'

export function IntakeReviewPage() {
  const { draft, runPipeline, busy, error } = useAppState()
  const navigate = useNavigate()
  const insLabel =
    INSURANCE_PLANS.find((p) => p.id === draft.insurancePlanId)?.label ??
    draft.insurancePlanId
  const issueGuide = getDoctorSpecialtySuggestions(draft.freeTextDescription)

  async function onSubmit() {
    await runPipeline()
    navigate('/results/triage')
  }

  return (
    <div>
      <PageHeader
        eyebrow="Almost done"
        title="Review your check-in"
        description="When you continue, we’ll suggest a type of care, some doctors to consider, and sample times. None of this books a real appointment."
        actions={
          <Button variant="secondary" type="button" onClick={() => navigate('/intake')}>
            Edit answers
          </Button>
        }
      />
      <OrchestrationSteps active={busy} className="mb-6" />
      <Card variant="glass">
        <div className="grid gap-4 text-sm text-[var(--color-ink-700)] sm:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase text-[var(--color-ink-400)]">
              What you wrote
            </p>
            <p className="mt-1 whitespace-pre-wrap text-[var(--color-ink-900)]">
              {draft.freeTextDescription || '—'}
            </p>
          </div>
          <div className="space-y-3">
            <div>
              <p className="text-xs font-semibold uppercase text-[var(--color-ink-400)]">
                Insurance
              </p>
              <p className="mt-1 text-[var(--color-ink-900)]">{insLabel}</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase text-[var(--color-ink-400)]">
                Area & language
              </p>
              <p className="mt-1 text-[var(--color-ink-900)]">
                {draft.locationZip} · {draft.languagePreference}
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase text-[var(--color-ink-400)]">
                Visit type
              </p>
              <p className="mt-1 text-[var(--color-ink-900)]">{draft.visitMode}</p>
            </div>
          </div>
        </div>
        {issueGuide.length ? (
          <div className="mt-6 rounded-xl border border-teal-100 bg-teal-50/50 px-4 py-3 text-sm text-[var(--color-ink-700)]">
            <p className="text-xs font-semibold uppercase text-[var(--color-clinical-600)]">
              NPI search will try these specialties first
            </p>
            <p className="mt-1 text-xs text-[var(--color-ink-500)]">
              From your description (same assistant rules as check-in). Triage may add another filter
              at the end.
            </p>
            <ul className="mt-2 flex flex-wrap gap-2">
              {issueGuide.map((s) => (
                <li
                  key={s.id}
                  className="rounded-full bg-white/90 px-3 py-1 text-xs font-medium text-[var(--color-ink-800)] shadow-sm ring-1 ring-teal-100"
                >
                  {s.specialtyTitle}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        {error ? (
          <p className="mt-4 text-sm text-red-700" role="alert">
            {error}
          </p>
        ) : null}
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Badge tone="clinical">Step 2 of 2</Badge>
          <Button type="button" disabled={busy} onClick={() => void onSubmit()}>
            {busy ? 'Working…' : 'Get my visit suggestions'}
          </Button>
        </div>
      </Card>
    </div>
  )
}
