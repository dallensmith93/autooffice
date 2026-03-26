import { Outlet } from 'react-router-dom'
import { TopNav } from './TopNav'
import { AutonomyDock } from './AutonomyDock'
import { Disclaimer } from '../shared/ui/Disclaimer'

export function AppShell() {
  return (
    <div className="relative flex min-h-dvh flex-col ao-mesh-bg">
      <div
        className="pointer-events-none fixed inset-0 -z-10 ao-grid-overlay opacity-70"
        aria-hidden
      />
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-[var(--color-clinical-600)] focus:px-3 focus:py-2 focus:text-white"
      >
        Skip to content
      </a>
      <TopNav />
      <main
        id="main-content"
        className="relative flex-1 px-4 py-8 sm:px-6 lg:px-10"
      >
        <div className="relative mx-auto w-full max-w-6xl">
          <Disclaimer variant="banner" className="mb-6" />
          <Outlet />
        </div>
      </main>
      <footer className="relative border-t border-[var(--color-border)] bg-[var(--color-surface-1)]/80 px-4 py-8 backdrop-blur-md sm:px-6 lg:px-10">
        <div className="mx-auto max-w-6xl">
          <Disclaimer variant="footer" />
          <p className="mt-4 text-center text-xs text-[var(--color-ink-400)]">
            AutoOffice · Practice demo for the doctor’s office (not real care)
          </p>
        </div>
      </footer>
      <AutonomyDock />
    </div>
  )
}
