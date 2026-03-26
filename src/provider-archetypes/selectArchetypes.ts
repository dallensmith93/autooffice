import type { NormalizedIntake, ProviderArchetype, TriageDecision } from '../types'

function scoreArchetype(
  a: ProviderArchetype,
  intake: NormalizedIntake,
  triage: TriageDecision,
): number {
  let s = 0
  const keys = intake.symptomKeywords
  for (const c of a.idealConditions) {
    const ct = c.toLowerCase()
    if (keys.some((k) => ct.includes(k))) s += 0.2
    if (intake.symptomSummary.toLowerCase().includes(ct)) s += 0.15
  }
  if (triage.primaryPath === 'telehealth' && a.typicalVisitModes.includes('telehealth'))
    s += 0.2
  if (triage.primaryPath === 'urgent_care' && a.id === 'fast_urgent_care') s += 0.35
  if (triage.primaryPath === 'specialist' && a.id === 'specialist_high_accept') s += 0.3
  if (keys.includes('metabolic') && a.id === 'chronic_care_coordinator') s += 0.35
  if (keys.includes('ped_fever') && a.id === 'pediatric_focused') s += 0.4
  if (
    intake.languagePreference === 'Spanish' &&
    a.languagesBias.includes('Spanish')
  )
    s += 0.15
  if (intake.languagePreference === 'Mandarin' && a.languagesBias.includes('Mandarin'))
    s += 0.2
  if (a.id === 'high_empathy_pcp' && triage.primaryPath === 'primary_care') s += 0.2
  if (a.urgencyBias !== 'any' && a.urgencyBias === intake.urgencyLevel) s += 0.1
  return s
}

export function selectArchetypes(
  archetypes: ProviderArchetype[],
  intake: NormalizedIntake,
  triage: TriageDecision,
  limit = 3,
): ProviderArchetype[] {
  return [...archetypes]
    .map((a) => ({ a, s: scoreArchetype(a, intake, triage) }))
    .sort((x, y) => y.s - x.s)
    .slice(0, limit)
    .map((x) => x.a)
}
