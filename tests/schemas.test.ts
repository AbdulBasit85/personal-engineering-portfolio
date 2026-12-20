import { describe, expect, it } from 'vitest'
import { extractJson, sanitizePrototype, validateSolution } from '../shared/schemas'

describe('structured output validation', () => {
  it('extracts fenced JSON', () => {
    const parsed = extractJson('```json\n{"problemSummary":"x","recommendedSolution":"y","userRoles":[],"functionalRequirements":[],"technologyStack":[],"architecture":{}}\n```')
    expect(validateSolution(parsed)).toBe(true)
  })

  it('drops non-allowlisted prototype widgets', () => {
    const sanitized = sanitizePrototype({
      title: 'Clinic',
      navigation: [{ id: 'home', label: 'Home' }],
      views: [
        {
          id: 'home',
          title: 'Home',
          widgets: [
            { type: 'stats', items: [{ label: 'Patients', value: '12' }] },
            { type: 'script', code: 'alert(1)' },
          ],
        },
      ],
    })
    expect(sanitized?.views[0]?.widgets).toHaveLength(1)
    expect(sanitized?.simulation).toBe(true)
  })
})
