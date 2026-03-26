import { SYNTHETIC_PROVIDERS } from '../providers'
import { useAppState } from '../app/AppStateContext'
import { Card, ConfidenceBar, LinkButton, PageHeader } from '../shared/ui'
import { RequireResult } from './RequireResult'

function Content() {
  const { result } = useAppState()
  if (!result) return null
  const { rankedProviders, similarPatients, archetypes, realProviders, registrySearch, googlePlaces } =
    result

  const synthName = (id: string) =>
    SYNTHETIC_PROVIDERS.find((p) => p.id === id)?.name ?? id

  const sortNote =
    googlePlaces?.rowsWithRating && googlePlaces.rowsWithRating > 0
      ? ` Real NPI listings with Google data are sorted **best rating first** (${googlePlaces.rowsWithRating} with stars). Open **Google Maps** on each card for full written reviews.`
      : googlePlaces?.mode === 'skipped_no_key'
        ? ' Add VITE_GOOGLE_PLACES_API_KEY (Places API) to load Google star ratings, review counts, Maps links, and practice websites.'
        : ''

  const headerDescription =
    registrySearch?.mode === 'npi'
      ? `${registrySearch.liveResultCount} nearby row(s) from the CMS NPI Registry for ZIP ${registrySearch.zipQueried}${
          registrySearch.taxonomyDescription
            ? ` (specialty filter: ${registrySearch.taxonomyDescription})`
            : ''
        }. Fit scores and insurance hints are demo-only — call each office to verify.${sortNote}`
      : registrySearch?.mode === 'mock'
        ? `Sample provider directory only (mock mode). Scores are demo-only.${sortNote}`
        : `Sample listings are filling in (${registrySearch?.detail ?? 'NPI unavailable'}). With a working NPI proxy you will see real providers for your ZIP.${sortNote}`

  return (
    <div>
      <PageHeader
        eyebrow="Doctor suggestions"
        title="Who might be a good fit"
        description={headerDescription}
        actions={<LinkButton to="/results/scheduling">Pick a time (demo)</LinkButton>}
      />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          {(rankedProviders ?? []).map((m, idx) => {
            const realRow = !m.isSynthetic
              ? realProviders.find((r) => r.id === m.providerId)
              : undefined
            const hasGoogleSort = (googlePlaces?.rowsWithRating ?? 0) > 0
            const rankLabel =
              idx === 0
                ? hasGoogleSort && realRow?.googleRating != null
                  ? '#1 by Google rating in this list'
                  : 'Top pick'
                : `Rank #${idx + 1}`

            const listKind = m.isSynthetic
              ? 'Sample doctor profile'
              : realRow?.npiNumber
                ? 'NPI Registry (CMS) · real listing'
                : 'Sample nearby office'

            return (
            <Card
              key={`${m.providerId}-${idx}`}
              variant={idx === 0 ? 'elevated' : 'default'}
              className={
                idx === 0
                  ? 'border-teal-200/80 ring-2 ring-teal-200/40'
                  : ''
              }
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase text-[var(--color-ink-400)]">
                    {rankLabel} · {listKind}
                  </p>
                  <h3 className="mt-1 text-lg font-semibold text-[var(--color-ink-900)]">
                    {m.isSynthetic
                      ? synthName(m.providerId)
                      : realRow?.name ?? m.providerId}
                  </h3>
                  {realRow?.npiNumber ? (
                    <p className="mt-1 font-mono text-xs text-[var(--color-ink-500)]">
                      NPI {realRow.npiNumber}
                    </p>
                  ) : null}
                  {!m.isSynthetic && realRow?.googleRating != null ? (
                    <p className="mt-2 text-sm text-[var(--color-ink-800)]">
                      <span className="text-lg font-bold text-amber-600">
                        {realRow.googleRating.toFixed(1)}
                      </span>
                      <span className="text-amber-500"> ★</span>
                      {realRow.googleUserRatingCount != null ? (
                        <span className="text-[var(--color-ink-500)]">
                          {' '}
                          · {realRow.googleUserRatingCount.toLocaleString()} Google reviews (summary)
                        </span>
                      ) : null}
                    </p>
                  ) : !m.isSynthetic &&
                    realRow?.googleEnrichmentStatus === 'not_found' ? (
                    <p className="mt-2 text-xs text-[var(--color-ink-500)]">
                      No Google Business match for this name/address — try Maps search manually.
                    </p>
                  ) : null}
                  {!m.isSynthetic &&
                  (realRow?.googleMapsUrl || realRow?.practiceWebsiteUrl) ? (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {realRow.googleMapsUrl ? (
                        <a
                          href={realRow.googleMapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center rounded-lg bg-[var(--color-surface-2)] px-3 py-1.5 text-xs font-semibold text-[var(--color-clinical-700)] ring-1 ring-[var(--color-border)] hover:bg-teal-50"
                        >
                          Google Maps — all reviews
                        </a>
                      ) : null}
                      {realRow.practiceWebsiteUrl ? (
                        <a
                          href={realRow.practiceWebsiteUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center rounded-lg bg-gradient-to-r from-teal-600 to-[var(--color-clinical-600)] px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:brightness-110"
                        >
                          Practice website / scheduling
                        </a>
                      ) : null}
                    </div>
                  ) : null}
                </div>
                <div className="w-40 shrink-0">
                  <ConfidenceBar value={m.breakdown.finalScore} label="Fit score (demo)" />
                </div>
              </div>
              <ul className="mt-4 space-y-1 text-sm text-[var(--color-ink-700)]">
                {m.explanationBullets.map((b) => (
                  <li key={b}>• {b}</li>
                ))}
              </ul>
              <details className="mt-4 rounded-lg bg-[var(--color-surface-2)] px-3 py-2 text-sm">
                <summary className="cursor-pointer font-semibold text-[var(--color-ink-900)]">
                  How we scored this (demo)
                </summary>
                <dl className="mt-2 grid grid-cols-2 gap-2 text-xs text-[var(--color-ink-600)]">
                  {(
                    [
                      ['Specialty fit', m.breakdown.specialty],
                      ['Symptom fit', m.breakdown.symptom],
                      ['Timing / urgency', m.breakdown.urgency],
                      ['Insurance', m.breakdown.insurance],
                      ['Language', m.breakdown.language],
                      ['Distance', m.breakdown.location],
                      ['Openings', m.breakdown.availability],
                      ['How busy they are', m.breakdown.capacity],
                      ['Your preferences', m.breakdown.preference],
                      ['Visit type', m.breakdown.visitMode],
                      ['Care style', m.breakdown.archetypeFit],
                      ['Similar visits', m.breakdown.syntheticConfidence],
                    ] as const
                  ).map(([label, v]) => (
                    <div key={label} className="flex justify-between gap-2">
                      <dt>{label}</dt>
                      <dd className="font-mono">{(v * 100).toFixed(0)}</dd>
                    </div>
                  ))}
                  <div className="col-span-2 mt-1 flex justify-between border-t border-[var(--color-border)] pt-2 font-semibold text-[var(--color-ink-900)]">
                    <dt>Overall (demo)</dt>
                    <dd className="font-mono">{m.breakdown.finalScore}</dd>
                  </div>
                </dl>
              </details>
            </Card>
            )
          })}
        </div>
        <div className="space-y-4">
          {googlePlaces?.rowsWithRating ? (
            <Card className="border-amber-100 bg-amber-50/40 text-xs text-[var(--color-ink-600)]">
              <p className="font-semibold text-[var(--color-ink-800)]">About Google data</p>
              <p className="mt-1">
                Star ratings and review counts come from{' '}
                <strong>Google Business / Maps</strong> (public listing), not from this clinic demo.
                We can’t show every written review here — use <strong>Google Maps</strong> for full
                text. “Practice website” is whatever Google lists; booking flows vary by office.
                Google and Google Maps are trademarks of Google LLC.
              </p>
            </Card>
          ) : null}
          <Card>
            <p className="text-sm font-semibold text-[var(--color-ink-900)]">
              Types of care style we used
            </p>
            <ul className="mt-3 space-y-2 text-sm text-[var(--color-ink-700)]">
              {archetypes.map((a) => (
                <li key={a.id}>
                  <span className="font-medium text-[var(--color-ink-900)]">
                    {a.label}
                  </span>
                  <span className="block text-xs text-[var(--color-ink-500)]">
                    {a.summary}
                  </span>
                </li>
              ))}
            </ul>
          </Card>
          <Card>
            <p className="text-sm font-semibold text-[var(--color-ink-900)]">
              Similar sample visits
            </p>
            <ul className="mt-3 space-y-3 text-sm text-[var(--color-ink-700)]">
              {similarPatients.map((s) => (
                <li key={s.patient.id}>
                  <div className="flex justify-between gap-2">
                    <span className="font-medium text-[var(--color-ink-900)]">
                      {s.patient.name}
                    </span>
                    <span className="text-xs text-[var(--color-ink-500)]">
                      {(s.similarity * 100).toFixed(0)}% alike
                    </span>
                  </div>
                  <ul className="mt-1 list-disc pl-4 text-xs text-[var(--color-ink-500)]">
                    {s.factors.map((f) => (
                      <li key={f}>{f}</li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
      <div className="mt-8 flex flex-wrap gap-2">
        <LinkButton to="/results/scheduling">Appointment times</LinkButton>
        <LinkButton to="/results/triage" variant="secondary">
          Back to care suggestion
        </LinkButton>
      </div>
    </div>
  )
}

export function ProviderMatchesPage() {
  return (
    <RequireResult>
      <Content />
    </RequireResult>
  )
}
