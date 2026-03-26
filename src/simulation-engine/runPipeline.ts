import { CARE_PATH_LABELS } from '../constants/care-path-labels'
import { PROVIDER_ARCHETYPES, selectArchetypes } from '../provider-archetypes'
import { normalizePatientInput } from '../patient-input/normalize'
import { SYNTHETIC_PATIENTS } from '../patients'
import { SYNTHETIC_PROVIDERS } from '../providers'
import { getIssueTaxonomyHintsForSearch } from '../issue-guidance/specialtiesFromIssue'
import { resolveRealProvidersForPipeline } from '../real-provider-search/npiRegistrySearch'
import { findSimilarSyntheticPatients } from '../synthetic-similarity/match'
import { runTriage } from '../triage/engine'
import { enrichRealProvidersWithGooglePlaces } from '../google-places'
import {
  mergeRanked,
  rankRealProviders,
  rankSyntheticProviders,
} from '../matching/matchEngine'
import { orderMatchesByGoogleReviews } from '../matching/sortMatchesByGoogle'
import { recommendScheduling } from '../scheduling/schedulingEngine'
import type {
  NormalizedIntake,
  PatientInputDraft,
  RecommendationResult,
  TriageDecision,
} from '../types'

function specialtyHintsFromTriage(
  triage: TriageDecision,
  intake: NormalizedIntake,
): string[] {
  const hints: string[] = []
  const k = intake.symptomKeywords
  switch (triage.primaryPath) {
    case 'emergency_care':
      hints.push('Emergency', 'Urgent Care')
      break
    case 'urgent_care':
      hints.push('Urgent Care')
      if (k.includes('musculoskeletal')) hints.push('Orthopedics')
      if (k.includes('ped_fever')) hints.push('Pediatrics')
      break
    case 'specialist':
      if (k.includes('rash')) hints.push('Dermatology')
      if (k.includes('mental_health')) hints.push('Psychiatry')
      if (k.includes('respiratory')) hints.push('Pulmonology')
      hints.push('Specialist')
      break
    case 'telehealth':
      hints.push('Primary Care', 'Family Medicine')
      break
    case 'primary_care':
    default:
      hints.push('Primary Care', 'Family Medicine')
      break
  }
  return [...new Set(hints)]
}

export async function runCarePipeline(
  draft: PatientInputDraft,
): Promise<RecommendationResult> {
  const intake = normalizePatientInput(draft)
  const triage = runTriage(intake)
  const similarPatients = findSimilarSyntheticPatients(intake, SYNTHETIC_PATIENTS)
  const archetypes = selectArchetypes(PROVIDER_ARCHETYPES, intake, triage)

  const specialtyHints = specialtyHintsFromTriage(triage, intake)
  const taxonomyDescriptions = getIssueTaxonomyHintsForSearch(draft.freeTextDescription)
  const { rows: realProvidersRaw, meta: registrySearch } = await resolveRealProvidersForPipeline({
    zip: intake.locationZip,
    specialtyHints,
    triage,
    taxonomyDescriptions,
    limit: 8,
  })

  let realProviders = realProvidersRaw
  try {
    realProviders = await enrichRealProvidersWithGooglePlaces(realProvidersRaw)
  } catch {
    realProviders = realProvidersRaw
  }
  const rowsWithRating = realProviders.filter(
    (r) => r.googleRating != null && !Number.isNaN(r.googleRating),
  ).length
  const liveNpiRows = realProviders.filter((r) => r.source === 'live' && r.npiNumber)
  const googlePlaces =
    liveNpiRows.length === 0
      ? undefined
      : {
          rowsWithRating,
          mode: liveNpiRows.every((r) => r.googleEnrichmentStatus === 'skipped_no_key')
            ? ('skipped_no_key' as const)
            : rowsWithRating === 0 || rowsWithRating < liveNpiRows.length
              ? ('partial' as const)
              : ('enriched' as const),
        }

  const syntheticRanked = rankSyntheticProviders({
    intake,
    triage,
    archetypes,
    providers: SYNTHETIC_PROVIDERS,
    similar: similarPatients,
  })
  const realRanked = rankRealProviders({
    intake,
    triage,
    archetypes,
    rows: realProviders,
    similar: similarPatients,
  })
  const merged = mergeRanked(syntheticRanked, realRanked, 10)
  let rankedProviders = orderMatchesByGoogleReviews(merged, realProviders)
  if (rankedProviders.length === 0) {
    rankedProviders = syntheticRanked.slice(0, 10)
  }
  const scheduling = recommendScheduling({
    intake,
    topMatch: rankedProviders[0] ?? null,
  })

  const regLine =
    registrySearch.mode === 'npi'
      ? `Nearby providers come from the **CMS NPI Registry** (public NPI data near ZIP ${registrySearch.zipQueried}${registrySearch.taxonomyDescription ? `, filtered by **${registrySearch.taxonomyDescription}**` : ''}).`
      : registrySearch.mode === 'mock'
        ? 'Provider rows are **sample data** (mock search mode).'
        : `**Sample listings** are standing in for live NPI results (${registrySearch.detail ?? 'fallback'}).`

  const gLine =
    googlePlaces?.rowsWithRating
      ? ` Live listings are **ordered by Google star rating** (highest first) when Places returns a score — open each card for **Maps (all reviews)** and **practice website** if Google has one.`
      : googlePlaces?.mode === 'skipped_no_key'
        ? ' Add **VITE_GOOGLE_PLACES_API_KEY** (Places API) to show Google ratings and booking-style links.'
        : ''

  const narrativeSummary = `We suggest ${CARE_PATH_LABELS[triage.primaryPath].toLowerCase()}. ${regLine} Fit scores and insurance hints are still **demo-only** — call offices to verify plans and book. Not emergency care.${gLine}`

  return {
    intake,
    triage,
    similarPatients,
    archetypes,
    rankedProviders,
    realProviders,
    scheduling,
    narrativeSummary,
    registrySearch,
    googlePlaces,
  }
}
