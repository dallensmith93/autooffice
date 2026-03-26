import type { ProviderArchetype } from '../types'

export const PROVIDER_ARCHETYPES: ProviderArchetype[] = [
  {
    id: 'high_empathy_pcp',
    label: 'High-empathy primary care physician',
    summary:
      'Relationship-centered primary care with longer visits and proactive follow-up.',
    idealSpecialties: ['Family Medicine', 'Internal Medicine'],
    idealConditions: ['hypertension', 'diabetes', 'preventive', 'fatigue'],
    careStyleKeywords: ['warm', 'listening', 'continuity', 'education'],
    typicalVisitModes: ['in_person', 'telehealth'],
    languagesBias: ['English', 'Spanish'],
    urgencyBias: 'routine',
  },
  {
    id: 'fast_urgent_care',
    label: 'Fast urgent care clinician',
    summary:
      'High-throughput acute complaints with rapid stabilization and clear return precautions.',
    idealSpecialties: ['Urgent Care', 'Emergency Medicine'],
    idealConditions: ['fever', 'injury', 'infection', 'acute pain'],
    careStyleKeywords: ['efficient', 'protocol-driven', 'direct'],
    typicalVisitModes: ['in_person'],
    languagesBias: ['English'],
    urgencyBias: 'urgent',
  },
  {
    id: 'telehealth_generalist',
    label: 'Telehealth-first generalist',
    summary:
      'Virtual-first management of straightforward complaints and medication refills.',
    idealSpecialties: ['Family Medicine', 'Internal Medicine'],
    idealConditions: ['rash', 'uri', 'mental health', 'follow_up'],
    careStyleKeywords: ['convenient', 'video', 'async'],
    typicalVisitModes: ['telehealth'],
    languagesBias: ['English'],
    urgencyBias: 'soon',
  },
  {
    id: 'chronic_care_coordinator',
    label: 'Chronic care coordinator',
    summary:
      'Team-based support for longitudinal conditions and care plan adherence.',
    idealSpecialties: ['Internal Medicine', 'Family Medicine'],
    idealConditions: ['diabetes', 'copd', 'heart failure', 'ckd'],
    careStyleKeywords: ['care plan', 'nurse line', 'education'],
    typicalVisitModes: ['in_person', 'telehealth'],
    languagesBias: ['English', 'Spanish'],
    urgencyBias: 'routine',
  },
  {
    id: 'specialist_high_accept',
    label: 'Specialist with high referral acceptance',
    summary:
      'Subspecialty depth with shorter wait for referred patients when capacity allows.',
    idealSpecialties: ['Cardiology', 'Dermatology', 'Orthopedics', 'Neurology'],
    idealConditions: ['chest pain workup', 'skin lesion', 'joint injury', 'migraine'],
    careStyleKeywords: ['referral friendly', 'focused', 'procedure oriented'],
    typicalVisitModes: ['in_person'],
    languagesBias: ['English'],
    urgencyBias: 'soon',
  },
  {
    id: 'pediatric_focused',
    label: 'Pediatric-focused provider',
    summary: 'Developmentally appropriate care for infants through adolescents.',
    idealSpecialties: ['Pediatrics', 'Family Medicine'],
    idealConditions: ['fever child', 'ear pain', 'well child', 'adolescent'],
    careStyleKeywords: ['family centered', 'gentle', 'vaccines'],
    typicalVisitModes: ['in_person', 'telehealth'],
    languagesBias: ['English', 'Spanish'],
    urgencyBias: 'urgent',
  },
  {
    id: 'multilingual_family_med',
    label: 'Multilingual family medicine provider',
    summary:
      'Broad-scope primary care with emphasis on language-concordant visits.',
    idealSpecialties: ['Family Medicine'],
    idealConditions: ['preventive', 'diabetes', 'women health', 'musculoskeletal'],
    careStyleKeywords: ['interpreter', 'cultural humility', 'shared decision'],
    typicalVisitModes: ['in_person', 'telehealth'],
    languagesBias: ['Spanish', 'English', 'Mandarin'],
    urgencyBias: 'any',
  },
]
