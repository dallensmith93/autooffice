import type { RecommendationResult } from '../types'

/** Avoid importing FrankContext (circular). */
export type FrankChatTurn = { from: 'frank' | 'user'; text: string }

function stripForModel(text: string): string {
  return text.replace(/\*\*([^*]+)\*\*/g, '$1').trim()
}

export function buildOpenAiHistoryFromMessages(msgsNewestFirst: FrankChatTurn[]): {
  role: 'user' | 'assistant'
  content: string
}[] {
  const chron = [...msgsNewestFirst].reverse()
  return chron
    .filter((m) => m.from === 'user' || m.from === 'frank')
    .map((m) => ({
      role: m.from === 'user' ? ('user' as const) : ('assistant' as const),
      content: stripForModel(m.text),
    }))
}

function visitContextBlock(result: RecommendationResult | null, pathname: string): string {
  if (!result) {
    return `Current app screen path: ${pathname}. The user has not finished check-in yet.`
  }
  const top = result.rankedProviders[0]
  const names = result.realProviders
    .slice(0, 5)
    .map((r) => `${r.name} (NPI ${r.npiNumber ?? 'n/a'})`)
    .join('; ')
  return [
    `Current path: ${pathname}.`,
    `Care suggestion: ${result.triage.primaryPath}.`,
    `Listed matches: ${result.rankedProviders.length} (mix of registry + sample).`,
    top ? `Top listed provider id: ${top.providerId}.` : '',
    result.realProviders.length ? `Sample real-directory names: ${names}.` : '',
  ]
    .filter(Boolean)
    .join(' ')
}

const SYSTEM = `You are Frank, a warm, concise doctor-office assistant helping people find the right type of care and understand listings in this web app.

Rules:
- You are NOT a doctor. Never diagnose, prescribe, or give personal medical instructions.
- If the user may be having an emergency, tell them to call 911 (or local emergency) immediately.
- Explain this app only when relevant: check-in, care suggestion, doctor list (NPI when available), optional Google ratings — but **never** paste the same canned “step 1 → step 2 → …” script every time; respond to **this** message.
- Keep answers short (2–6 sentences) unless they ask for detail. You may use **bold** sparingly around key phrases for UI rendering.
- If asked something unrelated, politely steer back to finding care / using the app.
- Never claim you booked an appointment or verified insurance.`

export async function frankOpenAiReply(params: {
  history: { role: 'user' | 'assistant'; content: string }[]
  pathname: string
  result: RecommendationResult | null
}): Promise<string> {
  const useProxy = import.meta.env.DEV && import.meta.env.VITE_OPENAI_PROXY !== 'false'
  const key = import.meta.env.VITE_OPENAI_API_KEY?.trim() ?? ''
  const model = import.meta.env.VITE_OPENAI_MODEL?.trim() || 'gpt-4o-mini'

  const url = useProxy ? '/openai-v1/chat/completions' : 'https://api.openai.com/v1/chat/completions'

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  }
  if (!useProxy) {
    if (!key) throw new Error('Missing VITE_OPENAI_API_KEY')
    headers.Authorization = `Bearer ${key}`
  }

  const ctx = visitContextBlock(params.result, params.pathname)

  const res = await fetch(url, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      model,
      temperature: 0.65,
      max_tokens: 600,
      messages: [
        {
          role: 'system',
          content: `${SYSTEM}\n\nContext (may be incomplete): ${ctx}`,
        },
        ...params.history,
      ],
    }),
  })

  if (!res.ok) {
    const errText = await res.text()
    throw new Error(errText || `OpenAI HTTP ${res.status}`)
  }

  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>
  }
  const text = data.choices?.[0]?.message?.content?.trim()
  if (!text) throw new Error('Empty model reply')
  return text
}
