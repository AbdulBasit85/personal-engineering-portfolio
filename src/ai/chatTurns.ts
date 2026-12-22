import type { AiMode, StreamMeta } from '../../shared/types'
import type { PublicArtifact } from '../../shared/artifacts/types'

export type ChatTurn = {
  id: string
  role: 'user' | 'assistant'
  content: string
  mode?: AiMode
  structured?: unknown
  sources?: StreamMeta['sources']
  artifact?: PublicArtifact
  streaming?: boolean
}

export function createTurnId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

export function appendUserTurn(turns: ChatTurn[], content: string, mode: AiMode): ChatTurn[] {
  return [...turns, { id: createTurnId(), role: 'user', content, mode }]
}

export function beginAssistantTurn(turns: ChatTurn[], mode: AiMode): ChatTurn[] {
  const last = turns[turns.length - 1]
  if (last?.role === 'assistant' && last.streaming) return turns
  return [...turns, { id: createTurnId(), role: 'assistant', content: '', mode, streaming: true }]
}

export function appendAssistantToken(turns: ChatTurn[], token: string): ChatTurn[] {
  if (!token) return turns
  const next = [...turns]
  for (let index = next.length - 1; index >= 0; index -= 1) {
    const turn = next[index]
    if (turn.role !== 'assistant') continue
    next[index] = { ...turn, content: `${turn.content}${token}`, streaming: true }
    return next
  }
  return [...next, { id: createTurnId(), role: 'assistant', content: token, streaming: true }]
}

export function finishAssistantTurn(
  turns: ChatTurn[],
  patch: { structured?: unknown; sources?: StreamMeta['sources']; artifact?: PublicArtifact } = {},
): ChatTurn[] {
  const next = [...turns]
  for (let index = next.length - 1; index >= 0; index -= 1) {
    const turn = next[index]
    if (turn.role !== 'assistant') continue
    next[index] = {
      ...turn,
      streaming: false,
      structured: patch.structured ?? turn.structured,
      sources: patch.sources ?? turn.sources,
      artifact: patch.artifact ?? turn.artifact,
    }
    return next
  }
  return next
}

export function dropTrailingEmptyAssistant(turns: ChatTurn[]): ChatTurn[] {
  const last = turns[turns.length - 1]
  if (last?.role === 'assistant' && !last.content.trim()) return turns.slice(0, -1)
  return finishAssistantTurn(turns)
}

export function removeLastAssistant(turns: ChatTurn[]): ChatTurn[] {
  if (turns[turns.length - 1]?.role === 'assistant') return turns.slice(0, -1)
  return turns
}

export function lastAssistantTurn(turns: ChatTurn[]) {
  return [...turns].reverse().find((turn) => turn.role === 'assistant')
}

export function lastUserTurn(turns: ChatTurn[]) {
  return [...turns].reverse().find((turn) => turn.role === 'user')
}
