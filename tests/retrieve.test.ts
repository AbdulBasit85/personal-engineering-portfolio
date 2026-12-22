import { describe, expect, it } from 'vitest'
import { knowledgeDocs } from '../shared/knowledge'
import { SYSTEM_PROMPT } from '../shared/prompts'
import {
  buildRetrievalQuery,
  detectIntents,
  knowledgeContext,
  retrieveKnowledge,
} from '../shared/retrieve'

function idsFor(query: string) {
  return retrieveKnowledge(query).map((hit) => hit.id)
}

describe('portfolio knowledge retrieval', () => {
  it('loads every structured knowledge document', () => {
    expect(knowledgeDocs.map((doc) => doc.id)).toEqual(expect.arrayContaining([
      'profile',
      'experience-sprintops',
      'experience-nfl',
      'experience-earlier',
      'skills',
      'kynoflow',
      'flowpilot',
      'britqual',
      'ai-lab',
      'wordpress',
    ]))
  })

  it('retrieves the professional profile', () => {
    const hits = retrieveKnowledge('Tell me about Abdul Basit.')
    expect(hits.some((hit) => hit.id === 'profile')).toBe(true)
    expect(knowledgeContext(hits)).toContain('Senior Full-Stack Engineer based in Lahore')
  })

  it('retrieves employment history for current experience questions', () => {
    const hits = retrieveKnowledge('What is his current professional experience?')
    expect(hits.map((hit) => hit.id)).toEqual(expect.arrayContaining([
      'experience-sprintops',
      'experience-nfl',
      'experience-earlier',
    ]))
    expect(knowledgeContext(hits)).toContain('SprintOps')
    expect(knowledgeContext(hits)).toContain('Next Frontier Labs')
  })

  it('retrieves independent products', () => {
    const ids = idsFor('What products has he built?')
    expect(ids).toEqual(expect.arrayContaining(['kynoflow', 'flowpilot', 'britqual', 'ai-lab']))
  })

  it('retrieves KynoFlow Autonomous CRM', () => {
    const hits = retrieveKnowledge('Explain Kynoflow Autonomous CRM.')
    expect(hits[0]?.id).toBe('kynoflow')
    expect(knowledgeContext(hits)).toContain('in testing')
    expect(knowledgeContext(hits)).toContain('Spring Boot')
  })

  it('retrieves BritQual International', () => {
    const hits = retrieveKnowledge('Tell me about BritQual International.')
    expect(hits.some((hit) => hit.id === 'britqual')).toBe(true)
    expect(knowledgeContext(hits)).toContain('britqualinternational.co.uk')
    expect(knowledgeContext(hits)).toContain('not presented as an accredited')
  })

  it('retrieves documented Java and Spring Boot skills', () => {
    const context = knowledgeContext(retrieveKnowledge('What is his experience with Java and Spring Boot?'))
    expect(context).toContain('Java')
    expect(context).toContain('Spring Boot')
  })

  it('retrieves AI products without treating unfinished work as launched', () => {
    const context = knowledgeContext(retrieveKnowledge('What AI products has he developed?'))
    expect(context).toContain('AI Engineering Lab')
    expect(context).toContain('Kyno FlowPilot AI')
    expect(context).toContain('Live AI inference and production launch are not claimed')
  })

  it('retrieves WordPress capability', () => {
    const hits = retrieveKnowledge('What WordPress and WooCommerce work does he do?')
    expect(hits.some((hit) => hit.id === 'wordpress')).toBe(true)
    expect(knowledgeContext(hits)).toContain('WooCommerce')
  })

  it('does not invent Kubernetes experience', () => {
    const context = knowledgeContext(retrieveKnowledge('What experience does Abdul have with Kubernetes?'))
    expect(context.toLowerCase()).toContain('kubernetes is not documented')
  })

  it('builds follow-up retrieval queries from user turns only', () => {
    expect(buildRetrievalQuery([
      { role: 'user', content: 'Tell me about BritQual International.' },
      { role: 'assistant', content: 'BritQual is a live public website.' },
      { role: 'user', content: 'What technology did he use for it?' },
    ])).toContain('BritQual International')
  })

  it('answers the portfolio audit questions from the correct documents', () => {
    const checks: { question: string; ids: string[]; facts: string[] }[] = [
      { question: 'Who is Abdul Basit?', ids: ['profile'], facts: ['Senior Full-Stack Engineer based in Lahore'] },
      { question: 'Describe his professional experience.', ids: ['experience-sprintops', 'experience-nfl', 'experience-earlier'], facts: ['SprintOps', 'Next Frontier Labs', 'WebKit Media'] },
      { question: 'What products has he built?', ids: ['kynoflow', 'flowpilot', 'britqual', 'ai-lab'], facts: ['KynoFlow Autonomous CRM', 'Kyno FlowPilot AI', 'BritQual International'] },
      { question: 'Explain Kynoflow Autonomous CRM.', ids: ['kynoflow'], facts: ['in testing', 'Spring Boot', 'production launch are not claimed'] },
      { question: 'Explain the Kynoflow Google extension.', ids: ['flowpilot'], facts: ['Chrome extension', 'implemented extension beta'] },
      { question: 'Describe BritQual International.', ids: ['britqual'], facts: ['britqualinternational.co.uk', 'not presented as an accredited'] },
      { question: 'What are his strongest technical skills?', ids: ['skills'], facts: ['React', 'Spring Boot', 'Kubernetes is not documented'] },
      { question: 'What is his WordPress and LMS experience?', ids: ['wordpress'], facts: ['LearnDash', 'Tutor LMS', 'WooCommerce'] },
      { question: 'What AI products has he developed?', ids: ['ai-lab', 'flowpilot', 'kynoflow'], facts: ['AI Engineering Lab', 'Kyno FlowPilot AI', 'Live AI inference and production launch are not claimed'] },
    ]

    for (const check of checks) {
      const hits = retrieveKnowledge(check.question)
      const context = knowledgeContext(hits)
      expect(hits.map((hit) => hit.id), check.question).toEqual(expect.arrayContaining(check.ids))
      for (const fact of check.facts) expect(context, `${check.question} :: ${fact}`).toContain(fact)
    }
  })

  it('leaves a general engineering question free of invented employment', () => {
    const hits = retrieveKnowledge('Design a dairy farm management system.')
    const context = knowledgeContext(hits)
    expect(context).not.toContain('Ofqual-recognised awarding organisation accreditation was granted')
    expect(SYSTEM_PROMPT).toContain('General engineering questions')
  })

  it('keeps the system prompt grounded in retrieved portfolio knowledge', () => {
    expect(SYSTEM_PROMPT).toContain('engineering portfolio')
    expect(SYSTEM_PROMPT).toContain('retrieved context')
    expect(SYSTEM_PROMPT).toContain('Never fabricate')
    expect(SYSTEM_PROMPT).toContain('downloadable artifacts')
    expect(detectIntents('Tell me about Abdul Basit.')).toContain('overview')
  })
})
