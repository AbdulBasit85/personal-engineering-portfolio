import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Copy, Download, Maximize2, Minimize2, RotateCcw, Square, Trash2 } from 'lucide-react'
import type { AiMode, StreamMeta } from '../../shared/types'
import { useExperience } from '../context/ExperienceContext'
import { downloadText, fetchHealth, streamChat } from './client'
import { MarkdownView } from './MarkdownView'
import { StructuredResult } from './StructuredViews'

const MODES: { id: AiMode; label: string }[] = [
  { id: 'ask', label: 'Ask Basit AI' },
  { id: 'solution', label: 'Design a Solution' },
  { id: 'fit', label: 'Evaluate My Job Fit' },
  { id: 'prototype', label: 'Generate a Prototype' },
  { id: 'workflow', label: 'Build a Workflow' },
  { id: 'wordpress', label: 'WordPress Consultant' },
]

const SUGGESTIONS: Record<AiMode, string[]> = {
  ask: ['What experience does Abdul have with Kubernetes?', 'Why should we hire Abdul?', 'Explain BritQual architecture in Roman Urdu.'],
  solution: ['Design a dairy farm management system.', 'Build an inventory system for 100 warehouses.', 'How can I automate an insurance quotation process?'],
  fit: ['Paste a senior full-stack job description to evaluate documented fit.'],
  prototype: ['Generate a dental clinic dashboard.', 'Create a WooCommerce operations dashboard.'],
  workflow: ['When a WordPress form is submitted, qualify the lead, create a CRM record, prepare an email, request approval, and notify sales.'],
  wordpress: ['Should I use WordPress or custom development?', 'How can I integrate WooCommerce with my CRM?'],
}

type Turn = {
  role: 'user' | 'assistant'
  content: string
  structured?: unknown
  sources?: StreamMeta['sources']
}

