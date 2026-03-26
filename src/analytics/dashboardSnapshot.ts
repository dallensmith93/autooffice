import type { AnalyticsSummary } from '../types'

export const DASHBOARD_SNAPSHOT: AnalyticsSummary = {
  providerUtilization: 0.78,
  carePathDistribution: {
    primary_care: 32,
    urgent_care: 18,
    specialist: 14,
    telehealth: 22,
    emergency_care: 2,
    imaging: 4,
    labs: 5,
    follow_up: 3,
  },
  avgMatchConfidence: 0.81,
  capacityPressure: 0.64,
  noShowTrend: -0.04,
  satisfactionTrend: 0.06,
  followUpTrend: 0.03,
  referralRate: 0.11,
  telehealthShare: 0.41,
  inPersonShare: 0.59,
  automationEventsLast24h: 128,
}
