import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import type { PatientInputDraft, RecommendationResult } from '../types'
import {
  AMBIENT_AUTONOMY_LINES,
  buildAutonomyReactionsFromResult,
} from '../simulation-engine/autonomyReactions'
import { runCarePipeline } from '../simulation-engine/runPipeline'

const KEY_DRAFT = 'autooffice_draft_v1'
const KEY_RESULT = 'autooffice_result_v1'
const KEY_AUTONOMY = 'autooffice_autonomy_v1'
const MAX_AUTONOMY = 36

export type AutonomyEntrySource = 'ambient' | 'pipeline' | 'reactive'

export type AutonomyEntry = {
  id: string
  at: number
  message: string
  source: AutonomyEntrySource
}

const defaultDraft: PatientInputDraft = {
  freeTextDescription: '',
  insurancePlanId: 'bcbs_ppo',
  locationZip: '94107',
  languagePreference: 'English',
  visitMode: 'either',
  availabilityNotes: '',
  carePreferencesNotes: '',
}

function loadDraft(): PatientInputDraft {
  try {
    const raw = sessionStorage.getItem(KEY_DRAFT)
    if (!raw) return defaultDraft
    const parsed = JSON.parse(raw) as PatientInputDraft
    return { ...defaultDraft, ...parsed }
  } catch {
    return defaultDraft
  }
}

function loadResult(): RecommendationResult | null {
  try {
    const raw = sessionStorage.getItem(KEY_RESULT)
    if (!raw) return null
    return JSON.parse(raw) as RecommendationResult
  } catch {
    return null
  }
}

