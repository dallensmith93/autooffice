import type { NormalizedIntake, SimilarSyntheticCase, SyntheticPatient } from '../types'

function jaccard(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 && b.size === 0) return 0.4
  const inter = [...a].filter((x) => b.has(x)).length
  const union = new Set([...a, ...b]).size
  return union === 0 ? 0 : inter / union
}

function factorsFor(
  intake: NormalizedIntake,
  p: SyntheticPatient,
  score: number,
): string[] {
  const out: string[] = []
  const text = intake.symptomSummary.toLowerCase()
  if (p.symptoms.some((s) => text.includes(s.toLowerCase().slice(0, 6))))
    out.push('Similar symptoms in a sample chart')
  if (p.insurance === intake.insurancePlanId) out.push('Same insurance type in the sample record')
  if (p.language === intake.languagePreference) out.push('Same language preference')
  if (p.location === intake.locationZip) out.push('Same area code in the sample record')
  if (score > 0.65) out.push('Overall pattern is quite close')
  if (out.length === 0) out.push('Loosely similar background details')
  return out.slice(0, 4)
}

export function findSimilarSyntheticPatients(
  intake: NormalizedIntake,
  patients: SyntheticPatient[],
  limit = 3,
): SimilarSyntheticCase[] {
  const keys = new Set(intake.symptomKeywords)
  const scored = patients.map((p) => {
    const pTokens = new Set<string>()
    for (const s of p.symptoms) {
      for (const w of s.toLowerCase().split(/\W+/)) {
        if (w.length > 3) pTokens.add(w)
      }
    }
    const intakeText = intake.symptomSummary.toLowerCase()
    let textOverlap = 0
    for (const t of pTokens) {
      if (intakeText.includes(t)) textOverlap += 0.04
    }
    const keyOverlap = jaccard(keys, pTokens)
    const ins = p.insurance === intake.insurancePlanId ? 0.08 : 0
    const lang = p.language === intake.languagePreference ? 0.06 : 0
    const zip = p.location === intake.locationZip ? 0.12 : 0
    const score = Math.min(1, 0.35 + keyOverlap * 0.45 + textOverlap + ins + lang + zip)
    return { p, score }
  })

  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ p, score }) => ({
      patient: p,
      similarity: Number(score.toFixed(3)),
      factors: factorsFor(intake, p, score),
    }))
}
