import type { AiMode } from '../types'

export const DEFAULT_CONVERSATION_MODEL = '@cf/zai-org/glm-4.7-flash'
export const DEFAULT_REASONING_MODEL = '@cf/openai/gpt-oss-20b'
export const DEPRECATED_REQUESTED_MODEL = '@cf/meta/llama-3.1-8b-instruct-fp8-fast'

export function selectModel(mode: AiMode, env: { AI_MODEL_CONVERSATION?: string; AI_MODEL_REASONING?: string }) {
  const conversation = env.AI_MODEL_CONVERSATION || DEFAULT_CONVERSATION_MODEL
  const reasoning = env.AI_MODEL_REASONING || DEFAULT_REASONING_MODEL
  if (mode === 'ask' || mode === 'wordpress') return conversation
  return reasoning
}
