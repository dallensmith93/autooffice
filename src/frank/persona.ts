import { isFrankAiEnabled } from './aiConfig'

/** Frank — assistant UI; live replies when OpenAI is configured. */
export const FRANK_NAME = 'Frank'
export const FRANK_TAGLINE_AI = 'Your doctor assistant — ask me anything'
export const FRANK_TAGLINE_SCRIPTED = 'Helps you read real NPI matches'

export function frankTagline(): string {
  return isFrankAiEnabled() ? FRANK_TAGLINE_AI : FRANK_TAGLINE_SCRIPTED
}

/** Shown under the panel header. */
export const FRANK_REGISTRY_NOTE =
  'Doctor rows can come from the **CMS NPI Registry** (real providers near your ZIP). **Fit scores and times** are demo — verify with each office. With **OpenAI** enabled, I answer you live (not scripted).'

/**
 * Only automatic assistant line on open / after Clear chat.
 * With an OpenAI key, replies after this are live; without one, fallbacks apply.
 * Bump `KEY_FRANK_INTRO` in FrankContext when this text changes.
 */
export const FRANK_INTRO =
  "Hi — I'm Frank. I help you use this app: check-in, care suggestions, and provider lists from the public NPI Registry when the network allows. I use fixed fallback lines unless you add an OpenAI key for live chat. I can't diagnose or prescribe."
