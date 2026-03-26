import { useMemo, useState } from 'react'
import type { AutonomyEntrySource } from '../app/AppStateContext'
import { useAppState } from '../app/AppStateContext'
import { clsx } from '../utils/cn'

function sourceLabel(source: AutonomyEntrySource): string {
  switch (source) {
    case 'pipeline':
      return 'Visit prep'
    case 'reactive':
      return 'Update'
    case 'ambient':
    default:
      return 'Office'
  }
}

export function AutonomyDock() {
  const { autonomyLog, autonomyPulse } = useAppState()
  const [open, setOpen] = useState(false)
  const recent = useMemo(() => autonomyLog.slice(0, 18), [autonomyLog])

  return (
    <div
      className={clsx(
        'pointer-events-none fixed z-50 flex flex-col items-stretch sm:items-end',
        'bottom-0 left-0 right-0 p-4 sm:bottom-6 sm:right-6 sm:left-auto sm:p-0',
      )}
    >
      <div
        className={clsx(
          'pointer-events-auto overflow-hidden rounded-2xl border border-white/15 bg-[var(--color-dock-bg)] shadow-[var(--shadow-dock)] backdrop-blur-xl transition-all duration-300',
          open ? 'max-h-[min(70vh,420px)] w-full sm:w-[420px]' : 'max-h-14 w-full sm:w-auto',
        )}
      >
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-white/5"
        >
          <span className="relative flex h-2.5 w-2.5 shrink-0">
            <span
              className={clsx(
                'absolute inline-flex h-full w-full rounded-full opacity-75',
                autonomyPulse ? 'animate-ao-ping bg-emerald-400' : 'bg-[var(--color-ink-400)]',
              )}
            />
            <span
              className={clsx(
                'relative inline-flex h-2.5 w-2.5 rounded-full',
                autonomyPulse ? 'bg-emerald-400' : 'bg-[var(--color-ink-400)]',
              )}
            />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-white/90">
              Front desk activity
            </p>
            <p className="truncate text-[11px] text-white/55">
              {recent[0]?.message ??
                'Quiet for the moment — the office still runs sample tasks in the background (demo).'}
            </p>
          </div>
          <span className="rounded-lg bg-white/10 px-2 py-0.5 font-mono text-[10px] font-medium text-white/80">
            {autonomyLog.length}
          </span>
        </button>
        {open ? (
          <div className="border-t border-white/10 px-2 py-2">
            <div className="ao-scroll max-h-[min(58vh,340px)] space-y-1 overflow-y-auto px-2 pb-2">
              {recent.length === 0 ? (
                <p className="px-2 py-6 text-center text-sm text-white/45">
                  Complete a check-in to see visit prep steps, or wait — routine office
                  reminders still appear here in the demo.
                </p>
              ) : (
                recent.map((e) => (
                  <div
                    key={e.id}
                    className="rounded-xl px-3 py-2 text-xs leading-relaxed text-white/85 hover:bg-white/5"
                  >
                    <span className="font-mono text-[10px] text-teal-300/90">
                      {new Date(e.at).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit',
                      })}
                    </span>
                    <span
                      className={clsx(
                        'ml-2 rounded px-1 py-0.5 text-[9px] font-bold uppercase tracking-wide',
                        e.source === 'pipeline'
                          ? 'bg-teal-500/25 text-teal-200'
                          : e.source === 'reactive'
                            ? 'bg-amber-500/20 text-amber-100'
                            : 'bg-white/10 text-white/60',
                      )}
                    >
                      {sourceLabel(e.source)}
                    </span>
                    <p className="mt-1 text-[13px] text-white/90">{e.message}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  )
}
