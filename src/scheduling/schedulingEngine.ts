import type {
  AppointmentSlot,
  NormalizedIntake,
  RankedProviderMatch,
  SchedulingRecommendation,
} from '../types'

function makeSlot(
  id: string,
  providerId: string,
  start: string,
  mode: AppointmentSlot['mode'],
  locationLabel: string | null,
  score: number,
): AppointmentSlot {
  return {
    id,
    providerId,
    start,
    end: start,
    mode,
    locationLabel,
    score,
  }
}

export function recommendScheduling(params: {
  intake: NormalizedIntake
  topMatch: RankedProviderMatch | null
}): SchedulingRecommendation {
  const { intake, topMatch } = params
  const pid = topMatch?.providerId ?? 'unassigned'
  const preferTele = intake.visitMode === 'telehealth'
  const urgent = intake.urgencyLevel === 'urgent' || intake.urgencyLevel === 'emergent'

  const best = preferTele
    ? makeSlot(
        'slot-1',
        pid,
        'Tomorrow · 4:20 PM (telehealth)',
        'telehealth',
        'Secure video visit',
        urgent ? 0.94 : 0.86,
      )
    : makeSlot(
        'slot-1',
        pid,
        urgent ? 'Today · 6:10 PM (in-person)' : 'Thu · 9:30 AM (in-person)',
        'in_person',
        'Main clinic · Suite 300',
        urgent ? 0.92 : 0.84,
      )

  const alternates: AppointmentSlot[] = [
    makeSlot(
      'slot-2',
      pid,
      'Fri · 11:00 AM',
      preferTele ? 'telehealth' : 'in_person',
      preferTele ? 'Video' : 'Main clinic',
      0.78,
    ),
    makeSlot(
      'slot-3',
      pid,
      'Mon · 3:40 PM',
      'telehealth',
      'Video',
      0.72,
    ),
  ]

  const reasons: string[] = [
    preferTele
      ? 'You asked for a video visit, so we started there (demo only).'
      : 'You preferred an in-person visit, so we picked an earlier in-clinic option (demo only).',
    urgent
      ? 'Because things sounded more urgent, we show sooner times (demo only).'
      : 'Routine visits can usually wait a few days (demo only).',
    topMatch
      ? 'These times are lined up with your top doctor pick from the last step (demo only).'
      : 'Pick a doctor first to personalize these times (demo only).',
  ]

  return { bestSlot: best, alternates, reasons }
}
