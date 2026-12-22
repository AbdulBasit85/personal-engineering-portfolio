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

  it('retrieves profile and career history for broad biography questions', () => {
    const hits = retrieveKnowledge('Tell me about Abdul Basit and his current professional experience')
    expect(hits.some((hit) => hit.id === 'profile')).toBe(true)
    expect(hits.some((hit) => hit.id.startsWith('experience-'))).toBe(true)
  })

  it('retrieves project documents when visitors ask what products he has built', () => {
    const hits = retrieveKnowledge('What products has he built?')
    expect(hits.some((hit) => ['kynoflow', 'flowpilot', 'britqual', 'ai-lab'].includes(hit.id))).toBe(true)
  })

  it('retrieves the specific KynoFlow and BritQual documents', () => {
    expect(retrieveKnowledge('Explain Kynoflow Autonomous CRM')[0]?.id).toBe('kynoflow')
    expect(retrieveKnowledge('Tell me about BritQual International')[0]?.id).toBe('britqual')
  })

  it('retrieves skills and WordPress capability documents', () => {
    expect(retrieveKnowledge('What is his experience with Java and Spring Boot?').some((hit) => hit.id === 'skills')).toBe(true)
    expect(retrieveKnowledge('What WordPress and WooCommerce services can he provide?').some((hit) => hit.id === 'wordpress')).toBe(true)
  })

  it('does not invent Kubernetes experience', () => {
    const hits = retrieveKnowledge('Kubernetes experience')
    const skills = hits.find((hit) => hit.id === 'skills')
    expect(skills).toBeTruthy()
    expect(skills?.excerpt.toLowerCase()).toContain('kubernetes is not documented')
  })
})
