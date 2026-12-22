import { corsHeaders, handleChat, handleHealth, type HandlerEnv } from '../shared/ai/handler'
import { handleArtifactRequest } from '../shared/artifacts/handler'
import { resolveVisitorId } from '../shared/visitor'

export interface Env extends HandlerEnv {
  ASSETS: Fetcher
  AI?: HandlerEnv['AI']
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url)
    const visitorId = resolveVisitorId(request)

    if (url.pathname === '/api/health') {
      if (request.method === 'OPTIONS') return new Response(null, { headers: corsHeaders() })
      return handleHealth(env)
    }

    if (url.pathname === '/api/chat') {
      return handleChat(request, env, visitorId)
    }

    if (url.pathname.startsWith('/api/artifacts')) {
      return handleArtifactRequest(request, env, visitorId)
    }

    if (url.pathname.startsWith('/api/')) {
      return Response.json({ error: { code: 'not_found', message: 'Unknown API route.' } }, { status: 404, headers: corsHeaders() })
    }

    return env.ASSETS.fetch(request)
  },
}
