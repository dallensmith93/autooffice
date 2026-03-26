import type { CarePath, NormalizedIntake, TriageDecision } from '../types'

const BASE_DISCLAIMERS = [
  'This is a practice demo — not a diagnosis or emergency instruction.',
  'If you think you’re having an emergency, call 911 or your local emergency number right away.',
]

function pickPrimaryPath(intake: NormalizedIntake): {
  path: CarePath
  reasons: string[]
} {
  const k = intake.symptomKeywords
  const u = intake.urgencyLevel

  if (u === 'emergent') {
    return {
      path: 'emergency_care',
      reasons: [
        'What you wrote sounds like it may need the ER. This screen only shows how the office might flag that — it is not a medical judgment.',
        'We’re showing an “emergency” handoff so staff can see the workflow, not because we know your situation.',
      ],
    }
  }

  if (k.includes('chest') && u === 'urgent') {
    return {
      path: 'urgent_care',
      reasons: [
        'Chest symptoms with exertion often lead the front desk to offer a same-day or walk-in visit so a clinician can see you soon.',
        'Your regular doctor might still be part of the plan afterward.',
      ],
    }
  }

  if (k.includes('ear') || (k.includes('fever') && k.includes('ped_fever'))) {
    return {
      path: 'urgent_care',
      reasons: [
        'Ear pain or fever in a child is something many offices try to see the same day.',
      ],
    }
  }

  if (k.includes('musculoskeletal') && u === 'urgent') {
    return {
      path: 'urgent_care',
      reasons: [
        'A new injury that limits walking or bearing weight is often sent to urgent care or orthopedics for an exam and sometimes imaging.',
      ],
    }
  }

  if (k.includes('rash')) {
    return {
      path: 'specialist',
      reasons: [
        'A rash that isn’t clearing may be booked with dermatology or a clinician who treats skin concerns.',
      ],
    }
  }

  if (k.includes('vision')) {
    return {
      path: 'specialist',
      reasons: [
        'Eye pain or vision changes are often routed to eye specialists or urgent settings depending on severity.',
      ],
    }
  }

  if (k.includes('urology')) {
    return {
      path: 'specialist',
      reasons: [
        'Urinary symptoms may be seen in urology or primary care depending on what you describe.',
      ],
    }
  }

  if (k.includes('gi')) {
    return {
      path: 'specialist',
      reasons: [
        'Digestive symptoms may start with primary care or gastroenterology if they persist or worsen.',
      ],
    }
  }

  if (k.includes('back_pain') && u === 'urgent') {
    return {
      path: 'urgent_care',
      reasons: [
        'Severe new back pain with red-flag symptoms is sometimes seen urgently for evaluation.',
      ],
    }
  }

  if (k.includes('back_pain')) {
    return {
      path: 'primary_care',
      reasons: [
        'Back pain often begins with primary care; some cases are referred to orthopedics or PT.',
      ],
    }
  }

  if (k.includes('mental_health')) {
    return {
      path: 'specialist',
      reasons: [
        'Mood, sleep, or worry symptoms are often handled by mental health or your PCP — the office may offer either path.',
      ],
    }
  }

  if (k.includes('metabolic')) {
    return {
      path: 'primary_care',
      reasons: [
        'Blood sugar or vision changes are usually reviewed by your primary care team or a diabetes-focused visit.',
      ],
    }
  }

  if (k.includes('respiratory') && u === 'urgent') {
    return {
      path: 'urgent_care',
      reasons: [
        'Breathing or cough concerns marked more urgent are often seen in urgent care or same-day clinic.',
      ],
    }
  }

  if (intake.visitMode === 'telehealth' && k.includes('headache')) {
    return {
      path: 'telehealth',
      reasons: [
        'Headaches with a video-visit preference may start as a telehealth slot with your doctor’s office.',
      ],
    }
  }

  if (k.includes('fever') || k.includes('throat')) {
    return {
      path: 'urgent_care',
      reasons: [
        'Fever or bad sore throat is commonly seen in urgent care or a same-day sick visit.',
      ],
    }
  }

  return {
    path: 'primary_care',
    reasons: [
      'Nothing in your answers pointed to a specialty first, so a primary care visit is a typical starting place.',
    ],
  }
}

function alternatesFor(primary: CarePath): CarePath[] {
  const map: Record<CarePath, CarePath[]> = {
    emergency_care: ['urgent_care', 'telehealth'],
    urgent_care: ['primary_care', 'telehealth'],
    primary_care: ['telehealth', 'follow_up'],
    specialist: ['primary_care', 'telehealth'],
    telehealth: ['primary_care', 'follow_up'],
    imaging: ['specialist', 'urgent_care'],
    labs: ['primary_care', 'follow_up'],
    follow_up: ['primary_care', 'telehealth'],
    self_care_guidance: ['primary_care', 'telehealth'],
  }
  return map[primary] ?? ['follow_up']
}

export function runTriage(intake: NormalizedIntake): TriageDecision {
  const { path, reasons } = pickPrimaryPath(intake)
  const confidence =
    intake.urgencyLevel === 'emergent'
      ? 0.95
      : intake.urgencyLevel === 'urgent'
        ? 0.82
        : 0.68

  return {
    primaryPath: path,
    alternatePaths: alternatesFor(path),
    reasons,
    severityIndicator: intake.urgencyLevel,
    confidence,
    disclaimers: BASE_DISCLAIMERS,
  }
}
