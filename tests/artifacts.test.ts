import { beforeEach, describe, expect, it } from 'vitest'
import { handleChat } from '../shared/ai/handler'
import { resetRateLimitForTests } from '../shared/ai/rateLimit'
import { generateArtifact } from '../shared/artifacts/generate'
import { handleArtifactRequest } from '../shared/artifacts/handler'
import { detectArtifactIntent } from '../shared/artifacts/intent'
import { ARTIFACT_LIMITS } from '../shared/artifacts/limits'
import { sanitizeArtifactPath } from '../shared/artifacts/paths'
import {
  expireArtifactForTests,
  loadArtifact,
  resetArtifactMemoryForTests,
  resetArtifactStoreForTests,
} from '../shared/artifacts/store'
import type { ArtifactEnv } from '../shared/artifacts/types'
import { validateArtifactFiles } from '../shared/artifacts/validate'
import { zipContainsPath } from '../shared/artifacts/zip'
import { retrieveKnowledge } from '../shared/retrieve'
import { resolveVisitorId } from '../shared/visitor'
import worker from '../worker/index'

const visitor = 'artifact-tester'

async function generate(kind: string, prompt: string, filename?: string) {
  return handleArtifactRequest(
    new Request('https://example.com/api/artifacts/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ kind, prompt, filename }),
    }),
    {},
    visitor,
  )
}