function loadAutonomy(): AutonomyEntry[] {
  try {
    const raw = sessionStorage.getItem(KEY_AUTONOMY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as AutonomyEntry[]
    return Array.isArray(parsed) ? parsed.slice(0, MAX_AUTONOMY) : []
  } catch {
    return []
  }
}

function persistAutonomy(entries: AutonomyEntry[]) {
  sessionStorage.setItem(KEY_AUTONOMY, JSON.stringify(entries.slice(0, MAX_AUTONOMY)))
}

let autonomySeq = 0
function nextAutonomyId() {
  autonomySeq += 1
  return `ao-${Date.now()}-${autonomySeq}`
}

type AppStateValue = {
  draft: PatientInputDraft
  setDraft: (next: PatientInputDraft) => void
  patchDraft: (patch: Partial<PatientInputDraft>) => void
  result: RecommendationResult | null
  setResult: (r: RecommendationResult | null) => void
  runPipeline: () => Promise<void>
  clearSession: () => void
  busy: boolean
  error: string | null
  autonomyLog: AutonomyEntry[]
  autonomyPulse: boolean
  pushReactive: (message: string) => void
}

const AppStateContext = createContext<AppStateValue | null>(null)

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [draft, setDraftState] = useState<PatientInputDraft>(loadDraft)
  const [result, setResultState] = useState<RecommendationResult | null>(loadResult)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [autonomyLog, setAutonomyLog] = useState<AutonomyEntry[]>(loadAutonomy)
  const [pulseTick, setPulseTick] = useState(0)
  const ambientIndexRef = useRef(0)
  const pipelineTimersRef = useRef<number[]>([])

  useEffect(() => {
    const id = window.setInterval(() => setPulseTick((t) => t + 1), 1500)
    return () => window.clearInterval(id)
  }, [])

  const pushAutonomy = useCallback((message: string, source: AutonomyEntrySource) => {
    const entry: AutonomyEntry = {
      id: nextAutonomyId(),
      at: Date.now(),
      message,
      source,
    }
    setAutonomyLog((prev) => {
      const next = [entry, ...prev].slice(0, MAX_AUTONOMY)
      persistAutonomy(next)
      return next
    })
  }, [])

  const pushReactive = useCallback(
    (message: string) => {
      pushAutonomy(message, 'reactive')
    },
    [pushAutonomy],
  )

  const clearPipelineTimers = useCallback(() => {
    for (const id of pipelineTimersRef.current) window.clearTimeout(id)
    pipelineTimersRef.current = []
  }, [])

  const setDraft = useCallback((next: PatientInputDraft) => {
    setDraftState(next)
    sessionStorage.setItem(KEY_DRAFT, JSON.stringify(next))
  }, [])

  const patchDraft = useCallback((patch: Partial<PatientInputDraft>) => {
    setDraftState((prev) => {
      const next = { ...prev, ...patch }
      sessionStorage.setItem(KEY_DRAFT, JSON.stringify(next))
      return next
    })
  }, [])

  const setResult = useCallback((r: RecommendationResult | null) => {
    setResultState(r)
    if (r) sessionStorage.setItem(KEY_RESULT, JSON.stringify(r))
    else sessionStorage.removeItem(KEY_RESULT)
  }, [])

  const runPipeline = useCallback(async () => {
    setBusy(true)
    setError(null)
    clearPipelineTimers()
    pushAutonomy('Front desk received your check-in — pulling your answers together (demo).', 'reactive')
    try {
      const res = await runCarePipeline(draft)
      setResult(res)
      const lines = buildAutonomyReactionsFromResult(res)
      lines.forEach((msg, i) => {
        const tid = window.setTimeout(() => pushAutonomy(msg, 'pipeline'), 280 + i * 340)
        pipelineTimersRef.current.push(tid)
      })
      const doneId = window.setTimeout(
        () =>
          pushAutonomy(
            'Visit prep finished for this demo — reminders and tasks are staged (not sent for real).',
            'reactive',
          ),
        280 + lines.length * 340 + 400,
      )
      pipelineTimersRef.current.push(doneId)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong. Please try again.')
      pushAutonomy('We couldn’t finish the visit plan — see the message above (demo).', 'reactive')
    } finally {
      setBusy(false)
    }
  }, [draft, setResult, pushAutonomy, clearPipelineTimers])

  const clearSession = useCallback(() => {
    clearPipelineTimers()
    sessionStorage.removeItem(KEY_DRAFT)
    sessionStorage.removeItem(KEY_RESULT)
    sessionStorage.removeItem(KEY_AUTONOMY)
    setDraftState(defaultDraft)
    setResultState(null)
    setError(null)
    setAutonomyLog([])
    window.dispatchEvent(new Event('autooffice:session-cleared'))
  }, [clearPipelineTimers])

  useEffect(() => {
    const id = window.setInterval(() => {
      const line =
        AMBIENT_AUTONOMY_LINES[ambientIndexRef.current % AMBIENT_AUTONOMY_LINES.length]
      ambientIndexRef.current += 1
      pushAutonomy(line, 'ambient')
    }, 16000)
    return () => window.clearInterval(id)
  }, [pushAutonomy])

  useEffect(() => () => clearPipelineTimers(), [clearPipelineTimers])

  const autonomyPulse = useMemo(() => {
    if (busy) return true
    const head = autonomyLog[0]
    if (!head) return false
    return Date.now() - head.at < 6000
  }, [busy, autonomyLog, pulseTick])

  const value = useMemo(
    () => ({
      draft,
      setDraft,
      patchDraft,
      result,
      setResult,
      runPipeline,
      clearSession,
      busy,
      error,
      autonomyLog,
      autonomyPulse,
      pushReactive,
    }),
    [
      draft,
      setDraft,
      patchDraft,
      result,
      setResult,
      runPipeline,
      clearSession,
      busy,
      error,
      autonomyLog,
      autonomyPulse,
      pushReactive,
    ],
  )

  return (
    <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>
  )
}

export function useAppState() {
  const ctx = useContext(AppStateContext)
  if (!ctx) throw new Error('useAppState must be used within AppStateProvider')
  return ctx
}
