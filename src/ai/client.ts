import type { AiMode, ChatMessage, StreamDone, StreamMeta } from '../../shared/types'
import type { PublicArtifact } from '../../shared/artifacts/types'
import { readSseStream } from './sse'

export type HealthResponse = {
  ok: boolean
  aiBound: boolean
  conversationModel: string
  reasoningModel: string
  provider: string
}

export type StreamChatResult = {
  receivedTokens: boolean
  completed: boolean
  cancelled: boolean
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

function parseEventData(data: string) {
  try {
    return JSON.parse(data) as Record<string, unknown>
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
  onArtifact?: (artifact: PublicArtifact) => void
  onDone: (done: StreamDone) => void
  onError: (message: string) => void
}): Promise<StreamChatResult> {
  let response: Response
  try {
    response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        mode: options.mode,
        messages: options.messages,
        conversationId: options.conversationId,
      }),
      signal: options.signal,
    })
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      return { receivedTokens: false, completed: false, cancelled: true }
    }
    options.onError('The request could not be completed. Standard portfolio pages remain available.')
    return { receivedTokens: false, completed: false, cancelled: false }
  }

  if (!response.ok) {
    const payload = (await response.json().catch(() => null)) as { error?: { message?: string } } | null
    options.onError(payload?.error?.message || 'AI generation is temporarily unavailable. Standard portfolio pages remain available.')
    return { receivedTokens: false, completed: false, cancelled: false }
  }

  if (!response.body) {
    options.onError('The AI service returned an empty stream.')
    return { receivedTokens: false, completed: false, cancelled: false }
  }

  let receivedTokens = false
  let completed = false
  let sawError = false

  try {
    await readSseStream(
      response.body,
      (event) => {
        const parsed = parseEventData(event.data)
        if (!parsed) {
          sawError = true
          options.onError('The AI service returned an invalid stream event.')
          return
        }
        if (event.event === 'meta') {
          options.onMeta(parsed as unknown as StreamMeta)
          return
        }
        if (event.event === 'artifact') {
          options.onArtifact?.(parsed as unknown as PublicArtifact)
          return
        }
        if (event.event === 'token') {
          if (typeof parsed.text !== 'string') {
            sawError = true
            options.onError('The AI service returned a token without text.')
            return
          }
          receivedTokens = true
          options.onToken(parsed.text)
          return
        }
        if (event.event === 'done') {
          completed = true
          options.onDone(parsed as unknown as StreamDone)
          return
        }
        if (event.event === 'error') {
          sawError = true
          options.onError(typeof parsed.message === 'string' ? parsed.message : 'The AI service could not complete this request.')
        }
      },
      options.signal,
    )
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      return { receivedTokens, completed: false, cancelled: true }
    }
    options.onError('The AI stream was interrupted. Standard portfolio pages remain available.')
    return { receivedTokens, completed: false, cancelled: false }
  }

  if (!sawError && !receivedTokens) {
    options.onError('The AI service returned an empty response.')
  } else if (!completed && !sawError) {
    options.onError('The AI stream ended before the response finished.')
  }

  return { receivedTokens, completed, cancelled: false }
}

export async function downloadArtifact(artifact: PublicArtifact) {
  const response = await fetch(artifact.downloadUrl, {
    headers: { 'X-Artifact-Token': artifact.token },
  })
  if (!response.ok) throw new Error('The artifact could not be downloaded.')
  const blob = await response.blob()
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = artifact.downloadName
  link.click()
  URL.revokeObjectURL(url)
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
