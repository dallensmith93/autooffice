import { NavLink } from 'react-router-dom'
import { useAppState } from '../app/AppStateContext'
import { clsx } from '../utils/cn'

const linkBase =
  'rounded-xl px-3 py-2 text-sm font-medium text-[var(--color-ink-700)] transition-all duration-200 hover:bg-white/80 hover:text-[var(--color-ink-900)] hover:shadow-sm'

const linkActive =
  'bg-gradient-to-br from-[var(--color-clinical-100)] to-cyan-50 text-[var(--color-clinical-700)] shadow-sm ring-1 ring-teal-200/60'

const sections: { label: string; items: { to: string; label: string }[] }[] = [
  {
    label: 'Visit',
    items: [
      { to: '/intake', label: 'Check-in' },
      { to: '/results/triage', label: 'Care suggestion' },
      { to: '/results/providers', label: 'Doctors' },
      { to: '/results/scheduling', label: 'Times' },
    ],
  },
  {
    label: 'Lists',
    items: [
      { to: '/directory/patients', label: 'Sample patients' },
      { to: '/directory/providers', label: 'Our doctors' },
      { to: '/directory/archetypes', label: 'Care styles' },
    ],
  },
  {
    label: 'Office',
    items: [
      { to: '/admin', label: 'Overview' },
      { to: '/admin/simulation', label: 'Visit outlook' },
      { to: '/admin/automation', label: 'Tasks' },
      { to: '/demo', label: 'Sample visits' },
    ],
  },
]

export function TopNav() {
  const { autonomyPulse } = useAppState()

  return (
    <header className="sticky top-0 z-40 border-b border-white/40 bg-[var(--color-surface-1)]/75 shadow-[var(--shadow-nav)] backdrop-blur-xl">
      <div
        className="h-px w-full bg-gradient-to-r from-transparent via-teal-300/50 to-transparent"
        aria-hidden
      />
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-10">
        <div className="flex flex-wrap items-center gap-4">
          <NavLink
            to="/"
            className="group flex items-baseline gap-2 no-underline"
          >
            <span className="font-display text-2xl tracking-tight text-[var(--color-ink-900)] transition-colors group-hover:text-[var(--color-clinical-700)]">
              AutoOffice
            </span>
            <span className="rounded-lg bg-gradient-to-br from-slate-100 to-slate-200/80 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-600 ring-1 ring-white/80">
              Demo
            </span>
          </NavLink>
          <div
            className="flex items-center gap-2 rounded-full border border-teal-200/60 bg-white/60 px-3 py-1 text-[11px] font-semibold text-teal-900 shadow-sm backdrop-blur-sm"
            title="Shows when the office demo is actively updating"
          >
            <span className="relative flex h-2 w-2">
              {autonomyPulse ? (
                <>
                  <span className="absolute inline-flex h-full w-full animate-ao-ping rounded-full bg-emerald-400 opacity-70" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgb(16_185_129_/0.8)]" />
                </>
              ) : (
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--color-ink-400)]" />
              )}
            </span>
            <span className="hidden sm:inline">Office active</span>
            <span className="sm:hidden">On</span>
          </div>
        </div>
        <nav
          className="flex flex-wrap items-center gap-6"
          aria-label="Primary"
        >
          {sections.map((section) => (
            <div key={section.label} className="flex flex-wrap items-center gap-1">
              <span className="hidden text-[10px] font-bold uppercase tracking-wider text-[var(--color-ink-400)] lg:mr-1 lg:inline">
                {section.label}
              </span>
              {section.items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    clsx(linkBase, isActive && linkActive)
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
      </div>
    </header>
  )
}
