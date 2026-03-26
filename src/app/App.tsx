import { Routes, Route } from 'react-router-dom'
import { AppShell } from '../shell/AppShell'
import { LandingPage } from '../pages/LandingPage'
import { IntakeFormPage } from '../pages/IntakeFormPage'
import { IntakeReviewPage } from '../pages/IntakeReviewPage'
import { TriageResultsPage } from '../pages/TriageResultsPage'
import { ProviderMatchesPage } from '../pages/ProviderMatchesPage'
import { SchedulingPage } from '../pages/SchedulingPage'
import { SyntheticPatientsPage } from '../pages/SyntheticPatientsPage'
import { SyntheticProvidersPage } from '../pages/SyntheticProvidersPage'
import { ArchetypesPage } from '../pages/ArchetypesPage'
import { AdminDashboardPage } from '../pages/AdminDashboardPage'
import { SimulationAnalyticsPage } from '../pages/SimulationAnalyticsPage'
import { AutomationPage } from '../pages/AutomationPage'
import { DemoScenariosPage } from '../pages/DemoScenariosPage'
import { PlaceholderPage } from '../pages/PlaceholderPage'
import { FrankPanel } from '../frank'

export function App() {
  return (
    <>
    <Routes>
      <Route path="/" element={<LandingPage />} />

      <Route element={<AppShell />}>
        <Route path="/intake" element={<IntakeFormPage />} />
        <Route path="/intake/review" element={<IntakeReviewPage />} />
        <Route path="/results/triage" element={<TriageResultsPage />} />
        <Route path="/results/providers" element={<ProviderMatchesPage />} />
        <Route path="/results/scheduling" element={<SchedulingPage />} />
        <Route path="/directory/patients" element={<SyntheticPatientsPage />} />
        <Route path="/directory/providers" element={<SyntheticProvidersPage />} />
        <Route path="/directory/archetypes" element={<ArchetypesPage />} />
        <Route path="/admin" element={<AdminDashboardPage />} />
        <Route path="/admin/simulation" element={<SimulationAnalyticsPage />} />
        <Route path="/admin/automation" element={<AutomationPage />} />
        <Route path="/demo" element={<DemoScenariosPage />} />
        <Route
          path="*"
          element={
            <PlaceholderPage
              title="Not found"
              description="No page at this path."
            />
          }
        />
      </Route>
    </Routes>
    <FrankPanel />
    </>
  )
}
