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
import { useLocation } from 'react-router-dom'
import { useAppState } from '../app/AppStateContext'
import { isFrankAiEnabled } from './aiConfig'
import { FRANK_INTRO } from './persona'
import {
  buildOpenAiHistoryFromMessages,
  frankOpenAiReply,
} from './openaiChat'
import {
  frankLineForPath,
  frankLinesAfterVisitPlan,
  frankReplyToChat,
  FRANK_DOCTOR_TIPS,
} from './scriptedLines'

export type FrankMessage = {
  id: string
  at: number
  from: 'frank' | 'user'
  text: string
}

const KEY_FRANK = 'autooffice_frank_v1'
const KEY_FRANK_BOOT = 'frank_boot_v1'
const KEY_FRANK_INTRO = 'frank_intro_v4'
const MAX_MESSAGES = 100

let frankSeq = 0
function nextFrankId() {
  frankSeq += 1
  return `frank-${Date.now()}-${frankSeq}`
}

function normalizeMessage(m: unknown): FrankMessage | null {
  if (!m || typeof m !== 'object') return null
  const o = m as Record<string, unknown>
  if (
    typeof o.id === 'string' &&
    typeof o.at === 'number' &&
    typeof o.text === 'string' &&
    (o.from === 'frank' || o.from === 'user')
  ) {
    return { id: o.id, at: o.at, from: o.from, text: o.text }
  }
  return null
}

function loadFrank(): FrankMessage[] {
  try {
    const raw = sessionStorage.getItem(KEY_FRANK)
    if (!raw) return []
    const p = JSON.parse(raw) as unknown
    if (Array.isArray(p)) {
      const out: FrankMessage[] = []
      for (const item of p) {
        const n = normalizeMessage(item)
        if (n) out.push(n)
      }
      return out.sort((a, b) => b.at - a.at).slice(0, MAX_MESSAGES)
    }
    if (p && typeof p === 'object' && 'patient' in p && 'office' in p) {
      const o = p as { patient: unknown[]; office: unknown[] }
      const merged: FrankMessage[] = []
      for (const item of [...(o.patient ?? []), ...(o.office ?? [])]) {
        const n = normalizeMessage(item)
        if (n) merged.push(n)
      }
      return merged.sort((a, b) => b.at - a.at).slice(0, MAX_MESSAGES)
    }
    return []
  } catch {
    return []
  }
}

function persistFrank(messages: FrankMessage[]) {
  sessionStorage.setItem(KEY_FRANK, JSON.stringify(messages.slice(0, MAX_MESSAGES)))
}

type FrankContextValue = {
  messages: FrankMessage[]
  postFrank: (text: string) => void
  sendChat: (text: string) => void
  /** Wipes saved Frank thread and starts fresh (check-in / visit plan unchanged). */
  clearFrankChat: () => void
  frankChatBusy: boolean
  frankActivePulse: boolean
  unreadFrankCount: number
  markFrankSeen: () => void
  frankUsesLiveAi: boolean
}

const FrankContext = createContext<FrankContextValue | null>(null)

