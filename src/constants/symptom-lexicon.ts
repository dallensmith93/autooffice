/** Maps patient language to normalized tokens for rules-based parsing. */
export const SYMPTOM_LEXICON: Record<string, string[]> = {
  headache: ['headache', 'migraine', 'pressure head'],
  neck_pain: ['neck', 'stiff neck', 'cervical'],
  chest: ['chest', 'tightness', 'heart', 'cardiac', 'winded', 'sob', 'shortness of breath'],
  fever: ['fever', 'febrile', 'temperature'],
  throat: ['sore throat', 'throat pain', 'swallow'],
  rash: ['rash', 'itch', 'dermatitis', 'eczema', 'skin'],
  ear: ['ear pain', 'earache', 'otitis'],
  ped_fever: ['child', 'kid', '11-year', 'fussy', 'pediatric'],
  musculoskeletal: ['knee', 'ankle', 'sprain', 'swelling joint', 'shoulder', 'orthopedic'],
  mental_health: ['depression', 'low mood', 'anxiety', 'insomnia', 'anhedonia'],
  metabolic: ['blood sugar', 'glucose', 'diabetes', 'polyuria', 'blurry vision', 'hba1c'],
  respiratory: ['cough', 'wheeze', 'asthma', 'hemoptysis', 'sputum', 'pulmonary'],
  gi: ['nausea', 'vomiting', 'diarrhea', 'stomach pain', 'abdominal pain', 'heartburn', 'acid reflux'],
  vision: ['blurry vision', 'double vision', 'eye pain', 'vision loss', 'floaters'],
  urology: ['uti', 'urinary tract', 'burning urination', 'blood in urine', 'kidney stone'],
  back_pain: ['back pain', 'lower back', 'sciatica', 'herniated'],
}

export const EMERGENCY_PHRASES = [
  'crushing chest',
  "can't breathe",
  'cannot breathe',
  'unconscious',
  'stroke',
  'worst headache',
  'hemoptysis',
  'blood in sputum',
]

export const URGENT_PHRASES = [
  'chest tightness',
  'bear weight',
  'unable to bear weight',
  'blood-streaked',
  'high fever',
  'ear pain',
  'wheeze',
]
