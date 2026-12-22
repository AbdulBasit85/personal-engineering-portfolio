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

  it('injects retrieved portfolio knowledge into the AI request', async () => {
    let captured: { messages?: { role: string; content: string }[] } | undefined
    const response = await handleChat(
      new Request('http://localhost/api/chat', {
        method: 'POST',
        body: JSON.stringify({
          mode: 'ask',
          messages: [{ role: 'user', content: 'Tell me about Abdul Basit, his products and employment history.' }],
        }),
      }),
      {
        AI: {
          async run(_model, input) {
            captured = input as { messages?: { role: string; content: string }[] }
            const context = captured.messages?.map((message) => message.content).join('\n') ?? ''
            const grounded = context.includes('SprintOps') && context.includes('KynoFlow') && context.includes('BritQual')
            return sseStream(grounded
              ? 'Verified context includes SprintOps, KynoFlow in testing, and BritQual International.'
              : 'I do not have specific details available in my context.')
          },
        },
      },
      'tester',
    )
    const text = await response.text()
    const system = captured?.messages?.find((message) => message.role === 'system')?.content ?? ''
    expect(system).toContain('Verified portfolio knowledge')
    expect(system).toContain('SprintOps')
    expect(system).toContain('Next Frontier Labs')
    expect(system).toContain('KynoFlow Autonomous CRM')
    expect(system).toContain('in testing')
    expect(system).toContain('BritQual International')
    expect(system).not.toContain('Kubernetes is documented')
    expect(text).toContain('Verified context includes SprintOps')
    expect(text).not.toContain('I do not have specific details available in my context.')
    expect(text).toContain('"diagnostics"')
  })

  it('places retrieved facts for the nine portfolio questions into the model request', async () => {
    const checks = [
      ['Who is Abdul Basit?', 'Senior Full-Stack Engineer based in Lahore'],
      ['Describe his professional experience.', 'SprintOps'],
      ['What products has he built?', 'Kyno FlowPilot AI'],
      ['Explain Kynoflow Autonomous CRM.', 'production launch are not claimed'],
      ['Explain the Kynoflow Google extension.', 'Chrome extension'],
      ['Describe BritQual International.', 'britqualinternational.co.uk'],
      ['What are his strongest technical skills?', 'Kubernetes is not documented'],
      ['What is his WordPress and LMS experience?', 'Tutor LMS'],
      ['What AI products has he developed?', 'AI Engineering Lab'],
    ] as const

    for (const [question, fact] of checks) {
      let system = ''
      await handleChat(
        new Request('https://example.com/api/chat', {
          method: 'POST',
          body: JSON.stringify({ mode: 'ask', messages: [{ role: 'user', content: question }] }),
        }),
        {
          AI: {
            async run(_model, input) {
              const messages = input.messages as { role: string; content: string }[]
              system = messages.find((message) => message.role === 'system')?.content ?? ''
              return sseStream('Grounded answer.')
            },
          },
        },
        `nine-${question}`,
      )
      expect(system, question).toContain('Verified portfolio knowledge')
      expect(system, question).toContain(fact)
    }
  })

  it('omits retrieval diagnostics from public production responses', async () => {
    const response = await handleChat(
      new Request('https://personal-engineering-portfolio.abdulbasiit85.workers.dev/api/chat', {
        method: 'POST',
        body: JSON.stringify({ mode: 'ask', messages: [{ role: 'user', content: 'Tell me about Abdul Basit.' }] }),
      }),
      {
        AI: {
          async run() {
            return sseStream('Abdul Basit is documented in the retrieved profile.')
          },
        },
      },
      'tester',
    )
    const text = await response.text()
    expect(text).toContain('event: meta')
    expect(text).not.toContain('"diagnostics"')
  })
})
