import type { DemoScenario } from '../types'

export const DEMO_SCENARIOS: DemoScenario[] = [
  {
    id: 'demo-urgent',
    title: 'Chest tightness when walking',
    summary: 'Adult with exertional chest symptoms — good for showing a same-day or urgent visit.',
    draft: {
      freeTextDescription:
        'For three weeks I get tightness in my chest when I walk uphill and I feel winded faster than usual. No fever.',
      insurancePlanId: 'uhc_hmo',
      locationZip: '80202',
      languagePreference: 'English',
      visitMode: 'in_person',
      availabilityNotes: 'Friday mornings only',
      carePreferencesNotes: 'Want a direct clinician who explains tests clearly.',
    },
  },
  {
    id: 'demo-telehealth',
    title: 'Headaches after work',
    summary: 'Evening headaches and neck tightness — patient prefers a video visit.',
    draft: {
      freeTextDescription:
        'Dull pressure headaches most evenings after work, neck stiffness, screens make it worse. About 10 days.',
      insurancePlanId: 'bcbs_ppo',
      locationZip: '94107',
      languagePreference: 'English',
      visitMode: 'telehealth',
      availabilityNotes: 'Weekday evenings after 6pm',
      carePreferencesNotes: 'Prefer detailed written follow-ups.',
    },
  },
  {
    id: 'demo-specialist',
    title: 'Rash on hands',
    summary: 'Long-lasting itchy rash — useful for showing a skin specialist visit.',
    draft: {
      freeTextDescription:
        'Itchy rash on hands for 6 weeks, some bleeding from scratching. OTC cream not helping.',
      insurancePlanId: 'cigna_open',
      locationZip: '10001',
      languagePreference: 'Spanish',
      visitMode: 'in_person',
      availabilityNotes: 'Saturday clinics strongly preferred',
      carePreferencesNotes: 'Warm communication style.',
    },
  },
  {
    id: 'demo-multilingual',
    title: 'Cough and interpreter need',
    summary: 'Cough with worrisome detail; patient prefers Mandarin — shows language and lung follow-up.',
    draft: {
      freeTextDescription:
        'Chronic cough 10 days, once saw blood in sputum. Former smoker. Prefer Mandarin support.',
      insurancePlanId: 'medicare',
      locationZip: '94102',
      languagePreference: 'Mandarin',
      visitMode: 'in_person',
      availabilityNotes: 'Interpreter assistance needed',
      carePreferencesNotes: 'Family attends visits.',
    },
  },
  {
    id: 'demo-insurance',
    title: 'Child with ear pain',
    summary: 'Pediatric ear pain and fever — same-day pediatric slot.',
    draft: {
      freeTextDescription:
        'My 11-year-old has ear pain and fever since yesterday, very fussy.',
      insurancePlanId: 'medicaid',
      locationZip: '30301',
      languagePreference: 'English',
      visitMode: 'in_person',
      availabilityNotes: 'Need same-day pediatric slot',
      carePreferencesNotes: 'Call parent with results.',
    },
  },
  {
    id: 'demo-distance',
    title: 'Ankle injury today',
    summary: 'Sports injury, hard to walk — urgent orthopedics or walk-in.',
    draft: {
      freeTextDescription:
        'Twisted ankle in practice, cannot bear weight, swelling. Happened today.',
      insurancePlanId: 'aetna_ppo',
      locationZip: '85001',
      languagePreference: 'Spanish',
      visitMode: 'in_person',
      availabilityNotes: 'ASAP',
      carePreferencesNotes: 'College athlete — need fast clearance timeline.',
    },
  },
  {
    id: 'demo-followup',
    title: 'Blood sugar and vision changes',
    summary: 'Diabetes-type story — primary care or diabetes visit and close follow-up.',
    draft: {
      freeTextDescription:
        'Blood sugars all over the place, blurry vision, urinating more often for two months.',
      insurancePlanId: 'medicare',
      locationZip: '19103',
      languagePreference: 'English',
      visitMode: 'either',
      availabilityNotes: 'Midday weekdays',
      carePreferencesNotes: 'Want a thorough medication review.',
    },
  },
]
