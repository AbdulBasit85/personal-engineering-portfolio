import { afterEach, describe, expect, it, vi } from 'vitest'
import { streamChat } from '../src/ai/client'

function sseResponse(body: string, status = 200) {
  return new Response(body, {
    status,
    headers: { 'Content-Type': status === 200 ? 'text/event-stream; charset=utf-8' : 'application/json' },
  })
}

describe('streamChat', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('delivers meta, tokens, and done from a complete stream', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        sseResponse(
          'event: meta\ndata: {"conversationId":"c1","mode":"ask","model":"m","provider":"cloudflare-workers-ai","sources":[],"retrievalMs":1}\n\nevent: token\ndata: {"text":"Hello"}\n\nevent: token\ndata: {"text":"!"}\n\nevent: done\ndata: {"latencyMs":10,"ttftMs":4}\n\n',
        ),
      ),
    )

    const tokens: string[] = []
    const errors: string[] = []
    let done = false
    const result = await streamChat({
      mode: 'ask',
      messages: [{ role: 'user', content: 'Hi' }],
      signal: new AbortController().signal,
      onMeta: () => undefined,
      onToken: (text) => tokens.push(text),
      onDone: () => {
        done = true
      },
      onError: (message) => errors.push(message),
    })

    expect(tokens.join('')).toBe('Hello!')
    expect(done).toBe(true)
    expect(errors).toEqual([])
    expect(result).toEqual({ receivedTokens: true, completed: true, cancelled: false })
  })

  it('reports HTTP errors, invalid events, empty responses, and inference failures', async () => {
    const errors: string[] = []
    const onError = (message: string) => errors.push(message)
    const base = {
      mode: 'ask' as const,
      messages: [{ role: 'user' as const, content: 'Hi' }],
      signal: new AbortController().signal,
      onMeta: () => undefined,
      onToken: () => undefined,
      onDone: () => undefined,
      onError,
    }

    vi.stubGlobal('fetch', vi.fn(async () => sseResponse(JSON.stringify({ error: { message: 'Quota reached.' } }), 429)))
    await streamChat(base)
    expect(errors.at(-1)).toBe('Quota reached.')

    vi.stubGlobal('fetch', vi.fn(async () => sseResponse('event: token\ndata: {not-json}\n\n')))
    await streamChat(base)
    expect(errors.at(-1)).toMatch(/invalid stream event|empty response/)

    vi.stubGlobal('fetch', vi.fn(async () => sseResponse('event: meta\ndata: {"conversationId":"c1"}\n\nevent: done\ndata: {"latencyMs":1}\n\n')))
    await streamChat(base)
    expect(errors).toContain('The AI service returned an empty response.')

    vi.stubGlobal(
      'fetch',
      vi.fn(async () => sseResponse('event: error\ndata: {"code":"inference","message":"The AI service could not complete this request."}\n\n')),
    )
    await streamChat(base)
    expect(errors.at(-1)).toBe('The AI service could not complete this request.')
  })

  it('returns cancelled when the request is aborted', async () => {
    const controller = new AbortController()
    vi.stubGlobal(
      'fetch',
      vi.fn(async (_input, init) => {
        init?.signal?.addEventListener('abort', () => undefined)
        controller.abort()
        throw new DOMException('The operation was aborted.', 'AbortError')
      }),
    )

    const result = await streamChat({
      mode: 'ask',
      messages: [{ role: 'user', content: 'Hi' }],
      signal: controller.signal,
      onMeta: () => undefined,
      onToken: () => undefined,
      onDone: () => undefined,
      onError: () => undefined,
    })
    expect(result.cancelled).toBe(true)
  })
})
