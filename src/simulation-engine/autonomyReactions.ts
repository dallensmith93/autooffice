import { CARE_PATH_LABELS } from '../constants/care-path-labels'
import type { RecommendationResult, UrgencyLevel } from '../types'

function timingWords(u: UrgencyLevel): string {
  switch (u) {
    case 'emergent':
      return 'may need the ER — staff should triage carefully'
    case 'urgent':
      return 'patient wants to be seen soon'
    case 'soon':
      return 'ideally within a few days'
    default:
      return 'routine scheduling is probably fine'
  }
}

/** Friendly activity log lines after a visit plan is prepared (practice demo only). */
export function buildAutonomyReactionsFromResult(r: RecommendationResult): string[] {
  const top = r.rankedProviders[0]
  const pathLabel = CARE_PATH_LABELS[r.triage.primaryPath]
  return [
    `Read the check-in (${r.intake.symptomKeywords.length} topics noted; ${timingWords(r.intake.urgencyLevel)}).`,
    `Suggested type of care: ${pathLabel}.`,
    `Compared with ${r.similarPatients.length} sample chart pattern(s) from our demo library.`,
    `Factored in ${r.archetypes.length} care-style preference(s) when ranking doctors.`,
    r.registrySearch?.mode === 'npi'
      ? `Loaded ${r.realProviders.length} NPI Registry row(s) near ZIP ${r.registrySearch.zipQueried}.`
      : `Directory: ${r.realProviders.length} row(s) (${r.registrySearch?.mode === 'mock' ? 'mock' : 'sample fallback'}).`,
    top
      ? top.isSynthetic
        ? 'Top pick comes from our sample doctor list.'
        : r.realProviders.find((p) => p.id === top.providerId)?.npiNumber
          ? 'Top pick is a live NPI listing — confirm insurance and schedule by phone.'
          : 'Top pick comes from the sample nearby office list.'
      : 'Still choosing the best doctor match.',
    'Queued a reminder and pre-visit checklist template (demo only).',
    'Opened a follow-up task for the front desk (demo only).',
  ]
}

export const AMBIENT_AUTONOMY_LINES = [
  'Front desk: smoothing same-week video visit openings…',
  'Schedule: watching for same-day openings from cancellations (demo)…',
  'Interpreter list: checked for your language (demo)…',
  'Referrals: specialist packet ready when needed (demo)…',
  'Reminders: refreshing who needs a nudge to finish forms…',
  'Billing: double-checking insurance on file against our sample plans…',
  'After-visit summary: draft letter templates on standby…',
  'On-call note: nothing marked urgent in the demo queue right now.',
  'Quality: spot-checking that suggestions read clearly for patients…',
] as const
