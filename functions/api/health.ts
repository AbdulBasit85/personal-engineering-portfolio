import { corsHeaders, handleHealth, type HandlerEnv } from '../../shared/ai/handler'

export const onRequest: PagesFunction<HandlerEnv> = async (context) => {
  if (context.request.method === 'OPTIONS') return new Response(null, { headers: corsHeaders() })
  return handleHealth(context.env)
}
