import { CARE_PATH_LABELS } from '../constants/care-path-labels'
import type { RecommendationResult } from '../types'

/** One contextual line from Frank when you navigate (doctor-finding focus). */
export function frankLineForPath(pathname: string): string | undefined {
  if (pathname === '/' || pathname === '') {
    return 'Start with **Check-in** — the more you share about how you feel and what matters (insurance, language, video vs in-person), the better I can help you think about **which kind of doctor** to look for.'
  }
  if (pathname.startsWith('/intake') && !pathname.includes('review')) {
    return 'As you type your issue, the **Assistant read your issue** card lists **specialties and doctor types** we’ll use for the NPI search — rules-based, not a diagnosis.'
  }
  if (pathname.includes('/intake/review')) {
    return 'Review your answers, then continue. Next I’ll help interpret **what type of care** usually fits — that’s a step toward picking the **right doctor or clinic**.'
  }
  if (pathname.includes('/results/triage')) {
    return 'This screen suggests **what kind of visit** often fits (urgent care, primary care, specialist, etc.). That’s a clue for **which doctors to look at next** — not a diagnosis.'
  }
  if (pathname.includes('/results/providers')) {
    return 'With a **Google Places** key, cards show **star rating & review count**, sorted **best first**. Use **Google Maps** on each card for full written reviews and **practice website** for scheduling when Google lists it.'
  }
  if (pathname.includes('/results/scheduling')) {
    return 'These times are **examples only**. Finding a good doctor is step one; booking for real would still go through the office or their portal.'
  }
  if (pathname.includes('/directory/patients')) {
    return 'These are **fake charts** for the demo — useful to see how “similar cases” work, not real people.'
  }
  if (pathname.includes('/directory/providers')) {
    return 'Browse **sample doctors** here to see how specialties and styles differ — same kind of list that feeds your matches.'
  }
  if (pathname.includes('/directory/archetypes')) {
    return '**Care styles** describe how visits feel (e.g. gentle pediatrics vs quick urgent care). That can matter when you’re choosing **who you’ll click with**.'
  }
  if (pathname.includes('/admin')) {
    return 'This area is mostly **practice stats** (pretend numbers). If you’re here to find a doctor, use **Check-in** and **Doctor suggestions** in the menu instead.'
  }
  if (pathname.includes('/admin/simulation')) {
    return 'Staff-style “what if” cards — not needed for **picking a doctor**. Head back to the visit flow when you’re ready.'
  }
  if (pathname.includes('/admin/automation')) {
    return 'Behind-the-scenes **task ideas** for a clinic demo. For **your** doctor search, stick to check-in and matches.'
  }
  if (pathname.includes('/demo')) {
    return 'Load a **sample story** if you want to skip typing — I’ll still help you read the doctor list and what it means.'
  }
  return 'Ask me anything **general** about using this flow to explore doctor options — I stay non-medical.'
}

export function frankLinesAfterVisitPlan(r: RecommendationResult): string[] {
  const path = CARE_PATH_LABELS[r.triage.primaryPath]
  const top = r.rankedProviders[0]
  const reg = r.registrySearch
  const npiLine =
    reg?.mode === 'npi'
      ? `We pulled **${reg.liveResultCount}** real provider row(s) from the **CMS NPI Registry** near ZIP **${reg.zipQueried}** (${reg.taxonomyDescription ?? 'specialty filter'}).`
      : reg?.mode === 'mock_fallback'
        ? `**Live NPI search** didn’t return usable rows (${reg.detail ?? 'fallback'}) — you may be seeing **sample** offices instead.`
        : `Provider search is in **mock** mode — listings are **sample data**, not the registry.`

  return [
    `Based on what you shared, a good **starting point** is looking for **${path.toLowerCase()}**. That helps narrow **which doctors or clinics** to consider.`,
    npiLine,
    r.similarPatients.length > 0
      ? `I also compared your answers to **${r.similarPatients.length} sample** similar situations — that only affects **demo** ranking, not who is licensed or in-network.`
      : `Care suggestions and scores stay in **this browser**; the NPI call only sends your **ZIP** and specialty filter to CMS (public API).`,
    top
      ? `On **Doctor suggestions**, read **why** each row scored — then verify **insurance and availability** by phone.`
      : `Open **Doctor suggestions** next and I’ll walk through how to read the list.`,
  ]
}

