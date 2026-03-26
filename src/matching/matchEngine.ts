import { MATCH_WEIGHTS } from '../constants/matching-weights'
import type {
  MatchScoreBreakdown,
  NormalizedIntake,
  ProviderArchetype,
  RankedProviderMatch,
  RealProviderResult,
  SimilarSyntheticCase,
  SyntheticProvider,
  TriageDecision,
} from '../types'

function clamp01(n: number) {
  return Math.max(0, Math.min(1, n))
}

function weightedSum(b: MatchScoreBreakdown): number {
  let num = 0
  let den = 0
  const w = MATCH_WEIGHTS
  const keys = Object.keys(w) as (keyof typeof w)[]
  for (const k of keys) {
    num += b[k] * w[k]
    den += w[k]
  }
  return den === 0 ? 0 : num / den
}

function specialtyFit(
  intake: NormalizedIntake,
  specialty: string,
  supported: string[],
): number {
  const s = specialty.toLowerCase()
  let score = 0.35
  const text = intake.symptomSummary.toLowerCase()
  for (const cond of supported) {
    if (text.includes(cond)) score += 0.12
  }
  if (intake.symptomKeywords.includes('rash') && s.includes('derm')) score += 0.35
  if (intake.symptomKeywords.includes('chest') && (s.includes('card') || s.includes('internal')))
    score += 0.25
  if (intake.symptomKeywords.includes('ped_fever') && s.includes('ped')) score += 0.4
  if (intake.symptomKeywords.includes('musculoskeletal') && s.includes('ortho'))
    score += 0.35
  if (intake.symptomKeywords.includes('respiratory') && s.includes('pulm')) score += 0.35
  return clamp01(score)
}

function archetypeAggregate(
  archetypes: ProviderArchetype[],
  specialty: string,
): number {
  if (!archetypes.length) return 0.45
  let s = 0
  for (const a of archetypes) {
    if (a.idealSpecialties.some((sp) => specialty.toLowerCase().includes(sp.toLowerCase())))
      s += 0.25
  }
  return clamp01(0.35 + s)
}

function explain(
  b: Omit<MatchScoreBreakdown, 'finalScore'>,
  negatives: string[],
): string[] {
  const bullets: string[] = []
  if (b.specialty > 0.72) bullets.push('Good fit for the type of doctor you likely need')
  if (b.insurance > 0.75) bullets.push('Insurance on file lines up with what this office accepts (sample check)')
  if (b.language > 0.75) bullets.push('Offers care in a language that works for you')
  if (b.visitMode > 0.75) bullets.push('Matches how you want to be seen — in person or by video')
  if (b.archetypeFit > 0.65) bullets.push('Care style matches the kind of visit you described')
  if (b.syntheticConfidence > 0.6)
    bullets.push('Similar sample visits in our demo charts point this way')
  if (bullets.length === 0) bullets.push('Reasonable overall match for what you shared')
  return [...bullets, ...negatives.map((n) => `Note: ${n}`)].slice(0, 6)
}

