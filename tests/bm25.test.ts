import { describe, expect, it } from 'vitest'
import { retrieveKnowledge } from '../shared/retrieve'

describe('BM25 retrieval', () => {
  it('returns BritQual for certificate verification questions', () => {
    const hits = retrieveKnowledge('BritQual certificate verification PHP MySQL')
    expect(hits[0]?.id).toBe('britqual')
  })

  it('returns WordPress knowledge for WooCommerce questions', () => {
    const hits = retrieveKnowledge('WooCommerce LearnDash WordPress plugin')
    expect(hits.some((hit) => hit.id === 'wordpress')).toBe(true)
  })

  it('does not invent Kubernetes experience', () => {
    const hits = retrieveKnowledge('Kubernetes experience')
    const skills = hits.find((hit) => hit.id === 'skills')
    expect(skills?.excerpt.toLowerCase()).toContain('kubernetes is not documented')
  })
})
