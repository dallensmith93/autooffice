import type { CarePath, UrgencyLevel } from './care-path'

export type TriageDecision = {
  primaryPath: CarePath
  alternatePaths: CarePath[]
  reasons: string[]
  severityIndicator: UrgencyLevel
  confidence: number
  disclaimers: string[]
}
