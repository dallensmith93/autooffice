export const INSURANCE_PLANS = [
  { id: 'aetna_ppo', label: 'Aetna PPO' },
  { id: 'uhc_hmo', label: 'UnitedHealthcare HMO' },
  { id: 'bcbs_ppo', label: 'Blue Cross Blue Shield PPO' },
  { id: 'cigna_open', label: 'Cigna Open Access' },
  { id: 'medicare', label: 'Medicare' },
  { id: 'medicaid', label: 'Medicaid' },
  { id: 'self_pay', label: 'Self-pay' },
] as const

export type InsurancePlanId = (typeof INSURANCE_PLANS)[number]['id']
