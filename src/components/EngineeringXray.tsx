import { useExperience } from '../context/ExperienceContext'
import { ArchitectureDiagram } from '../ai/ArchitectureDiagram'

const architecture = {
  nodes: [
    { id: 'ui', label: 'React portfolio UI', layer: 'client' },
    { id: 'fn', label: 'Pages Functions /api', layer: 'edge' },
    { id: 'rag', label: 'BM25 knowledge retrieval', layer: 'edge' },
    { id: 'ai', label: 'Workers AI binding AI', layer: 'model' },
    { id: 'kb', label: 'Verified knowledge files', layer: 'data' },
  ],
  edges: [
    { from: 'ui', to: 'fn', label: 'stream' },
    { from: 'fn', to: 'rag' },
    { from: 'rag', to: 'kb' },
    { from: 'fn', to: 'ai', label: 'inference' },
  ],
}

export function EngineeringXray() {
  const { engineering, lastMeta, lastDone, lastError } = useExperience()
  if (!engineering) return null

  return (
    <aside className="fixed bottom-4 right-4 z-[60] w-[min(100%-2rem,380px)] rounded-[24px] border border-line bg-ink/95 p-4 shadow-2xl">
      <p className="text-xs uppercase tracking-[0.18em] text-brass">Engineering X-Ray</p>
      <dl className="mt-3 space-y-2 text-xs text-muted">
        <div className="flex justify-between gap-3"><dt>Provider</dt><dd className="text-ivory">{lastMeta?.provider ?? 'cloudflare-workers-ai'}</dd></div>
        <div className="flex justify-between gap-3"><dt>Model</dt><dd className="text-ivory">{lastMeta?.model ?? 'Awaiting first request'}</dd></div>
        <div className="flex justify-between gap-3"><dt>Retrieval</dt><dd className="text-ivory">{lastMeta ? `${lastMeta.retrievalMs} ms` : '—'}</dd></div>
        <div className="flex justify-between gap-3"><dt>Latency</dt><dd className="text-ivory">{lastDone ? `${lastDone.latencyMs} ms` : '—'}</dd></div>
        <div className="flex justify-between gap-3"><dt>TTFT</dt><dd className="text-ivory">{lastDone?.ttftMs != null ? `${lastDone.ttftMs} ms` : '—'}</dd></div>
        <div className="flex justify-between gap-3"><dt>Tokens</dt><dd className="text-ivory">{lastDone?.usage ? `${lastDone.usage.promptTokens ?? '—'} / ${lastDone.usage.completionTokens ?? '—'}` : 'Estimated after completion'}</dd></div>
        <div className="flex justify-between gap-3"><dt>Schema</dt><dd className="text-ivory">{lastDone ? (lastDone.schemaValid ? 'valid' : 'not validated') : '—'}</dd></div>
        <div className="flex justify-between gap-3"><dt>Cache</dt><dd className="text-ivory">no-store</dd></div>
        <div className="flex justify-between gap-3"><dt>Recovery</dt><dd className="text-ivory">{lastError ?? 'Idle'}</dd></div>
      </dl>
      <div className="mt-3">
        <p className="mb-2 text-xs text-muted">Knowledge sources</p>
        <ul className="space-y-1 text-xs">
          {(lastMeta?.sources ?? []).map((source) => (
            <li key={source.id}>{source.title} · {source.score}</li>
          ))}
        </ul>
      </div>
      <div className="mt-4 h-48">
        <ArchitectureDiagram nodes={architecture.nodes} edges={architecture.edges} />
      </div>
      <p className="mt-3 text-[11px] leading-5 text-muted">
        Measurements come from the latest live request. Credentials, system prompts, and hidden model reasoning are not shown.
      </p>
    </aside>
  )
}
