import { PROVIDER_ARCHETYPES } from '../provider-archetypes'
import { Card, PageHeader } from '../shared/ui'

export function ArchetypesPage() {
  return (
    <div>
      <PageHeader
        eyebrow="How visits feel"
        title="Care styles"
        description="Short descriptions of the kinds of doctor–patient styles the demo uses when sorting suggestions — like “gentle pediatric” or “quick urgent care.”"
      />
      <div className="grid gap-4 md:grid-cols-2">
        {PROVIDER_ARCHETYPES.map((a) => (
          <Card key={a.id}>
            <h3 className="text-lg font-semibold text-[var(--color-ink-900)]">
              {a.label}
            </h3>
            <p className="mt-2 text-sm text-[var(--color-ink-700)]">{a.summary}</p>
            <p className="mt-4 text-xs font-semibold uppercase text-[var(--color-ink-400)]">
              Often tied to these specialties
            </p>
            <p className="text-sm text-[var(--color-ink-600)]">
              {a.idealSpecialties.join(', ')}
            </p>
            <p className="mt-3 text-xs font-semibold uppercase text-[var(--color-ink-400)]">
              Typical visit format
            </p>
            <p className="text-sm text-[var(--color-ink-600)]">
              {a.typicalVisitModes.join(', ')}
            </p>
          </Card>
        ))}
      </div>
    </div>
  )
}
