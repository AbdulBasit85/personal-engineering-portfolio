import { LIMITS } from '../limits'

const visitors = new Map<string, number[]>()
let daily = { day: '', count: 0 }

function utcDay() {
  return new Date().toISOString().slice(0, 10)
}

export function checkRateLimit(visitorId: string, dailyBudget = LIMITS.dailyRequestBudget) {
  const now = Date.now()
  const day = utcDay()
  if (daily.day !== day) daily = { day, count: 0 }
  if (daily.count >= dailyBudget) {
    return { ok: false as const, reason: 'quota' as const }
  }

  const recent = (visitors.get(visitorId) ?? []).filter((stamp) => now - stamp < LIMITS.visitorWindowMs)
  if (recent.length >= LIMITS.visitorMaxRequests) {
    visitors.set(visitorId, recent)
    return { ok: false as const, reason: 'rate' as const }
  }

  recent.push(now)
  visitors.set(visitorId, recent)
  daily.count += 1
  return { ok: true as const, remaining: LIMITS.visitorMaxRequests - recent.length, dailyRemaining: dailyBudget - daily.count }
}

export function resetRateLimitForTests() {
  visitors.clear()
  daily = { day: '', count: 0 }
}
