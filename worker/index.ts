import { corsHeaders, handleChat, handleHealth, type HandlerEnv } from '../shared/ai/handler'

export interface Env extends HandlerEnv {
  ASSETS: Fetcher
  AI?: HandlerEnv['AI']
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url)

    if (url.pathname === '/api/health') {
      if (request.method === 'OPTIONS') return new Response(null, { headers: corsHeaders() })
      return handleHealth(env)
    }

    if (url.pathname === '/api/chat') {
      const visitorId = request.headers.get('CF-Connecting-IP') || 'local'
      return handleChat(request, env, visitorId)
    }

    if (url.pathname.startsWith('/api/')) {
      return Response.json({ error: { code: 'not_found', message: 'Unknown API route.' } }, { status: 404, headers: corsHeaders() })
    }

    return env.ASSETS.fetch(request)
  },
}
