import { describe, expect, it } from 'vitest'
import worker from '../worker/index'

const assets = {
  fetch: async () => new Response('asset', { status: 200 }),
}

describe('production Worker routing', () => {
  it('serves health from the Worker runtime', async () => {
    const response = await worker.fetch(new Request('https://example.com/api/health'), {
      ASSETS: assets,
    })
    const body = (await response.json()) as { ok: boolean; aiBound: boolean }
    expect(response.status).toBe(200)
    expect(body.ok).toBe(true)
    expect(body.aiBound).toBe(false)
  })

  it('keeps chat unavailable when the AI binding is missing', async () => {
    const response = await worker.fetch(
      new Request('https://example.com/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'ask', messages: [{ role: 'user', content: 'Hello' }] }),
      }),
      { ASSETS: assets },
    )
    expect(response.status).toBe(503)
  })

  it('falls through to static assets for SPA routes', async () => {
    const response = await worker.fetch(new Request('https://example.com/work/britqual'), {
      ASSETS: assets,
    })
    expect(await response.text()).toBe('asset')
  })
})
