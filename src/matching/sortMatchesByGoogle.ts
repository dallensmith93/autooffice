import type { RankedProviderMatch } from '../types/matching'
import type { RealProviderResult } from '../types/real-provider'

/**
 * Real (non-synthetic) matches first: highest Google rating → lowest; tie-break by review count.
 * Providers without a Google rating sort after those with ratings.
 * Synthetic demo profiles last, by demo fit score.
 */
export function orderMatchesByGoogleReviews(
  ranked: RankedProviderMatch[],
  realRows: RealProviderResult[],
): RankedProviderMatch[] {
  const byId = new Map(realRows.map((r) => [r.id, r]))

  const reals = ranked.filter((m) => !m.isSynthetic)
  const synths = ranked.filter((m) => m.isSynthetic)

  reals.sort((a, b) => {
    const ra = byId.get(a.providerId)
    const rb = byId.get(b.providerId)
    const ga = ra?.googleRating
    const gb = rb?.googleRating
    const hasA = ga != null && !Number.isNaN(ga)
    const hasB = gb != null && !Number.isNaN(gb)
    if (hasA && hasB && ga !== gb) return gb! - ga!
    if (hasA && !hasB) return -1
    if (!hasA && hasB) return 1
    const ca = ra?.googleUserRatingCount ?? 0
    const cb = rb?.googleUserRatingCount ?? 0
    if (ca !== cb) return cb - ca
    return b.breakdown.finalScore - a.breakdown.finalScore
  })

  synths.sort((a, b) => b.breakdown.finalScore - a.breakdown.finalScore)
  return [...reals, ...synths]
}
