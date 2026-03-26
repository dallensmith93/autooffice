import { OUTCOME_SIMULATIONS } from '../simulation-engine'
import { Card, ConfidenceBar, PageHeader } from '../shared/ui'

export function SimulationAnalyticsPage() {
  return (
    <div>
      <PageHeader
        eyebrow="After the visit (sample only)"
        title="Visit outlook"
        description="Guessed satisfaction, no-shows, and follow-ups — for storytelling in the demo, not for real quality reporting."
      />
      <div className="grid gap-4 md:grid-cols-3">
        {OUTCOME_SIMULATIONS.map((o) => (
          <Card key={o.visitId}>
            <p className="text-xs font-semibold uppercase text-[var(--color-ink-400)]">
              Sample visit {o.visitId}
            </p>
            <div className="mt-4 space-y-3">
              <ConfidenceBar
                label="How happy they might be (guess)"
                value={o.predictedSatisfaction * 100}
              />
              <ConfidenceBar
                label="Risk of not showing up (guess)"
                value={o.predictedNoShow * 100}
              />
              <ConfidenceBar
                label="Likely follow-up needed (guess)"
                value={o.predictedFollowUpNeed * 100}
              />
              <ConfidenceBar
                label="Referral might be next (guess)"
                value={o.referralEscalationRisk * 100}
              />
            </div>
            <p className="mt-4 text-sm text-[var(--color-ink-700)]">{o.notes}</p>
          </Card>
        ))}
      </div>
    </div>
  )
}