export const FRANK_DOCTOR_TIPS = [
  'Tip: **Specialty** should line up with your main concern — wrong specialty usually means keep scrolling the list.',
  'If you need **same-day** care, urgent care or a walk-in clinic is often a different search than a long-term **primary care** doctor.',
  '**Insurance** on the list is a sample check — always call the office to confirm they take your plan.',
  'Prefer **video visits**? Filter mentally for doctors who offer telehealth if that column shows up.',
  'A **higher fit score** here mixes distance, language, and style — it’s a demo guess, not a guarantee you’ll love the visit.',
  'Looking for a **second opinion**? Note the specialty on your first match and search for another name in the **same** specialty.',
  '**Pediatric** concerns usually mean a pediatrician or family doctor who sees kids — the demo tries to respect that.',
  'If two doctors tie in your head, pick whoever is **easier to reach** or has **sooner** sample times — convenience matters.',
] as const

export function frankReplyToChat(text: string): string {
  const t = text.toLowerCase().trim()
  if (!t)
    return 'Type something and I’ll answer from my **scripted** replies — or add an OpenAI key in `.env` for **live** chat with Frank.'
  if (
    /find me|find a doctor|search for|look up|look for a doctor|real doctor|actually find|not finding|doesn't find|doesnt find|why can't|why cant|why wont|why won't|book me|schedule a|schedule me|live doctor|internet|google|zocdoc|\bweb\b|api|database of doctor|near me for real|in my area for real|verify insurance|check if they take|npi|registry/.test(
      t,
    )
  )
    return 'After check-in we call the **CMS NPI Registry** with your **ZIP** and a **specialty** filter — that’s real public provider data, not Google. We **don’t** check insurance, quality, or openings; **call the office** to book. If you see sample names only, NPI may be blocked (CORS) — use the Vite dev server or a host that rewrites **/npi-registry** to the CMS API.'
  if (/thank|thanks|thx/.test(t))
    return 'You’re welcome. Hope you find a doctor you’re comfortable with — in real life, trust your own clinician.'
  if (/scared|worried|anxious|nervous/.test(t))
    return 'It’s normal to feel that way. I only help with **logistics and options** here — please talk to a nurse or doctor you trust about anything that feels urgent or scary.'
  if (/pain|hurt|bleed|breath|emergency|911/.test(t))
    return 'If you might be having an emergency, **call 911** or go to the ER. I’m not for emergencies — this demo only shows **sample** care ideas, not real triage.'
  if (
    /\bhelp\b|^help\s|confus|don't understand|dont understand|not sure what to do|where do i start|what now|what next|i'm lost|im lost|stuck/.test(
      t,
    )
  )
    return 'Sure — which part feels stuck? **Check-in**, **review**, **care suggestion**, or **doctor list**? Say the screen name and what you’re trying to do (I’m on scripted mode unless OpenAI is enabled).'
  if (/how does (this|it) work|what is this (app|site)?\??$|walk me through/.test(t))
    return 'It’s a step-by-step walkthrough: tell us what’s going on, review answers, see a **care-type idea** (not a diagnosis), then provider names and sample times. What feels unclear about **your** step right now?'
  if (/hello|hi |hey/.test(t))
    return 'Hey! What would you like to do — **start check-in**, or ask about something on the screen you’re on?'
  if (/which doctor|who should|best doctor|pick|choose|recommend/.test(t))
    return 'I can’t **pick** your clinician. Use **NPI listings** as a phone book + starting point; confirm **specialty, insurance, and availability** yourself.'
  if (/insurance|network|cover/.test(t))
    return 'Treat insurance on this screen as a **hint**. For real coverage, call the **doctor’s office** or your **plan** — I don’t verify benefits.'
  if (/specialist|primary|pcp|urgent|pediatric|derm|cardio/.test(t))
    return 'The **care suggestion** page usually points you toward the **right type** of doctor (primary vs specialist vs urgent). Match that when you read names on the next screen.'
  if (/wait|how long|soon/.test(t))
    return 'Real wait times depend on the clinic. This demo is instant — in life, call and ask **earliest new patient** or **same-day** slots.'
  if (/video|telehealth|in person/.test(t))
    return 'Say that in **check-in** under visit type — matches lean toward doctors who offer **video** or **in-office** based on what you picked.'
  if (/second opinion/.test(t))
    return 'Look for another doctor in the **same specialty** with good fit on insurance and location — that’s the usual path for a second opinion.'
  return 'I’m not sure I caught that — try asking about **one** thing (e.g. your ZIP, the doctor list, or what “fit score” means). For a real back-and-forth, enable **live Frank** with an OpenAI API key in `.env`.'
}
