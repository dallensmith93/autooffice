/**
 * Live Frank chat when a key is available: `VITE_OPENAI_API_KEY` (client + build),
 * or in **dev only** `OPENAI_API_KEY` in `.env` (Vite proxy injects it — no browser exposure).
 */
export function isFrankAiEnabled(): boolean {
  if (import.meta.env.VITE_OPENAI_API_KEY?.trim()) return true
  if (import.meta.env.DEV && __FRANK_OPENAI_BACKEND__) return true
  return false
}
