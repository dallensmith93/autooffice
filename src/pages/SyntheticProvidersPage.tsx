import { useMemo, useState } from 'react'
import { SYNTHETIC_PROVIDERS } from '../providers'
import { Badge, Card, PageHeader } from '../shared/ui'

export function SyntheticProvidersPage() {
  const [q, setQ] = useState('')
  const filtered = useMemo(() => {
    const t = q.toLowerCase()
    if (!t) return SYNTHETIC_PROVIDERS
    return SYNTHETIC_PROVIDERS.filter(
      (p) =>
        p.name.toLowerCase().includes(t) ||
        p.specialty.toLowerCase().includes(t) ||
        p.supportedConditions.some((c) => c.toLowerCase().includes(t)),
    )
  }, [q])

  return (
    <div>
      <PageHeader
        eyebrow="Practice roster (sample)"
        title="Our doctors — demo list"
        description="Example doctors for the walkthrough. A real office would load your own providers and schedules."
      />
      <input
        className="mb-6 w-full max-w-md rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-1)] px-3 py-2 text-sm"
        placeholder="Search by name, specialty, or condition…"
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
              <Badge tone="clinical">{p.specialty}</Badge>
            </div>
            <p className="mt-2 text-sm text-[var(--color-ink-600)]">
              {p.providerType.toUpperCase()} · {p.location} · Panel size ~{p.capacity}
            </p>
            <p className="mt-3 text-xs uppercase tracking-wide text-[var(--color-ink-400)]">
              Video or in-office
            </p>
            <p className="text-sm text-[var(--color-ink-700)]">
              {p.telehealthSupport ? 'Offers video visits' : 'In-office only'} ·{' '}
              {p.inPersonSupport ? 'Sees patients on-site' : 'No in-office hours in sample'}
            </p>
            <p className="mt-2 text-sm text-[var(--color-ink-700)]">
              {p.careStyle}
            </p>
          </Card>
        ))}
      </div>
    </div>
  )
}
