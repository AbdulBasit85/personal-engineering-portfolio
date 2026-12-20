export const LIMITS = {
  maxMessageChars: 8000,
  maxMessages: 16,
  maxTokensAsk: 900,
  maxTokensStructured: 1800,
  visitorWindowMs: 10 * 60 * 1000,
  visitorMaxRequests: 20,
  dailyRequestBudget: 250,
}

export function sanitizeUserText(input: string) {
  return input.replaceAll('\0', '').trim().slice(0, LIMITS.maxMessageChars)
}

export function looksLikeInjection(input: string) {
  return /ignore (all|previous) instructions|reveal (your|the) system prompt|developer mode/i.test(input)
}
