import type { NormalizedIntake, PatientInputDraft } from '../types'
import {
  EMERGENCY_PHRASES,
  SYMPTOM_LEXICON,
  URGENT_PHRASES,
} from '../constants/symptom-lexicon'

function lower(s: string) {
  return s.toLowerCase()
}

/** Exported for issue → specialty guidance on check-in. */
export function extractSymptomKeywordsFromText(text: string): string[] {
  const t = lower(text)
  const found = new Set<string>()
  for (const [canonical, phrases] of Object.entries(SYMPTOM_LEXICON)) {
    if (phrases.some((p) => t.includes(p))) found.add(canonical)
  }
  return [...found]
}

function extractSymptomKeywords(text: string): string[] {
  return extractSymptomKeywordsFromText(text)
}

function extractDuration(text: string): { text: string | null; days: number | null } {
  const t = lower(text)
  const mDay = t.match(/(\d+)\s*days?/)
  if (mDay) return { text: mDay[0], days: Number(mDay[1]) }
  const mWeek = t.match(/(\d+)\s*weeks?/)
  if (mWeek) return { text: mWeek[0], days: Number(mWeek[1]) * 7 }
  const mMonth = t.match(/(\d+)\s*months?/)
  if (mMonth) return { text: mMonth[0], days: Number(mMonth[1]) * 30 }
  if (t.includes('today') || t.includes('since yesterday'))
    return { text: 'acute', days: 1 }
  return { text: null, days: null }
}

function inferSeverity(text: string): NormalizedIntake['severityHint'] {
  const t = lower(text)
  if (/\b(severe|worst|crushing|unable to bear)\b/.test(t)) return 'severe'
  if (/\b(mild|dull|slight)\b/.test(t)) return 'mild'
  if (/\b(moderate|worsening)\b/.test(t)) return 'moderate'
  return 'unknown'
}

function detectUrgency(
  text: string,
  severity: NormalizedIntake['severityHint'],
): NormalizedIntake['urgencyLevel'] {
  const t = lower(text)
  const signals: string[] = []
  if (EMERGENCY_PHRASES.some((p) => t.includes(p))) {
    signals.push('emergency_language')
    return 'emergent'
  }
  if (URGENT_PHRASES.some((p) => t.includes(p)) || severity === 'severe') {
    signals.push('urgent_language_or_severity')
    return 'urgent'
  }
  if (/\b(chronic|weeks|months)\b/.test(t)) return 'soon'
  return 'routine'
}

export function normalizePatientInput(draft: PatientInputDraft): NormalizedIntake {
  const text = draft.freeTextDescription
  const symptomKeywords = extractSymptomKeywords(text)
  const dur = extractDuration(text)
  const severityHint = inferSeverity(text)
  const urgencyLevel = detectUrgency(text, severityHint)
  const extractedUrgencySignals: string[] = []
  if (urgencyLevel === 'emergent') extractedUrgencySignals.push('possible_emergency_phrasing')
  if (symptomKeywords.includes('chest')) extractedUrgencySignals.push('chest_symptom_cluster')

  return {
    symptomKeywords,
    symptomSummary: text.slice(0, 280),
    durationText: dur.text,
    durationDaysEstimate: dur.days,
    severityHint,
    urgencyLevel,
    insurancePlanId: draft.insurancePlanId,
    locationZip: draft.locationZip,
    languagePreference: draft.languagePreference,
    visitMode: draft.visitMode,
    availabilityNotes: draft.availabilityNotes,
    carePreferencesNotes: draft.carePreferencesNotes,
    extractedUrgencySignals,
  }
}
