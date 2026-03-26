import { Badge, Card, Disclaimer, LinkButton } from '../shared/ui'

const stats = [
  { label: 'Front desk feed', value: 'Live (demo)', sub: 'See office activity' },
  { label: 'Steps to a visit', value: '7 steps', sub: 'Check-in through times' },
  { label: 'Doctor ideas', value: 'List + nearby', sub: 'Sample data only' },
] as const

export function LandingPage() {
  return (
    <div className="relative min-h-dvh overflow-hidden ao-mesh-bg">
      <div
        className="pointer-events-none absolute inset-0 -z-10 ao-grid-overlay opacity-60"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -right-24 top-24 h-72 w-72 rounded-full bg-gradient-to-br from-teal-200/50 to-cyan-200/30 blur-3xl animate-ao-gradient"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -left-16 bottom-32 h-64 w-64 rounded-full bg-gradient-to-tr from-violet-200/40 to-fuchsia-100/30 blur-3xl animate-ao-gradient [animation-delay:2s]"
        aria-hidden
      />

      <header className="ao-glass sticky top-0 z-30 border-b border-white/50 shadow-sm">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="font-display text-2xl text-[var(--color-ink-900)]">
              AutoOffice
            </span>
            <Badge tone="clinical">Practice demo</Badge>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="hidden items-center gap-2 rounded-full border border-teal-200/70 bg-white/50 px-3 py-1 text-[11px] font-semibold text-teal-900 shadow-sm backdrop-blur-sm sm:flex">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ao-ping rounded-full bg-emerald-400 opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              Sample office activity on
            </span>
            <LinkButton to="/admin" variant="secondary" className="py-2">
              Office overview
            </LinkButton>
            <LinkButton to="/intake" className="py-2">
              Start check-in
            </LinkButton>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <Disclaimer variant="banner" className="mb-12" />

        <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <p className="text-sm font-semibold uppercase tracking-wider text-[var(--color-clinical-600)]">
              The doctor’s office, reimagined for a walkthrough
            </p>
            <h1 className="mt-4 font-display text-4xl leading-[1.08] tracking-tight sm:text-5xl lg:text-[3.25rem]">
              <span className="ao-text-gradient">Help patients check in,</span>{' '}
              <span className="text-[var(--color-ink-900)]">
                find the right visit, meet a doctor, and pick a time
              </span>{' '}
              <span className="text-[var(--color-ink-500)]">— in one smooth flow.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-[var(--color-ink-700)]">
              AutoOffice is a <strong>practice demo</strong> for your front desk and care team.
              Patients describe how they feel, you see a suggested type of care, possible doctors,
              and sample appointment times. Open <strong>Frank</strong> (bottom-left) — your demo
              guide for <strong>NPI Registry matches</strong> and demo scores on every screen — plus an activity
              feed for reminders and tasks. <strong>Not a diagnosis</strong> and{' '}
              <strong>not a replacement for your clinicians</strong>.
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <LinkButton to="/intake">Start patient check-in</LinkButton>
              <LinkButton to="/demo" variant="secondary">
                Load a sample visit
              </LinkButton>
            </div>
            <div className="mt-12 grid gap-4 sm:grid-cols-3">
              {stats.map((s) => (
                <div
                  key={s.label}
                  className="rounded-2xl border border-white/60 bg-white/55 p-4 shadow-sm backdrop-blur-md ring-1 ring-teal-100/50"
                >
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-ink-400)]">
                    {s.label}
                  </p>
                  <p className="mt-2 font-display text-xl text-[var(--color-ink-900)]">
                    {s.value}
                  </p>
                  <p className="mt-1 text-xs text-[var(--color-ink-500)]">{s.sub}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative">
              <div
                className="absolute -inset-4 rounded-[2rem] bg-gradient-to-br from-teal-200/40 via-cyan-100/20 to-transparent blur-2xl"
                aria-hidden
              />
              <Card variant="elevated" className="relative border-teal-100/80">
                <h2 className="text-lg font-semibold text-[var(--color-ink-900)]">
                  What this demo covers
                </h2>
                <ul className="mt-5 space-y-4 text-sm text-[var(--color-ink-700)]">
                  <li className="flex gap-3">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-teal-500 to-cyan-500 text-xs font-bold text-white shadow-md">
                      1
                    </span>
                    <span>
                      <strong className="text-[var(--color-ink-900)]">Check-in</strong>{' '}
                      — patients write in their own words, then confirm details before you continue.
                    </span>
                  </li>
                  <li className="flex gap-3">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-teal-500 to-cyan-500 text-xs font-bold text-white shadow-md">
                      2
                    </span>
                    <span>
                      <strong className="text-[var(--color-ink-900)]">Care suggestion</strong>{' '}
                      — a starting-point idea for urgent care, primary care, a specialist, or video.
                    </span>
                  </li>
                  <li className="flex gap-3">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-teal-500 to-cyan-500 text-xs font-bold text-white shadow-md">
                      3
                    </span>
                    <span>
                      <strong className="text-[var(--color-ink-900)]">Office feed</strong>{' '}
                      — a peek at reminders, follow-ups, and front-desk tasks (all sample data).
                    </span>
                  </li>
                </ul>
                <div className="mt-8 border-t border-[var(--color-border)] pt-6">
                  <Disclaimer variant="compact" />
                </div>
              </Card>
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t border-white/50 bg-[var(--color-surface-1)]/70 px-4 py-10 backdrop-blur-md sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <Disclaimer variant="footer" />
        </div>
      </footer>
    </div>
  )
}
