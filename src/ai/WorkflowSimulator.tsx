import { useMemo, useState } from 'react'
import type { WorkflowConfig } from '../../shared/types'
import { ArchitectureDiagram } from './ArchitectureDiagram'
import { downloadText } from './client'

type RunState = 'idle' | 'running' | 'paused' | 'waiting' | 'failed' | 'complete'

export function WorkflowSimulator({ config }: { config: WorkflowConfig }) {
  const [state, setState] = useState<RunState>('idle')
  const [index, setIndex] = useState(0)
  const [log, setLog] = useState<{ node: string; input: string; output: string }[]>([])
  const node = config.nodes[index]

  const diagram = useMemo(
    () => ({
      nodes: config.nodes.map((item) => ({ id: item.id, label: item.label, layer: item.type })),
      edges: config.edges,
    }),
    [config],
  )

  function step(forceFail = false) {
    if (!node) {
      setState('complete')
      return
    }
    if (forceFail || node.type === 'error') {
      setLog((current) => [...current, { node: node.label, input: node.detail, output: 'Simulated failure. Retry path available.' }])
      setState('failed')
      return
    }
    if (node.type === 'approval') {
      setState('waiting')
      return
    }
    setLog((current) => [...current, { node: node.label, input: node.detail, output: `Simulated ${node.type} completed.` }])
    if (index >= config.nodes.length - 1) {
      setState('complete')
      return
    }
    setIndex((value) => value + 1)
    setState('running')
  }

  return (
    <div className="space-y-4">
      <p className="text-xs uppercase tracking-[0.18em] text-brass">Simulation only · no live business actions are executed</p>
      <ArchitectureDiagram nodes={diagram.nodes} edges={diagram.edges} />
      <div className="flex flex-wrap gap-2">
        <button type="button" className="rounded-full bg-ivory px-3 py-2 text-xs text-ink" onClick={() => { setState('running'); step() }}>
          Run simulation
        </button>
        <button type="button" className="rounded-full border border-line px-3 py-2 text-xs" onClick={() => setState('paused')}>
          Pause
        </button>
        <button type="button" className="rounded-full border border-line px-3 py-2 text-xs" onClick={() => { setState('running'); step() }}>
          Resume
        </button>
        <button
          type="button"
          className="rounded-full border border-line px-3 py-2 text-xs"
          onClick={() => {
            if (!node) return
            setLog((current) => [...current, { node: node.label, input: node.detail, output: 'Human approval granted in simulation.' }])
            setIndex((value) => value + 1)
            setState('running')
          }}
        >
          Approve
        </button>
        <button
          type="button"
          className="rounded-full border border-line px-3 py-2 text-xs"
          onClick={() => {
            if (!node) return
            setLog((current) => [...current, { node: node.label, input: node.detail, output: 'Human approval rejected in simulation.' }])
            setState('failed')
          }}
        >
          Reject
        </button>
        <button type="button" className="rounded-full border border-line px-3 py-2 text-xs" onClick={() => step(true)}>
          Simulate failure
        </button>
        <button
          type="button"
          className="rounded-full border border-line px-3 py-2 text-xs"
          onClick={() => {
            setIndex(0)
            setLog([])
            setState('idle')
          }}
        >
          Reset
        </button>
        <button type="button" className="rounded-full border border-line px-3 py-2 text-xs" onClick={() => downloadText('workflow.json', JSON.stringify(config, null, 2))}>
          Export JSON
        </button>
      </div>
      <p className="text-sm text-muted">
        Status: {state}
        {node ? ` · Current node: ${node.label}` : ''}
      </p>
      <div className="space-y-2">
        {log.map((entry, entryIndex) => (
          <details key={`${entry.node}-${entryIndex}`} className="rounded-2xl border border-line p-3 text-sm">
            <summary>{entry.node}</summary>
            <p className="mt-2 text-muted">Input: {entry.input}</p>
            <p className="text-muted">Output: {entry.output}</p>
          </details>
        ))}
      </div>
    </div>
  )
}
