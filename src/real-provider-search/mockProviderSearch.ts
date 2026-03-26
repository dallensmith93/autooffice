import type { RealProviderResult } from '../types'
import type { ProviderSearchPort, ProviderSearchQuery } from './ProviderSearchPort'

const MOCK_POOL: Omit<RealProviderResult, 'distanceMiles'>[] = [
  {
    id: 'rp-mock-1',
    name: 'Riverside Family Health',
    specialtyCategory: 'Primary Care',
    addressLine: '1200 Market St',
    city: 'San Francisco',
    state: 'CA',
    zip: '94103',
    phone: '(415) 555-0142',
    telehealth: true,
    acceptsInsuranceHints: ['bcbs_ppo', 'aetna_ppo', 'uhc_hmo'],
    nextAvailableSummary: 'Next telehealth: Thu 4:20pm',
    source: 'mock',
  },
  {
    id: 'rp-mock-2',
    name: 'Summit Urgent & Occupational',
    specialtyCategory: 'Urgent Care',
    addressLine: '88 Lakeside Ave',
    city: 'Denver',
    state: 'CO',
    zip: '80202',
    phone: '(303) 555-0199',
    telehealth: false,
    acceptsInsuranceHints: ['uhc_hmo', 'bcbs_ppo', 'medicare'],
    nextAvailableSummary: 'Walk-in now · reserved slots until 10pm',
    source: 'mock',
  },
  {
    id: 'rp-mock-3',
    name: 'Capitol Dermatology Partners',
    specialtyCategory: 'Dermatology',
    addressLine: '410 W 24th St',
    city: 'New York',
    state: 'NY',
    zip: '10011',
    phone: '(212) 555-0160',
    telehealth: true,
    acceptsInsuranceHints: ['cigna_open', 'bcbs_ppo'],
    nextAvailableSummary: 'In-person Fri 9:30am',
    source: 'mock',
  },
  {
    id: 'rp-mock-4',
    name: 'Peachtree Kids Clinic',
    specialtyCategory: 'Pediatrics',
    addressLine: '55 Piedmont Rd',
    city: 'Atlanta',
    state: 'GA',
    zip: '30308',
    phone: '(404) 555-0175',
    telehealth: true,
    acceptsInsuranceHints: ['medicaid', 'bcbs_ppo', 'aetna_ppo'],
    nextAvailableSummary: 'Same-day sick: 2 slots left',
    source: 'mock',
  },
  {
    id: 'rp-mock-5',
    name: 'Harbor Pulmonary Institute',
    specialtyCategory: 'Pulmonology',
    addressLine: '900 Mission St',
    city: 'San Francisco',
    state: 'CA',
    zip: '94103',
    phone: '(415) 555-0110',
    telehealth: true,
    acceptsInsuranceHints: ['medicare', 'bcbs_ppo', 'uhc_hmo'],
    nextAvailableSummary: 'New patient: 12 days',
    source: 'mock',
  },
  {
    id: 'rp-mock-6',
    name: 'Lakeside OrthoNow',
    specialtyCategory: 'Orthopedics',
    addressLine: '44 W Ontario St',
    city: 'Chicago',
    state: 'IL',
    zip: '60654',
    phone: '(312) 555-0133',
    telehealth: false,
    acceptsInsuranceHints: ['aetna_ppo', 'uhc_hmo', 'self_pay'],
    nextAvailableSummary: 'X-ray + provider within 90 minutes',
    source: 'mock',
  },
]

function zipDistance(a: string, b: string): number {
  const x = (a || '00000').slice(0, 5)
  const y = (b || '00000').slice(0, 5)
  if (x === y) return 0.8
  if (x.slice(0, 3) === y.slice(0, 3)) return 4.2
  const cx = x.charCodeAt(0) || 48
  const cy = y.charCodeAt(0) || 48
  return 12 + (Math.abs(cx - cy) % 9)
}

function specialtyScore(hints: string[], category: string): number {
  const c = category.toLowerCase()
  let s = 0.3
  for (const h of hints) {
    if (c.includes(h.toLowerCase())) s += 0.35
  }
  if (hints.some((h) => c.includes(h.slice(0, 4)))) s += 0.2
  return Math.min(1, s)
}

function sanitizeZipForMock(zip: string): string {
  const d = zip.replace(/\D/g, '').slice(0, 5)
  return d.length === 5 ? d : '94107'
}

export class MockProviderSearch implements ProviderSearchPort {
  async search(query: ProviderSearchQuery): Promise<RealProviderResult[]> {
    const limit = query.limit ?? 6
    const maxD = query.maxDistanceMiles ?? 120
    const zipQ = sanitizeZipForMock(query.zip)
    const hints = query.specialtyHints.length
      ? query.specialtyHints
      : ['Primary Care']

    const jitter =
      (zipQ.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0) % 7) * 0.15

    const scored = MOCK_POOL.map((row) => {
      const distanceMiles = Number(
        (zipDistance(zipQ, row.zip) + jitter).toFixed(1),
      )
      const spec = specialtyScore(hints, row.specialtyCategory)
      const rank = spec * 0.65 + (1 - Math.min(1, distanceMiles / 25)) * 0.35
      return { ...row, distanceMiles, rank }
    })
      .filter((r) => r.distanceMiles <= maxD)
      .sort((a, b) => b.rank - a.rank)

    return scored.slice(0, limit).map(({ rank: _r, ...rest }) => rest)
  }
}