export function AiWorkspace({
  initialMode = 'ask',
  compact = false,
}: {
  initialMode?: AiMode
  compact?: boolean
}) {
  const { recordTelemetry } = useExperience()
  const storedSession = (() => {
    try {
      return JSON.parse(sessionStorage.getItem('basit-ai-session') || 'null') as
        | { turns: Turn[]; conversationId?: string; mode?: AiMode }
        | null
    } catch {
      return null
    }
  })()
  const [mode, setMode] = useState<AiMode>(initialMode === 'wordpress' ? 'wordpress' : (storedSession?.mode ?? initialMode))
  const [input, setInput] = useState('')
  const [turns, setTurns] = useState<Turn[]>(storedSession?.turns ?? [])
  const [streaming, setStreaming] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [fullscreen, setFullscreen] = useState(false)
  const [health, setHealth] = useState<string>('Checking AI connection…')
  const [conversationId, setConversationId] = useState<string | undefined>(storedSession?.conversationId)
  const abortRef = useRef<AbortController | null>(null)
  const metaRef = useRef<StreamMeta | null>(null)

  useEffect(() => {
    fetchHealth().then((result) => {
      if (!result) setHealth('AI API is not reachable in this environment.')
      else if (!result.aiBound) setHealth('Workers AI is not connected. Portfolio pages remain available.')
      else setHealth(`Connected · ${result.conversationModel}`)
    })
  }, [])

  useEffect(() => {
    sessionStorage.setItem('basit-ai-session', JSON.stringify({ turns, conversationId, mode }))
  }, [turns, conversationId, mode])

  async function send(text = input, regenerate = false) {
    const content = text.trim()
    if (!content || busy) return
    const nextTurns = regenerate ? turns.filter((turn, index) => !(index === turns.length - 1 && turn.role === 'assistant')) : [...turns, { role: 'user' as const, content }]
    if (!regenerate) setTurns(nextTurns)
    setInput('')
    setBusy(true)
    setError(null)
    setStreaming('')
    const controller = new AbortController()
    abortRef.current = controller
    let assembled = ''
    let structured: unknown

    try {
      await streamChat({
        mode,
        messages: [...nextTurns.map((turn) => ({ role: turn.role, content: turn.content })), ...(regenerate ? [] : [])],
        conversationId,
        signal: controller.signal,
        onMeta: (meta) => {
          metaRef.current = meta
          setConversationId(meta.conversationId)
          recordTelemetry(meta, null)
        },
        onToken: (token) => {
          assembled += token
          setStreaming(assembled)
        },
        onDone: (done) => {
          structured = done.structured
          recordTelemetry(metaRef.current, done)
        },
        onError: (message) => {
          setError(message)
          recordTelemetry(metaRef.current, null, message)
        },
      })
    } catch (caught) {
      if (!(caught instanceof DOMException && caught.name === 'AbortError')) {
        setError('The request could not be completed.')
      }
    }

    if (assembled) {
      setTurns([
        ...nextTurns,
        {
          role: 'assistant',
          content: assembled,
          structured,
          sources: metaRef.current?.sources,
        },
      ])
    }
    setStreaming('')
    setBusy(false)
  }

  function clearConversation() {
    abortRef.current?.abort()
    setTurns([])
    setStreaming('')
    setError(null)
    setConversationId(undefined)
    sessionStorage.removeItem('basit-ai-session')
  }

  const lastAssistant = [...turns].reverse().find((turn) => turn.role === 'assistant')

  return (
    <section
      id="workspace"
      className={`hairline rounded-[28px] bg-panel ${fullscreen ? 'fixed inset-3 z-[70] overflow-auto p-4 md:p-6' : compact ? 'p-4' : 'p-5 md:p-6'}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.22em] text-brass">Basit AI · AI representative</p>
          <h2 className="serif mt-2 text-3xl">Interactive engineering workspace</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
            Ask open-ended questions. Basit AI is not Abdul Basit. Verified portfolio facts are retrieved before personal answers.
            Conversations stay in this browser session unless you download a report.
          </p>
        </div>
        <p className="text-xs text-muted">{health}</p>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        {MODES.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setMode(item.id)}
            className={`rounded-full px-3 py-2 text-xs ${mode === item.id ? 'bg-ivory text-ink' : 'border border-line text-muted'}`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {SUGGESTIONS[mode].map((suggestion) => (
          <button key={suggestion} type="button" className="rounded-full border border-line px-3 py-1.5 text-xs text-muted" onClick={() => send(suggestion)}>
            {suggestion}
          </button>
        ))}
      </div>

      <div className="mt-5 max-h-[420px] space-y-4 overflow-auto pr-1">
        {turns.map((turn, index) => (
          <article key={`${turn.role}-${index}`} className={`rounded-3xl p-4 ${turn.role === 'user' ? 'bg-white/5' : 'border border-line'}`}>
            <p className="text-xs uppercase tracking-[0.16em] text-muted">{turn.role === 'user' ? 'You' : 'Basit AI'}</p>
            <div className="mt-2">
              {turn.role === 'assistant' && turn.structured && mode !== 'ask' ? (
                <StructuredResult mode={mode} data={turn.structured} />
              ) : (
                <MarkdownView content={turn.content} />
              )}
            </div>
            {turn.sources?.length ? (
              <div className="mt-3 flex flex-wrap gap-2">
                {turn.sources.map((source) => (
                  <Link key={source.id} to={source.href} className="rounded-full border border-line px-3 py-1 text-xs text-accent">
                    {source.title}
                  </Link>
                ))}
              </div>
            ) : null}
          </article>
        ))}
        {streaming ? (
          <article className="rounded-3xl border border-line p-4">
            <p className="text-xs uppercase tracking-[0.16em] text-muted">Basit AI · streaming</p>
            <div className="mt-2">
              <MarkdownView content={streaming} />
            </div>
          </article>
        ) : null}
      </div>

      {error ? <p className="mt-4 text-sm text-brass">{error}</p> : null}

      <form
        className="mt-5 grid gap-3"
        onSubmit={(event) => {
          event.preventDefault()
          void send()
        }}
      >
        <label className="sr-only" htmlFor="basit-ai-input">
          Ask Basit AI
        </label>
        <textarea
          id="basit-ai-input"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          rows={compact ? 3 : 4}
          placeholder="Describe a problem, paste a job description, or ask any question."
          className="w-full rounded-3xl border border-line bg-ink px-4 py-3 text-sm outline-none"
        />
        <div className="flex flex-wrap gap-2">
          <button type="submit" disabled={busy} className="rounded-full bg-ivory px-4 py-2 text-sm text-ink disabled:opacity-50">
            {busy ? 'Generating…' : 'Send'}
          </button>
          <button type="button" className="rounded-full border border-line px-3 py-2 text-xs" onClick={() => abortRef.current?.abort()}>
            <Square size={12} className="mr-1 inline" /> Stop
          </button>
          <button
            type="button"
            className="rounded-full border border-line px-3 py-2 text-xs"
            onClick={() => lastAssistant && navigator.clipboard.writeText(lastAssistant.content)}
          >
            <Copy size={12} className="mr-1 inline" /> Copy
          </button>
          <button
            type="button"
            className="rounded-full border border-line px-3 py-2 text-xs"
            onClick={() => {
              const lastUser = [...turns].reverse().find((turn) => turn.role === 'user')
              if (lastUser) void send(lastUser.content, true)
            }}
          >
            <RotateCcw size={12} className="mr-1 inline" /> Regenerate
          </button>
          <button type="button" className="rounded-full border border-line px-3 py-2 text-xs" onClick={clearConversation}>
            <Trash2 size={12} className="mr-1 inline" /> Clear
          </button>
          <button
            type="button"
            className="rounded-full border border-line px-3 py-2 text-xs"
            onClick={() => downloadText('basit-ai-report.md', turns.map((turn) => `## ${turn.role}\n\n${turn.content}`).join('\n\n'))}
          >
            <Download size={12} className="mr-1 inline" /> Download report
          </button>
          <button type="button" className="rounded-full border border-line px-3 py-2 text-xs" onClick={() => window.print()}>
            Print / PDF
          </button>
          <button type="button" className="rounded-full border border-line px-3 py-2 text-xs" onClick={() => setFullscreen((value) => !value)}>
            {fullscreen ? <Minimize2 size={12} className="mr-1 inline" /> : <Maximize2 size={12} className="mr-1 inline" />}
            {fullscreen ? 'Exit full screen' : 'Full screen'}
          </button>
        </div>
      </form>
      <p className="mt-3 text-xs leading-5 text-muted">
        Privacy: messages are sent to Cloudflare Workers AI for inference and are not stored permanently by this portfolio. Do not paste confidential data.
      </p>
    </section>
  )
}
