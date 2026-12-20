import { beforeEach, describe, expect, it } from 'vitest'
import { handleChat, handleHealth } from '../shared/ai/handler'
import { resetRateLimitForTests } from '../shared/ai/rateLimit'

function sseStream(text: string) {
  const encoder = new TextEncoder()
  return new ReadableStream({
    start(controller) {
      controller.enqueue(encoder.encode(`data: ${JSON.stringify({ response: text })}\n\n`))
      controller.enqueue(encoder.encode('data: [DONE]\n\n'))
      controller.close()
    },
  })
}

describe('AI handler', () => {
  beforeEach(() => resetRateLimitForTests())

  it('reports unbound AI honestly', async () => {
    const response = await handleHealth({})
    const body = (await response.json()) as { aiBound: boolean }
    expect(body.aiBound).toBe(false)
  })

  it('rejects empty chat requests', async () => {
    const response = await handleChat(
      new Request('http://localhost/api/chat', { method: 'POST', body: JSON.stringify({ mode: 'ask', messages: [] }) }),
      {},
      'tester',
    )
    expect(response.status).toBe(400)
  })

  it('returns 503 when the AI binding is missing', async () => {
    const response = await handleChat(
      new Request('http://localhost/api/chat', {
        method: 'POST',
        body: JSON.stringify({ mode: 'ask', messages: [{ role: 'user', content: 'Design a dairy farm management system.' }] }),
      }),
      {},
      'tester',
    )
    expect(response.status).toBe(503)
    const body = (await response.json()) as { error: { message: string } }
    expect(body.error.message).toContain('not connected')
  })

  it('streams a genuine model response when a binding is present', async () => {
    const response = await handleChat(
      new Request('http://localhost/api/chat', {
        method: 'POST',
        body: JSON.stringify({ mode: 'ask', messages: [{ role: 'user', content: 'What is BritQual?' }] }),
      }),
      {
        AI: {
          async run() {
            return sseStream('BritQual is documented in the retrieved knowledge.')
          },
        },
      },
      'tester',
    )
    expect(response.headers.get('Content-Type')).toContain('text/event-stream')
    const text = await response.text()
    expect(text).toContain('event: meta')
    expect(text).toContain('BritQual is documented')
    expect(text).toContain('event: done')
  })
})
