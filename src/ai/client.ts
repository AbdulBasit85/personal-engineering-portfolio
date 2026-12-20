import type { AiMode, ChatMessage, StreamDone, StreamMeta } from '../../shared/types'

export type HealthResponse = {
  ok: boolean
  aiBound: boolean
  conversationModel: string
  reasoningModel: string
  provider: string
}

export async function fetchHealth(): Promise<HealthResponse | null> {
  try {
    const response = await fetch('/api/health')
    if (!response.ok) return null
    return (await response.json()) as HealthResponse
  } catch {
    return null
  }
}

export async function streamChat(options: {
  mode: AiMode
  messages: ChatMessage[]
  conversationId?: string
  signal: AbortSignal
  onMeta: (meta: StreamMeta) => void
  onToken: (text: string) => void
  onDone: (done: StreamDone) => void
  onError: (message: string) => void
}) {
  const response = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      mode: options.mode,
      messages: options.messages,
      conversationId: options.conversationId,
    }),
    signal: options.signal,
  })

  if (!response.ok) {
    const payload = (await response.json().catch(() => null)) as { error?: { message?: string } } | null
    options.onError(payload?.error?.message || 'AI generation is temporarily unavailable. Standard portfolio pages remain available.')
    return
  }

  if (!response.body) {
    options.onError('The AI service returned an empty stream.')
    return
  }

  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  let eventName = 'message'

  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    buffer += decoder.decode(value, { stream: true })
    const chunks = buffer.split('\n\n')
    buffer = chunks.pop() ?? ''
    for (const chunk of chunks) {
      const lines = chunk.split('\n')
      let data = ''
      for (const line of lines) {
        if (line.startsWith('event:')) eventName = line.slice(6).trim()
        if (line.startsWith('data:')) data += line.slice(5).trim()
      }
      if (!data) continue
      const parsed = JSON.parse(data) as Record<string, unknown>
      if (eventName === 'meta') options.onMeta(parsed as unknown as StreamMeta)
      if (eventName === 'token' && typeof parsed.text === 'string') options.onToken(parsed.text)
      if (eventName === 'done') options.onDone(parsed as unknown as StreamDone)
      if (eventName === 'error' && typeof parsed.message === 'string') options.onError(parsed.message)
    }
  }
}

export function downloadText(filename: string, content: string) {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}
