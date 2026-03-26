import type { OutcomeSimulation } from '../types'

export const OUTCOME_SIMULATIONS: OutcomeSimulation[] = [
  {
    visitId: 'vs-1001',
    predictedSatisfaction: 0.86,
    predictedNoShow: 0.09,
    predictedFollowUpNeed: 0.42,
    referralEscalationRisk: 0.18,
    notes: 'Language and insurance lined up — sample chart suggests patients like this visit.',
  },
  {
    visitId: 'vs-1002',
    predictedSatisfaction: 0.79,
    predictedNoShow: 0.14,
    predictedFollowUpNeed: 0.67,
    referralEscalationRisk: 0.24,
    notes: 'Same-day access and open schedule often help people show up (demo guess only).',
  },
  {
    visitId: 'vs-1003',
    predictedSatisfaction: 0.91,
    predictedNoShow: 0.05,
    predictedFollowUpNeed: 0.31,
    referralEscalationRisk: 0.11,
    notes: 'Video visit with a doctor who fits your style — sample data looks smooth (demo only).',
  },
]
