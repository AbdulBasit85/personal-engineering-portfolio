import { describe, expect, it } from 'vitest'
import { scoreFit } from '../shared/fitScore'

describe('deterministic fit score', () => {
  it('scores documented required skills higher than undocumented ones', () => {
    const strong = scoreFit(['React', 'WordPress', 'PHP'], ['TypeScript'])
    const weak = scoreFit(['Kubernetes', 'Rust'], ['Go'])
    expect(strong.percent).toBeGreaterThan(weak.percent)
    expect(weak.missingRequired).toEqual(['Kubernetes', 'Rust'])
    expect(strong.formula).toContain('80%')
  })
})
