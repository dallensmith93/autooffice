import { useNavigate } from 'react-router-dom'
import { INSURANCE_PLANS } from '../constants/insurance-plans'
import { useAppState } from '../app/AppStateContext'
import { IssueDoctorGuideCard } from '../issue-guidance'
import {
  Badge,
  Button,
  Card,
  Disclaimer,
  LinkButton,
  PageHeader,
} from '../shared/ui'

export function IntakeFormPage() {
  const { draft, patchDraft } = useAppState()
  const navigate = useNavigate()

  return (
    <div>
      <PageHeader
        eyebrow="Patient check-in"
        title="Tell us what’s going on"
        description="Use everyday language. This step helps the front desk organize your answers — it does not diagnose you."
        actions={<LinkButton to="/">Home</LinkButton>}
      />
      <Disclaimer variant="banner" className="mb-6" />
      <Card variant="glass">
        <label className="block text-sm font-semibold text-[var(--color-ink-900)]">
          What are you experiencing?
        </label>
        <textarea
          className="mt-2 min-h-36 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-0)] px-3 py-2 text-sm text-[var(--color-ink-900)] focus:border-[var(--color-clinical-500)] focus:outline-none"
          placeholder="Example: headaches most evenings after work, stiff neck, about two weeks…"
          value={draft.freeTextDescription}
          onChange={(e) => patchDraft({ freeTextDescription: e.target.value })}
        />
        <IssueDoctorGuideCard issueText={draft.freeTextDescription} />
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-sm font-semibold text-[var(--color-ink-900)]">
              Insurance
            </label>
            <select
              className="mt-2 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-1)] px-3 py-2 text-sm"
              value={draft.insurancePlanId}
              onChange={(e) => patchDraft({ insurancePlanId: e.target.value })}
            >
              {INSURANCE_PLANS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-sm font-semibold text-[var(--color-ink-900)]">
              Zip code
            </label>
            <input
              className="mt-2 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-1)] px-3 py-2 text-sm"
              value={draft.locationZip}
              onChange={(e) => patchDraft({ locationZip: e.target.value })}
            />
          </div>
          <div>
            <label className="text-sm font-semibold text-[var(--color-ink-900)]">
              Preferred language
            </label>
            <input
              className="mt-2 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-1)] px-3 py-2 text-sm"
              value={draft.languagePreference}
              onChange={(e) => patchDraft({ languagePreference: e.target.value })}
            />
          </div>
          <div>
            <label className="text-sm font-semibold text-[var(--color-ink-900)]">
              Visit type
            </label>
            <select
              className="mt-2 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-1)] px-3 py-2 text-sm"
              value={draft.visitMode}
              onChange={(e) =>
                patchDraft({
                  visitMode: e.target.value as typeof draft.visitMode,
                })
              }
            >
              <option value="either">No preference</option>
              <option value="in_person">In person</option>
              <option value="telehealth">Video visit</option>
            </select>
          </div>
        </div>
        <div className="mt-4">
          <label className="text-sm font-semibold text-[var(--color-ink-900)]">
            When can you usually come in?
          </label>
          <input
            className="mt-2 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-1)] px-3 py-2 text-sm"
            value={draft.availabilityNotes}
            onChange={(e) => patchDraft({ availabilityNotes: e.target.value })}
          />
        </div>
        <div className="mt-4">
          <label className="text-sm font-semibold text-[var(--color-ink-900)]">
            Anything else we should know?
          </label>
          <textarea
            className="mt-2 min-h-20 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-0)] px-3 py-2 text-sm"
            value={draft.carePreferencesNotes}
            onChange={(e) =>
              patchDraft({ carePreferencesNotes: e.target.value })
            }
          />
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Badge tone="clinical">Step 1 of 2</Badge>
          <Button type="button" onClick={() => navigate('/intake/review')}>
            Review before submitting
          </Button>
        </div>
      </Card>
    </div>
  )
}
