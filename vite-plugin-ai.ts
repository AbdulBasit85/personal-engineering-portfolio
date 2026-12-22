import type { Plugin } from 'vite'
import { handleChat, handleHealth, type AiBinding, type HandlerEnv } from './shared/ai/handler'
import { handleArtifactRequest } from './shared/artifacts/handler'

import { readFileSync } from 'node:fs'

function loadDevVars() {
  try {
    const raw = readFileSync('.dev.vars', 'utf8')
    for (const line of raw.split('\n')) {
      const trimmed = line.trim()
      if (!trimmed || trimmed.startsWith('#')) continue
      const index = trimmed.indexOf('=')
      if (index === -1) continue
      const key = trimmed.slice(0, index).trim()
      const value = trimmed.slice(index + 1).trim()
      if (!process.env[key]) process.env[key] = value
    }
  } catch {
    // Optional local secrets file.
  }
}

function readDevVars(): Record<string, string> {
  loadDevVars()
  return {
    LOCAL_WORKERS_AI_ACCOUNT_ID: process.env.LOCAL_WORKERS_AI_ACCOUNT_ID ?? '',
    LOCAL_WORKERS_AI_TOKEN: process.env.LOCAL_WORKERS_AI_TOKEN ?? '',
    AI_MODEL_CONVERSATION: process.env.AI_MODEL_CONVERSATION ?? '',
    AI_MODEL_REASONING: process.env.AI_MODEL_REASONING ?? '',
    DAILY_REQUEST_BUDGET: process.env.DAILY_REQUEST_BUDGET ?? '',
    TURNSTILE_SECRET: process.env.TURNSTILE_SECRET ?? '',
  }
}

function createRestBinding(): AiBinding | undefined {
  const vars = readDevVars()
  if (!vars.LOCAL_WORKERS_AI_ACCOUNT_ID || !vars.LOCAL_WORKERS_AI_TOKEN) return undefined
  return {
    async run(model, input) {
      const response = await fetch(
        `https://api.cloudflare.com/client/v4/accounts/${vars.LOCAL_WORKERS_AI_ACCOUNT_ID}/ai/run/${model}`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${vars.LOCAL_WORKERS_AI_TOKEN}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(input),
        },
      )
      if (!response.ok) {
        throw new Error(`Workers AI request failed with status ${response.status}`)
      }
      if (input.stream) return response.body
      return response.json()
    },
  }
}

async function toRequest(req: import('http').IncomingMessage) {
  const chunks: Buffer[] = []
  for await (const chunk of req) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk))
  const body = Buffer.concat(chunks)
  const headers = new Headers()
  for (const [key, value] of Object.entries(req.headers)) {
    if (typeof value === 'string') headers.set(key, value)
  }
  return new Request(`http://localhost${req.url}`, {
    method: req.method,
    headers,
    body: req.method === 'GET' || req.method === 'HEAD' ? undefined : body,
  })
}

async function writeResponse(res: import('http').ServerResponse, response: Response) {
  res.statusCode = response.status
  response.headers.forEach((value, key) => res.setHeader(key, value))
  if (!response.body) {
    res.end()
    return
  }
  const reader = response.body.getReader()
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    res.write(Buffer.from(value))
  }
  res.end()
}

export function pagesAiDevPlugin(): Plugin {
  return {
    name: 'pages-ai-dev',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url?.startsWith('/api/')) return next()
        const env: HandlerEnv = {
          AI: createRestBinding(),
          AI_MODEL_CONVERSATION: process.env.AI_MODEL_CONVERSATION,
          AI_MODEL_REASONING: process.env.AI_MODEL_REASONING,
          DAILY_REQUEST_BUDGET: process.env.DAILY_REQUEST_BUDGET,
          TURNSTILE_SECRET: process.env.TURNSTILE_SECRET,
        }
        try {
          const request = await toRequest(req)
          const visitorId = req.socket.remoteAddress || 'local'
          const response = req.url.startsWith('/api/health')
            ? await handleHealth(env)
            : req.url.startsWith('/api/artifacts')
              ? await handleArtifactRequest(request, env, visitorId)
              : await handleChat(request, env, visitorId)
          await writeResponse(res, response)
        } catch (error) {
          res.statusCode = 500
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ error: { code: 'dev_server', message: error instanceof Error ? error.message : 'Local AI bridge failed.' } }))
        }
      })
    },
  }
}
