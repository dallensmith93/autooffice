export type AnalyticsSummary = {
  providerUtilization: number
  carePathDistribution: Record<string, number>
  avgMatchConfidence: number
  capacityPressure: number
  noShowTrend: number
  satisfactionTrend: number
  followUpTrend: number
  referralRate: number
  telehealthShare: number
  inPersonShare: number
  automationEventsLast24h: number
}
