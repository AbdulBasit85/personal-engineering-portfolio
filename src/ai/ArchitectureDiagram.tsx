import { Background, Controls, ReactFlow, type Edge, type Node } from '@xyflow/react'
import '@xyflow/react/dist/style.css'

type DiagramNode = { id: string; label: string; layer?: string }

export function ArchitectureDiagram({
  nodes,
  edges,
}: {
  nodes: DiagramNode[]
  edges: { from: string; to: string; label?: string }[]
}) {
  const layers = [...new Set(nodes.map((node) => node.layer || 'system'))]
  const flowNodes: Node[] = nodes.map((node, index) => {
    const layerIndex = Math.max(0, layers.indexOf(node.layer || 'system'))
    const row = nodes.filter((item) => (item.layer || 'system') === (node.layer || 'system')).findIndex((item) => item.id === node.id)
    return {
      id: node.id,
      position: { x: layerIndex * 240, y: row * 90 + (index % 2) * 8 },
      data: { label: node.label },
      style: {
        background: '#141821',
        color: '#ece8dc',
        border: '1px solid rgb(236 232 220 / 0.16)',
        borderRadius: 16,
        fontSize: 12,
        width: 180,
      },
    }
  })
  const flowEdges: Edge[] = edges.map((edge, index) => ({
    id: `${edge.from}-${edge.to}-${index}`,
    source: edge.from,
    target: edge.to,
    label: edge.label,
    style: { stroke: '#8fb4ff' },
  }))

  return (
    <div className="h-80 overflow-hidden rounded-3xl border border-line bg-panel-2">
      <ReactFlow nodes={flowNodes} edges={flowEdges} fitView>
        <Background color="#2a2f3a" />
        <Controls />
      </ReactFlow>
    </div>
  )
}
