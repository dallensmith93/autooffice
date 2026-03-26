import { CARE_PATH_LABELS } from '../constants/care-path-labels'
import { DASHBOARD_SNAPSHOT } from '../analytics'
import { Card, ConfidenceBar, PageHeader } from '../shared/ui'

export function AdminDashboardPage() {
  const d = DASHBOARD_SNAPSHOT
  const paths = Object.entries(d.carePathDistribution).sort((a, b) => b[1] - a[1])
  const maxPath = Math.max(...paths.map(([, v]) => v), 1)

  return (
    <div>
      <PageHeader
        eyebrow="Front office"
        title="Practice snapshot"
        description="Illustrative numbers for the demo — not your real EHR or billing data."
      />
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <p className="text-xs font-semibold uppercase text-[var(--color-ink-400)]">
            Doctor schedule use
          </p>
          <p className="mt-2 text-3xl font-semibold text-[var(--color-ink-900)]">
            {(d.providerUtilization * 100).toFixed(0)}%
          </p>
          <ConfidenceBar className="mt-4" value={d.providerUtilization * 100} />
        </Card>
        <Card>
          <p className="text-xs font-semibold uppercase text-[var(--color-ink-400)]">
            Avg. match quality (demo)
          </p>
          <p className="mt-2 text-3xl font-semibold text-[var(--color-ink-900)]">
            {(d.avgMatchConfidence * 100).toFixed(0)}%
          </p>
          <ConfidenceBar className="mt-4" value={d.avgMatchConfidence * 100} />
        </Card>
        <Card>
          <p className="text-xs font-semibold uppercase text-[var(--color-ink-400)]">
            How full the schedule feels
          </p>
          <p className="mt-2 text-3xl font-semibold text-[var(--color-ink-900)]">
            {(d.capacityPressure * 100).toFixed(0)}%
          </p>
          <ConfidenceBar className="mt-4" value={d.capacityPressure * 100} />
        </Card>
      </div>
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card>
          <p className="text-sm font-semibold text-[var(--color-ink-900)]">
            Where visits are going (demo mix)
          </p>
          <div className="mt-4 space-y-3">
            {paths.map(([key, val]) => (
              <div key={key}>
                <div className="flex justify-between text-xs text-[var(--color-ink-500)]">
                  <span>{CARE_PATH_LABELS[key as keyof typeof CARE_PATH_LABELS]}</span>
                  <span>{val}%</span>
                </div>
                <div className="mt-1 h-2 rounded-full bg-[var(--color-surface-2)]">
                  <div
                    className="h-2 rounded-full bg-[var(--color-clinical-500)]"
                    style={{ width: `${(val / maxPath) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>
        <Card>
          <p className="text-sm font-semibold text-[var(--color-ink-900)]">
            Demand and day-to-day mix
          </p>
          <ul className="mt-4 space-y-3 text-sm text-[var(--color-ink-700)]">
            <li>Video visits: {(d.telehealthShare * 100).toFixed(0)}%</li>
            <li>In-office visits: {(d.inPersonShare * 100).toFixed(0)}%</li>
            <li>Referrals out: {(d.referralRate * 100).toFixed(1)}%</li>
            <li>No-shows (trend): {(d.noShowTrend * 100).toFixed(1)} points</li>
            <li>Satisfaction (trend): +{(d.satisfactionTrend * 100).toFixed(1)} points</li>
            <li>Background tasks today (demo): {d.automationEventsLast24h}</li>
          </ul>
        </Card>
      </div>
    </div>
  )
}