export function rankSyntheticProviders(params: {
  intake: NormalizedIntake
  triage: TriageDecision
  archetypes: ProviderArchetype[]
  providers: SyntheticProvider[]
  similar: SimilarSyntheticCase[]
}): RankedProviderMatch[] {
  const { intake, triage, archetypes, providers, similar } = params
  const synConfBase =
    similar.length > 0 ? Math.max(...similar.map((s) => s.similarity)) : 0.35

  const ranked = providers.map((p) => {
    const specialty = specialtyFit(intake, p.specialty, p.supportedConditions)
    const symptom = clamp01(
      specialty * 0.85 + (p.outcomeScore + p.experienceScore) / 4 * 0.15,
    )
    const urgency =
      triage.severityIndicator === 'urgent' || triage.severityIndicator === 'emergent'
        ? p.availabilityProfile === 'open'
          ? 0.9
          : p.availabilityProfile === 'moderate'
            ? 0.72
            : 0.55
        : 0.75
    const insurance = p.acceptedInsurance.includes(intake.insurancePlanId)
      ? 0.92
      : 0.38
    const language = p.languages.some(
      (l) => l.toLowerCase() === intake.languagePreference.toLowerCase(),
    )
      ? 0.9
      : 0.5
    const location =
      p.location === intake.locationZip ? 0.95 : 0.55 + (p.telehealthSupport ? 0.1 : 0)
    const availability =
      p.availabilityProfile === 'open' ? 0.9 : p.availabilityProfile === 'moderate' ? 0.7 : 0.5
    const capacity = clamp01(p.capacity / 40)
    const preference = intake.carePreferencesNotes
      ? 0.62 + Math.min(0.2, intake.carePreferencesNotes.length / 400)
      : 0.55
    const visitMode =
      intake.visitMode === 'either'
        ? 0.85
        : intake.visitMode === 'telehealth'
          ? p.telehealthSupport
            ? 0.92
            : 0.35
          : p.inPersonSupport
            ? 0.9
            : 0.4
    const archetypeFit = archetypeAggregate(archetypes, p.specialty)
    const syntheticConfidence = clamp01(synConfBase * 0.9 + (p.outcomeScore - 0.8) * 0.2)

    const breakdown: MatchScoreBreakdown = {
      specialty,
      symptom,
      urgency,
      insurance,
      language,
      location,
      availability,
      capacity,
      preference,
      visitMode,
      archetypeFit,
      syntheticConfidence,
      finalScore: 0,
    }
    breakdown.finalScore = Math.round(weightedSum(breakdown) * 100)

    const negatives: string[] = []
    if (insurance < 0.5) negatives.push('Insurance may not match — please confirm with the office')
    if (visitMode < 0.55) negatives.push('May not offer the visit type you wanted (video vs in person)')
    if (location < 0.65) negatives.push('Location or video access may be less convenient')

    return {
      providerId: p.id,
      isSynthetic: true,
      breakdown,
      explanationBullets: explain(
        {
          specialty,
          symptom,
          urgency,
          insurance,
          language,
          location,
          availability,
          capacity,
          preference,
          visitMode,
          archetypeFit,
          syntheticConfidence,
        },
        negatives,
      ),
      constraintNegatives: negatives,
    }
  })

  return ranked.sort((a, b) => b.breakdown.finalScore - a.breakdown.finalScore)
}

export function rankRealProviders(params: {
  intake: NormalizedIntake
  triage: TriageDecision
  archetypes: ProviderArchetype[]
  rows: RealProviderResult[]
  similar: SimilarSyntheticCase[]
}): RankedProviderMatch[] {
  const { intake, triage, archetypes, rows, similar } = params
  const synConfBase =
    similar.length > 0 ? Math.max(...similar.map((s) => s.similarity)) : 0.35

  return rows.map((r) => {
    const specialty = specialtyFit(intake, r.specialtyCategory, [r.specialtyCategory])
    const symptom = clamp01(specialty * 0.9 + (r.telehealth ? 0.05 : 0))
    const urgency =
      triage.severityIndicator === 'urgent' ? 0.82 : triage.severityIndicator === 'emergent' ? 0.88 : 0.7
    const insurance = r.acceptsInsuranceHints.includes(intake.insurancePlanId)
      ? 0.9
      : 0.42
    const language = 0.55
    const location = clamp01(1 - Math.min(1, r.distanceMiles / 30))
    const availability = r.nextAvailableSummary ? 0.78 : 0.55
    const capacity = 0.65
    const preference = 0.58
    const visitMode =
      intake.visitMode === 'telehealth'
        ? r.telehealth
          ? 0.9
          : 0.45
        : 0.82
    const archetypeFit = archetypeAggregate(archetypes, r.specialtyCategory)
    const syntheticConfidence = clamp01(synConfBase * 0.85)

    const breakdown: MatchScoreBreakdown = {
      specialty,
      symptom,
      urgency,
      insurance,
      language,
      location,
      availability,
      capacity,
      preference,
      visitMode,
      archetypeFit,
      syntheticConfidence,
      finalScore: 0,
    }
    breakdown.finalScore = Math.round(weightedSum(breakdown) * 100)

    const negatives: string[] = []
    if (r.distanceMiles > 15) negatives.push('A bit farther away if you wanted to be seen in person')
    if (!r.acceptsInsuranceHints.includes(intake.insurancePlanId))
      negatives.push('Call the office to confirm they take your plan')

    return {
      providerId: r.id,
      isSynthetic: false,
      breakdown,
      explanationBullets: explain(
        {
          specialty,
          symptom,
          urgency,
          insurance,
          language,
          location,
          availability,
          capacity,
          preference,
          visitMode,
          archetypeFit,
          syntheticConfidence,
        },
        negatives,
      ),
      constraintNegatives: negatives,
    }
  }).sort((a, b) => b.breakdown.finalScore - a.breakdown.finalScore)
}

export function mergeRanked(
  synthetic: RankedProviderMatch[],
  real: RankedProviderMatch[],
  topN = 8,
): RankedProviderMatch[] {
  return [...real, ...synthetic]
    .sort((a, b) => b.breakdown.finalScore - a.breakdown.finalScore)
    .slice(0, topN)
}
