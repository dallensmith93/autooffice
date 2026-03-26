import { useEffect, useRef, useState } from 'react'
import { clsx } from '../utils/cn'
import { FRANK_NAME, FRANK_REGISTRY_NOTE, frankTagline } from './persona'
import { useFrank } from './FrankContext'

function FormattedText({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g)
  return (
    <>
      {parts.map((bit, i) => {
        const m = bit.match(/^\*\*([^*]+)\*\*$/)
        if (m) {
          return (
            <strong key={i} className="font-semibold text-[var(--color-ink-900)]">
              {m[1]}
            </strong>
          )
        }
        return <span key={i}>{bit}</span>
      })}
    </>
  )
}

export function FrankPanel() {
  const {
    messages,
    sendChat,
    clearFrankChat,
    unreadFrankCount,
    markFrankSeen,
    frankActivePulse,
    frankChatBusy,
    frankUsesLiveAi,
  } = useFrank()
  const tag = frankTagline()
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState('')
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (open) markFrankSeen()
  }, [open, markFrankSeen])

  function onSend(e: React.FormEvent) {
    e.preventDefault()
    const t = input.trim()
    if (!t) return
    sendChat(t)
    setInput('')
  }

  return (
    <div
      className={clsx(
        'pointer-events-none fixed z-[60] flex flex-col items-start',
        'bottom-0 left-0 p-4 sm:bottom-6 sm:left-6 sm:p-0',
      )}
    >
      <div
        className={clsx(
          'pointer-events-auto transition-all duration-300',
          open ? 'w-full sm:w-[min(100vw-2rem,440px)]' : 'w-auto',
        )}
      >
        {!open ? (
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="group flex items-center gap-3 rounded-2xl border border-indigo-200/80 bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-700 px-4 py-3 text-left text-white shadow-[0_20px_50px_rgb(79_70_229_/0.35)] transition-transform hover:scale-[1.02] active:scale-[0.98]"
          >
            <span className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/15 text-lg font-bold ring-2 ring-white/30">
              F
              {frankActivePulse ? (
                <span className="absolute -right-0.5 -top-0.5 flex h-3 w-3">
                  <span className="absolute inline-flex h-full w-full animate-ao-ping rounded-full bg-emerald-300 opacity-70" />
                  <span className="relative inline-flex h-3 w-3 rounded-full bg-emerald-400 ring-2 ring-white" />
                </span>
              ) : null}
            </span>
            <div className="min-w-0">
              <p className="text-sm font-bold">{FRANK_NAME}</p>
              <p className="truncate text-xs text-white/75">{tag}</p>
            </div>
            {unreadFrankCount > 0 ? (
              <span className="rounded-full bg-white px-2 py-0.5 text-xs font-bold text-indigo-700">
                {unreadFrankCount > 9 ? '9+' : unreadFrankCount}
              </span>
            ) : null}
          </button>
        ) : (
          <div className="flex max-h-[min(72vh,560px)] flex-col overflow-hidden rounded-2xl border border-indigo-200/50 bg-[rgb(12_10_28_/0.94)] shadow-[0_25px_80px_rgb(0_0_0_/0.4)] backdrop-blur-xl">
            <div className="flex items-start justify-between gap-2 border-b border-white/10 px-4 py-3">
              <div>
                <p className="text-sm font-bold text-white">{FRANK_NAME}</p>
                <p className="text-[11px] text-violet-200/80">
                  {tag}
                  {frankUsesLiveAi
                    ? ' · live AI replies · not medical advice'
                    : ' · demo fallbacks · not medical advice'}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  disabled={frankChatBusy}
                  onClick={() => clearFrankChat()}
                  className="rounded-lg px-2 py-1 text-xs font-semibold text-white/70 hover:bg-white/10 hover:text-white disabled:opacity-40"
                  title="Clear chat history and start over"
                >
                  Clear chat
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-2 py-1 text-xs font-semibold text-white/70 hover:bg-white/10 hover:text-white"
                >
                  Close
                </button>
              </div>
            </div>
            <p className="border-b border-white/10 px-4 py-2 text-[11px] leading-snug text-amber-100/90">
              <FormattedText text={FRANK_REGISTRY_NOTE} />
            </p>
            <div
              ref={scrollRef}
              className="ao-scroll flex-1 space-y-3 overflow-y-auto px-3 py-3"
            >
              {messages.length === 0 ? (
                <p className="py-8 text-center text-sm text-white/45">
                  {frankUsesLiveAi
                    ? `Say hi — ${FRANK_NAME} answers live when you send a message.`
                    : `${FRANK_NAME} will explain each step — including **real NPI listings** when the registry loads.`}
                </p>
              ) : (
                [...messages].reverse().map((m) => (
                  <div
                    key={m.id}
                    className={clsx(
                      'rounded-xl px-3 py-2.5 text-sm leading-relaxed',
                      m.from === 'frank'
                        ? 'bg-gradient-to-br from-indigo-500/25 to-violet-600/20 text-white/95 ring-1 ring-white/10'
                        : 'ml-4 bg-white/10 text-white/90',
                    )}
                  >
                    <p className="mb-1 text-[10px] font-bold uppercase tracking-wide text-white/45">
                      {m.from === 'frank' ? FRANK_NAME : 'You'}
                    </p>
                    <p className="text-[13px]">
                      <FormattedText text={m.text} />
                    </p>
                  </div>
                ))
              )}
              {frankChatBusy ? (
                <p className="text-center text-xs italic text-violet-200/70">{FRANK_NAME} is typing…</p>
              ) : null}
            </div>
            <form
              onSubmit={onSend}
              className="border-t border-white/10 bg-black/20 p-3"
            >
              <label className="sr-only" htmlFor="frank-chat-input">
                Message {FRANK_NAME}
              </label>
              <div className="flex gap-2">
                <input
                  id="frank-chat-input"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={
                    frankUsesLiveAi
                      ? 'Ask Frank anything about finding care or using this app…'
                      : 'Ask about NPI results, scores, or the flow…'
                  }
                  disabled={frankChatBusy}
                  className="min-w-0 flex-1 rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-sm text-white placeholder:text-white/35 focus:border-violet-400/50 focus:outline-none disabled:opacity-50"
                />
                <button
                  type="submit"
                  disabled={frankChatBusy}
                  className="shrink-0 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-md hover:brightness-110 disabled:opacity-50"
                >
                  Send
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  )
}
