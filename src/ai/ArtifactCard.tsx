import { Download, Eye, RotateCcw } from 'lucide-react'
import type { PublicArtifact } from '../../shared/artifacts/types'
import { downloadArtifact } from './client'

export function ArtifactCard({
  artifact,
  onRegenerate,
}: {
  artifact: PublicArtifact
  onRegenerate?: () => void
}) {
  return (
    <aside className="mt-3 rounded-3xl border border-line bg-white/5 p-4">
      <p className="text-xs uppercase tracking-[0.16em] text-muted">Downloadable artifact</p>
      <h3 className="mt-2 text-lg">{artifact.name}</h3>
      <p className="mt-1 text-sm text-muted">{artifact.description}</p>
      <p className="mt-2 text-xs text-muted">
        {artifact.kind} · {artifact.downloadName} · {artifact.byteSize} bytes
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          className="rounded-full bg-ivory px-3 py-2 text-xs text-ink"
          onClick={() => {
            void downloadArtifact(artifact)
          }}
        >
          <Download size={12} className="mr-1 inline" /> Download
        </button>
        {artifact.previewUrl ? (
          <button
            type="button"
            className="rounded-full border border-line px-3 py-2 text-xs"
            onClick={() => window.open(artifact.previewUrl ?? '', '_blank', 'noopener,noreferrer')}
          >
            <Eye size={12} className="mr-1 inline" /> Preview
          </button>
        ) : null}
        {onRegenerate ? (
          <button type="button" className="rounded-full border border-line px-3 py-2 text-xs" onClick={onRegenerate}>
            <RotateCcw size={12} className="mr-1 inline" /> Regenerate
          </button>
        ) : null}
      </div>
    </aside>
  )
}