describe('artifact generation', () => {
  beforeEach(() => {
    resetRateLimitForTests()
    resetArtifactStoreForTests()
  })

  it('detects the doctor landing page request', () => {
    expect(detectArtifactIntent('Design me a modern landing page. Theme is doctor.')).toBe('landing-page')
  })

  it('generates a doctor landing page with sample content', async () => {
    const response = await generate('landing-page', 'Create a modern doctor landing page.')
    const body = (await response.json()) as { artifact: { id: string; token: string; downloadUrl: string; previewable: boolean } }
    expect(response.status).toBe(200)
    expect(body.artifact.previewable).toBe(true)

    const download = await handleArtifactRequest(
      new Request(`https://example.com${body.artifact.downloadUrl}`),
      {},
      visitor,
    )
    const zip = new Uint8Array(await download.arrayBuffer())
    expect(download.headers.get('Content-Type')).toContain('application/zip')
    expect(zipContainsPath(zip, 'index.html')).toBe(true)
    expect(zipContainsPath(zip, 'styles.css')).toBe(true)
    expect(zipContainsPath(zip, 'script.js')).toBe(true)

    const preview = await handleArtifactRequest(
      new Request(`https://example.com/api/artifacts/${body.artifact.id}/download?token=${body.artifact.token}&inline=1`),
      {},
      visitor,
    )
    const html = await preview.text()
    expect(html).toContain('Harbor Clinic')
    expect(html).toContain('Sample content only')
    expect(html).toContain('sample testimonial')
    expect(html).toContain('Specialties')
    expect(html).toContain('Appointment')
    expect(html).toContain('<style>')
    expect(html).toContain('aria-expanded')
    expect(html).not.toContain('board-certified')
  })

  it('generates a standalone HTML file', async () => {
    const response = await generate('html', 'Create a standalone HTML file for a doctor landing page.')
    const body = (await response.json()) as { artifact: { downloadUrl: string } }
    const download = await handleArtifactRequest(new Request(`https://example.com${body.artifact.downloadUrl}`), {}, visitor)
    const html = await download.text()
    expect(download.headers.get('Content-Disposition')).toContain('index.html')
    expect(html).toContain('<style>')
    expect(html).toContain('Harbor Clinic')
  })

  it('generates a React component', async () => {
    const response = await generate('react-component', 'Create a React component for a doctor landing page.')
    const body = (await response.json()) as { artifact: { downloadUrl: string } }
    const download = await handleArtifactRequest(new Request(`https://example.com${body.artifact.downloadUrl}`), {}, visitor)
    const source = await download.text()
    expect(source).toContain('export function GeneratedLanding')
    expect(source).toContain('Sample content only')
  })

  it('generates a complete React project ZIP', async () => {
    const response = await generate('react-project', 'Create a complete React project ZIP for a doctor landing page.')
    const body = (await response.json()) as { artifact: { downloadUrl: string } }
    const download = await handleArtifactRequest(new Request(`https://example.com${body.artifact.downloadUrl}`), {}, visitor)
    const zip = new Uint8Array(await download.arrayBuffer())
    expect(zipContainsPath(zip, 'package.json')).toBe(true)
    expect(zipContainsPath(zip, 'src/GeneratedLanding.tsx')).toBe(true)
    expect(zipContainsPath(zip, 'vite.config.ts')).toBe(true)
  })

  it('returns artifact metadata for the creating visitor', async () => {
    const created = await generate('markdown', 'Create a markdown file about the sample clinic.')
    const body = (await created.json()) as { artifact: { id: string; token: string } }
    const meta = await handleArtifactRequest(
      new Request(`https://example.com/api/artifacts/${body.artifact.id}?token=${body.artifact.token}`),
      {},
      visitor,
    )
    const payload = (await meta.json()) as { artifact: { name: string; token?: string } }
    expect(meta.status).toBe(200)
    expect(payload.artifact.name).toBe('Markdown document')
    expect(payload.artifact.token).toBeUndefined()
  })

  it('rejects invalid artifact requests', async () => {
    const missing = await handleArtifactRequest(
      new Request('https://example.com/api/artifacts/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kind: 'html' }),
      }),
      {},
      visitor,
    )
    expect(missing.status).toBe(400)

    const unknown = await generate('pdf', 'Create a PDF.')
    expect(unknown.status).toBe(400)
  })

  it('prevents path traversal in filenames and stored paths', async () => {
    expect(sanitizeArtifactPath('../secret.html')).toBeNull()
    expect(sanitizeArtifactPath('..\\secret.html')).toBeNull()
    expect(sanitizeArtifactPath('/etc/passwd')).toBeNull()
    const response = await generate('html', 'Create a standalone HTML file.', '../../etc/passwd.html')
    expect(response.status).toBe(400)
  })

  it('enforces file-size limits', () => {
    const result = validateArtifactFiles([
      { path: 'notes.txt', content: 'x'.repeat(200_001), contentType: 'text/plain' },
    ])
    expect(result.ok).toBe(false)
  })

  it('handles generation failures and private access', async () => {
    const failed = await generateArtifact({ prompt: '' }, visitor)
    expect(failed.ok).toBe(false)

    const created = await generate('text', 'Create a text file with sample notes.')
    const body = (await created.json()) as { artifact: { id: string; token: string } }
    const stolen = await handleArtifactRequest(
      new Request(`https://example.com/api/artifacts/${body.artifact.id}/download?token=${'a'.repeat(64)}`),
      {},
      'other-visitor',
    )
    expect(stolen.status).toBe(403)
  })

  it('creates a downloadable artifact from chat and keeps ordinary RAG working', async () => {
    const chat = await handleChat(
      new Request('http://localhost/api/chat', {
        method: 'POST',
        body: JSON.stringify({
          mode: 'ask',
          messages: [{ role: 'user', content: 'Design me a modern landing page. Theme is doctor.' }],
        }),
      }),
      {},
      visitor,
    )
    const stream = await chat.text()
    expect(chat.headers.get('Content-Type')).toContain('text/event-stream')
    expect(stream).toContain('event: artifact')
    expect(stream).toContain('landing-page.zip')
    expect(stream).not.toContain('text-based')

    const rag = retrieveKnowledge('Who is Abdul Basit?')
    expect(rag.some((hit) => hit.id === 'profile')).toBe(true)

    const ordinary = await handleChat(
      new Request('http://localhost/api/chat', {
        method: 'POST',
        body: JSON.stringify({ mode: 'ask', messages: [{ role: 'user', content: 'Who is Abdul Basit?' }] }),
      }),
      {
        AI: {
          async run() {
            return new ReadableStream({
              start(controller) {
                controller.enqueue(new TextEncoder().encode('data: {"response":"Abdul Basit is documented in the profile."}\n\n'))
                controller.close()
              },
            })
          },
        },
      },
      visitor,
    )
    expect(await ordinary.text()).toContain('Abdul Basit is documented')
  })

  it('routes artifact downloads through the production Worker', async () => {
    const created = await worker.fetch(
      new Request('https://example.com/api/artifacts/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kind: 'html', prompt: 'Create a standalone HTML file for a doctor landing page.' }),
      }),
      { ASSETS: { fetch: async () => new Response('asset') } },
    )
    const body = (await created.json()) as { artifact: { downloadUrl: string } }
    const download = await worker.fetch(new Request(`https://example.com${body.artifact.downloadUrl}`), {
      ASSETS: { fetch: async () => new Response('asset') },
    })
    expect(await download.text()).toContain('<!DOCTYPE html>')
  })

  it('enforces the 80-character filename limit on every generated file', async () => {
    const allowed = `${'a'.repeat(75)}.html`
    const rejected = `${'a'.repeat(76)}.html`
    expect(allowed.length).toBe(ARTIFACT_LIMITS.maxFilenameChars)
    expect(sanitizeArtifactPath(allowed)).toBe(allowed)
    expect(sanitizeArtifactPath(rejected)).toBeNull()

    const accepted = await generate('html', 'Create a standalone HTML file.', allowed)
    expect(accepted.status).toBe(200)
    const acceptedBody = (await accepted.json()) as { artifact: { downloadName: string; files: { path: string }[] } }
    expect(acceptedBody.artifact.downloadName.length).toBeLessThanOrEqual(ARTIFACT_LIMITS.maxFilenameChars)
    expect(acceptedBody.artifact.files.every((file) => (file.path.split('/').pop() ?? '').length <= ARTIFACT_LIMITS.maxFilenameChars)).toBe(true)

    const denied = await generate('html', 'Create a standalone HTML file.', rejected)
    expect(denied.status).toBe(400)
  })

  it('returns JSON errors when R2 get fails or stored JSON is invalid', async () => {
    const objects = new Map<string, string>()
    const env: ArtifactEnv = {
      ARTIFACTS: {
        async put(key, value) {
          objects.set(key, value)
        },
        async get(key) {
          const value = objects.get(key)
          return value == null ? null : { text: async () => value }
        },
        async delete(key) {
          objects.delete(key)
        },
      },
    }

    const created = await handleArtifactRequest(
      new Request('https://example.com/api/artifacts/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kind: 'text', prompt: 'Create a text file with sample notes.' }),
      }),
      env,
      visitor,
    )
    const body = (await created.json()) as { artifact: { id: string; token: string } }
    resetArtifactMemoryForTests()

    const failingEnv: ArtifactEnv = {
      ARTIFACTS: {
        async put() {},
        async get() {
          throw new Error('r2 unavailable')
        },
        async delete() {},
      },
    }
    const failed = await handleArtifactRequest(
      new Request(`https://example.com/api/artifacts/${body.artifact.id}/download?token=${body.artifact.token}`),
      failingEnv,
      visitor,
    )
    expect(failed.status).toBe(500)
    expect(failed.headers.get('Content-Type')).toContain('application/json')
    expect(await failed.json()).toEqual({
      error: { code: 'storage_failed', message: 'Artifact storage is temporarily unavailable.' },
    })

    objects.set(`artifacts/${body.artifact.id}.json`, '{not-json')
    const invalid = await handleArtifactRequest(
      new Request(`https://example.com/api/artifacts/${body.artifact.id}/download?token=${body.artifact.token}`),
      env,
      visitor,
    )
    expect(invalid.status).toBe(500)
    expect(await invalid.json()).toEqual({
      error: { code: 'storage_failed', message: 'Artifact storage is temporarily unavailable.' },
    })
  })

  it('removes expired artifact records from memory when accessed', async () => {
    const created = await generate('text', 'Create a text file with sample notes.')
    const body = (await created.json()) as { artifact: { id: string; token: string } }
    expireArtifactForTests(body.artifact.id)

    const expired = await handleArtifactRequest(
      new Request(`https://example.com/api/artifacts/${body.artifact.id}/download?token=${body.artifact.token}`),
      {},
      visitor,
    )
    expect(expired.status).toBe(410)
    expect(await loadArtifact(body.artifact.id)).toBeNull()
  })

  it('keeps visitor quotas after an isolate memory reset when persistent storage is available', async () => {
    const objects = new Map<string, string>()
    const env: ArtifactEnv = {
      ARTIFACTS: {
        async put(key, value) {
          objects.set(key, value)
        },
        async get(key) {
          const value = objects.get(key)
          return value == null ? null : { text: async () => value }
        },
        async delete(key) {
          objects.delete(key)
        },
      },
    }

    for (let index = 0; index < ARTIFACT_LIMITS.maxArtifactsPerVisitor; index += 1) {
      const created = await generateArtifact({ kind: 'text', prompt: `Create a text file with sample notes ${index}.` }, 'quota-persist', env)
      expect(created.ok).toBe(true)
    }

    resetArtifactMemoryForTests()
    const blocked = await generateArtifact({ kind: 'text', prompt: 'Create a text file with sample notes overflow.' }, 'quota-persist', env)
    expect(blocked.ok).toBe(false)
    if (!blocked.ok) expect(blocked.code).toBe('quota')
  })

  it('enforces visitor quotas under concurrent generation', async () => {
    const results = await Promise.all(
      Array.from({ length: 20 }, (_, index) =>
        generateArtifact({ kind: 'text', prompt: `Create a text file with sample notes concurrent ${index}.` }, 'quota-concurrent'),
      ),
    )
    expect(results.filter((result) => result.ok)).toHaveLength(ARTIFACT_LIMITS.maxArtifactsPerVisitor)
    expect(results.filter((result) => !result.ok && result.code === 'quota')).toHaveLength(8)
  })

  it('issues unpredictable capability tokens and grants access to the complete download URL', async () => {
    const first = await generate('text', 'Create a text file with sample notes one.')
    const second = await generate('text', 'Create a text file with sample notes two.')
    const firstBody = (await first.json()) as { artifact: { token: string; downloadUrl: string } }
    const secondBody = (await second.json()) as { artifact: { token: string; downloadUrl: string } }

    expect(firstBody.artifact.token).toMatch(/^[0-9a-f]{64}$/)
    expect(secondBody.artifact.token).toMatch(/^[0-9a-f]{64}$/)
    expect(firstBody.artifact.token).not.toBe(secondBody.artifact.token)
    expect(firstBody.artifact.downloadUrl).toContain(`token=${firstBody.artifact.token}`)

    const downloaded = await handleArtifactRequest(new Request(`https://example.com${firstBody.artifact.downloadUrl}`), {}, 'different-visitor')
    expect(downloaded.status).toBe(200)
    expect(downloaded.headers.get('Referrer-Policy')).toBe('no-referrer')
    expect(await downloaded.text()).toContain('Generated sample notes')

    const missing = await handleArtifactRequest(
      new Request(`https://example.com/api/artifacts/${firstBody.artifact.downloadUrl.split('/')[3].split('?')[0]}/download`),
      {},
      visitor,
    )
    expect(missing.status).toBe(401)
  })

  it('never treats an untrusted visitorId as an authentication credential', async () => {
    expect(
      resolveVisitorId(
        new Request('https://example.com/api/artifacts/generate', {
          headers: { 'X-Visitor-Id': 'spoofed', 'X-Forwarded-For': '9.9.9.9' },
        }),
      ),
    ).toBe('local')
    expect(
      resolveVisitorId(
        new Request('https://example.com/api/artifacts/generate', {
          headers: { 'CF-Connecting-IP': '203.0.113.10', 'X-Visitor-Id': 'spoofed' },
        }),
      ),
    ).toBe('203.0.113.10')

    const created = await worker.fetch(
      new Request('https://example.com/api/artifacts/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'CF-Connecting-IP': '203.0.113.10',
          'X-Visitor-Id': 'spoofed',
        },
        body: JSON.stringify({
          kind: 'text',
          prompt: 'Create a text file with sample notes.',
          visitorId: 'spoofed',
        }),
      }),
      { ASSETS: { fetch: async () => new Response('asset') } },
    )
    const body = (await created.json()) as { artifact: { id: string; downloadUrl: string } }
    const stolen = await worker.fetch(
      new Request(`https://example.com/api/artifacts/${body.artifact.id}/download`, {
        headers: { 'CF-Connecting-IP': '203.0.113.10', 'X-Visitor-Id': '203.0.113.10' },
      }),
      { ASSETS: { fetch: async () => new Response('asset') } },
    )
    expect(stolen.status).toBe(401)

    const allowed = await worker.fetch(new Request(`https://example.com${body.artifact.downloadUrl}`), {
      ASSETS: { fetch: async () => new Response('asset') },
    })
    expect(allowed.status).toBe(200)
  })
})
