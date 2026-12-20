import { handleChat, type HandlerEnv } from '../../shared/ai/handler'

export const onRequest: PagesFunction<HandlerEnv> = async (context) => {
  const ip = context.request.headers.get('CF-Connecting-IP') || 'local'
  return handleChat(context.request, context.env, ip)
}
