import { useMemo, useState } from 'react'
import { SYNTHETIC_PATIENTS } from '../patients'
import { Badge, Card, PageHeader } from '../shared/ui'

function whenToBeSeen(u: string) {
  if (u === 'emergent') return 'Right away'
  if (u === 'urgent') return 'Soon'
  if (u === 'soon') return 'Few days'
  return 'Routine'
}

export function SyntheticPatientsPage() {
  const [q, setQ] = useState('')
  const filtered = useMemo(() => {
    const t = q.toLowerCase()
    if (!t) return SYNTHETIC_PATIENTS
    return SYNTHETIC_PATIENTS.filter(
      (p) =>
        p.name.toLowerCase().includes(t) ||
        p.symptoms.some((s) => s.toLowerCase().includes(t)) ||
        p.insurance.includes(t),
    )
  }, [q])

  return (
    <div>
      <PageHeader
        eyebrow="Training library"
        title="Sample patient charts"
        description="Made-up people used to show how similar visits might look on the screen — not real patients."
      />
      <input
        className="mb-6 w-full max-w-md rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-1)] px-3 py-2 text-sm"
        placeholder="Search by name, symptom, or insurance…"
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />
      <div className="grid gap-4 md:grid-cols-2">
        {filtered.map((p) => (
          <Card key={p.id}>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-lg font-semibold text-[var(--color-ink-900)]">
                {p.name}
              </h3>
              <Badge tone="urgent">When: {whenToBeSeen(p.urgency)}</Badge>
            </div>
            <p className="mt-2 text-sm text-[var(--color-ink-600)]">
              Age {p.age} · {p.language} · {p.location}
            </p>
            <p className="mt-3 text-sm text-[var(--color-ink-700)]">
              {p.symptoms.join(', ')}
            </p>
            <p className="mt-2 text-xs text-[var(--color-ink-500)]">
              Sample no-show tendency: {(p.pastNoShowTendency * 100).toFixed(0)}% · Follow-up
              likelihood: {(p.followUpLikelihood * 100).toFixed(0)}%
            </p>
          </Card>
        ))}
      </div>
    </div>
  )
}
