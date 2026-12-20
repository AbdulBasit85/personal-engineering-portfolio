function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string')
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value)
}

export function extractJson(text: string): unknown {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i)
  const raw = fenced?.[1] ?? text
  const start = raw.indexOf('{')
  const end = raw.lastIndexOf('}')
  if (start === -1 || end === -1) throw new Error('No JSON object found')
  return JSON.parse(raw.slice(start, end + 1))
}

export function validateSolution(value: unknown) {
  if (!isRecord(value)) return false
  return (
    typeof value.problemSummary === 'string' &&
    typeof value.recommendedSolution === 'string' &&
    isStringArray(value.userRoles) &&
    isStringArray(value.functionalRequirements) &&
    isStringArray(value.technologyStack) &&
    isRecord(value.architecture)
  )
}

export function validateFit(value: unknown) {
  if (!isRecord(value)) return false
  return isStringArray(value.requiredSkills) && typeof value.candidateSummary === 'string'
}

export function validatePrototype(value: unknown) {
  if (!isRecord(value)) return false
  return typeof value.title === 'string' && Array.isArray(value.views) && Array.isArray(value.navigation)
}

export function validateWorkflow(value: unknown) {
  if (!isRecord(value)) return false
  return typeof value.title === 'string' && Array.isArray(value.nodes) && Array.isArray(value.edges)
}

export function validateWordpress(value: unknown) {
  if (!isRecord(value)) return false
  return typeof value.recommendation === 'string' && typeof value.architecture === 'string'
}

export function sanitizePrototype(value: unknown) {
  if (!validatePrototype(value) || !isRecord(value)) return null
  const allowed = new Set(['stats', 'table', 'chart', 'form', 'kanban', 'approvals', 'detail'])
  const views = (value.views as unknown[]).map((view) => {
    if (!isRecord(view) || !Array.isArray(view.widgets)) return null
    return {
      id: String(view.id ?? 'view'),
      title: String(view.title ?? 'View'),
      widgets: view.widgets.filter((widget) => isRecord(widget) && allowed.has(String(widget.type))),
    }
  }).filter(Boolean)
  return {
    title: String(value.title),
    theme: value.theme === 'light' ? 'light' : 'dark',
    simulation: true as const,
    navigation: Array.isArray(value.navigation) ? value.navigation : [],
    views,
  }
}