export function FrankProvider({ children }: { children: ReactNode }) {
  const location = useLocation()
  const { result } = useAppState()
  const [messages, setMessages] = useState<FrankMessage[]>(loadFrank)
  const [frankChatBusy, setFrankChatBusy] = useState(false)
  const [lastSeenAt, setLastSeenAt] = useState(() => Date.now())
  const [pulseTick, setPulseTick] = useState(0)

  const resultRef = useRef(result)
  const pathRef = useRef(location.pathname)
  useEffect(() => {
    resultRef.current = result
  }, [result])
  useEffect(() => {
    pathRef.current = location.pathname
  }, [location.pathname])

  const frankAi = isFrankAiEnabled()

  useEffect(() => {
    const id = window.setInterval(() => setPulseTick((t) => t + 1), 2000)
    return () => window.clearInterval(id)
  }, [])

  const prevPathRef = useRef<string | null>(null)
  const pipelineSigRef = useRef('')
  const tipsIdxRef = useRef(0)

  const append = useCallback((from: 'frank' | 'user', text: string) => {
    const msg: FrankMessage = {
      id: nextFrankId(),
      at: Date.now(),
      from,
      text,
    }
    setMessages((prev) => {
      const newest = prev[0]
      const now = Date.now()
      if (
        from === 'frank' &&
        newest?.from === 'frank' &&
        newest.text === text &&
        now - newest.at < 4000
      ) {
        return prev
      }
      const next = [msg, ...prev].slice(0, MAX_MESSAGES)
      persistFrank(next)
      return next
    })
  }, [])

  const postFrank = useCallback(
    (text: string) => {
      append('frank', text)
    },
    [append],
  )

  const clearFrankChat = useCallback(() => {
    sessionStorage.removeItem(KEY_FRANK)
    sessionStorage.removeItem(KEY_FRANK_BOOT)
    sessionStorage.removeItem(KEY_FRANK_INTRO)
    setFrankChatBusy(false)

    const intro: FrankMessage = {
      id: nextFrankId(),
      at: Date.now(),
      from: 'frank',
      text: FRANK_INTRO,
    }
    const next: FrankMessage[] = [intro]

    sessionStorage.setItem(KEY_FRANK_BOOT, '1')
    sessionStorage.setItem(KEY_FRANK_INTRO, '1')
    persistFrank(next)
    setMessages(next)
    prevPathRef.current = location.pathname
    pipelineSigRef.current = ''
    setLastSeenAt(Date.now())
  }, [location.pathname])

  const sendChat = useCallback(
    (text: string) => {
      const t = text.trim()
      if (!t) return
      const userMsg: FrankMessage = {
        id: nextFrankId(),
        at: Date.now(),
        from: 'user',
        text: t,
      }

      setMessages((prev) => {
        const next = [userMsg, ...prev].slice(0, MAX_MESSAGES)
        persistFrank(next)

        if (frankAi) {
          queueMicrotask(async () => {
            setFrankChatBusy(true)
            try {
              const history = buildOpenAiHistoryFromMessages(next)
              const reply = await frankOpenAiReply({
                history,
                pathname: pathRef.current,
                result: resultRef.current,
              })
              append('frank', reply)
            } catch {
              append('frank', frankReplyToChat(t))
            } finally {
              setFrankChatBusy(false)
            }
          })
        } else {
          window.setTimeout(() => append('frank', frankReplyToChat(t)), 450)
        }

        return next
      })
    },
    [append, frankAi],
  )

  useEffect(() => {
    const onClear = () => {
      sessionStorage.removeItem(KEY_FRANK)
      sessionStorage.removeItem(KEY_FRANK_BOOT)
      sessionStorage.removeItem(KEY_FRANK_INTRO)
      setMessages([])
      prevPathRef.current = null
      pipelineSigRef.current = ''
    }
    window.addEventListener('autooffice:session-cleared', onClear)
    return () => window.removeEventListener('autooffice:session-cleared', onClear)
  }, [])

  useEffect(() => {
    if (!sessionStorage.getItem(KEY_FRANK_BOOT)) {
      sessionStorage.setItem(KEY_FRANK_BOOT, '1')
      if (!sessionStorage.getItem(KEY_FRANK_INTRO)) {
        sessionStorage.setItem(KEY_FRANK_INTRO, '1')
        postFrank(FRANK_INTRO)
      }
      // Path hints only after navigation — not on the same boot as the intro (avoids two bubbles).
      prevPathRef.current = location.pathname
      return
    }
    if (prevPathRef.current === null) {
      prevPathRef.current = location.pathname
      return
    }
    if (prevPathRef.current === location.pathname) return
    prevPathRef.current = location.pathname
    if (!frankAi) {
      const line = frankLineForPath(location.pathname)
      if (line) postFrank(line)
    }
  }, [location.pathname, postFrank, frankAi])

  useEffect(() => {
    if (!result) {
      pipelineSigRef.current = ''
      return
    }
    const sig = `${result.triage.primaryPath}|${result.rankedProviders[0]?.providerId ?? ''}|${result.similarPatients.length}`
    if (pipelineSigRef.current === sig) return
    pipelineSigRef.current = sig
    if (frankAi) return
    const lines = frankLinesAfterVisitPlan(result)
    lines.forEach((line, i) => {
      window.setTimeout(() => postFrank(line), 450 + i * 850)
    })
  }, [result, postFrank, frankAi])

  useEffect(() => {
    if (frankAi) return
    const id = window.setInterval(() => {
      const line = FRANK_DOCTOR_TIPS[tipsIdxRef.current % FRANK_DOCTOR_TIPS.length]
      tipsIdxRef.current += 1
      postFrank(line)
    }, 48000)
    return () => window.clearInterval(id)
  }, [postFrank, frankAi])

  const unreadFrankCount = useMemo(() => {
    return messages.filter((m) => m.from === 'frank' && m.at > lastSeenAt).length
  }, [messages, lastSeenAt, pulseTick])

  const frankActivePulse = useMemo(() => {
    const latest = messages.reduce((a, m) => (m.at > a ? m.at : a), 0)
    return Date.now() - latest < 8000
  }, [messages, pulseTick])

  const markFrankSeen = useCallback(() => {
    setLastSeenAt(Date.now())
  }, [])

  const value = useMemo(
    () => ({
      messages,
      postFrank,
      sendChat,
      clearFrankChat,
      frankChatBusy,
      frankActivePulse,
      unreadFrankCount,
      markFrankSeen,
      frankUsesLiveAi: frankAi,
    }),
    [
      messages,
      postFrank,
      sendChat,
      clearFrankChat,
      frankChatBusy,
      frankActivePulse,
      unreadFrankCount,
      markFrankSeen,
      frankAi,
    ],
  )

  return <FrankContext.Provider value={value}>{children}</FrankContext.Provider>
}

export function useFrank() {
  const ctx = useContext(FrankContext)
  if (!ctx) throw new Error('useFrank must be used within FrankProvider')
  return ctx
}
