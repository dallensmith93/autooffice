import { EMERGENCY_PHRASES, URGENT_PHRASES } from '../constants/symptom-lexicon'
import { extractSymptomKeywordsFromText } from '../patient-input/normalize'

/**
 * Rules-based “assistant” suggestions from the issue text (not a remote AI, not a diagnosis).
 * NPI taxonomy strings are chosen to work with the CMS Registry `taxonomy_description` filter.
 */
export type DoctorSpecialtySuggestion = {
  id: string
  specialtyTitle: string
  /** CMS NPI Registry taxonomy_description filter */
  npiTaxonomySearch: string
  doctorRoles: string[]
  rationale: string
  /** Lexicon / phrase signals that matched */
  matchedSignals: string[]
  score: number
}

type RowDef = {
  id: string
  specialtyTitle: string
  npiTaxonomySearch: string
  doctorRoles: string[]
  rationale: string
  keywordTriggers: string[]
  extraPhrase?: RegExp
  /** Added to score when any urgent phrase hits */
  urgentBoost?: number
}

const ROWS: RowDef[] = [
  {
    id: 'derm',
    specialtyTitle: 'Dermatology',
    npiTaxonomySearch: 'Dermatology',
    doctorRoles: ['Dermatologist (MD/DO)', 'Dermatology nurse practitioner or PA'],
    rationale: 'Rashes, itching, and skin changes are often evaluated in dermatology.',
    keywordTriggers: ['rash'],
  },
  {
    id: 'psych',
    specialtyTitle: 'Mental health',
    npiTaxonomySearch: 'Psychiatry',
    doctorRoles: ['Psychiatrist', 'Psychologist (therapy)', 'Primary care (medication starter visits)'],
    rationale: 'Mood, anxiety, sleep, and stress symptoms may start with mental health or your PCP.',
    keywordTriggers: ['mental_health'],
  },
  {
    id: 'ortho',
    specialtyTitle: 'Orthopedics / sports medicine',
    npiTaxonomySearch: 'Orthopaedic Surgery',
    doctorRoles: ['Orthopedic surgeon', 'Sports medicine physician', 'Physical therapist (often by referral)'],
    rationale: 'Joint or muscle injuries may need orthopedics, especially if weight-bearing is hard.',
    keywordTriggers: ['musculoskeletal'],
    urgentBoost: 2,
  },
  {
    id: 'urgent',
    specialtyTitle: 'Urgent care / same-day clinic',
    npiTaxonomySearch: 'Urgent Care',
    doctorRoles: ['Urgent care physician', 'Same-day clinic NP/PA'],
    rationale: 'Same-day clinics handle many acute issues when you need to be seen quickly.',
    keywordTriggers: ['fever', 'throat', 'ear', 'musculoskeletal', 'respiratory', 'ped_fever'],
    extraPhrase: /\b(same day|walk-?in|can't wait|cannot wait)\b/i,
    urgentBoost: 1,
  },
  {
    id: 'ent',
    specialtyTitle: 'Ear, nose & throat (ENT)',
    npiTaxonomySearch: 'Otolaryngology',
    doctorRoles: ['Otolaryngologist (ENT)', 'Pediatric ENT'],
    rationale: 'Ear pain, hearing, and some throat issues are commonly seen by ENT.',
    keywordTriggers: ['ear'],
  },
  {
    id: 'peds',
    specialtyTitle: 'Pediatrics',
    npiTaxonomySearch: 'Pediatrics',
    doctorRoles: ['Pediatrician', 'Pediatric NP'],
    rationale: 'Children’s fever and illness visits are often booked with pediatrics or urgent care.',
    keywordTriggers: ['ped_fever'],
  },
  {
    id: 'pulm',
    specialtyTitle: 'Pulmonary / lung',
    npiTaxonomySearch: 'Pulmonary',
    doctorRoles: ['Pulmonologist', 'Primary care for mild cough follow-up'],
    rationale: 'Ongoing cough, wheeze, or breathing concerns may involve lung specialists.',
    keywordTriggers: ['respiratory'],
  },
  {
    id: 'cardio',
    specialtyTitle: 'Cardiology',
    npiTaxonomySearch: 'Cardiovascular Disease',
    doctorRoles: ['Cardiologist', 'Primary care for initial chest evaluation'],
    rationale: 'Chest pressure or cardiac risk factors may lead to cardiology after evaluation.',
    keywordTriggers: ['chest'],
    urgentBoost: 1,
  },
  {
    id: 'gi',
    specialtyTitle: 'Digestive / GI',
    npiTaxonomySearch: 'Gastroenterology',
    doctorRoles: ['Gastroenterologist', 'Primary care for mild stomach symptoms'],
    rationale: 'Persistent nausea, abdominal pain, or reflux may be seen in GI or primary care.',
    keywordTriggers: ['gi'],
  },
  {
    id: 'endo',
    specialtyTitle: 'Endocrinology / diabetes',
    npiTaxonomySearch: 'Endocrinology',
    doctorRoles: ['Endocrinologist', 'Primary care for diabetes management'],
    rationale: 'Blood sugar and hormone concerns are often co-managed by PCP and endocrinology.',
    keywordTriggers: ['metabolic'],
  },
  {
    id: 'neuro',
    specialtyTitle: 'Neurology',
    npiTaxonomySearch: 'Neurology',
    doctorRoles: ['Neurologist', 'Primary care for tension-type headaches'],
    rationale: 'Severe or changing headaches and some neck symptoms may need neurology.',
    keywordTriggers: ['headache', 'neck_pain'],
    extraPhrase: /\b(worst headache|vision changes|numbness|weakness one side)\b/i,
  },
  {
    id: 'eyes',
    specialtyTitle: 'Eye / vision',
    npiTaxonomySearch: 'Ophthalmology',
    doctorRoles: ['Ophthalmologist', 'Optometrist for routine vision'],
    rationale: 'Eye pain, sudden vision change, or injury is often seen in eye specialty care.',
    keywordTriggers: ['vision'],
  },
  {
    id: 'uro',
    specialtyTitle: 'Urology',
    npiTaxonomySearch: 'Urology',
    doctorRoles: ['Urologist', 'Primary care for simple UTI symptoms'],
    rationale: 'Urinary symptoms and kidney stones are commonly handled by urology or PCP.',
    keywordTriggers: ['urology'],
  },
  {
    id: 'spine',
    specialtyTitle: 'Back & spine',
    npiTaxonomySearch: 'Orthopaedic Surgery',
    doctorRoles: ['Spine or orthopedic specialist', 'Physical medicine & rehab', 'Primary care'],
    rationale: 'Back pain often starts with primary care; some cases go to orthopedics or PM&R.',
    keywordTriggers: ['back_pain'],
  },
  {
    id: 'pcp',
    specialtyTitle: 'Primary care',
    npiTaxonomySearch: 'Family Medicine',
    doctorRoles: ['Family medicine physician', 'Internal medicine physician', 'Primary care NP/PA'],
    rationale: 'A good first stop for many new symptoms, referrals, and preventive care.',
    keywordTriggers: [
      'headache',
      'neck_pain',
      'fever',
      'throat',
      'metabolic',
      'gi',
      'chest',
      'respiratory',
      'mental_health',
    ],
  },
]

function roughUrgent(text: string): boolean {
  const t = text.toLowerCase()
  return (
    URGENT_PHRASES.some((p) => t.includes(p)) ||
    /\b(severe|worst|crushing|unable to bear)\b/.test(t)
  )
}

function roughEmergent(text: string): boolean {
  const t = text.toLowerCase()
  return EMERGENCY_PHRASES.some((p) => t.includes(p))
}

export function getDoctorSpecialtySuggestions(issueText: string): DoctorSpecialtySuggestion[] {
  const text = issueText.trim()
  if (text.length < 6) return []

  const keywords = extractSymptomKeywordsFromText(text)
  const urgent = roughUrgent(text)
  const out: DoctorSpecialtySuggestion[] = []

  for (const row of ROWS) {
    const matched: string[] = []
    let score = 0
    for (const kw of row.keywordTriggers) {
      if (keywords.includes(kw)) {
        matched.push(kw)
        score += 2
      }
    }
    if (row.extraPhrase?.test(text)) {
      matched.push('phrase')
      score += 1.5
    }
    if (urgent && row.urgentBoost) score += row.urgentBoost
    if (matched.length === 0) continue

    out.push({
      id: row.id,
      specialtyTitle: row.specialtyTitle,
      npiTaxonomySearch: row.npiTaxonomySearch,
      doctorRoles: row.doctorRoles,
      rationale: row.rationale,
      matchedSignals: matched,
      score,
    })
  }

  out.sort((a, b) => b.score - a.score)

  const seen = new Set<string>()
  const deduped: DoctorSpecialtySuggestion[] = []
  for (const s of out) {
    const key = `${s.specialtyTitle}|${s.npiTaxonomySearch}`
    if (seen.has(key)) continue
    seen.add(key)
    deduped.push(s)
  }

  if (deduped.length === 0 && text.length >= 12) {
    return [
      {
        id: 'pcp-default',
        specialtyTitle: 'Primary care',
        npiTaxonomySearch: 'Family Medicine',
        doctorRoles: ['Family medicine or internal medicine physician', 'Primary care NP/PA'],
        rationale:
          'We didn’t match a specific phrase yet — primary care is a common place to start new concerns.',
        matchedSignals: ['general'],
        score: 1,
      },
    ]
  }

  return deduped.slice(0, 8)
}

/** Ordered NPI taxonomy filters for the registry search (deduped). */
export function getIssueTaxonomyHintsForSearch(issueText: string): string[] {
  const list = getDoctorSpecialtySuggestions(issueText).map((s) => s.npiTaxonomySearch)
  return [...new Set(list)]
}

export function issueTextLooksEmergent(issueText: string): boolean {
  return roughEmergent(issueText.trim())
}
